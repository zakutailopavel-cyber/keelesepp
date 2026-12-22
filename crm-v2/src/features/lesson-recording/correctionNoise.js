// The client copy of the school Mac's noise check for one correction (tools/lesson-transcriber/gecNoise.js
// `judgeNoise`, owner 2026-12-11) — the same words, groups and rules, as an ES module for the CRM. Keep the two in step:
// correctionNoise.test.js runs both on the same sentences and fails when they disagree. Since 22.12.2026 the Mac's
// judgeNoise = these word rules (`judgeWords`) + a put-back of accepted variants (free order, total object, ega, mood…);
// that second step cleans or drops a correction before it is stored, so only the word rules are copied here.
// The CRM uses it where a correction is shown as „õige” to a person (Õpilase pilt „Järgmises tunnis”): a lesson analysed
// before the Mac had the filter still carries „corrections” that are another sentence (misheard speech).

const plain = (s) => String(s || '').toLocaleLowerCase('et').replace(/[.,!?;:…"„“”«»()-]+/g, ' ').split(/\s+/).filter(Boolean);

// interjections and stock replies („no nii”, „okei”, „enne vaid”): a short line mostly of these is not the learner's sentence
const INTERJECTIONS = new Set(['no', 'noh', 'nu', 'nii', 'okei', 'ok', 'okey', 'oke', 'jah', 'jaa', 'aitäh', 'tänan', 'tere',
  'nojah', 'mhm', 'mhmh', 'ahaa', 'aha', 'aa', 'ah', 'oi', 'vot', 'enne', 'vaid', 'tähendab', 'oota', 'hästi', 'selge', 'hmm',
  'eee', 'ee', 'mm', 'muidugi', 'tšau']);
// grammar words: a swap between one of them and a content word changes the sentence
const GRAMMAR = ['ja', 'ei', 'siis', 'et', 'nagu', 'on', 'ole', 'oli', 'kui', 'sest', 'aga', 'või', 'ning', 'ka', 'seal', 'siin',
  'siit', 'sealt', 'veel', 'juba', 'ikka', 'nüüd', 'praegu', 'kas', 'kus', 'kuhu', 'kust', 'millal'];

// forms of one word, and classic learner swaps, that do not share a beginning
const GROUPS = [
  ['ma', 'mina', 'mind', 'minu', 'mul', 'mulle', 'minul', 'minult', 'minuga', 'minust', 'minule'],
  ['sa', 'sina', 'sind', 'sinu', 'sul', 'sulle', 'sinul', 'sinuga', 'sinust'],
  ['ta', 'tema', 'teda', 'tal', 'talle', 'temal', 'temaga', 'temast'],
  ['me', 'meie', 'meid', 'meil', 'meile', 'meiega', 'meist'],
  ['te', 'teie', 'teid', 'teil', 'teile', 'teiega', 'teist'],
  ['nad', 'nemad', 'neid', 'nende', 'neil', 'neile', 'nendega', 'nendest', 'nendele', 'nendel', 'nendes'],
  ['see', 'seda', 'selle', 'sellel', 'sellele', 'sellelt', 'selles', 'sellest', 'sellesse', 'sellega', 'selleks', 'sellena'],
  ['need', 'neid', 'nende', 'nendes', 'nendest', 'nendega', 'nendel', 'nendele'],
  ['mis', 'mida', 'mille', 'millel', 'millele', 'milles', 'millest', 'millega', 'milleks', 'missugune'],
  ['kes', 'keda', 'kelle', 'kellel', 'kellele', 'kellega', 'kellest'],
  ['oma', 'tema', 'minu', 'sinu', 'meie', 'teie', 'nende'],
  ['kus', 'kui', 'kuhu', 'kust', 'millal'],
  ['mingi', 'mingit', 'mingid', 'mingeid', 'mingis', 'mingist', 'mingisse'],
  ['kõik', 'kõike', 'kõiki', 'kõigi', 'kõigil', 'kõigile', 'kõigest'],
  ['kodu', 'koju', 'kodus', 'kodust', 'kodune', 'kodunt'],
  ['saama', 'saada', 'saan', 'saad', 'saab', 'saame', 'saate', 'saavad', 'sain', 'said', 'saime', 'saaksin', 'saaks',
    'võima', 'võida', 'võin', 'võid', 'võib', 'võime', 'võite', 'võivad', 'võisin', 'võis', 'võiksin', 'võiks'],
  ['olema', 'olla', 'olen', 'oled', 'on', 'oleme', 'olete', 'ole', 'olin', 'oli', 'olid', 'olime', 'oleks'],
  ['minema', 'minna', 'lähen', 'lähed', 'läheb', 'läheme', 'lähete', 'lähevad', 'läksin', 'läks', 'mine', 'mindud'],
  ['tegema', 'teha', 'teen', 'teed', 'teeb', 'teeme', 'teete', 'teevad', 'tegin', 'tegi', 'tehtud', 'tee'],
];
const GROUP_OF = new Map();
GROUPS.forEach((g, i) => g.forEach((w) => GROUP_OF.set(w, [...(GROUP_OF.get(w) || []), i])));
// function words: grammar words and the pronoun / question-word forms (not the interjections: „selge” is also an adjective)
const FUNCTION = new Set([...GRAMMAR, ...GROUPS.slice(0, 13).flat()]);

const inGroup = (a, b) => (GROUP_OF.get(a) || []).some((i) => (GROUP_OF.get(b) || []).includes(i));
// consonant gradation and double letters do not make another word (parkis ~ pargis, sõitma ~ sõidab, keskusse ~ keskuse)
const norm = (w) => w.replace(/d/g, 't').replace(/g/g, 'k').replace(/b/g, 'p').replace(/(.)\1+/g, '$1');
function prefixLen(a, b) { let i = 0; while (i < a.length && i < b.length && a[i] === b[i]) i += 1; return i; }
function sameStem(a, b) {
  if (a === b) return true;
  if (inGroup(a, b)) return true;
  const x = norm(a); const y = norm(b);
  const stem = (p, q) => { const min = Math.min(p.length, q.length); return min >= 3 && prefixLen(p, q) >= Math.max(3, Math.ceil(0.6 * min)); };
  return stem(a, b) || stem(x, y);
}
function charDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0]; row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const keep = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = keep;
    }
  }
  return row[b.length];
}
// close in sound: a misheard word the correction restores (uja ~ tuju, leiki ~ lehti, issi ~ isa)
function closeSound(a, b) {
  if (a.length < 3 && b.length < 3) return false;
  const d = charDistance(a, b); const longer = Math.max(a.length, b.length);
  return d <= Math.max(2, Math.floor(longer / 3)) && d * 2 <= longer;
}

