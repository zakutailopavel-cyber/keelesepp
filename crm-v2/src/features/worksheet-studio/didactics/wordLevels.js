// The level checker of a text (docs/WORKSHEET_STUDIO_V1.md „Sõnade tase”): the EKI etLex level (A1–C1, CC BY) of every
// word and multi-word verb, with its base form and position, the sentence lengths, LIX and a verdict against the sheet's
// level. Pure functions over loaded data (levelVocabulary.js): nothing is sent anywhere, it runs in the browser.
//
// Multi-word verbs (ühendverbid „aru saama”, väljendverbid „proovile panema”, didactics/phrasalVerbs.json) are one unit
// with their own level and meaning, also when separated and inflected: „Ma saan sellega hakkama”, „Ta paneb ennast
// proovile”, „Nad said omavahel hästi läbi”. The fixed part must stand as it is („hakkama”, „proovile”, „kõrva taha”);
// the verb may be in any form and anywhere in the same clause (between , ; : and the sentence end), at most 8 words away.
//
// The result is a sign for the teacher, never a block (owner 2026-12-21): it never stops Salvesta / Avalda.
import { LEVELS, levelKey } from './levels.js';
import { FORM_LEVELS, VOCABULARY_FOR, wordLevel } from './levelVocabulary.js';

const RANK = Object.fromEntries(FORM_LEVELS.map((level, i) => [level, i]));
const lower = (value) => String(value || '').toLocaleLowerCase('et');
const MAX_VERB_DISTANCE = 8;

// Level policy of a sheet (owner 2026-12-21, may change): the levels it may use without a word; above the course
// ceiling (B2 and C1 in the A2→B1 course) is a warning that lists the words; one step above an early A2 sheet (B1 words
// there) is a soft advice. C1 sheets have no ceiling.
export function levelPolicy(sheetLevel) {
  const key = levelKey(sheetLevel);
  const allowed = VOCABULARY_FOR[key] || VOCABULARY_FOR.A2;
  const top = allowed[allowed.length - 1];
  // A1 / A2 sheets: one level up is advice (A2 → B1 is the course's own target), beyond it a warning
  const advice = ['A1', 'A2', 'A2+'].includes(key) ? FORM_LEVELS[RANK[top] + 1] : null;
  return { key, label: LEVELS[key]?.label || key, allowed, top, advice, ceiling: advice || top };
}

// what a found level means on this sheet: 'ok' | 'target' (the sheet's own top level) | 'advice' | 'above' | 'unknown'
export function levelVerdict(level, policy) {
  if (!level) return 'unknown';
  if (level === policy.top && policy.top !== 'A1') return 'target';
  if (policy.allowed.includes(level)) return 'ok';
  if (level === policy.advice) return 'advice';
  return 'above';
}

// ── data ──
// phrasalVerbs.json → { units: [{ lemma, level, parts, verb, src, et, ru, simpler }], byFirst: Map, verbs: Map }
export function preparePhrasal(json) {
  if (!json) return null;
  if (json.byFirst) return json;
  const cols = json.columns || ['lemma', 'level', 'pos', 'src', 'et', 'ru', 'simpler'];
  const units = (json.units || []).map((row) => Object.fromEntries(cols.map((c, i) => [c, row[i]])))
    .map((u) => {
      const words = String(u.lemma).split(/\s+/);
      const isVerb = u.pos === 'V';
      return { ...u, parts: isVerb ? words.slice(0, -1) : words, verb: isVerb ? words[words.length - 1] : null };
    });
  const byFirst = new Map();
  units.forEach((u) => { const k = lower(u.parts[0]); if (!byFirst.has(k)) byFirst.set(k, []); byFirst.get(k).push(u); });
  // longer fixed parts first („kõrva taha panema” before a two-word unit on „kõrva”)
  byFirst.forEach((list) => list.sort((a, b) => b.parts.length - a.parts.length));
  const verbs = new Map(Object.entries(json.verbs || {}).map(([verb, forms]) => [verb, new Set(String(forms).split(' '))]));
  return { units, byFirst, verbs };
}

