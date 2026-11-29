// A2 word and task translations (owner 2026-11-29: the translation language is the student's setting ru / uk / en / none).
// a2-word-translations.tsv: one row per word sense as the A2 sheets use it (et · ru · uk · en · note · lessons · sheet · source).
//   sheet  = the text on the sheet now when it is not Russian (a2-005 shows English), else empty
//   source = course (admin/course/a2 sheets) or generator (production/a2Module*.js, the older generator vocabulary)
// a2-translation-tasks.json: every „Tõlgi eesti keelde” block of the A2 course, its rows in ru / uk / en.
// This test fails when an A2 sheet gets a word or a translation task that has no uk / en yet.
import { describe, expect, it } from 'vitest';
import tsv from './a2-word-translations.tsv?raw';
import tasksFile from './a2-translation-tasks.json';
import { MODULES } from '../admin/course/courseModules.a2.js';
import * as g01 from '../production/a2Module01.js';
import * as g02 from '../production/a2Module02.js';
import * as g03 from '../production/a2Module03.js';
import * as g04 from '../production/a2Module04.js';
import * as g05 from '../production/a2Module05.js';
import * as g06 from '../production/a2Module06.js';
import * as g07 from '../production/a2Module07.js';
import * as g08 from '../production/a2Module08.js';
import * as g09 from '../production/a2Module09.js';
import * as g10 from '../production/a2Module10.js';

const CYR = /[а-яёА-ЯЁ]/;
const PHASES = ['discover', 'practice', 'transfer'];
const [header, ...lines] = tsv.trim().split('\n');
const rows = lines.map((line) => Object.fromEntries(header.split('\t').map((key, i) => [key, line.split('\t')[i] ?? ''])));

const blocksOf = (lesson) => {
  const out = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (node.type && node.data) { out.push(node); return; }
    Object.values(node).forEach(walk);
  };
  PHASES.forEach((phase) => walk(lesson[phase]));
  return out;
};

// every „word — translation” pair on an A2 sheet: vocab boxes and the „Uued sõnad: a — b · c — d” lines in notices
const sheetPairs = () => {
  const pairs = [];
  for (const module of MODULES) for (const [lessonId, lesson] of Object.entries(module.LESSONS || {})) for (const block of blocksOf(lesson)) {
    if (block.type === 'vocab') {
      for (const item of String(block.data.words).split(/, (?=[^,]*—)/)) {
        const [et, text] = item.split(' — ').map((part) => part.trim());
        pairs.push({ et, text, lessonId, blockId: block.id });
      }
    } else {
      for (const match of JSON.stringify(block.data).matchAll(/Uu(?:s|ed) sõna(?:d)?: ([^"\\]*)/g)) {
        for (const item of match[1].split(' · ')) {
          const [et, text] = item.split(' — ').map((part) => part.trim());
          pairs.push({ et, text, lessonId, blockId: block.id });
        }
      }
    }
  }
  return pairs;
};

const generatorPairs = () => [g01, g02, g03, g04, g05, g06, g07, g08, g09, g10]
  .flatMap((file) => Object.entries(file).filter(([name]) => /_CORE_VOCABULARY$/.test(name)).flatMap(([, list]) => list))
  .map((entry) => ({ et: entry.lemma, text: entry.translationRu, blockId: entry.id }));

const key = (et, text) => `${et}|${text}`;
const index = new Map(rows.map((row) => [key(row.et, row.sheet || row.ru), row]));

describe('A2 translations ru / uk / en', () => {
  it('the table is well formed', () => {
    expect(header.split('\t')).toEqual(['et', 'ru', 'uk', 'en', 'note', 'lessons', 'sheet', 'source']);
    for (const row of rows) {
      expect(row.et && row.ru && row.uk && row.en, row.et).toBeTruthy();
      expect(CYR.test(row.ru), `${row.et}: ru`).toBe(true);
      expect(/[ыэъё]/i.test(row.uk), `${row.et}: uk has Russian letters: ${row.uk}`).toBe(false);
      expect(/[а-яіїєґ]/i.test(row.en), `${row.et}: en has Cyrillic: ${row.en}`).toBe(false);
      expect(['course', 'generator']).toContain(row.source);
    }
    expect(new Set(rows.map((row) => key(row.et, row.sheet || row.ru))).size).toBe(rows.length);
  });

  it('every word on an A2 sheet has uk and en', () => {
    const pairs = sheetPairs();
    const missing = pairs.filter((pair) => !index.has(key(pair.et, pair.text))).map((pair) => `${pair.lessonId} ${pair.blockId}: ${pair.et} — ${pair.text}`);
    expect(missing).toEqual([]);
    expect(new Set(pairs.map((pair) => key(pair.et, pair.text))).size).toBe(rows.filter((row) => row.source === 'course').length);
  });

  it('every word of the older generator vocabulary (production/a2Module*) has uk and en', () => {
    const missing = generatorPairs().filter((pair) => !index.has(key(pair.et, pair.text))).map((pair) => `${pair.blockId}: ${pair.et} — ${pair.text}`);
    expect(missing).toEqual([]);
  });

  it('every „Tõlgi eesti keelde” task of A2 has its rows in uk and en', () => {
    const byId = new Map(tasksFile.tasks.map((task) => [task.block, task]));
    const blocks = MODULES.flatMap((module) => Object.entries(module.LESSONS || {}).flatMap(([lessonId, lesson]) => blocksOf(lesson).filter((block) => block.type === 'translation').map((block) => ({ lessonId, block }))));
    expect(blocks.length).toBe(tasksFile.tasks.length);
    for (const { lessonId, block } of blocks) {
      const task = byId.get(block.id);
      expect(task, block.id).toBeTruthy();
      expect(task.lesson).toBe(lessonId);
      expect(task.title.ru).toBe(block.data.title);
      expect(task.instruction.ru).toBe(block.data.instruction);
      expect(task.rows.map((row) => row.ru)).toEqual(block.data.rows.map((row) => row.source));
      for (const lang of ['uk', 'en']) {
        for (const text of [task.title[lang], task.instruction[lang]]) expect(/vene keel|vene lause|vene patsient/i.test(text), `${block.id} ${lang}: ${text}`).toBe(false);
        for (const row of task.rows) expect(row[lang], `${block.id} ${lang}`).toBeTruthy();
      }
      for (const row of task.rows) expect(/[а-яіїєґ]/i.test(row.en), `${block.id} en: ${row.en}`).toBe(false);
    }
  });
});