// the words that differ, by position: the two sentences are aligned on their common words; a word that only moved is
// not a change; then form pairs (anywhere: „ma tahan” → „tahan ma” may also change a form), then within each gap
// sound-alike pairs, the rest of a gap is swaps (a word for an unrelated one) and words added / taken out
function align(A, B) {
  const dp = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i -= 1) for (let j = B.length - 1; j >= 0; j -= 1) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const gaps = []; let gap = { gone: [], added: [] }; let i = 0; let j = 0;
  const close = () => { if (gap.gone.length || gap.added.length) gaps.push(gap); gap = { gone: [], added: [] }; };
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && A[i] === B[j]) { close(); i += 1; j += 1; } else if (j >= B.length || (i < A.length && dp[i + 1][j] >= dp[i][j + 1])) { gap.gone.push(A[i]); i += 1; } else { gap.added.push(B[j]); j += 1; }
  }
  close();
  return gaps;
}
function take(gaps, side, w) {
  for (const g of gaps) { const k = g[side].indexOf(w); if (k >= 0) { g[side].splice(k, 1); return true; } }
  return false;
}
function diff(said, corrected) {
  const A = plain(said); const B = plain(corrected);
  const gaps = align(A, B);
  // moved words: taken out in one gap, put back in another
  for (const g of gaps) for (const w of [...g.gone]) if (gaps.some((h) => h !== g && h.added.includes(w))) { g.gone.splice(g.gone.indexOf(w), 1); take(gaps.filter((h) => h !== g), 'added', w); }
  const pairs = [];
  // form pairs anywhere
  for (const g of gaps) for (const w of [...g.gone]) {
    const h = gaps.find((x) => x.added.some((y) => sameStem(w, y)));
    if (!h) continue;
    const y = h.added.find((x) => sameStem(w, x));
    g.gone.splice(g.gone.indexOf(w), 1); h.added.splice(h.added.indexOf(y), 1);
    pairs.push({ kind: 'form', from: w, to: y });
  }
  const swapped = []; let loose = 0;
  for (const g of gaps) {
    for (const w of [...g.gone]) {
      const y = g.added.find((x) => !FUNCTION.has(w) && !FUNCTION.has(x) && closeSound(w, x));
      if (!y) continue;
      g.gone.splice(g.gone.indexOf(w), 1); g.added.splice(g.added.indexOf(y), 1);
      pairs.push({ kind: 'heard', from: w, to: y });
    }
    const k = Math.min(g.gone.length, g.added.length);
    for (let x = 0; x < k; x += 1) swapped.push({ from: g.gone[x], to: g.added[x] });
    loose += Math.max(g.gone.length, g.added.length) - k;
  }
  const forms = pairs.filter((p) => p.kind === 'form').length;
  return { A, B, pairs, swapped, loose, changed: forms / 2 + (pairs.length - forms) + swapped.length + loose };
}

