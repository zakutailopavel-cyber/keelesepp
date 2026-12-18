'use strict';
// Level gate for the learner's errors (owner 2026-12-18, ASR audit AUTO_LABEL: word accuracy on the learner's
// Estonian ≈ 36 % at A1, ≈ 58 % at A2, ≈ 89 % for a fluent B1, ≈ 10 % for a B1 who speaks mostly Russian; whisper's
// own „unsure” marks only 32 % of the wrong words). Of 19 errors the analysis showed in the audit windows, 7 looked
// like recogniser errors; two of them were counted („Ma ei jõu” → „jõua”, „lahkeks” → „lahkelt”) and a lost word
// („Mul”) made a false word-order error. An error that fails a rule below is kept for the teacher but marked
// `unsure: true` („kontrolli salvestisest”: not counted, not in homework, Harjuta, the pet or the profile), with the
// reason in `asrGate`.
//
// The second reading of every Estonian learner chunk (lib.js markDisagreement, asrPipeline.js `secondPass`) leaves on
// the transcript line: `asr2` (read twice), `unsure` (words read differently or not at all, plus whisper's unsure
// words), `asrDel` (words the second reading did not hear) and `asrIns` (indexes before which only the second reading
// heard a word). The rules, per error, on the sentence the error was made from:
//   1. weak learner — level A0/A1/A2, or a lesson where less than half of the learner's words were Estonian, or a mixed
//      line (Estonian part of a Russian phrase): the error counts only when both readings agree on the words involved
//      (the words the correction changed or moved; all words when it only added one): read twice, none of them read
//      differently or lost, no extra word right before or after one of them; no second reading → not counted either;
//   2. word order (kind „sõnajärg”), every level: not counted when the two readings differ in word count for the
//      sentence (a dropped word moves the others: „On kõik korras” for „Mul on kõik korras”);
//   3. ending only (every changed word is another form of the same word: „jõu” → „jõua”), every level: not counted
//      when the readings disagree on the changed word (as in rule 1).
// A line the teacher corrected in the CRM (`corrected: true`) is ground truth and is not gated. The level is the
// student card's `level` („A2”, „A2→B1”: the first CEFR level in it); without a level only the speech share counts.

const WEAK_LEVELS = new Set(['A0', 'A1', 'A2']);
const ESTONIAN_SHARE_MIN = 0.5;

// „A2”, „a2 → b1”, „A1-A2” → the first CEFR level, upper case; anything else → ''
function cefrOf(level) {
  const m = String(level || '').toUpperCase().match(/\b([ABC][0-2])\b/);
  return m ? m[1] : '';
}
const weakLevel = (level) => WEAK_LEVELS.has(cefrOf(level));

