import { describe, expect, it } from 'vitest';
import * as mod from './module04.js';
import { moduleSheets } from '../registry.js';
import { answerKeyOf } from '../../../../worksheet-studio/engine/answerKey.js';
import { ek9CurriculumRecords } from '../../../../curriculum/ek9Curriculum.js';

// every explanation belongs to a task of the module and has exactly one line per item of the teacher's key
describe('9. klass emakeel module 4: teacher key explanations', () => {
  const tasks = Object.values(moduleSheets(mod)).flatMap((phases) => Object.values(phases)).flatMap((doc) => answerKeyOf(doc));
  it('match the items of their task', () => {
    Object.entries(mod.EXPLAIN).forEach(([id, lines]) => {
      const task = tasks.find((t) => t.id === id);
      expect(task, id).toBeTruthy();
      expect(lines.length, id).toBe(task.items.length);
      lines.forEach((line) => expect(line.trim().length, id).toBeGreaterThan(10));
    });
  });
  it('cover every task of the module', () => {
    expect(tasks.filter((t) => !mod.EXPLAIN[t.id]).map((t) => t.id)).toEqual([]);
  });
  // the owner's brief (2026-12-21): at least 8 items in every closed task
  it('has at least 8 items in every closed task', () => {
    expect(tasks.filter((t) => t.items.length < 8).map((t) => t.id)).toEqual([]);
  });
});

describe('9. klass emakeel module 4: lessons and curriculum', () => {
  const records = ek9CurriculumRecords();
  it('matches the curriculum records ek9-016…020 (Õppevara module 4)', () => {
    expect(Object.keys(mod.LESSONS)).toEqual(['ek9-016', 'ek9-017', 'ek9-018', 'ek9-019', 'ek9-020']);
    Object.entries(mod.LESSONS).forEach(([id, lesson]) => {
      const record = records.find((r) => r.id === id);
      expect(record?.title, id).toBe(lesson.title);
      expect(record?.roadmapModuleId, id).toBe(mod.MODULE.id);
      expect(record?.roadmapModuleTitle, id).toBe(mod.MODULE.title);
    });
    expect(mod.LESSONS['ek9-020'].assessment).toBe(true);
  });
  it('gives every teaching lesson a „Raskem” task for native speakers', () => {
    Object.entries(mod.LESSONS).filter(([, l]) => !l.assessment).forEach(([id, lesson]) => {
      const all = [...lesson.discover, ...lesson.practice, ...lesson.transfer];
      expect(all.some((b) => /^Raskem/.test(b.data?.title || '')), id).toBe(true);
    });
  });
});
