'use strict';
// Noise filter for the learner's corrections (owner 2026-12-11): a correction goes into the lesson report („raske”,
// the topics and their „— N раз”) only when it looks like a real small repair of what the learner said. The speech
// recogniser mishears, and then both the GEC model and the teacher-recast matcher produce „corrections” that are a
// different sentence: „No nii et aitäh.” → „Ida, nii et.”, „Olukord, millega kokku puutun.” → „Olukord, millega tegeles
// taga.”, „Enne vaid.” → „Vaatame järgmist.” (the teacher's next line taken as a recast). No model, no network: only
// the words of the two sentences are compared.
//
// The changed words are paired up (word order alone is not a change):
//   form   — the same word in another form (keskusse → keskusesse, head → hea, parkis → pargis), or a known pair of
//            forms / classic learner swap (seda → see, mina → ma, saad → võid, kus → kui, koju → kodus);
//   heard  — a word close in sound (uja → tuju, leiki → lehti): most likely misheard, kept but marked unsure;
//   other  — a word swapped for an unrelated one (kokku → tegeles), or a word added / taken out.
// Rules, in order (the first that fits drops the correction):
//   1. interjection: at most 3 words, at least half of them fillers („no nii”, „okei”, „enne vaid”, „tundsi ja”);
//   2. rewrite: more than half of the words changed (form pairs count as changes too);
//   3. length: the correction adds or takes out more than a third of the words (at least 2);
//   4. fragment: at most 3 words and something other than a form / sound change („Ma tahan.” → „Ma tahan minna…”);
//   5. swap: an unrelated word swapped in a sentence of at most 6 words, two such swaps, or a swap that touches a
//      function word (see → sest, see → selge, et → on);
// A long sentence with one unrelated content-word swap, or with a „heard” pair, is kept with unsure: true (the CRM
// shows „kontrolli salvestisest” and keeps it out of homework, Harjuta and the pet). Dropped ones are returned for
// checking (analysis.noise.dropped), never counted.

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
function judgeNoise(said, corrected) {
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

// all corrections of a lesson (GEC and the teacher's recasts): { errors, noise: { checked, dropped, marked } }
function gecNoise(errors = []) {
  const list = Array.isArray(errors) ? errors : [];
  const out = []; const dropped = []; let marked = 0; let checked = 0;
  for (const e of list) {
    if (!e || !e.said || !e.corrected) { out.push(e); continue; }
    checked += 1;
    const v = judgeNoise(e.said, e.corrected);
    if (v.verdict === 'drop') { dropped.push({ said: e.said, corrected: e.corrected, source: e.source || 'gec', why: v.why }); continue; }
    if (v.verdict === 'unsure') {
      out.push(e.unsure ? e : { ...e, unsure: true, guard: e.guard || v.why });
      marked += 1; continue;
    }
    out.push(e);
  }
  return { errors: out, noise: { checked, dropped, marked } };
}

module.exports = { gecNoise, judgeNoise, sameStem, closeSound };
