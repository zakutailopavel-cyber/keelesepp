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

// verdict for one correction on its words: { verdict: 'drop' | 'unsure' | 'keep', why }
function judgeWords(said, corrected) {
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
  const style = styleOnly(d);
  if (style) return { verdict: 'drop', why: style };
  return { verdict: 'keep', why: '' };
}

// verdict for one correction: { verdict: 'drop' | 'unsure' | 'keep', why, corrected?, reverted? }. The rules above run
// on the model's correction first (a rewrite stays a rewrite); then a correction that repeats a word is dropped, and the
// changes that are accepted variants or meaning changes are put back (acceptedVariants): nothing left → dropped; some
// left → judged again on the cleaned correction, which the error then shows (`corrected`, `reverted`: the reasons).
function judgeNoise(said, corrected) {
  const first = judgeWords(said, corrected);
  if (first.verdict === 'drop') return first;
  const dup = duplicatedWord(plain(said), plain(corrected));
  if (dup) return { verdict: 'drop', why: `parandus kordab sõna (${dup})` };
  const v = acceptedVariants(said, corrected);
  if (!v.reverted.length) return first;
  if (v.same) return { verdict: 'drop', why: `õige variant: ${v.reverted.join('; ')}` };
  const again = judgeWords(said, v.corrected);
  return { ...again, corrected: v.corrected, reverted: v.reverted };
}

// ── style, not an error (brain check 18.12.2026, 10 B1 lessons, docs/LESSON_RECORDING.md „Aju kontroll”) ──
// The GEC model rewrites correct spoken Estonian into its favourite written form. Three kinds were counted as the
// learner's errors although the learner said nothing wrong:
//   variant — a long / short form of one word (temal → tal, nemad → nad, kõigil → kõikidel, oleksid → oleks);
//   order   — only the word order moved („Mis on tähtis teise inimese jaoks?” → „… jaoks tähtis?”, „Näiteks nad
//             võiksid…” → „Näiteks võiksid nad…”), except the verb-second inversion after a fronted adverbial, which is a
//             real B1 error („Esmaspäeval ma mängisin” → „Esmaspäeval mängisin ma”);
//   repeat  — only words taken out, and the learner had repeated a word („mida sa annad, annad seda” → „mida sa annad”):
//             a hesitation, not grammar.
const VARIANTS = [['ma', 'mina'], ['mul', 'minul'], ['mulle', 'minule'], ['sa', 'sina'], ['sul', 'sinul'], ['sulle', 'sinule'],
  ['ta', 'tema'], ['tal', 'temal'], ['talle', 'temale'], ['me', 'meie'], ['te', 'teie'], ['nad', 'nemad'], ['neil', 'nendel'],
  ['neile', 'nendele'], ['kõigil', 'kõikidel'], ['kõigile', 'kõikidele'], ['kõigi', 'kõikide'], ['kõigis', 'kõikides'],
  ['kõigist', 'kõikidest'], ['kõigega', 'kõikidega']];
const VARIANT_OF = new Map(VARIANTS.flatMap(([a, b]) => [[a, b], [b, a]]));
// the conditional's 3rd person plural: „nad oleksid” = „nad oleks” in speech (not „oleksin” → „oleks”: another person)
const isVariant = (a, b) => VARIANT_OF.get(a) === b || (a.endsWith('ksid') && b === a.slice(0, -2)) || (b.endsWith('ksid') && a === b.slice(0, -2));
// these do not make the next word a verb-second inversion: conjunctions, question words, discourse words
const NO_INVERSION = new Set(['ja', 'aga', 'ning', 'või', 'sest', 'et', 'kui', 'no', 'noh', 'nii', 'näiteks', 'nagu', 'kas', 'mis',
  'kes', 'kus', 'kuhu', 'kust', 'millal', 'miks', 'kuidas', 'mida', 'milline', 'millised', 'kelle', 'tere', 'jah', 'okei', 'vaid',
  'ehk', 'ka', 'ju']);
