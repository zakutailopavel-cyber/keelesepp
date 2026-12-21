// „Asenda lihtsamaga” in the constructor's „Täpsemalt: sõnade tase” panel (docs/WORKSHEET_STUDIO_V1.md): simpler
// synonyms of a word above the course level, from the Estonian Wordnet (Eesti Wordnet 2.7.0, University of Tartu,
// CC BY-SA 4.0) with their EKI etLex level, built offline by tools/lexicon/build_synonyms.py into
// synonyms/synonyms.json (≈ 90 kB gz, CC BY-SA 4.0 — see synonyms/LICENSE.md). Loaded only when the panel lists a word
// above the level. Pure functions: nothing is sent anywhere, and nothing is ever replaced without the teacher's click.
import { FORM_LEVELS } from './levelVocabulary.js';

const RANK = Object.fromEntries(FORM_LEVELS.map((level, i) => [level, i]));
const lower = (value) => String(value || '').toLocaleLowerCase('et');
export const SYNONYM_SOURCE = 'Eesti Wordnet 2.7 (Tartu Ülikool, CC BY-SA 4.0)';

// synonyms.json → { rows: [{ lemma, level, pos, paradigm, synonyms }], byLemma: Map lemma → [row index] (words with synonyms) }
export function prepareSynonyms(json) {
  if (!json) return null;
  if (json.byLemma) return json;
  const rows = (json.rows || []).map(([lemma, level, pos, paradigm, synonyms]) => ({ lemma, level, pos, paradigm, synonyms }));
  const byLemma = new Map();
  rows.forEach((row, i) => {
    if (!row.synonyms) return;
    const k = lower(row.lemma);
    if (!byLemma.has(k)) byLemma.set(k, []);
    byLemma.get(k).push(i);
  });
  return { rows, byLemma };
}

let cache = null;
export function loadSynonyms() {
  if (!cache) cache = import('./synonyms/synonyms.json').then((mod) => prepareSynonyms(mod.default || mod)).catch(() => null);
  return cache;
}

// a paradigm string of the file → slots, each a list of forms (Vabamorf order: 29 nominal or 46 verb forms; [] = none).
// A variant is „<cut><suffix>” (cut = letters taken off the lemma's end) or „=<form>”.
export function decodeParadigm(lemma, code) {
  if (!code) return [];
  const base = lower(lemma);
  return code.split(',').map((slot) => (slot ? slot.split('/').map((v) => (v[0] === '=' ? v.slice(1) : base.slice(0, base.length - Number(v[0])) + v.slice(1))) : []));
}

const tail = (a, b) => { let n = 0; while (n < a.length && n < b.length && a[a.length - 1 - n] === b[b.length - 1 - n]) n += 1; return n; };

// The synonym `syn` in the form the word `word` (a form of `src`) has in the text: { form, sure }.
// sure = the word's form was found in its paradigm and every matching slot gives the synonym the same form. Otherwise
// the first matching form (several readings, „hajameelse” = sg g / sg p?) or the base form (form not in the paradigm,
// e.g. a comparative) — the constructor then selects it so the teacher sets the form.
export function inflectLike(word, src, syn) {
  const w = lower(word);
  if (w === lower(src.lemma)) return { form: syn.lemma, sure: true };
  const mine = decodeParadigm(src.lemma, src.paradigm);
  const theirs = decodeParadigm(syn.lemma, syn.paradigm);
  const hits = [];
  mine.forEach((forms, i) => {
    if (!forms.includes(w) || !theirs[i]?.length) return;
    // of the synonym's variants the one ending most like the word („hajameelsetele” → „väsinutele”, not „väsinuile”)
    const pick = theirs[i].reduce((best, form) => (tail(form, w) > tail(best, w) ? form : best), theirs[i][0]);
    if (!hits.includes(pick)) hits.push(pick);
  });
  if (hits.length === 1) return { form: hits[0], sure: true };
  if (hits.length > 1) return { form: hits[0], sure: false };
  return { form: syn.lemma, sure: false };
}

// Up to `max` simpler synonyms of one panel item (wordLevels.js analyzeText item: { kind, text, base, level }) for a
// sheet with this level policy (levelPolicy): only single words with an etLex level, each synonym strictly simpler than
// the word and at or below the sheet's ceiling, in the file's order (real synonyms before near ones, the word's common
// meaning first, lower level first).
// → [{ word, level, near, form, sure }]
export function simplerSynonyms(item, data, policy, max = 3) {
  if (!data || !item || item.kind !== 'word' || !item.level) return [];
  const own = RANK[item.level];
  const ceiling = RANK[policy?.ceiling] ?? RANK.C1;
  const ids = [...(data.byLemma.get(lower(item.base)) || [])]
    .sort((a, b) => Number(data.rows[b].level === item.level) - Number(data.rows[a].level === item.level));
  const out = [];
  for (const id of ids) {
    const src = data.rows[id];
    for (const token of String(src.synonyms).split(',')) {
      const syn = data.rows[parseInt(token, 10)];
      if (!syn || out.some((x) => x.word === syn.lemma)) continue;
      const rank = RANK[syn.level];
      if (!(rank < own) || rank > ceiling) continue;
      out.push({ word: syn.lemma, level: syn.level, near: token.endsWith('~'), ...inflectLike(item.text, src, syn) });
      if (out.length >= max) return out;
    }
  }
  return out;
}
