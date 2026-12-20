/* global TextEncoder */
// Gates of the course „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md §6). The learner-sheet quality
// norms of quality.js do not judge this course (meta.audience 'teacher'); these checks do. A new module of the course
// passes them without changes to this file.
import { describe, expect, it } from 'vitest';
import { MODULES } from '../courseModules.ped.js';
import { COURSES, COURSE_MODULES, moduleSheets } from '../registry.js';
import { LOADABLE_COURSES } from '../courseLoaders.js';
import { validateWorksheetDoc } from '../../../../../services/firebase/worksheetDocs.js';
import { keysProblems } from '../../../../worksheet-studio/didactics/gates.js';
import { scoreDocument } from '../../../../worksheet-studio/engine/registry.js';
import { PED_GOALS } from './pedBlocks.js';
import { moduleProblems } from '../quality.js';

const words = (text) => String(text || '').replace(/[*_=]/g, ' ').split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
const lessonsOf = (mod) => Object.entries(mod.LESSONS);
// the module's number from its id (ped-module-06 → 6): modules may be written out of turn, MODULES keeps them in order
const moduleNumber = (mod) => Number(mod.MODULE.id.split('-').pop());
const isExam = (id) => Number(id.split('-').pop()) % 7 === 0;
// the text a learner reads on a sheet (lecture sections, boxes, tables), not the literature list
const readText = (blocks) => blocks.filter((b) => ['text', 'notice', 'table', 'tip'].includes(b.type) && b.data.title !== 'Kirjandus' && !/^Tunni eesmärk/.test(b.data.title || ''))
  .map((b) => [b.data.heading, b.data.text, b.data.title, b.data.lines, b.data.rows].join(' ')).join(' ');
// the right answer of every scored item (choice: the * option, gaps / diagram: the first variant, true-false, match, sort)
function fullKey(doc) {
  const answers = {};
  for (const b of doc.blocks) {
    const set = (k, v) => { answers[`${b.id}:${k}`] = v; };
    if (b.type === 'choice') b.data.questions.forEach((q, i) => set(i, q.options.split('\n').findIndex((o) => o.startsWith('*'))));
    if (b.type === 'truefalse') b.data.statements.forEach((s, i) => set(i, s.answer));
    if (b.type === 'gaps') b.data.sentences.split('\n').filter((l) => l.trim()).forEach((l, li) => [...l.matchAll(/\[([^\]]*)\]/g)].forEach((m, gi) => set(`${li}.${gi}`, m[1].split('|')[0])));
  }
  return answers;
}

describe('course „Õpetaja pedagoogika” (ped)', () => {
  it('is registered as its own course for the teacher', () => {
    expect(COURSES.ped).toMatchObject({ name: 'Õpetaja pedagoogika' });
    expect(LOADABLE_COURSES).toContain('ped');
    expect(COURSE_MODULES.filter((m) => m.MODULE.course === 'ped')).toEqual(MODULES);
    // the learner-sheet norms leave it out, so „Kursuse tootmine” does not lock its publishing
    MODULES.forEach((mod) => expect(moduleProblems(moduleSheets(mod))).toEqual([]));
    MODULES.forEach((mod) => expect(mod.MODULE).toMatchObject({ id: expect.stringMatching(/^ped-module-\d\d$/), course: 'ped', audience: 'teacher' }));
    // modules are written in parallel and may land out of order, but MODULES keeps them in number order without repeats
    const numbers = MODULES.map(moduleNumber);
    expect(numbers).toEqual([...new Set(numbers)].sort((a, b) => a - b));
  });

  it('numbers the lessons through the course: module N = ped-(7N-6) … ped-(7N), the last one the exam', () => {
    MODULES.forEach((mod) => {
      const m = moduleNumber(mod) - 1;
      expect(Object.keys(mod.LESSONS)).toEqual(Array.from({ length: 7 }, (_, k) => `ped-${String(m * 7 + k + 1).padStart(3, '0')}`));
    });
  });
});