// verdict for one correction: { verdict: 'drop' | 'unsure' | 'keep', why }
export function judgeNoise(said, corrected) {
  const d = diff(said, corrected);
  const n = d.A.length; const m = d.B.length;
  if (!n || !m) return { verdict: 'drop', why: 'tühi' };
  const fillers = d.A.filter((w) => INTERJECTIONS.has(w)).length;
  if (n <= 3 && fillers * 2 >= n) return { verdict: 'drop', why: 'hüüatus või lühike repliik' };
  if (d.changed * 2 > Math.max(n, m)) return { verdict: 'drop', why: 'üle poole sõnadest muutus' };
  if (Math.abs(n - m) > Math.max(1, Math.round(n / 3))) return { verdict: 'drop', why: 'lause pikkus muutus liiga palju' };
  if (n <= 3 && (d.swapped.length || d.loose)) return { verdict: 'drop', why: 'lühike lõik, sõna lisati või vahetati' };
  // a grammar word for a grammar word in a long sentence (et → kui) is an ordinary repair; a content word swapped for
  // another, or a grammar word for a content word (see → selge), is a different sentence
  const bad = d.swapped.filter((s) => n <= 6 || FUNCTION.has(s.from) !== FUNCTION.has(s.to) || !FUNCTION.has(s.from));
  const content = bad.filter((s) => !FUNCTION.has(s.from) && !FUNCTION.has(s.to));
  if (bad.length && (n <= 6 || bad.length > content.length || content.length >= 2)) {
    return { verdict: 'drop', why: `sõna vahetati teise vastu (${bad.map((s) => `${s.from} → ${s.to}`).join(', ')})` };
  }
  if (content.length) return { verdict: 'unsure', why: `sõna vahetus ${content[0].from} → ${content[0].to}, kontrolli` };
  const heard = d.pairs.filter((p) => p.kind === 'heard');
  if (heard.length) return { verdict: 'unsure', why: `tõenäoliselt valesti kuuldud: ${heard.map((p) => `${p.from} → ${p.to}`).join(', ')}` };
  return { verdict: 'keep', why: '' };
}

// the size of a correction: how many words changed (each form / sound pair, swap, added or removed word = 1; a word
// that only moved = 0) and how much the length changed
export function correctionSize(said, corrected) {
  const d = diff(said, corrected);
  return { changed: d.pairs.length + d.swapped.length + d.loose, lengthDelta: Math.abs(d.A.length - d.B.length), words: d.A.length, same: d.A.join(' ') === d.B.join(' ') };
}

// a correction small and plain enough to show as „õige”: the Mac's filter keeps it without doubt (not dropped, not
// unsure), something changed (word order alone counts), at most SMALL_CHANGE words changed and the length changed by at most SMALL_LENGTH words
export const SMALL_CHANGE = 2;
export const SMALL_LENGTH = 2;
export function isSmallRepair(said, corrected) {
  if (!String(said || '').trim() || !String(corrected || '').trim()) return false;
  if (judgeNoise(said, corrected).verdict !== 'keep') return false;
  const size = correctionSize(said, corrected);
  return !size.same && size.changed <= SMALL_CHANGE && size.lengthDelta <= SMALL_LENGTH;
}
