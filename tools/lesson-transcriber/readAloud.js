'use strict';
// Read aloud from the lesson's worksheets? The same test as profile.py (`read_overlap` + `read_fuzzy`, revision 1), in
// JavaScript for the GEC step: since unsure lines are judged (2026-12-10), the read-aloud text — where the recogniser is
// least sure — would otherwise flood the errors with misread sheet sentences (on the checked lesson 13 → 40 „errors”).
// Keep both in step: tools/lesson-transcriber/test_profile.py and readAloud.test.js test the same rules.
const READ_OVERLAP = 0.7;   // exact word n-grams in one sheet text
const READ_MIN_WORDS = 3;
const READ_FUZZY = 0.6;     // content-word stems in the same order inside a window of one sheet text
const READ_FUZZY_MIN = 5;
const STEM = 5;
const FUZZY_STOP = new Set(['ja', 'on', 'et', 'ma', 'sa', 'see', 'kui', 'ei', 'ka', 'ta', 'mis', 'kes', 'aga', 'või', 'oma', 'siis', 'seda',
  'selle', 'nii', 'nad', 'me', 'te', 'mina', 'sina', 'tema', 'kas', 'veel', 'väga', 'ole', 'olen', 'oli', 'okei', 'jah', 'noh', 'mhm', 'no',
  'siin', 'seal']);

const normWords = (t) => String(t || '').toLowerCase().match(/\p{L}+/gu) || [];
const stems = (t) => normWords(t).filter((w) => w.length >= 3 && !FUZZY_STOP.has(w)).map((w) => w.slice(0, STEM));
const ngrams = (w, n) => Array.from({ length: Math.max(0, w.length - n + 1) }, (_, i) => w.slice(i, i + n).join(' '));

function lcs(a, b) {
  let prev = new Array(b.length + 1).fill(0);
  for (const x of a) {
    const cur = [0];
    for (let j = 0; j < b.length; j += 1) cur.push(x === b[j] ? prev[j] + 1 : Math.max(prev[j + 1], cur[j]));
    prev = cur;
  }
  return prev[b.length];
}

// sources: the worksheet texts (lessonSources.js) → (sentence) => true when it was read aloud from them
function readMatcher(sources = []) {
  const texts = (Array.isArray(sources) ? sources : []).map(String).filter(Boolean);
  if (!texts.length) return () => false;
  const grams = { 2: new Set(), 3: new Set() };
  for (const t of texts) { const w = normWords(t); ngrams(w, 2).forEach((g) => grams[2].add(g)); ngrams(w, 3).forEach((g) => grams[3].add(g)); }
  const srcStems = texts.map(stems).filter((s) => s.length);
  return (sentence) => {
    const w = normWords(sentence);
    if (w.length >= READ_MIN_WORDS) {
      const n = w.length >= 6 ? 3 : 2;
      const own = ngrams(w, n);
      if (own.length && own.filter((g) => grams[n].has(g)).length / own.length >= READ_OVERLAP) return true;
    }
    const s = stems(sentence);
    if (s.length < READ_FUZZY_MIN) return false;
    const need = new Set(s); const width = 2 * s.length + 4;
    let best = 0;
    for (const src of srcStems) {
      const pos = src.map((x, p) => (need.has(x) ? p : -1)).filter((p) => p >= 0);
      if (new Set(pos.map((p) => src[p])).size / s.length <= best) continue;
      for (const p of pos) best = Math.max(best, lcs(s, src.slice(p, p + width)) / s.length);
      if (best >= READ_FUZZY) return true;
    }
    return false;
  };
}

module.exports = { readMatcher, stems, READ_FUZZY };
