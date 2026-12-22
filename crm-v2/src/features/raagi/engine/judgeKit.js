// Shared tools of the „Räägi” judges (engine/match.js + engine/judges/*.js): normalising, the changed-words span,
// and the three verdicts. `error` keeps the learner's own words outside the changed part.
const PUNCT = /[.,!?;:„”“"«»‚‘’'()[\]…–—]/g;
export function normalize(text) {
  return String(text ?? '').replace(PUNCT, ' ').replace(/\s+/g, ' ').trim().toLocaleLowerCase('et');
}
export const words = (text) => String(text ?? '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
export const cap = (s) => (s ? s.charAt(0).toLocaleUpperCase('et') + s.slice(1) : s);
export const sentence = (s) => { const t = cap(String(s).trim()); return /[.!?]$/.test(t) ? t : `${t}.`; };
const bareWord = (w) => normalize(w);

// the changed words: common start and common end of the two sentences, compared without punctuation and case
export function diffSpan(said, corrected) {
  const a = words(said).map(bareWord);
  const b = words(corrected).map(bareWord);
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) { endA -= 1; endB -= 1; }
  return { said: [start, endA], corrected: [start, endB] };
}

// the right sentence keeps the learner's own words (and their capitals) outside the changed part
function restore(said, corrected) {
  const own = words(String(said).replace(PUNCT, ' '));
  const fix = words(corrected);
  const span = diffSpan(own.join(' '), fix.join(' '));
  return [...own.slice(0, span.said[0]), ...fix.slice(span.corrected[0], span.corrected[1]), ...own.slice(span.said[1])].join(' ');
}
export function error(said, corrected, rule) {
  const question = /\?\s*$/.test(String(corrected));
  const right = sentence(restore(said, corrected).replace(/\?+\s*$/, '') + (question ? '?' : ''));
  return { verdict: 'error', said: String(said).trim(), corrected: right, span: diffSpan(said, right), rule };
}
export const ok = (said, extra = {}) => ({ verdict: 'ok', said: String(said).trim(), ...extra });
export const unclear = (said, rule = '') => ({ verdict: 'unclear', said: String(said).trim(), ...(rule ? { rule } : {}) });


// a word boundary that knows õ, ä, ö, ü (JS \b does not)
export const UB = '(?:(?<!\\p{L})(?=\\p{L})|(?<=\\p{L})(?!\\p{L}))';
export const hasWord = (n, w) => new RegExp(`${UB}${w}${UB}`, 'u').test(n);
export const replaceWord = (n, from, to) => n.replace(new RegExp(`${UB}${from}${UB}`, 'gu'), to);
