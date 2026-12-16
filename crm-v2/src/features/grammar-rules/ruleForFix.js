// Which grammar rule explains a correction (owner 2026-12-07): the TartuNLP model (homework text analysis, lesson
// recordings) and the teacher give pairs „said → corrected”; this picks the catalogue rule whose card + scheme shows the
// learner why. No model, no network: it looks only at what changed (an ending, -ma/-da, a comma, ei + nud …).
// A pair it cannot read (a different word, several changes of different kinds) gets no rule — better none than a wrong
// one. The teacher may pick another rule in the review; the learner's „Minu vead” asks the same function.
import { ruleById } from './rules.js';

const lower = (s) => String(s || '').toLocaleLowerCase('et').normalize('NFC');
const words = (s) => lower(s).replace(/[.!?;:…"„“”«»()]+/g, ' ').replace(/,/g, ' , ').split(/\s+/).filter(Boolean);
const plain = (list) => list.filter((w) => w !== ',');

// the longest common start of two words
function stemOf(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i += 1;
  return i;
}
// two forms of one word: a shared start of 3+ letters (or 2 for short words), or a known irregular pair
const IRREGULAR = [['läksin', 'läinud'], ['läks', 'läinud'], ['läksid', 'läinud'], ['lähen', 'läinud'], ['mina', 'mulle'], ['ma', 'mulle'], ['sina', 'sulle'], ['sa', 'sulle']];
function sameWord(a, b) {
  if (a === b) return false;
  if (IRREGULAR.some(([x, y]) => (a === x && b === y) || (a === y && b === x))) return true;
  const n = stemOf(a, b);
  return n >= 3 || (n >= 2 && Math.min(a.length, b.length) <= 4);
}

// the corrected word keeps the said word's base and only adds or swaps an ending of `end` letters (+1 for a stem vowel)
const CASE_END = /(sse|st|s|le|lt|l|ga|ta|ni|na|ks)$/;
// a case swap keeps the word's base: the said form is the start of the corrected one (Tartu → Tartus, poe → poest),
// or one case ending replaces another on the same base (Aafrikasse → Aafrikas, riigil → riigis). „tähtega → tähtis”,
// „päris → päriselt”, „töötada → töötas” are other words or forms, not a case (prod check of lesson errors 2026-12-16)
const intact = (from, to, end, vowel = 1) => (to.startsWith(from) && to.length - from.length <= end + vowel) || (CASE_END.test(from) && stemOf(from, to) >= to.length - end);
// the changed word pairs (said → corrected) by position in a word diff (LCS)
function changes(said, corrected) {
  const a = plain(words(said));
  const b = plain(words(corrected));
  const m = a.length; const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i -= 1) for (let j = n - 1; j >= 0; j -= 1) dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const del = []; const ins = [];
  let i = 0; let j = 0;
  while (i < m || j < n) {
    if (i < m && j < n && a[i] === b[j]) { i += 1; j += 1; } else if (j < n && (i >= m || dp[i][j + 1] >= dp[i + 1][j])) { ins.push({ w: b[j], at: j }); j += 1; } else { del.push({ w: a[i], at: i }); i += 1; }
  }
  const pairs = [];
  const usedIns = new Set();
  for (const d of del) {
    const k = ins.findIndex((x, index) => !usedIns.has(index) && sameWord(d.w, x.w));
    if (k >= 0) { usedIns.add(k); pairs.push({ from: d.w, to: ins[k].w, at: ins[k].at }); }
  }
  return { a, b, del: del.map((d) => d.w), ins: ins.map((x) => x.w), pairs, freeDel: del.filter((d) => !pairs.some((p) => p.from === d.w)).map((d) => d.w), freeIns: ins.filter((_, index) => !usedIns.has(index)).map((x) => x.w) };
}

const NUMBERS = /^(kaks|kolm|neli|viis|kuus|seitse|kaheksa|üheksa|kümme|\d+|mitu|mitme)$/;
const QUANTITY = /^(kilo|liiter|liitri|tass|tassi|pudel|pudeli|klaas|klaasi|palju|vähe|natuke|tükk|tükki|pakk|paki|purk|purgi|osa)$/;
const QUESTION = /^(kus|kuhu|kust|millal|miks|kuidas|kes|mis|mida|mille|kelle|mitu|kas)$/;
const MA_VERBS = /^(hakka|hakkan|hakkad|hakkab|hakkame|hakkate|hakkavad|hakkasin|hakkas|pea|pean|pead|peab|peame|peate|peavad|pidin|pidi|lähe|lähen|lähed|läheb|läheme|lähete|lähevad|läksin|läks|tule|tulen|tuled|tuleb|tuleme|tulete|tulevad|tulin|tuli|mine|minge)$/;
const MODALS = /^(saan|saad|saab|saame|saate|saavad|võin|võid|võib|võime|võite|võivad|tohin|tohid|tohib|tohime|tohite|tohivad|pean|pead|peab|peame|peate|peavad|ei)$/;
const PERSON_END = /(n|d|b|me|te|vad)$/;
const PRONOUN = /^(ma|mina|sa|sina|ta|tema|me|meie|te|teie|nad|nemad)$/;

const ids = { match: ([id]) => ruleById(id) };

/** The catalogue rule for one correction, or null. `said` and `corrected` are sentences or short stretches. */
export function ruleForFix(said, corrected) {
  const s = String(said || '').trim();
  const c = String(corrected || '').trim();
  if (!s || !c || lower(s) === lower(c)) return null;
  const all = words(s); const allC = words(c);
  const commasS = all.filter((w) => w === ',').length; const commasC = allC.filter((w) => w === ',').length;
  const { a, b, pairs, freeDel, freeIns } = changes(s, c);

  // only a comma moved: which word follows the comma tells the rule
  if (a.join(' ') === b.join(' ')) {
    if (commasS === commasC) return null;
    const list = commasC > commasS ? allC : all;
    const after = list.map((w, i) => (w === ',' ? list[i + 1] : null)).filter(Boolean);
    if (after.some((w) => w === 'kui')) return ids.match(['kui-siis']);
    if (after.some((w) => /^(kes|mis|mida|mille|kelle|kellega|millega|kus|kuhu|kust)$/.test(w))) return ids.match(['relatiivlaused']);
    return ids.match(['liitlause-koma']);
  }
  // the same words in another order
  if (a.length === b.length && [...a].sort().join(' ') === [...b].sort().join(' ')) return ids.match(['sonajarg']);
  // „kas” with a question word, or a missing „kas”
  if ((freeDel.includes('kas') || freeIns.includes('kas')) && !pairs.length) return ids.match(['kusisonad']);
  if (freeDel.length || freeIns.length) {
    // a word added or dropped next to the forms: only „ei” / „oli” / „on” are grammar, anything else is vocabulary
    const extra = [...freeDel, ...freeIns].filter((w) => !/^(ei|oli|olid|olin|on|olen|oled|oleme|olete|olevat|ära|ärge)$/.test(w));
    if (extra.length) return null;
  }
  if (!pairs.length && !freeDel.length && !freeIns.length) return null;

  const prevWord = (p) => b[p.at - 1] || '';
  const hasB = (re) => b.some((w) => re.test(w));
  const hasA = (re) => a.some((w) => re.test(w));
  const results = pairs.map((p) => {
    const { from, to } = p;
    const before = prevWord(p);
    if (/vat$/.test(to) || /vat$/.test(from) || before === 'olevat') return 'kaudne-kone';
    if (before === 'ei' && /(nud|nd)$/.test(to)) return 'eitus-minevikus';
    if (before === 'ei' && PERSON_END.test(from) && !PERSON_END.test(to)) return 'olema-olevik-eitus';
    if (/^(ära|ärge)$/.test(before) || /(ge|ke)!?$/.test(to) && /^ärge$/.test(before)) return 'kaskiv-koneviis';
    if (/(mas|mast|maks|mata)$/.test(to) && !/(mas|mast|maks|mata)$/.test(from)) return 'ma-tegevusnime-vormid';
    if (/ma$/.test(to) && /(da|ta|la|na|ra|a)$/.test(from) && !/ma$/.test(from)) {
      if (MODALS.test(before)) return 'modaalverbid';
      return MA_VERBS.test(before) ? 'tahan-hakkan' : 'ma-da-tegevusnimi';
    }
    if (/(da|ta|la|na|ra)$/.test(to) && /ma$/.test(from)) return /^(tahan|tahad|tahab|oskan|oskad|oskab|meeldib)$/.test(before) ? 'tahan-hakkan' : MODALS.test(before) ? 'modaalverbid' : 'ma-da-tegevusnimi';
    if (/ks(in|id|ime|ite|ivad)?$/.test(to) && !/ks/.test(from)) return /^(kas|palun)$/.test(b[0]) || /^taha/.test(to) ? 'viisakas-palve' : 'tingiv-koneviis';
    if (/ks(in|id|ime|ite|ivad)?$/.test(from) && !/ks/.test(to)) return 'tingiv-koneviis';
    const capital = p.at > 0 && /^[A-ZÕÄÖÜ]/.test(String(corrected).split(/\s+/).find((w) => lower(w).replace(/[.,!?]/g, '') === to) || '');
    if (capital && /(s|st|sse|le|l|lt)$/.test(to)) return 'kohanimed';
    if (/^mulle|^sulle|^talle|^meile|^teile|^neile/.test(to) || (hasB(/^meeldi/) && /^meeldi/.test(before))) return 'meeldima';
    if (/(takse|akse|ti|di|tud|dud)$/.test(to) && !/(takse|akse|tud|dud)$/.test(from) && /(s|sid|is)$/.test(from)) return 'umbisikuline';
    if (/(nud|nd)$/.test(to) && /^(oli|olid|olin)$/.test(before)) return 'enneminevik';
    if (/(nud|nd)$/.test(to) && /^(on|olen|oled|oleme|olete)$/.test(before)) return 'taisminevik';
    if ((/(sin|sid|sime|site)$/.test(to) && /(n|d|me|te)$/.test(from)) || (/s$/.test(to) && /b$/.test(from))) return 'lihtminevik';
    if ((NUMBERS.test(before) || QUANTITY.test(before)) && !/ga$/.test(to)) return 'osastav-kogused';
    // the object of a negative sentence: a noun after „ei …” (not the verb right after „ei”, not a case ending)
    if (hasA(/^ei$/) && hasB(/^ei$/) && before !== 'ei' && !/(s|st|sse|le|l|lt|ga|ta|ni|na|ks)$/.test(to)) return 'sihitis';
    // a case ending only when the word's base stays (Tartu → Tartus, kooli → koolis); „tähtega → tähtis”, „päris →
    // päriselt” are other words, not a case (prod check of lesson errors 2026-12-16)
    if (/(sse)$/.test(to) && intact(from, to, 3)) return 'kohakaanded-sees';
    if (/(le|lt)$/.test(to) && !/(le|lt)$/.test(from) && intact(from, to, 2, 0)) return 'kohakaanded-peal';
    // not a partitive that only adds -a („aeg → aega”)
    if (/(ga|ta)$/.test(to) && !/(ga|ta)$/.test(from) && to !== `${from}a`) return 'ilmautlev-kaasautlev';
    if (/(na|ks)$/.test(to) && /^(töötab|töötan|töötad|sai|saab|saan|on|olin|oli|elasin)$/.test(before)) return 'olev-saav';
    if (/(s|st)$/.test(to) && !/(s|st)$/.test(from) && intact(from, to, /st$/.test(to) ? 2 : 1)) return 'kohakaanded';
    // a person ending only with a person word in the sentence (sa saad, nad kasvavad): a plural or partitive noun
    // ending in -d / -id („probleemid”, „kodutöid”) and a participle („suunatud”) are not a verb's person
    if (PERSON_END.test(to) && PERSON_END.test(from) && stemOf(from, to) >= 3 && !/(id|tud|dud|nud)$/.test(to)
      && b.some((w) => PRONOUN.test(w))) return 'poorded';
    return null;
  });
  // agreement: two neighbouring words corrected to the same ending
  if (pairs.length === 2 && Math.abs(pairs[0].at - pairs[1].at) === 1) {
    const e0 = pairs[0].to.slice(-2); const e1 = pairs[1].to.slice(-2);
    if (e0 === e1 && results.every((r) => !r || /kohakaanded|ilmautlev|olev-saav/.test(r))) return ids.match(['uhildumine']);
  }
  const found = results.find(Boolean);
  return found ? ruleById(found) : null;
}
