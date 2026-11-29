// The learner's word translation language (owner 2026-11-29, docs/TRANSLATION_LANGUAGE.md): Russian, Ukrainian, English
// or none. A student card keeps it in `translationLanguage`; a card without the field is Russian, so nothing changes for
// the learners who already study (no data migration).
//
// The translations live once, in the dictionary `wordTranslations.json` (words by their Estonian headword, sentences of
// the „translate into Estonian” tasks by their Russian source; loaded only when a sheet needs it). A sheet is not
// rewritten by hand per language: `withTranslationLanguage(doc, language, { dictionary })` swaps the translations of its
// word frames (`vocab` blocks, lines „sõna — перевод”) and the sources of its translation tasks (`translation` blocks).
// Russian returns the sheet unchanged (the same object); a missing Ukrainian / English translation falls back to the
// Russian one already on the sheet and is listed by `translationGaps` for the developer — never an empty line.
// „Ilma tõlketa”: the words without translation, the translation tasks off the sheet.
import { CYRILLIC, DASH, vocabItems } from './translationItems.js';

export { vocabItems };

export const TRANSLATION_LANGUAGES = Object.freeze(['ru', 'uk', 'en', 'none']);
export const DEFAULT_TRANSLATION_LANGUAGE = 'ru';

// staff labels (the student card, the print window): the CRM speaks Estonian
export const TRANSLATION_LANGUAGE_LABEL = Object.freeze({ ru: 'vene', uk: 'ukraina', en: 'inglise', none: 'ilma tõlketa' });
// the learner sees each choice in its own language (the cabinet)
export const TRANSLATION_LANGUAGE_NATIVE = Object.freeze({ ru: 'Русский', uk: 'Українська', en: 'English', none: 'Ilma tõlketa' });
// the cabinet's hint under the Estonian text, in the learner's chosen language (none: no hint)
export const TRANSLATION_LANGUAGE_HINT = Object.freeze({
  ru: 'Язык перевода слов на листах.',
  uk: 'Мова перекладу слів на аркушах.',
  en: 'The language of word translations on your sheets.',
  none: '',
});
// the source language inside an Estonian instruction („Tõlgi laused vene keelest eesti keelde.”)
const SOURCE_NAME = { ru: 'vene', uk: 'ukraina', en: 'inglise' };

export const normalizeTranslationLanguage = (value) => {
  const code = String(value || '').trim().toLowerCase();
  return TRANSLATION_LANGUAGES.includes(code) ? code : DEFAULT_TRANSLATION_LANGUAGE;
};

export const studentTranslationLanguage = (student) => normalizeTranslationLanguage(student?.translationLanguage);

let dictionaryLoad = null;
/** The dictionary, downloaded once and only when a sheet in another language is made. */
export function loadTranslationDictionary() {
  dictionaryLoad ||= import('./wordTranslations.json').then((module) => module.default || module).catch((error) => { dictionaryLoad = null; throw error; });
  return dictionaryLoad;
}

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const key = (value) => clean(value).toLocaleLowerCase('et');

const INDEX = new WeakMap();
function indexOf(dictionary) {
  if (!dictionary || typeof dictionary !== 'object') return { words: new Map(), sentences: new Map() };
  if (INDEX.has(dictionary)) return INDEX.get(dictionary);
  const words = new Map();
  Object.entries(dictionary.words || {}).forEach(([headword, value]) => {
    const senses = (Array.isArray(value) ? value : [value]).filter((sense) => sense && typeof sense === 'object');
    if (senses.length) words.set(key(headword), senses);
  });
  const sentences = new Map();
  Object.entries(dictionary.sentences || {}).forEach(([source, value]) => {
    if (value && typeof value === 'object') sentences.set(clean(source), value);
  });
  const index = { words, sentences };
  INDEX.set(dictionary, index);
  return index;
}

// one word's translation: the sense whose Russian is the sheet's Russian (a word with two meanings), else the only one
export function lookupWord(word, russian, language, dictionary) {
  const senses = indexOf(dictionary).words.get(key(word)) || [];
  const sense = senses.find((item) => key(item.ru) === key(russian)) || (senses.length === 1 ? senses[0] : null);
  return clean(sense?.[language]);
}