// levelForms.<L>.json forms + levelBase.<L>.json → Map form → lemma
export function prepareBase(formsText, baseJson) {
  const forms = String(formsText || '').split('\n');
  const lemmas = String(baseJson?.lemmas || '').split('\n');
  const index = String(baseJson?.index || '').split(',');
  const map = new Map();
  forms.forEach((form, i) => { const k = index[i]; if (k) map.set(form, lemmas[parseInt(k, 36)]); });
  return map;
}

// the level and base form of one word: { level, base } (base = the word itself when it is not known)
export function lookupWord(word, lex) {
  const w = lower(word);
  const level = wordLevel(w, lex?.forms);
  let base = null;
  if (level && lex?.bases?.[level]) base = lex.bases[level].get(w) || null;
  if (!base && level) {
    const mine = /^(.{2,})mi(ne|se|st|sel|sele|selt|ses|sesse|sest|seks|seni|sena|seta|sega|sed|ste|si|sid|sile|sil|silt|sis|sisse|sist|siks)$/.exec(w);
    if (mine && lex.forms[level]?.has(`${mine[1]}ma`)) base = `${mine[1]}ma`;
  }
  return { level, base: base || w };
}

// ── text ──
// words with their place: { text, lower, start, end, sentence, clause, first }
export function tokenize(text) {
  const s = String(text || '');
  const out = [];
  let sentence = 0;
  let clause = 0;
  let first = true;
  const re = /(\p{L}[\p{L}\p{M}’'-]*\p{L}|\p{L})|(\d[\d.,:]*)|([.!?…]+|\n+)|([,;:()–—"„“”])/gu;
  let m;
  while ((m = re.exec(s))) {
    if (m[3]) { if (!first) { sentence += 1; clause += 1; } first = true; continue; }
    if (m[4]) { clause += 1; continue; }
    out.push({ text: m[0], lower: lower(m[0]), start: m.index, end: m.index + m[0].length, sentence, clause, first, number: Boolean(m[2]) });
    first = false;
  }
  return out;
}

// the multi-word units of a token list: [{ unit, tokens: [i…] }], each token in at most one unit
export function findUnits(tokens, phrasal) {
  if (!phrasal) return [];
  const used = new Set();
  const found = [];
  tokens.forEach((t, i) => {
    if (used.has(i) || t.number) return;
    const candidates = phrasal.byFirst.get(t.lower);
    if (!candidates) return;
    for (const unit of candidates) {
      // the fixed part, word by word, as it is written
      const partIdx = unit.parts.map((_, k) => i + k);
      if (!partIdx.every((j, k) => tokens[j] && !used.has(j) && tokens[j].lower === lower(unit.parts[k]) && tokens[j].clause === t.clause)) continue;
      if (!unit.verb) { partIdx.forEach((j) => used.add(j)); found.push({ unit, tokens: partIdx }); break; }
      // „Ära mine!” — a clause-initial „ära” right before its verb is the negative imperative, not „ära minema”
      // (unless a second „ära” follows: „Ära mine ära!”)
      const forms = phrasal.verbs.get(unit.verb);
      if (!forms) continue;
      let best = -1;
      tokens.forEach((v, j) => {
        if (used.has(j) || partIdx.includes(j) || v.clause !== t.clause || !forms.has(v.lower)) return;
        if (Math.abs(j - i) > MAX_VERB_DISTANCE) return;
        if (best < 0 || Math.abs(j - i) < Math.abs(best - i)) best = j;
      });
      if (best < 0) continue;
      if (t.lower === 'ära' || t.lower === 'ärge') {
        const negation = best === i + 1 && (i === 0 || tokens[i - 1].clause !== t.clause)
          && !tokens.some((x, j) => j > best && x.clause === t.clause && x.lower === 'ära');
        if (negation) continue;
      }
      [...partIdx, best].forEach((j) => used.add(j));
      found.push({ unit, tokens: [...partIdx, best].sort((a, b) => a - b) });
      break;
    }
  });
  return found;
}

const isSkipped = (t) => t.number || t.text.includes('-') || t.text.length <= 2;

// Lesson words („Tunni sõnad” boxes of the sheet) and words the teacher marked „Jäta lubatuks” (meta.allowedWords)
// → a matcher: an item is free when its base form or text is listed, or (for a word the lists do not know) it starts
// with the stem of a listed word of 5+ letters („vestluskaaslasega” ← „vestluskaaslane”).
export function freeWordsMatcher(words = []) {
  const set = new Set(words.map((w) => lower(String(w).split(/\s+[—–-]\s+/)[0]).trim()).filter(Boolean));
  const stems = [...set].filter((w) => w.length >= 5 && !w.includes(' ')).map((w) => w.slice(0, w.length - 2));
  return (item) => {
    if (set.has(lower(item.base)) || set.has(lower(item.text))) return true;
    if (item.kind === 'unit') return false;
    return !item.level && stems.some((stem) => lower(item.text).startsWith(stem));
  };
}

// The whole analysis of one text. `lex` = { forms, bases?, phrasal? } (levelVocabulary.js loadLevelLexicon);
// `level` = the sheet's level; `free` = lesson words + allowed words (strings).
// → { items[], counts, sentences, above[], advice[], target[], unknown[], verdict }
export function analyzeText(text, lex, { level = 'A2', free = [] } = {}) {
  const policy = levelPolicy(level);
  const tokens = tokenize(text);
  const phrasal = preparePhrasal(lex?.phrasal);
  const units = findUnits(tokens, phrasal);
  const inUnit = new Map();
  units.forEach((u, n) => u.tokens.forEach((i) => inUnit.set(i, n)));
  const isFree = freeWordsMatcher(free);
  const items = [];
  tokens.forEach((t, i) => {
    if (inUnit.has(i)) {
      const u = units[inUnit.get(i)];
      if (u.tokens[0] !== i) return;
      const parts = u.tokens.map((j) => ({ start: tokens[j].start, end: tokens[j].end, text: tokens[j].text }));
      const adjacent = u.tokens.every((j, k) => k === 0 || j === u.tokens[k - 1] + 1);
      items.push({
        kind: 'unit', text: parts.map((p) => p.text).join(adjacent ? ' ' : ' … '), base: u.unit.lemma, level: u.unit.level,
        start: parts[0].start, end: parts[parts.length - 1].end, parts, src: u.unit.src,
        meaning: u.unit.et || '', ru: u.unit.ru || '', simpler: u.unit.simpler || '', sentence: t.sentence,
      });
      return;
    }
    if (isSkipped(t)) return;
    const { level: lv, base } = lookupWord(t.text, lex);
    // a capital inside a sentence is a name; a capital word the lists do not know is a name too („Martin elab …”)
    if (/^\p{Lu}/u.test(t.text) && (!t.first || !lv)) return;
    items.push({ kind: 'word', text: t.text, base, level: lv, start: t.start, end: t.end, parts: [{ start: t.start, end: t.end, text: t.text }], sentence: t.sentence });
  });
  items.forEach((item) => {
    item.free = isFree(item);
    item.verdict = item.free ? 'free' : levelVerdict(item.level, policy);
  });
  const counts = Object.fromEntries([...FORM_LEVELS, 'unknown'].map((k) => [k, 0]));
  items.forEach((item) => { counts[item.level || 'unknown'] += 1; });
  return { policy, items, counts, sentences: sentenceStats(tokens, policy), ...groups(items), verdict: verdictOf(items, tokens, policy) };
}

const uniqueBy = (list) => { const seen = new Set(); return list.filter((x) => { const k = lower(x.base); if (seen.has(k)) return false; seen.add(k); return true; }); };
function groups(items) {
  return {
    above: uniqueBy(items.filter((x) => x.verdict === 'above')),
    unknown: uniqueBy(items.filter((x) => x.verdict === 'unknown')),
    advice: uniqueBy(items.filter((x) => x.verdict === 'advice')),
    target: uniqueBy(items.filter((x) => x.verdict === 'target')),
    free: uniqueBy(items.filter((x) => x.verdict === 'free')),
  };
}

// sentence count, average and longest sentence in words, share of long words (7+ letters) and LIX
// (words / sentences + 100 · long words / words; Björnsson's readability index, used for Estonian texts too)
export function sentenceStats(tokens, policy) {
  const words = tokens;
  const per = new Map();
  words.forEach((t) => per.set(t.sentence, (per.get(t.sentence) || 0) + 1));
  const lengths = [...per.values()].filter((n) => n > 0);
  const count = lengths.length;
  const total = words.length;
  const long = words.filter((t) => t.text.replace(/[^\p{L}]/gu, '').length >= 7).length;
  const avg = count ? total / count : 0;
  const max = count ? Math.max(...lengths) : 0;
  const lix = count && total ? avg + (100 * long) / total : 0;
  const norm = LEVELS[policy.key]?.sentence || { avg: 13, max: 22 };
  return { count, words: total, avg: Math.round(avg * 10) / 10, max, longShare: total ? Math.round((100 * long) / total) : 0, lix: Math.round(lix), lixBand: lixBand(lix), norm, fits: avg <= norm.avg && max <= norm.max };
}

// LIX bands (Björnsson): < 30 very easy, 30–40 easy, 40–50 medium, 50–60 hard, > 60 very hard
export const lixBand = (lix) => (lix < 30 ? 'väga lihtne' : lix < 40 ? 'lihtne' : lix < 50 ? 'keskmine' : lix < 60 ? 'raske' : 'väga raske');

function verdictOf(items, tokens, policy) {
  const stats = sentenceStats(tokens, policy);
  const above = uniqueBy(items.filter((x) => x.verdict === 'above'));
  // a word the lists do not know counts with the words above the level (the teacher checks it); not on C1
  const unknown = policy.key === 'C1' ? [] : uniqueBy(items.filter((x) => x.verdict === 'unknown'));
  const advice = uniqueBy(items.filter((x) => x.verdict === 'advice'));
  const hard = above.length + unknown.length;
  return {
    sentencesFit: stats.fits,
    vocabularyFits: hard === 0,
    hard,
    // what the teacher reads, in Estonian
    sentences: stats.count ? (stats.fits
      ? `Lauseehitus sobib tasemele ${policy.label} (norm: keskm. ${stats.norm.avg}, pikim ${stats.norm.max}).`
      : `Laused on tasemele ${policy.label} pikad (keskm. ${String(stats.avg).replace('.', ',')}, pikim ${stats.max}; norm ${stats.norm.avg} / ${stats.norm.max}).`) : '',
    vocabulary: hard
      ? `${hard} sõna üle kursuse taseme (lubatud ${policy.allowed[0]}–${policy.ceiling}). Asenda või selgita — siis sobib ${policy.label}.`
      : advice.length ? `Sõnavara sobib. ${advice.length} sõna on taseme ${policy.advice} omad — kontrolli, kas need on tunni sõnades.`
        : 'Sõnavara sobib tasemele.',
    unknown: unknown.length ? `Neist ${unknown.length} pole EKI loendis — kontrolli ise.` : '',
  };
}

// every position the sheet-wide check underlines: [{ start, end, level, verdict, base }] of one text
export const markRanges = (analysis) => analysis.items.filter((x) => x.verdict === 'above' || x.verdict === 'unknown')
  .flatMap((x) => x.parts.map((p) => ({ start: p.start, end: p.end, level: x.level, verdict: x.verdict, base: x.base })));

// The whole sheet against its level (the constructor's sheet-wide warning, 3/3): every block's learner text
// (sheetText.js sheetTextParts) through analyzeText. → { policy, hard[], advice[], byBlock: { blockId: items[] } }
// hard = above the course ceiling or unknown to the lists (not on C1), unique by base form, each with its first blockId.
export function sheetLevelWords(parts, lex, { level = 'A2', free = [] } = {}) {
  const policy = levelPolicy(level);
  const byBlock = {};
  const hard = [];
  const advice = [];
  const seen = new Set();
  const seenAdvice = new Set();
  for (const { blockId, text } of parts) {
    const a = analyzeText(text, lex, { level, free });
    const items = a.items.filter((x) => x.verdict === 'above' || (x.verdict === 'unknown' && policy.key !== 'C1'));
    if (items.length) byBlock[blockId] = items;
    items.forEach((x) => { const k = lower(x.base); if (!seen.has(k)) { seen.add(k); hard.push({ ...x, blockId }); } });
    a.items.filter((x) => x.verdict === 'advice').forEach((x) => { const k = lower(x.base); if (!seenAdvice.has(k)) { seenAdvice.add(k); advice.push({ ...x, blockId }); } });
  }
  return { policy, hard, advice, byBlock };
}