const PRONOUNS = new Set(['ma', 'mina', 'sa', 'sina', 'ta', 'tema', 'me', 'meie', 'te', 'teie', 'nad', 'nemad', 'see', 'need']);
const PARTICLES = new Set(['ka', 'ju', 'veel', 'juba', 'ikka', 'nüüd', 'praegu', 'küll', 'isegi', 'ainult', 'siis', 'seal', 'siin']);
// verb-second: the fronted part (one to three words, the same in both) stays, the next word is new and was further back
// (a verb moved forward): „Esmaspäeval ma mängisin” → „Esmaspäeval mängisin ma”, „Minu arvates see film on” →
// „Minu arvates on see film” (22.12.2026: a two-word front was taken for free word order and dropped)
function inversion(A, B) {
  if (A.length < 3) return false;
  // after a clause in front („Kui ilm on ilus, lapsed mängivad…” → „…, mängivad lapsed…”): a subject and
  // the verb right after it swap places, and the word before them does not make the order free (näiteks, ja, et…)
  for (let i = 1; i + 1 < A.length; i += 1) {
    const j = B.indexOf(A[i + 1]);
    if (j > 0 && B[j + 1] === A[i] && B[j - 1] === A[i - 1] && !NO_INVERSION.has(A[i - 1]) && !PRONOUNS.has(A[i + 1]) && (VERB_GROUPS.has(A[i + 1]) || (A[i + 1].length > 3 && FINITE.test(A[i + 1])))) return true;
  }
  if (A[0] !== B[0] || NO_INVERSION.has(A[0])) return false;
  let p = 1; while (p < A.length && p < B.length && A[p] === B[p]) p += 1;
  if (p > 3 || p >= A.length) return false;
  // a longer front is an adverbial only without a subject or a verb in it („Ma olen rahul sellega” is free order)
  if (p >= 2 && A.slice(0, p).some((w) => SUBJECTS.has(w) || VERB_GROUPS.has(w) || (w.length > 3 && FINITE.test(w)))) return false;
  const k = A.indexOf(B[p], p + 1);
  return k > p && !PRONOUNS.has(B[p]) && !PARTICLES.has(B[p]);
}
// the learner's hesitation: a word (or two) said twice in a row
function hasRepeat(A) {
  for (let i = 0; i + 1 < A.length; i += 1) {
    if (A[i] === A[i + 1]) return true;
    if (i + 3 < A.length && A[i] === A[i + 2] && A[i + 1] === A[i + 3]) return true;
  }
  return false;
}
function styleOnly(d) {
  const { A, B } = d;
  const noOther = !d.swapped.length && !d.loose && d.pairs.every((p) => p.kind === 'form');
  if (noOther && d.pairs.length && d.pairs.every((p) => isVariant(p.from, p.to))) return `variant (${d.pairs.map((p) => `${p.from} ~ ${p.to}`).join(', ')}), mitte viga`;
  if (!d.pairs.length && !d.swapped.length && !d.loose && A.join(' ') !== B.join(' ') && !inversion(A, B)) return 'ainult sõnajärg, mitte viga';
  if (!d.pairs.length && !d.swapped.length && d.loose && B.length < A.length && hasRepeat(A)) return 'kordus (kõhklus), mitte viga';
  return '';
}

// a short line (≤ 3 words) whose changed word is in no level vocabulary („Teedab väga.” → „Teeb väga.”, „Hobse taga.”):
// mostly misheard speech, so it is kept for the teacher but marked unsure (not counted). known(word) → true when the
// word is in the EKI level forms; without it (no didactics on the Mac) nothing changes. Brain check 18.12.2026: 5 of 6
// such errors were recogniser noise, 1 a real learner form („koeru”) — that one stays visible as „kontrolli”.
const SHORT_UNKNOWN = 3;
function unknownShort(said, corrected, known) {
  if (typeof known !== 'function') return '';
  const A = plain(said); const B = plain(corrected);
  if (A.length > SHORT_UNKNOWN) return '';
  const gone = A.filter((w) => !B.includes(w) && w.length > 2 && !known(w));
  return gone.length ? `lühike lõik, sõna pole sõnastikus (${gone.join(', ')}), kontrolli` : '';
}