export function lookupSentence(source, language, dictionary) {
  return clean(indexOf(dictionary).sentences.get(clean(source))?.[language]);
}

// a comma or semicolon inside a translation would cut the item in two on the sheet (schema.js splitList)
const keepTogether = (text) => clean(text).replace(/\s*[,;]\s*/g, ' / ');
const hasCyrillicRows = (block) => (block?.data?.rows || []).some((row) => CYRILLIC.test(row?.source || ''));

function vocabBlock(block, language, dictionary, gaps) {
  const items = vocabItems(block.data?.words);
  if (!items.some((item) => item.translation)) return block;
  const lines = items.map((item) => {
    if (!item.translation || language === 'none') return item.word;
    const found = lookupWord(item.word, item.translation, language, dictionary);
    if (!found) gaps.push({ blockId: block.id, kind: 'word', text: item.word, ru: item.translation });
    return `${item.word}${DASH}${keepTogether(found || item.translation)}`;
  });
  return { ...block, data: { ...block.data, words: lines.join('\n') } };
}

function translationBlock(block, language, dictionary, gaps) {
  let all = true;
  const rows = (block.data?.rows || []).map((row) => {
    if (!CYRILLIC.test(row?.source || '')) return row;
    const found = lookupSentence(row.source, language, dictionary);
    if (!found) { all = false; gaps.push({ blockId: block.id, kind: 'sentence', text: row.source, ru: row.source }); return row; }
    return { ...row, source: found };
  });
  // the instruction names the source language only when every sentence is in it
  const swap = (text) => (all && typeof text === 'string' ? text.replace(/\bvene (keelest|lause|laused|lauset)\b/g, `${SOURCE_NAME[language]} $1`) : text);
  return { ...block, data: { ...block.data, rows, instruction: swap(block.data.instruction), title: swap(block.data.title) } };
}

function translate(doc, language, dictionary) {
  const gaps = [];
  const code = normalizeTranslationLanguage(language);
  if (!doc?.blocks?.length || code === 'ru' || !hasTranslatableContent(doc)) return { doc, gaps };
  const blocks = [];
  doc.blocks.forEach((block) => {
    if (block?.type === 'translation' && hasCyrillicRows(block)) {
      // „ilma tõlketa”: a task from a language the learner did not choose is not on his sheet
      if (code !== 'none') blocks.push(translationBlock(block, code, dictionary, gaps));
      return;
    }
    blocks.push(block?.type === 'vocab' ? vocabBlock(block, code, dictionary, gaps) : block);
  });
  return { doc: { ...doc, blocks, meta: { ...(doc.meta || {}), translationLanguage: code } }, gaps };
}

/** The sheet in the learner's translation language (Russian, or nothing to translate: the same object). */
export function withTranslationLanguage(doc, language, { dictionary = null } = {}) {
  return translate(doc, language, dictionary).doc;
}

/** What the dictionary does not have yet for this sheet and language (the sheet shows Russian there): for the developer. */
export function translationGaps(doc, language, { dictionary = null } = {}) {
  return translate(doc, language, dictionary).gaps;
}

/** Does the language choice change anything on this sheet (a word frame with translations, a translation task)? */
export function hasTranslatableContent(doc) {
  return Boolean(doc?.blocks?.some((block) => (block?.type === 'vocab' && vocabItems(block.data?.words).some((item) => item.translation))
    || (block?.type === 'translation' && hasCyrillicRows(block))));
}

/** The sheet for one learner, the dictionary loaded when the language needs it (a failed download: the Russian sheet). */
export async function sheetForLanguage(doc, language) {
  const code = normalizeTranslationLanguage(language);
  if (code === 'ru' || !hasTranslatableContent(doc)) return doc;
  const dictionary = code === 'none' ? null : await loadTranslationDictionary().catch(() => null);
  if (code !== 'none' && !dictionary) return doc;
  const { doc: next, gaps } = translate(doc, code, dictionary);
  // the developer's report: the words still shown in Russian (docs/TRANSLATION_LANGUAGE.md „Puuduvad tõlked”)
  if (gaps.length && globalThis.console?.info) globalThis.console.info(`[tõlkekeel ${code}] ${gaps.length} tõlget puudub, näidatud vene keeles`, gaps.map((gap) => gap.text));
  return next;
}
