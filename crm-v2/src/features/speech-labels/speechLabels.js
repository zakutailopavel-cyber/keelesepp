// „Kõnevigade märgistus” (2026-12-21, docs/LESSON_RECORDING.md § „Kõnevigade märgistus”): a human gold set for the
// learner-error pipeline (whisper → GEC → filters → the xls-r „heli kontroll”). Staff listen to one flagged error at a
// time and say what it was:
//   correct  „✓ Õige viga”     — the learner made this error and the proposed fix is right
//   wrongFix „Parandus vale”   — the learner made an error, but the fix is wrong (optional: the right fix)
//   misheard „Valesti kuuldud” — the recogniser misheard: the learner said it right
//   unclear  „Pole selge”      — cannot tell (skip; not counted in precision)
// One document per flagged error: speechLabels/{recordingId}_{errorKey} (firestore.rules). Pure helpers only.
import { errorKey } from '../lesson-recording/errorReview.js';
import { joinRecordingParts } from '../lesson-recording/lessonTimeline.js';
import { playableSegments } from '../lesson-recording/recordingAudio.js';
import { lineTokens, liveAudioPath, liveLines } from '../live-classroom/liveSpeech.js';

export const LABELS = Object.freeze([
  { value: 'correct', key: '1', text: '✓ Õige viga', hint: 'õpilase viga, parandus õige' },
  { value: 'wrongFix', key: '2', text: 'Parandus vale', hint: 'õpilase viga, aga parandus vale' },
  { value: 'misheard', key: '3', text: 'Valesti kuuldud', hint: 'masin kuulis valesti, õpilane ütles õigesti' },
  { value: 'unclear', key: '4', text: 'Pole selge', hint: 'jäta vahele' },
]);
export const LABEL_VALUES = LABELS.map((l) => l.value);
export const labelText = (value) => LABELS.find((l) => l.value === value)?.text || value;

// a clip: 1 s before the error's place, at least 4 s after it (longer for a long sentence, ≈ 0.45 s a word, ≤ 12 s)
export const CLIP_LEAD_MS = 1000;
export function clipLengthMs(text = '') {
  const words = String(text).split(/\s+/).filter(Boolean).length;
  return Math.min(12000, Math.max(5000, CLIP_LEAD_MS + words * 450 + 1000));
}

// a live error's key: the line's seq + the error's place in lineTokens (the same index the live card uses)
export const liveKey = (line, index) => `l${line.seq}-${index}`;
export const labelId = (recordingId, key) => `${recordingId}_${key}`;

const clean = (s, max = 2000) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const verdictOf = (error) => {
  const v = error?.audioCheck?.verdict;
  return v === 'kinnitatud' || v === 'kontrolli' ? v : '';
};

/**
 * One item to label from a joined lesson's analysis error (said = the learner's sentence as the recogniser heard it,
 * corrected = the GEC's sentence). Teacher-made corrections (`source: 'teacher'`) are not machine guesses: skipped.
 */
export function analysisItem(lesson, error) {
  if (!lesson?.id || !error || error.source === 'teacher' || !clean(error.said) || !clean(error.corrected)) return null;
  const atMs = Math.max(0, Math.round(Number(error.startMs) || 0));
  const key = errorKey(error);
  const segments = playableSegments(lesson);
  return {
    id: labelId(lesson.id, key), recordingId: lesson.id, errorKey: key, src: 'analysis', atMs,
    teacherUid: lesson.teacherUid || '', teacherName: lesson.teacherName || '', startedAt: lesson.startedAt || '',
    asrText: clean(error.said), said: clean(error.said), fix: clean(error.corrected), kind: clean(error.kind, 60),
    unsure: error.unsure === true, audioCheck: verdictOf(error),
    clip: segments.length ? { segments, ms: atMs, lead: CLIP_LEAD_MS, length: clipLengthMs(error.said) } : null,
  };
}

/** One live error (a line of live-lines.json + its lineTokens error) as an item; also the live card's „Valesti kuuldud”. */
export function liveItem(recording, line, error) {
  if (!recording?.id || !line || !error || !Number.isInteger(error.index)) return null;
  const path = liveAudioPath(recording.id, line);
  const key = liveKey(line, error.index);
  const atMs = Math.max(0, Math.round(Number(line.startMs) || 0));
  const words = clean(line.text).split(' ');
  return {
    id: labelId(recording.id, key), recordingId: recording.id, errorKey: key, src: 'live', atMs,
    teacherUid: recording.teacherUid || '', teacherName: recording.teacherName || '', startedAt: recording.startedAt || '',
    asrText: clean(line.text), said: clean(error.said ?? words.slice(error.from, error.to).join(' ')), fix: clean(error.fix), kind: clean(error.kind, 60),
    span: { from: error.from, to: error.to }, unsure: error.unsure === true, audioCheck: '',
    // the line's own short file: a segment on the recording's clock that starts where the file starts
    clip: path ? { segments: [{ path, track: 'student', startMs: Math.max(0, atMs - (Number(line.audioOffsetMs) || 0)), durationMs: 60000 }], ms: atMs, lead: 300, length: clipLengthMs(line.text) } : null,
  };
}

/** Items from one recording's live lines (live-lines.json): each underlined word span with its fix. */
export function liveItems(recording, docs = []) {
  if (!recording?.id) return [];
  return liveLines(docs).lines.filter((line) => !line.checking)
    .flatMap((line) => lineTokens(line).filter((t) => t.error).map((t) => liveItem(recording, line, t.error)))
    .filter(Boolean);
}