// ── accepted variants and meaning changes (precision check 22.12.2026, docs/LESSON_RECORDING.md „Täpsus 2”) ──
// Three B1/A2 lessons, 183 shown errors labelled by hand: only about a third were real. Besides misheard speech the GEC
// model (and now and then a teacher's line) „corrects” Estonian that was already right, or changes what the learner
// meant. Each change of a correction (a gap between the words both sentences share) is looked at alone; these are put
// back to what the learner said:
//   appended  — words added after the learner's last word, or a trailing „ja / sest” taken out (the line was cut);
//   ega       — „ei” added after „ega” („Ega keegi tea…” is right);
//   self-fix  — a word changed into the form the learner said right next to it („puhkata, puhata”);
//   mood      — indicative ↔ conditional of one verb („ei tea” → „ei teaks”, „ei tohiks” → „ei tohi”), not in an et- / kui-
//               clause, where the conditional is the rule („et me saaksime”);
//   tense     — olema's past ↔ present, a negated past ↔ present („olin” → „olen”, „ei kirjutanud” → „ei kirjuta”);
//   modal     — one modal verb for another („ei pea tulema” → „ei tohi tulla”: a different meaning);
//   object    — a plural total object in the nominative after a finished action („Saime uued raamatud” is right);
//   cut       — the last word of a short line is a subject pronoun that starts the next clause („Ma arvan nad…”);
//   tail      — a verb added to, or the conjunction swapped in, a cut clause of at most three words at the end
//               („…, sest tihti internet.”, „…, sest kui koolis.”);
//   filler    — a discourse word taken out („Samuti esiteks võib…”, „nagu”), a hesitation („kinnis, kinnisvara”), a
//               restart („kui lund sajab, vihma sajab”) or a word said twice;
//   joined    — words only written together or apart („üllatus pidu” → „üllatuspidu”: speech has no spaces);
//   shared    — the first of two joined words without the shared ending („sõpradega või vendadega” → „sõprade või…”).
// Word order alone is handled by styleOnly (verb-second inversion stays an error). Dropped outright: a correction that
// says one word twice („sinult või sinust” → „sinust või sinust”), and a GEC fragment of ≤ 3 words without a subject
// or a finite verb when the line was already doubtful (fragmentOnly; else „kontrolli”).
const SUBJECTS = new Set(['ma', 'mina', 'sa', 'sina', 'ta', 'tema', 'me', 'meie', 'te', 'teie', 'nad', 'nemad']);
const CONJ = new Set(['ja', 'ning', 'sest', 'et', 'kui', 'aga', 'kuid', 'või', 'nagu', 'siis', 'vaid']);
const TRAILING = new Set(['ja', 'ning', 'sest', 'et', 'aga', 'või', 'kui']);
const COPULA = new Set(['on', 'oli', 'olla', 'ole', 'olema', 'olid']);
const DISCOURSE = new Set(['esiteks', 'teiseks', 'kolmandaks', 'samuti', 'lihtsalt', 'nagu', 'no', 'noh', 'ju', 'vot', 'tähendab', 'ee', 'eee', 'mm', 'okei']);
// a clause where the conditional is the rule: „et me saaksime”, „kui ma oleksin”
const MOOD_CLAUSE = new Set(['et', 'kui', 'justkui', 'nagu et']);
const OLEMA_PAST = new Set(['olin', 'olid', 'oli', 'olime', 'olite', 'olnud']);
const OLEMA_NOW = new Set(['olen', 'oled', 'on', 'oleme', 'olete', 'ole']);
const MODALS = {
  pidama: ['pean', 'pead', 'peab', 'peame', 'peate', 'peavad', 'pea', 'peaks', 'peaksin', 'peaksid', 'peaksime', 'pidi', 'pidin', 'pidid', 'pidime', 'pidanud', 'pidama'],
  tohtima: ['tohin', 'tohid', 'tohib', 'tohime', 'tohite', 'tohivad', 'tohi', 'tohiks', 'tohiksin', 'tohiksid', 'tohtis', 'tohtisin', 'tohtinud', 'tohtima'],
  võima: ['võin', 'võid', 'võib', 'võime', 'võite', 'võivad', 'võiks', 'võiksin', 'võiksid', 'võiksime', 'võis', 'võisin', 'võisid', 'võinud', 'võima'],
};
const MODAL_OF = new Map(Object.entries(MODALS).flatMap(([lemma, list]) => list.map((w) => [w, lemma])));
// a finished action: its plural total object stands in the nominative („saime uued raamatud”, „ostsin uued kingad”)
const RESULT_VERB = /^(sai|sain|said|saime|saite|ostis|ostsin|ostsid|ostsime|tegi|tegin|tegid|tegime|leidis|leidsin|leidsid|lõpetas|lõpetasin|lõpetasid|võttis|võtsin|võtsid|kirjutas|kirjutasin|tõi|tõin|tõid|pani|panin|panid|kinkis|kinkisin|valis|valisin|sõi|sõin)$/;
const PRESENT_ENDS = ['', 'n', 'd', 'b', 'me', 'te', 'vad'];
// indicative ↔ conditional of one verb: „tea” ~ „teaks”, „peab” ~ „peaks”, „saame” ~ „saaksime”, „on” ~ „oleks”
function moodPair(a, b) {
  const one = (cond, now) => {
    const m = /^(.+?)ks(in|id|ime|ite)?$/.exec(cond);
    return Boolean(m) && PRESENT_ENDS.some((end) => `${m[1]}${end}` === now);
  };
  return one(a, b) || one(b, a) || (a === 'on' && /^oleks/.test(b)) || (b === 'on' && /^oleks/.test(a));
}
const isPast = (w) => /(nud|tud|dud)$/.test(w);
// the word right before index i that opens the clause (a conjunction), '' when none
function clauseStart(words, i) {
  for (let k = i - 1; k >= 0; k -= 1) if (CONJ.has(words[k])) return words[k];
  return '';
}
// „X või X”, „X ja X” in the correction that the learner did not say („sinult või sinust” → „sinust või sinust”)
function duplicatedWord(A, B) {
  const count = (W, w) => W.filter((x, i) => x === w && (W[i + 1] === 'või' || W[i + 1] === 'ja' || W[i + 1] === 'ning') && W[i + 2] === w).length;
  const found = B.find((w, i) => (B[i + 1] === 'või' || B[i + 1] === 'ja' || B[i + 1] === 'ning') && B[i + 2] === w && count(B, w) > count(A, w));
  return found ? `${found} ${B[B.indexOf(found) + 1]} ${found}` : '';
}
// the words as written and their plain key („e-kiri” → „ekiri”; a token of only punctuation is left out)
const tokens = (s) => String(s || '').trim().split(/\s+/).map((surface) => ({ surface, key: plain(surface).join('') })).filter((t) => t.key);
// the gaps between the words both sentences share, in order: { a: [from, to), b: [from, to), last }
function gapsOf(A, B) {
  const dp = Array.from({ length: A.length + 1 }, () => new Array(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i -= 1) for (let j = B.length - 1; j >= 0; j -= 1) dp[i][j] = A[i] === B[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = []; let i = 0; let j = 0; let gap = null;
  const close = () => { if (gap) out.push(gap); gap = null; };
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && A[i] === B[j]) { close(); out.push({ same: true, a: [i, i + 1], b: [j, j + 1] }); i += 1; j += 1; continue; }
    gap = gap || { a: [i, i], b: [j, j] };
    if (j >= B.length || (i < A.length && dp[i + 1][j] >= dp[i][j + 1])) { i += 1; gap.a[1] = i; } else { j += 1; gap.b[1] = j; }
  }
  close();
  return out;
}
// why one change goes back to what the learner said ('' = it stays). gone / added: the words of the change that did not
// only move (a moved word is judged by styleOnly); at: the change's place in A
function revertReason({ gone, added, at, end, goneAll = [] }, A, isLast) {
  if (!gone.length && !added.length) return '';
  // words only joined or split („linna lähedal” → „linnalähedal”, „üllatus pidu” → „üllatuspidu”): speech has no spaces
  if (gone.length && added.length && gone.join('') === added.join('')) return 'kokku- / lahkukirjutus (kõnes ei kuule)';
  // added at the end, and not another form of a word taken out elsewhere („reeglid siin olla” → „olla siin reegleid”)
  const elsewhere = (x) => goneAll.some((w) => sameStem(w, x) || closeSound(w, x));
  if (isLast && !gone.length && added.length && !added.some(elsewhere)) return 'lõppu lisatud sõna (lause jäi pooleli)';
  if (isLast && !added.length && gone.every((w) => TRAILING.has(w))) return 'lõpu sidesõna (lause jäi pooleli)';
  if (!gone.length && added.length === 1 && added[0] === 'ei' && A.slice(0, at).includes('ega')) return 'ega + tegusõna ilma „ei”-ta on õige';
  const modalsGone = new Set(gone.map((w) => MODAL_OF.get(w)).filter(Boolean));
  const modalsAdded = new Set(added.map((w) => MODAL_OF.get(w)).filter(Boolean));
  if (modalsGone.size && modalsAdded.size && ![...modalsAdded].some((m) => modalsGone.has(m))) return 'modaalverb vahetati (tähendus muutus)';
  // the last clause, when it is short and cut: from the last conjunction to the end
  let tail = -1; for (let k = A.length - 1; k >= 0; k -= 1) if (CONJ.has(A[k])) { tail = k; break; }
  const shortTail = tail >= 0 && A.length - tail <= 3 && at >= tail;
  if (shortTail && !gone.length && added.every((w) => COPULA.has(w))) return 'pooleli kõrvallause (tegusõna lisatud)';
  if (shortTail && gone.length === 1 && added.length === 1 && at === tail && CONJ.has(added[0])) return 'pooleli kõrvallause (sidesõna vahetati)';
  if (!added.length && gone.every((w) => DISCOURSE.has(w))) return 'täitesõna (stiil)';
  // the learner's own try next to it: „kinnis, kinnisvara”, „puhkata, puhata”, „sõbrad, sõpradele”
  const near = [A[at - 1], A[end]].filter(Boolean);
  const tryOf = (w) => near.some((x) => x !== w && (sameStem(w, x) || closeSound(w, x) || (w.length >= 3 && x.startsWith(w))));
  if (!added.length && gone.every(tryOf)) return 'õpilase enda parandus / kõhklus';
  if (!gone.length && added.every((x) => near.includes(x))) return 'kordus (õpilase enda parandus)';
  // a restart: the words taken out are said again right before or after („kui lund sajab, vihma sajab”, „see on väga,
  // see on väga hea”)
  if (!added.length && gone.length <= 3 && (gone.every((w) => A.slice(Math.max(0, at - 4), at).includes(w)) || A.slice(end, end + 2).includes(gone[gone.length - 1]))) return 'kordus (uus algus)';
  if (gone.length !== 1 || added.length !== 1) return '';
  const w = gone[0]; const x = added[0];
  if (near.includes(x)) return 'õpilane parandas ise';
  // the first of two joined words may drop the ending („sõpradega või vendadega” = „sõprade või vendadega”)
  const shortened = (long, short) => ['ga', 'ta', 'na', 'ni', 'ks'].find((end) => long === `${short}${end}`);
  const end2 = shortened(w, x) || shortened(x, w);
  if (end2 && ['ja', 'või', 'ning'].includes(A[at + 1]) && String(A[at + 2] || '').endsWith(end2)) return 'ühine lõpp: mõlemad kujud on õiged';
  if (moodPair(w, x) && !MOOD_CLAUSE.has(clauseStart(A, at))) return 'kindel / tingiv kõneviis: kõneleja valik';
  if ((OLEMA_PAST.has(w) && OLEMA_NOW.has(x)) || (OLEMA_NOW.has(w) && OLEMA_PAST.has(x))) return 'ajavorm muutus (tähendus)';
  if (A[at - 1] === 'ei' && sameStem(w, x) && isPast(w) !== isPast(x)) return 'ajavorm muutus (tähendus)';
  if (w.endsWith('d') && sameStem(w, x) && /(id|e|i|u)$/.test(x) && A.slice(Math.max(0, at - 3), at).some((y) => RESULT_VERB.test(y))) return 'täissihitis mitmuse nimetavas on õige';
  if (end === A.length && A.length <= 4 && SUBJECTS.has(w)) return 'lause jäi pooleli (asesõna alustab uut lauset)';
  return '';
}
// the correction with the accepted variants put back: { corrected, reverted: [reasons], same: nothing left changed }
function acceptedVariants(said, corrected) {
  const a = tokens(said); const b = tokens(corrected);
  const A = a.map((t) => t.key); const B = b.map((t) => t.key);
  const parts = gapsOf(A, B);
  const gaps = parts.filter((p) => !p.same);
  // a word taken out in one gap and put back in another only moved: it stays where the correction put it
  const goneAll = gaps.flatMap((g) => A.slice(...g.a)); const addedAll = gaps.flatMap((g) => B.slice(...g.b));
  const moved = new Set(goneAll.filter((w) => addedAll.includes(w)));
  const lastSame = parts.map((p) => p.same).lastIndexOf(true);
  const reverted = []; const out = [];
  const put = (t, from) => {
    // a word in the middle keeps the learner's small letter („Kinnis, kinnisvara” — not „Kinnis, Kinnisvara”)
    const lower = out.length && from && /^\p{Ll}/u.test(from.surface);
    out.push(lower ? t.surface.charAt(0).toLocaleLowerCase('et') + t.surface.slice(1) : t.surface);
  };
  parts.forEach((p, k) => {
    if (p.same) { put(b[p.b[0]], a[p.a[0]]); return; }
    const goneT = a.slice(...p.a); const addedT = b.slice(...p.b);
    const gone = goneT.filter((t) => !moved.has(t.key)); const added = addedT.filter((t) => !moved.has(t.key));
    // with moved words in the change only a pure addition or a pure taking out can be put back
    const mixed = gone.length !== goneT.length || added.length !== addedT.length;
    const why = mixed && gone.length && added.length ? '' : revertReason({ gone: gone.map((t) => t.key), added: added.map((t) => t.key), at: p.a[0], end: p.a[1], goneAll }, A, k > lastSame);
    if (!why) { addedT.forEach((t) => put(t)); return; }
    reverted.push(why);
    if (!mixed) { goneT.forEach((t) => put(t)); return; }
    // the moved words stay as corrected, the added ones go, the taken-out ones come back first
    gone.forEach((t) => put(t)); addedT.filter((t) => moved.has(t.key)).forEach((t) => put(t));
  });
  if (!reverted.length) return { corrected, reverted, same: false };
  // the correction's end mark may now stand inside (a word put back after it): only the last word keeps one
  let text = out.map((w, i) => (i < out.length - 1 ? w.replace(/[.!?…]+$/, '') : w)).join(' ').replace(/[,;:]+$/, '');
  const end = (String(corrected).trim().match(/[.!?…]+$/) || String(said).trim().match(/[.!?…]+$/) || [''])[0];
  if (end && !/[.!?…]$/.test(text)) text += end;
  if (/^\p{Lu}/u.test(String(corrected).trim())) text = text.charAt(0).toLocaleUpperCase('et') + text.slice(1);
  return { corrected: text, reverted: [...new Set(reverted)], same: plain(text).join(' ') === plain(said).join(' ') };
}

