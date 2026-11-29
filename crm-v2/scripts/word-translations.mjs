#!/usr/bin/env node
// The word translation dictionary (docs/TRANSLATION_LANGUAGE.md): collects every word of the A2 course's word frames
// („sõna — перевод” in `vocab` blocks on the sheets) and every Russian sentence of its „Tõlgi eesti keelde” tasks into
// crm-v2/src/features/curriculum/wordTranslations.json. Translations already written there (uk, en, notes) are kept;
// a new word is added with its Russian and empty uk / en; a word no longer on any sheet stays (it may come back).
//
//   node scripts/word-translations.mjs           # update the file
//   node scripts/word-translations.mjs --check   # exit 1 when a sheet word or sentence is missing from the file
//   node scripts/word-translations.mjs --gaps    # count what still has no uk / en
/* global process, console */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODULES } from '../src/features/worksheet-generator/admin/course/courseModules.a2.js';
import { CYRILLIC, vocabItems } from '../src/features/curriculum/translationItems.js';

const here = dirname(fileURLToPath(import.meta.url));
const FILE = resolve(here, '../src/features/curriculum/wordTranslations.json');
const PHASES = ['discover', 'practice', 'transfer'];
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const key = (value) => clean(value).toLocaleLowerCase('et');

export function collect(modules = MODULES) {
  const words = new Map();
  const sentences = new Map();
  modules.forEach((module) => Object.entries(module.LESSONS || {}).forEach(([lessonId, lesson]) => PHASES.forEach((phase) => (lesson?.[phase] || []).forEach((block) => {
    // a block taken off the sheet (hide()) is not shown to anyone
    if (!block || block.hidden) return;
    if (block.type === 'vocab') vocabItems(block.data?.words).filter((item) => item.translation).forEach((item) => {
      const entry = words.get(key(item.word)) || { word: clean(item.word), senses: new Map() };
      const sense = entry.senses.get(key(item.translation)) || { ru: clean(item.translation), lessons: [] };
      if (!sense.lessons.includes(lessonId)) sense.lessons.push(lessonId);
      entry.senses.set(key(item.translation), sense);
      words.set(key(item.word), entry);
    });
    if (block.type === 'translation') (block.data?.rows || []).filter((row) => CYRILLIC.test(row?.source || '')).forEach((row) => {
      const entry = sentences.get(clean(row.source)) || { lessons: [], blocks: [] };
      if (!entry.lessons.includes(lessonId)) entry.lessons.push(lessonId);
      if (!entry.blocks.includes(block.id)) entry.blocks.push(block.id);
      sentences.set(clean(row.source), entry);
    });
  }))));
  return { words, sentences };
}

const senseOf = (existing, ru) => (Array.isArray(existing) ? existing : existing ? [existing] : []).find((item) => key(item.ru) === key(ru));

export function merge(current, found) {
  const out = { ...current, words: { ...(current.words || {}) }, sentences: { ...(current.sentences || {}) } };
  const byKey = new Map(Object.keys(out.words).map((word) => [key(word), word]));
  [...found.words.values()].sort((a, b) => a.word.localeCompare(b.word, 'et')).forEach(({ word, senses }) => {
    const headword = byKey.get(key(word)) || word;
    const existing = out.words[headword];
    const list = [...senses.values()].map((sense) => {
      const old = senseOf(existing, sense.ru) || (!Array.isArray(existing) && existing && senses.size === 1 ? existing : null);
      return { ru: old?.ru || sense.ru, uk: old?.uk || '', en: old?.en || '', ...(old?.note ? { note: old.note } : {}), lessons: sense.lessons };
    });
    // senses already in the file and no longer on a sheet stay
    (Array.isArray(existing) ? existing : existing ? [existing] : []).forEach((old) => { if (!list.some((sense) => key(sense.ru) === key(old.ru))) list.push(old); });
    out.words[headword] = list.length === 1 ? list[0] : list;
  });
  [...found.sentences.entries()].forEach(([source, info]) => {
    const old = out.sentences[source];
    out.sentences[source] = { uk: old?.uk || '', en: old?.en || '', ...(old?.note ? { note: old.note } : {}), lessons: info.lessons, blocks: info.blocks };
  });
  out.words = Object.fromEntries(Object.entries(out.words).sort(([a], [b]) => a.localeCompare(b, 'et')));
  return out;
}

export function gaps(dictionary) {
  const senses = Object.values(dictionary.words || {}).flatMap((value) => (Array.isArray(value) ? value : [value]));
  const sentences = Object.values(dictionary.sentences || {});
  const missing = (list, lang) => list.filter((item) => !clean(item[lang])).length;
  return {
    words: Object.keys(dictionary.words || {}).length,
    senses: senses.length,
    sentences: sentences.length,
    missing: { words: { uk: missing(senses, 'uk'), en: missing(senses, 'en') }, sentences: { uk: missing(sentences, 'uk'), en: missing(sentences, 'en') } },
  };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const current = JSON.parse(readFileSync(FILE, 'utf8'));
  const next = merge(current, collect());
  const text = `${JSON.stringify(next, null, 2)}\n`;
  if (process.argv.includes('--check')) {
    const same = text === readFileSync(FILE, 'utf8');
    console.log(same ? 'wordTranslations.json: up to date' : 'wordTranslations.json: out of date — run node scripts/word-translations.mjs');
    process.exit(same ? 0 : 1);
  }
  if (process.argv.includes('--gaps')) {
    console.log(JSON.stringify(gaps(current), null, 2));
    process.exit(0);
  }
  writeFileSync(FILE, text);
  console.log(JSON.stringify(gaps(next), null, 2));
}
