'use strict';
// Transcript accuracy (ASR audit 2026-12-18, item 1): a teacher listens to one transcript line and corrects it. Each
// correction (`transcriptCorrections/{recordingId}_{lineIdx}`, firestore.rules) is ground truth:
//  - the analysis on the school Mac reads the corrected text instead of the recogniser's (applyCorrections);
//  - accuracy-report.js counts the real word/character error rate (WER/CER) per level and per teacher, and the
//    false-error rate from the teachers' „Pole viga” / „Viga” marks (lessonRecordings.errorReview);
//  - later the pairs (audio window + corrected text) are the training set for a TalTech fine-tune.
// Pure functions only: no Firestore here (the report and index.js read the data).

// words for WER: lower case, punctuation and quotes away (a comma is not a recognition error)
function wordTokens(text) {
  return String(text || '').toLocaleLowerCase('et')
    .replace(/[.,!?;:…"„“”«»()[\]{}–—-]+/g, ' ')
    .split(/\s+/).filter(Boolean);
}
// characters for CER: the same normalisation, single spaces kept between words
const charTokens = (text) => [...wordTokens(text).join(' ')];

// Levenshtein distance of two token arrays (substitutions + deletions + insertions), two rows of memory
function editDistance(a = [], b = []) {
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    const cur = [i];
    for (let j = 1; j <= b.length; j += 1) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

// one line: the reference is the teacher's text, the hypothesis the recogniser's
function lineErrors(original, corrected) {
  const ref = wordTokens(corrected); const hyp = wordTokens(original);
  const refC = charTokens(corrected); const hypC = charTokens(original);
  return { words: ref.length, wordErrors: editDistance(ref, hyp), chars: refC.length, charErrors: editDistance(refC, hypC) };
}

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
// 'A2.1', 'a2', 'B1+' → 'A2' / 'B1'; anything else → '?'
function levelKey(level) {
  const m = String(level || '').toUpperCase().match(/[ABC][12]/);
  return m && LEVELS.includes(m[0]) ? m[0] : '?';
}

// a correction document as the CRM writes it; null when it cannot be used
function usableCorrection(c) {
  if (!c || typeof c !== 'object' || c.undoneAt) return null;
  if (typeof c.original !== 'string' || typeof c.corrected !== 'string') return null;
  const lineIdx = Number(c.lineIdx);
  if (!Number.isInteger(lineIdx) || lineIdx < 0 || !c.recordingId) return null;
  return { ...c, lineIdx };
}

// The recording's transcript with the teachers' corrections in it. `corrections` may hold other recordings' documents;
// a correction applies only when the stored line still has the text it corrected (a new transcription of the part
// replaces the lines, then an old correction must not land on another line). A corrected line loses its unsure marks
// and gets `corrected: true` (analysis.js: never „kontrolli”). An empty correction removes the line (it was noise).
function applyCorrections(recordingId, transcript = [], corrections = []) {
  const byLine = new Map();
  for (const raw of corrections) {
    const c = usableCorrection(raw);
    if (c && c.recordingId === recordingId) byLine.set(c.lineIdx, c);
  }
  if (!byLine.size) return transcript;
  const out = [];
  transcript.forEach((line, i) => {
    const c = byLine.get(i);
    if (!c || String(line?.text || '').trim() !== c.original.trim()) { out.push(line); return; }
    const text = c.corrected.replace(/\s+/g, ' ').trim();
    if (!text) return;
    const { unsure: _unsure, ...rest } = line;
    out.push({ ...rest, text, corrected: true, ...(c.speaker && c.speaker !== line.speaker ? { speaker: c.speaker } : {}) });
  });
  return out;
}

// stable pseudonyms for teacher uids (T-A, T-B, …, sorted by uid): the report never shows names (public repo, owner)
function pseudonyms(uids = []) {
  const sorted = [...new Set(uids.filter(Boolean))].sort();
  const name = (i) => `T-${i < 26 ? String.fromCharCode(65 + i) : `${String.fromCharCode(65 + Math.floor(i / 26) - 1)}${String.fromCharCode(65 + (i % 26))}`}`;
  return new Map(sorted.map((uid, i) => [uid, name(i)]));
}

const pct = (num, den) => (den ? Math.round((num / den) * 1000) / 10 : null);
function bucket() { return { lines: 0, words: 0, wordErrors: 0, chars: 0, charErrors: 0, changedLines: 0 }; }
function addTo(b, e) {
  b.lines += 1; b.words += e.words; b.wordErrors += e.wordErrors; b.chars += e.chars; b.charErrors += e.charErrors;
  if (e.wordErrors > 0) b.changedLines += 1;
}
const finish = (b) => ({ ...b, wer: pct(b.wordErrors, b.words), cer: pct(b.charErrors, b.chars) });

// „Pole viga” / „Viga” on one recording's errors (errorReview.js): active dismissals and confirmations
function reviewCounts(rec = {}) {
  const review = rec.errorReview && typeof rec.errorReview === 'object' ? rec.errorReview : {};
  let dismissed = 0; let confirmed = 0;
  for (const [key, entry] of Object.entries(review)) {
    if (!entry || typeof entry !== 'object' || entry.undoneAt) continue;
    if (key.startsWith('c') && entry.confirmedAt && !entry.at) confirmed += 1;
    else if (entry.at && entry.said) dismissed += 1;
  }
  const errors = Array.isArray(rec.analysis?.errors) ? rec.analysis.errors : [];
  return { errors: errors.length, unsure: errors.filter((e) => e && (e.unsure === true || (Array.isArray(e.unsure) && e.unsure.length))).length, dismissed, confirmed };
}

// The report. corrections: transcriptCorrections documents; recordings: lessonRecordings documents ({ id, ...data })
// with `analysis.errors` and `errorReview` (first part of each lesson). Levels come from the correction (the student's
// level when the teacher corrected); the teacher is the recording's teacher. Only numbers and pseudonyms come out.
function accuracyReport({ corrections = [], recordings = [] } = {}) {
  const teacherOf = new Map(recordings.map((r) => [r.id, r.teacherUid]));
  const used = corrections.map(usableCorrection).filter(Boolean).map((c) => ({ ...c, teacherUid: c.teacherUid || teacherOf.get(c.recordingId) || '' }));
  const teachers = pseudonyms([...used.map((c) => c.teacherUid), ...recordings.map((r) => r.teacherUid)]);
  const all = bucket(); const byLevel = {}; const byTeacher = {}; const bySpeaker = {};
  const lessons = new Set();
  for (const c of used) {
    const e = lineErrors(c.original, c.corrected);
    if (!e.words && !e.wordErrors) continue;
    lessons.add(c.recordingId);
    addTo(all, e);
    addTo(byLevel[levelKey(c.level)] ||= bucket(), e);
    addTo(byTeacher[teachers.get(c.teacherUid) || 'T-?'] ||= bucket(), e);
    addTo(bySpeaker[c.speaker === 'teacher' ? 'teacher' : 'student'] ||= bucket(), e);
  }
  const marks = { lessons: 0, errors: 0, unsure: 0, dismissed: 0, confirmed: 0 };
  const marksByTeacher = {};
  for (const rec of recordings) {
    const r = reviewCounts(rec);
    if (!r.errors) continue;
    marks.lessons += 1;
    const t = marksByTeacher[teachers.get(rec.teacherUid) || 'T-?'] ||= { lessons: 0, errors: 0, unsure: 0, dismissed: 0, confirmed: 0 };
    for (const b of [marks, t]) { b.errors += r.errors; b.unsure += r.unsure; b.dismissed += r.dismissed; b.confirmed += r.confirmed; }
    t.lessons += 1;
  }
  const falseErrors = (m) => ({
    ...m,
    reviewed: m.dismissed + m.confirmed,
    // of the errors a teacher looked at and decided on: how many were not errors
    falseRate: pct(m.dismissed, m.dismissed + m.confirmed),
    // of all shown errors: how many a teacher marked „Pole viga” (a floor: most errors are never looked at)
    dismissedShare: pct(m.dismissed, m.errors),
  });
  const map = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, finish(v)]));
  return {
    corrections: { lessons: lessons.size, ...finish(all) },
    byLevel: map(byLevel),
    byTeacher: map(byTeacher),
    bySpeaker: map(bySpeaker),
    falseErrors: falseErrors(marks),
    falseErrorsByTeacher: Object.fromEntries(Object.entries(marksByTeacher).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, falseErrors(v)])),
  };
}

module.exports = { wordTokens, charTokens, editDistance, lineErrors, levelKey, usableCorrection, applyCorrections, pseudonyms, reviewCounts, accuracyReport };