/**
 * The queue: newest lesson first, inside a lesson in time order; already labelled items (`labels` by id) left out;
 * Estonian lessons only (the recogniser and the GEC are Estonian). `recordings` = raw parts (any order);
 * `live` = { [recordingId]: live-lines docs }.
 */
export function buildQueue(recordings = [], live = {}, labels = {}) {
  const groups = new Map();
  for (const rec of recordings) {
    if (!rec?.id || rec.language === 'en') continue;
    const day = String(rec.startedAt || '').slice(0, 10);
    const k = `${rec.invitationId || rec.id}|${day}`;
    if (!groups.has(k)) groups.set(k, []);
    groups.get(k).push(rec);
  }
  const lessons = [...groups.values()].map(joinRecordingParts).filter(Boolean)
    .sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)));
  const out = [];
  const seen = new Set();
  for (const lesson of lessons) {
    const raw = lesson.analysisRaw || lesson.analysis;
    const items = [
      ...(Array.isArray(raw?.errors) ? raw.errors.map((e) => analysisItem(lesson, e)) : []),
      ...(lesson.parts || [lesson.id]).flatMap((id) => liveItems(recordings.find((r) => r.id === id) || (id === lesson.id ? lesson : null), live[id] || [])),
    ].filter(Boolean).sort((a, b) => a.atMs - b.atMs);
    for (const item of items) {
      if (labels[item.id] || seen.has(item.id)) continue;
      seen.add(item.id);
      out.push(item);
    }
  }
  return out;
}

/**
 * Word pieces of the heard sentence with the error marked: [{ text, mark }]. Live items carry the word span; analysis
 * items are compared with the fix word by word (only the learner's changed words are marked).
 */
export function highlight(item) {
  const words = clean(item?.asrText).split(' ').filter(Boolean);
  if (item?.span) return words.map((text, i) => ({ text, mark: i >= item.span.from && i < item.span.to }));
  const key = (w) => w.toLocaleLowerCase('et').replace(/[.,!?;:…"„“”]+/g, '');
  const fix = clean(item?.fix).split(' ').filter(Boolean).map(key);
  // longest common subsequence: a word of the heard sentence that is not in the fix's order is marked
  const a = words.map(key);
  const dp = Array.from({ length: a.length + 1 }, () => new Array(fix.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) for (let j = fix.length - 1; j >= 0; j -= 1) {
    dp[i][j] = a[i] === fix[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  }
  const keep = new Set();
  for (let i = 0, j = 0; i < a.length && j < fix.length;) {
    if (a[i] === fix[j]) { keep.add(i); i += 1; j += 1; } else if (dp[i + 1][j] >= dp[i][j + 1]) i += 1; else j += 1;
  }
  return words.map((text, i) => ({ text, mark: !keep.has(i) }));
}

/** The document written for one label (firestore.rules speechLabels: these keys only). */
export function labelDoc({ item, label, fixText = '', user, at = new Date().toISOString() }) {
  if (!item?.recordingId || !item.errorKey || !LABEL_VALUES.includes(label)) return null;
  const seg = item.clip?.segments?.[0];
  const audio = item.src === 'live' && seg?.path ? seg.path : '';
  return {
    recordingId: item.recordingId, errorKey: item.errorKey, teacherUid: item.teacherUid || '',
    src: item.src === 'live' ? 'live' : 'analysis', atMs: Math.max(0, Math.round(Number(item.atMs) || 0)), label,
    fixText: label === 'wrongFix' ? clean(fixText, 600) : '',
    asrText: clean(item.asrText), said: clean(item.said, 600), fix: clean(item.fix, 600),
    audioCheck: item.audioCheck || '', unsure: item.unsure === true,
    audio, audioFromMs: audio ? Math.max(0, Math.round((item.atMs || 0) - (seg.startMs || 0))) : 0,
    byUid: user?.uid || '', at,
  };
}

/**
 * The header numbers: labelled N, precision of the counted errors = ✓ / (✓ + Parandus vale + Valesti kuuldud), split
 * by the xls-r verdict (kinnitatud / kontrolli / none). „Pole selge” is labelled but not in precision.
 */
export function labelStats(labels = []) {
  const blank = () => ({ n: 0, correct: 0, wrongFix: 0, misheard: 0, unclear: 0 });
  const all = blank();
  const by = { kinnitatud: blank(), kontrolli: blank(), none: blank() };
  for (const l of labels) {
    if (!LABEL_VALUES.includes(l?.label)) continue;
    const group = by[l.audioCheck === 'kinnitatud' || l.audioCheck === 'kontrolli' ? l.audioCheck : 'none'];
    for (const s of [all, group]) { s.n += 1; s[l.label] += 1; }
  }
  const precision = (s) => { const d = s.correct + s.wrongFix + s.misheard; return d ? s.correct / d : null; };
  const withP = (s) => ({ ...s, decided: s.correct + s.wrongFix + s.misheard, precision: precision(s) });
  return { ...withP(all), by: { kinnitatud: withP(by.kinnitatud), kontrolli: withP(by.kontrolli), none: withP(by.none) } };
}

export const percent = (p) => (p === null || p === undefined ? '—' : `${Math.round(p * 100)} %`);
