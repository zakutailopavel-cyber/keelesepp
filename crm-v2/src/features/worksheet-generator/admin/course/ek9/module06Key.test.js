import { describe, expect, it } from 'vitest';
import * as mod from './module06.js';
import { moduleSheets } from '../registry.js';
import { answerKeyOf } from '../../../../worksheet-studio/engine/answerKey.js';
import { ek9CurriculumRecords } from '../../../../curriculum/ek9Curriculum.js';

// every explanation belongs to a task of the module and has exactly one line per item of the teacher's key
describe('9. klass emakeel module 6: teacher key explanations', () => {
  const sheets = moduleSheets(mod);
  const tasks = Object.values(sheets).flatMap((phases) => Object.values(phases)).flatMap((doc) => answerKeyOf(doc));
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

  // the real need (owner 2026-12-21): slow on time — every lesson ends with a timed essay of at least 200 words, the
  // check gives the exam's 90 minutes (plan + essay), and the essay is graded on the exam's 40-point grid
  it('times every essay and grades the check on the exam grid', () => {
    Object.entries(sheets).forEach(([lessonId, phases]) => {
      const essay = phases.transfer.blocks.find((b) => b.type === 'guidedletter');
      expect(essay?.data.minutes, lessonId).toBeGreaterThan(0);
      expect(essay.data.minWords, lessonId).toBeGreaterThanOrEqual(200);
    });
    const check = sheets['ek9-030'].transfer.blocks;
    expect(check.filter((b) => b.data?.minutes).reduce((n, b) => n + b.data.minutes, 0)).toBe(90);
    const grid = check.find((b) => b.type === 'examrubric');
    expect(grid.data.criteria.map((c) => c.max)).toEqual([20, 10, 5, 5]);
  });

  it('matches the course curriculum (lesson ids, titles, module)', () => {
    const records = ek9CurriculumRecords();
    Object.entries(mod.LESSONS).forEach(([id, lesson]) => {
      const record = records.find((r) => r.id === id);
      expect(record?.title, id).toBe(lesson.title);
      expect(record?.roadmapModuleId).toBe(mod.MODULE.id);
      expect(record?.roadmapModuleTitle).toBe(mod.MODULE.title);
    });
  });
});
