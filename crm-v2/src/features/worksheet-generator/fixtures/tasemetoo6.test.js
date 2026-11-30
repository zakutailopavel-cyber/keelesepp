import { describe, expect, it } from 'vitest';
import { BLOCKS, exampleAnswers } from '../../worksheet-studio/engine/registry.js';
import { didacticCheck } from '../../worksheet-studio/didactics/didacticCheck.js';
import { moduleSheets } from '../admin/course/courseSheet.js';
import * as mock from './tasemetoo6.js';

// the mock of the 7th-grade (6th-grade outcomes) level test „eesti keel teise keelena” A2 (tasemetoo6.js)
const scored = (block) => BLOCKS[block.type].score?.(block.data, () => '', block) || [];
const OPEN = ['rubric', 'selfcheck', 'planning', 'examrubric', 'examwriting', 'writing', 'speaking'];
const sheets = moduleSheets(mock)['tt6-proov-01'];
const tasks = (doc) => doc.blocks.filter((b) => BLOCKS[b.type]?.score && !OPEN.includes(b.type));
const items = (b) => scored(b).length - Object.keys(exampleAnswers(b)).length;

describe('Tasemetöö proovitöö (6. klass, A2)', () => {
  it('has the written part of Harno\'s format: 10 tasks (listening 3, reading 4, structure 2, writing 1), item 0 solved', () => {
    const written = sheets.discover;
    expect(written.meta.exam).toBe(mock.EXAM_KEY);
    expect(tasks(written).map((b) => b.id)).toEqual(['tt6_k1', 'tt6_k2', 'tt6_k3', 'tt6_l1', 'tt6_l2', 'tt6_l3', 'tt6_l4', 'tt6_s1', 'tt6_s2']);
    expect(written.blocks.filter((b) => b.type === 'examwriting')).toHaveLength(1);
    tasks(written).forEach((b) => expect(b.opts?.example, b.id).toBe(true));
    const by = (prefix) => tasks(written).filter((b) => b.id.startsWith(prefix)).reduce((n, b) => n + items(b), 0);
    expect([by('tt6_k'), by('tt6_l'), by('tt6_s')]).toEqual([mock.POINTS.listening, mock.POINTS.reading, mock.POINTS.structure]);
    const head = written.blocks[0];
    expect([head.type, head.data.minutes, head.data.tasks, head.data.points, head.data.items, head.data.exam]).toEqual(['exampart', 60, 10, 64, 54, '']);
  });

  it('every listening text has the teacher\'s card (read aloud twice) and a transcript', () => {
    const listening = sheets.discover.blocks.filter((b) => ['examlisten', 'listening'].includes(b.type));
    expect(listening).toHaveLength(3);
    listening.forEach((b) => {
      expect(b.data.teacher, b.id).toMatch(/kaks korda/);
      expect(String(b.data.transcript).length, b.id).toBeGreaterThan(200);
    });
  });

  it('one „why” line per scored item of every auto-checked task', () => {
    tasks(sheets.discover).forEach((b) => expect(String(b.data.explain || '').split('\n').filter((l) => l.trim()).length, b.id).toBe(scored(b).length));
  });

  it('rubrics add up: writing 10, speaking 10; the oral part has 3 tasks with a teacher card and the picture', () => {
    const sum = (doc, id) => doc.blocks.find((b) => b.id === id).data.criteria.reduce((n, c) => n + c.max, 0);
    expect(sum(sheets.practice, 'tt6_w_rubric')).toBe(mock.POINTS.writing);
    expect(sum(sheets.practice, 'tt6_o_rubric')).toBe(mock.POINTS.speaking);
    const speaking = sheets.practice.blocks.filter((b) => b.type === 'speaking');
    expect(speaking).toHaveLength(3);
    speaking.forEach((b) => expect(b.data.teacher, b.id).toMatch(/Õpetaja kaart/));
    expect(speaking[0].data.img.src).toMatch(/a2-018-harjuta-2\.webp$/);
    expect(mock.TOTAL).toBe(74);
  });

  it('passes the engine\'s didactic check without errors (exam sheet: the lesson norms are exempt)', () => {
    for (const doc of [sheets.discover, sheets.practice]) {
      const errors = didacticCheck(doc).issues.filter((i) => i.level === 'error');
      expect(errors, doc.id).toEqual([]);
    }
  });
});
