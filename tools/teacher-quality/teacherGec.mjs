// The teacher's own Estonian: which sentences go to the GEC model and which of its corrections count as a clear error.
// Only one word changed into another form of the same word (lähen raamatukogu → raamatukokku). Everything else (word
// order, missing words, rewrites) is left out: on teacher speech these are mostly recognition noise or spoken style.
// Pure helpers; the model call is in weekly.mjs. docs/TEACHER_QUALITY.md §2.9.
import { createRequire } from 'node:module';
import { wordsOf, lineLang } from './metrics.mjs';

const require = createRequire(import.meta.url);
const { looksEstonian, isFormList } = require('../lesson-transcriber/analysis.js');

const CYRILLIC = /[а-яё]/i;
const sentencesIn = (text) => String(text || '').split(/(?<=[.!?…])\s+/).map((x) => x.trim()).filter(Boolean);
const norm = (s) => wordsOf(s).join(' ');

// teacher sentences in the lesson language: 3–14 words, not read from the sheet, not a quote of the learner's line
export function teacherSentences(transcript = [], { lang = 'et', sheetTexts = [], max = 40 } = {}) {
  if (lang !== 'et') return [];
  const sheet = sheetTexts.map(norm).filter(Boolean);
  const learner = transcript.filter((l) => l.speaker === 'student');
  const out = [];
  for (const line of transcript) {
    if (line.speaker !== 'teacher' || lineLang(line, lang) !== lang || line.unsure?.length) continue;
    for (const s of sentencesIn(line.text)) {
      const n = wordsOf(s).length;
      if (n < 3 || n > 14 || CYRILLIC.test(s) || !looksEstonian(s) || isFormList(s)) continue;
      const k = norm(s);
      if (sheet.some((t) => t.includes(k))) continue; // reading the sheet aloud
      const quote = learner.some((l) => line.startMs - l.startMs >= 0 && line.startMs - l.startMs <= 20000 && norm(l.text).includes(k));
      if (quote) continue; // repeating the learner (often his error on purpose)
      out.push({ startMs: line.startMs, text: s });
      if (out.length >= max) return out;
    }
  }
  return out;
}

// a clear form error: the same number of words, exactly one word differs, and the two share the first 3 letters
export function clearFormError(said, corrected) {
  const a = wordsOf(said); const b = wordsOf(corrected);
  if (!a.length || a.length !== b.length) return null;
  const diff = a.map((w, i) => [w, b[i]]).filter(([x, y]) => x !== y);
  if (diff.length !== 1) return null;
  const [x, y] = diff[0];
  if (x.length < 3 || y.length < 3 || x.slice(0, 3) !== y.slice(0, 3)) return null;
  return { from: x, to: y };
}