const plainWords = (s) => String(s || '').toLocaleLowerCase('et').replace(/[.,!?;:…"„“”«»()]+/g, ' ').split(/\s+/).filter(Boolean);
const sentencesOfLine = (text) => String(text || '').split(/(?<=[.!?…])\s+/);

// the transcript line and the word range [from, to) of the learner sentence an error was made from (analysis.js
// rawLearnerSentences splits the same way), or null
function sentenceOf(transcript, error) {
  const said = String(error?.said || '').trim();
  if (!said) return null;
  const lines = (transcript || []).filter((l) => l && l.speaker === 'student' && typeof l.text === 'string');
  const exact = lines.filter((l) => l.startMs === error.startMs);
  for (const line of [...exact, ...lines.filter((l) => l.startMs !== error.startMs)]) {
    let first = 0;
    for (const sentence of sentencesOfLine(line.text)) {
      const n = sentence.split(' ').length;
      if (sentence.trim() === said) return { line, from: first, to: first + n };
      first += n;
    }
  }
  return null;
}

// the words of the learner's sentence the correction changed (indexes in `said.split(' ')`): the words that are not
// on the longest common word sequence of the two sentences (a moved word counts as changed). When nothing was taken
// out or changed (only a word added), the whole sentence is involved.
function changedWords(said, corrected) {
  const a = String(said || '').split(' ').map((w) => plainWords(w).join(''));
  const b = plainWords(corrected);
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) for (let j = b.length - 1; j >= 0; j -= 1) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const keep = new Set(); let i = 0; let j = 0;
  while (i < a.length && j < b.length) { if (a[i] === b[j]) { keep.add(i); i += 1; j += 1; } else if (L[i + 1][j] >= L[i][j + 1]) i += 1; else j += 1; }
  const out = a.map((w, k) => k).filter((k) => a[k] && !keep.has(k));
  return out.length ? out : a.map((w, k) => k);
}

// how the two readings compare on one sentence: `agree` on the involved words (sentence indexes `words`; a word only
// the second reading heard right before or after one of them counts), `countDiffers` on the whole sentence
function agreement(found, words = null) {
  const { line, from, to } = found;
  const list = (v) => (Array.isArray(v) ? v : []);
  const inside = (xs, end) => list(xs).filter((i) => i >= from && i < end).length;
  // an extra word right after the sentence's last word may belong to it too (it stands before the next sentence)
  const ins = inside(line.asrIns, to + 1);
  const del = inside(line.asrDel, to);
  const at = new Set((words || Array.from({ length: to - from }, (_, k) => k)).map((k) => k + from));
  const off = list(line.unsure).some((i) => at.has(i)) || list(line.asrDel).some((i) => at.has(i))
    || list(line.asrIns).some((p) => at.has(p) || at.has(p - 1));
  return { read2: line.asr2 === true, agree: line.asr2 === true && !off, countDiffers: ins !== del };
}

// every changed word is another form of a word it replaces (same beginning, at least 3 letters): „jõu” → „jõua”,
// „lahkeks” → „lahkelt”; word order unchanged, no word added or taken out
function endingOnly(said, corrected) {
  const a = plainWords(said); const b = plainWords(corrected);
  if (!a.length || a.length !== b.length) return false;
  let changed = 0;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] === b[i]) continue;
    const x = a[i]; const y = b[i];
    let p = 0; while (p < x.length && p < y.length && x[p] === y[p]) p += 1;
    if (p < 3 && !(p >= 2 && Math.min(x.length, y.length) <= 3)) return false;
    changed += 1;
  }
  return changed > 0;
}

// the learner's Estonian share in the lesson (words), from the transcript; 1 when the learner said nothing
function estonianShare(transcript, isEstonianLine) {
  const said = (transcript || []).filter((l) => l && l.speaker === 'student' && !l.mixed);
  const count = (lines) => lines.reduce((n, l) => n + String(l.text || '').split(/\s+/).filter(Boolean).length, 0);
  const all = count(said);
  return all ? count(said.filter(isEstonianLine)) / all : 1;
}

// errors → { errors, gate: { checked, marked, weak, share, level, reasons } } — nothing is dropped, only marked
function asrGate(errors = [], transcript = [], { level = '', isEstonianLine = (l) => (l.lang ? l.lang === 'et' : !/[а-яё]/i.test(l.text)) } = {}) {
  const list = Array.isArray(errors) ? errors : [];
  const share = estonianShare(transcript, isEstonianLine);
  const weakLesson = weakLevel(level) || share < ESTONIAN_SHARE_MIN;
  const reasons = {}; let marked = 0; let checked = 0;
  const out = list.map((e) => {
    if (!e || !e.said || e.unsure === true) return e;
    const found = sentenceOf(transcript, e);
    if (!found || found.line.corrected === true) return e;
    checked += 1;
    const ag = agreement(found, changedWords(e.said, e.corrected));
    let why = '';
    if ((weakLesson || found.line.mixed === true) && !ag.agree) {
      why = ag.read2 ? 'nõrk tase: kaks lugemist ei ühti' : 'nõrk tase: teist lugemist pole';
    } else if (/sõnajärg/.test(String(e.kind || '')) && ag.read2 && ag.countDiffers) {
      why = 'sõnajärg: lugemistes eri arv sõnu (sõna kadunud?)';
    } else if (ag.read2 && !ag.agree && endingOnly(e.said, e.corrected)) {
      why = 'ainult lõpp: kaks lugemist ei ühti';
    }
    if (!why) return e;
    marked += 1;
    reasons[why] = (reasons[why] || 0) + 1;
    return { ...e, unsure: true, asrGate: why };
  });
  return { errors: out, gate: { checked, marked, weak: weakLesson, share: Math.round(share * 100) / 100, level: cefrOf(level), reasons } };
}

module.exports = { asrGate, cefrOf, weakLevel, sentenceOf, agreement, changedWords, endingOnly, estonianShare, ESTONIAN_SHARE_MIN };
