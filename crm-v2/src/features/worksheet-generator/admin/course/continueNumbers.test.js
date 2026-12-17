import { buildCourseSheet } from './registry.js';
import { numberDoc } from '../../../worksheet-studio/engine/registry.js';
import * as m1 from './b1v7/module01.js';

// MODULE.continueNumbers (b2v7 request 2026-12-18): „Otsusta” goes on from the last task of „Vali”
describe('MODULE.continueNumbers', () => {
  const lessonId = Object.keys(m1.LESSONS)[0];
  it('is off by default: every sheet starts at 1', () => {
    const practice = buildCourseSheet(m1, lessonId, 'practice');
    expect(practice.meta.taskStart).toBeUndefined();
    expect(Math.min(...Object.values(numberDoc(practice)).filter(Boolean))).toBe(1);
  });
  it('on: the practice sheet starts after the discover sheet, ', () => {
    const mod = { ...m1, MODULE: { ...m1.MODULE, continueNumbers: true } };
    const discover = buildCourseSheet(mod, lessonId, 'discover');
    const practice = buildCourseSheet(mod, lessonId, 'practice');
    const last = Math.max(...Object.values(numberDoc(discover)).filter(Boolean));
    expect(practice.meta.taskStart).toBe(last);
    expect(Math.min(...Object.values(numberDoc(practice)).filter(Boolean))).toBe(last + 1);
    expect(buildCourseSheet(mod, lessonId, 'transfer').meta.taskStart).toBeUndefined();
  });
});