describe.each(MODULES.map((mod) => [mod.MODULE.id, mod]))('ped module %s', (_id, mod) => {
  const sheets = moduleSheets(mod);

  it.each(lessonsOf(mod).map(([id]) => [id]))('%s: three sheets that the app accepts (validateWorksheetDoc), with the course goals', (id) => {
    expect(Object.keys(sheets[id])).toEqual(['discover', 'practice', 'transfer']);
    Object.values(sheets[id]).forEach((doc) => {
      expect(() => validateWorksheetDoc(doc)).not.toThrow();
      expect(doc.meta.goals).toEqual(PED_GOALS);
      expect(new TextEncoder().encode(JSON.stringify(doc)).length).toBeLessThan(400 * 1024);
    });
  });

  it.each(lessonsOf(mod).filter(([id]) => !isExam(id)).map(([id]) => [id]))('%s: a full lecture (2500–4500 words), key terms, a scheme and a literature list of ≥ 8 sources', (id) => {
    const d = sheets[id].discover.blocks;
    const n = words(readText(d));
    expect(n, `${id}: ${n} words`).toBeGreaterThanOrEqual(2500);
    expect(n, `${id}: ${n} words`).toBeLessThanOrEqual(4500);
    expect(d.filter((b) => b.type === 'text').length).toBeGreaterThanOrEqual(4);
    expect(d.some((b) => b.type === 'notice' && /Põhimõisted/.test(b.data.title) && b.data.lines.split('\n').length >= 10)).toBe(true);
    expect(d.some((b) => b.type === 'diagram')).toBe(true);
    const lit = d.find((b) => b.type === 'notice' && b.data.title === 'Kirjandus');
    expect(lit.data.lines.split('\n').length).toBeGreaterThanOrEqual(8);
    // every source names a year: „(1986)”, „(2011)” …
    lit.data.lines.split('\n').forEach((line) => expect(line, line).toMatch(/\((1[89]\d\d|20\d\d)\)|\b(1[89]\d\d|20\d\d)\b/));
  });

  it.each(lessonsOf(mod).filter(([id]) => !isExam(id)).map(([id]) => [id]))('%s: Harjutused has 8–10 scored tasks, ≥ 40 items, every goal of the lesson trained', (id) => {
    const p = sheets[id].practice;
    const scored = p.blocks.filter((b) => ['choice', 'truefalse', 'match', 'categorize', 'gaps', 'cloze'].includes(b.type));
    expect(scored.length).toBeGreaterThanOrEqual(8);
    expect(scored.length).toBeLessThanOrEqual(10);
    const items = Object.values(scoreDocument(p, {}).perBlock).flat().length;
    expect(items, `${id}: ${items} items`).toBeGreaterThanOrEqual(40);
    expect(new Set(scored.map((b) => b.goal))).toEqual(new Set(['g_teooria', 'g_analyys', 'g_otsus']));
  });

  it.each(lessonsOf(mod).map(([id]) => [id]))('%s: answer keys work (no key errors, one right option, a full key scores 100 %)', (id) => {
    Object.entries(sheets[id]).forEach(([phase, doc]) => {
      expect(keysProblems(doc).filter((p) => p.level === 'error').map((p) => `${phase}: ${p.text}`)).toEqual([]);
      doc.blocks.filter((b) => b.type === 'choice').forEach((b) => b.data.questions.forEach((q) => {
        const options = q.options.split('\n');
        expect(options.filter((o) => o.startsWith('*')), q.q).toHaveLength(1);
        expect(options.length, q.q).toBeGreaterThanOrEqual(3);
        // item writing: the right option is not the giveaway long one
        const right = options.find((o) => o.startsWith('*')).length - 1;
        const longestWrong = Math.max(...options.filter((o) => !o.startsWith('*')).map((o) => o.length));
        expect(right, `${b.id}: „${q.q}” — the right option is much longer than the others`).toBeLessThanOrEqual(Math.max(40, longestWrong * 1.6));
      }));
      const answers = fullKey(doc);
      const { perBlock } = scoreDocument(doc, answers);
      const keyed = doc.blocks.filter((b) => ['choice', 'truefalse', 'gaps'].includes(b.type));
      keyed.forEach((b) => expect(perBlock[b.id].every((item) => item.ok), `${id} ${b.id}`).toBe(true));
    });
  });

  it.each(lessonsOf(mod).map(([id]) => [id]))('%s: Praktika is a task for one or two weeks with a protocol or essay, criteria and a self-check', (id) => {
    const t = sheets[id].transfer.blocks;
    expect(t.some((b) => b.type === 'notice' && /(Praktikaülesanne|Essee)/.test(b.data.title))).toBe(true);
    expect(t.some((b) => b.type === 'writing' && b.data.minSent >= 12)).toBe(true);
    expect(t.some((b) => b.type === 'rubric' && b.data.items.split('\n').length >= 5)).toBe(true);
    expect(t.at(-1).type).toBe('selfcheck');
    if (!isExam(id)) expect(t.some((b) => b.type === 'planning')).toBe(true);
  });

  it('the module exam has a case, a test of ≥ 50 points with a 70 % pass mark and an essay with a rubric', () => {
    const [examId] = lessonsOf(mod).find(([id]) => isExam(id));
    const { discover, practice, transfer } = sheets[examId];
    expect(words(readText(discover.blocks))).toBeGreaterThanOrEqual(250);
    expect(Object.values(scoreDocument(practice, {}).perBlock).flat().length).toBeGreaterThanOrEqual(50);
    expect(JSON.stringify(discover.blocks)).toMatch(/70 %/);
    expect(transfer.blocks.some((b) => b.type === 'writing' && b.data.minSent >= 40)).toBe(true);
  });

  it('is written in Estonian: Cyrillic only in the literature list and in quoted interference examples', () => {
    Object.entries(sheets).forEach(([id, phases]) => Object.values(phases).forEach((doc) => doc.blocks.forEach((b) => {
      if (b.data.title === 'Kirjandus') return;
      // a Russian word or title may stand in quotes: the source of an interference error («в доме»), a work („Мышление и речь”)
      const loose = JSON.stringify(b.data).replace(/„[^”]*”|«[^»]*»/g, '').match(/[\u0400-\u04FF]+/g) || [];
      expect(loose, `${id} ${b.id}`).toEqual([]);
    })));
  });
});