// a GEC correction of a line of at most three words without a subject pronoun and without a finite verb („Pildistada
// metsas.”, „Korra päev.”, „Aja puudust.”): a piece of a sentence, the context that decides the form is missing.
// Already doubtful (misheard words) → dropped; else kept for the teacher as unsure. A short clause („Õpilane puudub
// tunnist.”, „Teiseks lapsed mängisid.”) is judged as before.
const FINITE = /(b|vad|sin|sid|ksin|ksid|ks|nud|tud|takse|sime|site)$/;
const VERB_GROUPS = new Set(GROUPS.slice(15).flat());
function fragmentOnly(said) {
  const A = plain(said);
  return A.length <= SHORT_UNKNOWN && !A.some((w) => SUBJECTS.has(w) || w === 'see' || w === 'need' || VERB_GROUPS.has(w) || (w.length > 3 && FINITE.test(w)));
}

// all corrections of a lesson (GEC and the teacher's recasts): { errors, noise: { checked, dropped, marked, trimmed } }.
// A kept error whose correction had accepted variants put back shows the cleaned correction (`corrected`, `kind` made
// again by kindOf) and the reasons in `reverted`.
function gecNoise(errors = [], { known = null, kindOf = null } = {}) {
  const list = Array.isArray(errors) ? errors : [];
  const out = []; const dropped = []; let marked = 0; let checked = 0; let trimmed = 0;
  const seen = new Set();
  const kind = typeof kindOf === 'function' ? kindOf : require('./analysis').errorKind;
  for (const e0 of list) {
    if (!e0 || !e0.said || !e0.corrected) { out.push(e0); continue; }
    // one line that repeats a sentence („Muuseumis on kaks püssi näitust. Muuseumis on kaks püssi näitust.”) is one error
    const key = `${e0.startMs}|${e0.said}|${e0.corrected}`;
    if (seen.has(key)) continue;
    seen.add(key);
    checked += 1;
    const v = judgeNoise(e0.said, e0.corrected);
    if (v.verdict === 'drop') { dropped.push({ said: e0.said, corrected: e0.corrected, source: e0.source || 'gec', why: v.why }); continue; }
    let e = e0;
    if (v.corrected && v.corrected !== e0.corrected) { e = { ...e0, corrected: v.corrected, kind: kind(e0.said, v.corrected), reverted: v.reverted }; trimmed += 1; }
    // a GEC fragment without a subject: misheard as well → out; else „kontrolli”
    const fragment = e.source !== 'teacher' && fragmentOnly(e.said);
    if (fragment && e.unsure === true) { dropped.push({ said: e0.said, corrected: e0.corrected, source: 'gec', why: 'lühike lõik ilma aluseta, tuvastus ebakindel' }); continue; }
    const unknown = v.verdict === 'keep' ? unknownShort(e.said, e.corrected, known) || (fragment ? 'lühike lõik ilma aluseta, kontrolli' : '') : '';
    if (v.verdict === 'unsure' || unknown) {
      out.push(e.unsure ? e : { ...e, unsure: true, guard: e.guard || v.why || unknown });
      marked += 1; continue;
    }
    out.push(e);
  }
  return { errors: out, noise: { checked, dropped, marked, trimmed } };
}

module.exports = { gecNoise, judgeNoise, judgeWords, acceptedVariants, duplicatedWord, moodPair, fragmentOnly, sameStem, closeSound, styleOnly, isVariant, inversion };
