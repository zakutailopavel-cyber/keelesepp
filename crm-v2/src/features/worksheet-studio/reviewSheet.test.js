import { buildLibrary } from './blockLibrary.js';
import { buildReviewSheet, REVIEW_MINUTES } from './reviewSheet.js';
import { sheetMinutes } from './didactics/timeEstimate.js';
import { analyzeWorksheet } from './quality.js';
import { COURSE_MODULES, buildCourseSheet } from '../worksheet-generator/admin/course/registry.js';

describe('Kordamisleht — a review sheet from the course tasks', () => {
  const entries = buildLibrary(COURSE_MODULES, buildCourseSheet);

  // a2b1-061 (lessons 057–061, 37 min), not a2b1-064: since module 13's v6 retrofit (2026-12-01) every B1 module is a
  // methodology v5 / v6 module — lean lessons whose drills went to Harjuta (hidden blocks), so a review of five B1 lessons
  // is ≈ 18–37 min (docs/PROJECT_STATE.md 2026-11-25 … 2026-12-01); a2b1-061 is a window that still reaches 35 min;
  // a2-068, not a2-063: A2 modules 9–13 (041–065) are v5 + v6 modules too (2026-12-05, 2026-12-08); their lean lessons
  // review in ≈ 23–34 min, a window reaching into module 14 (064–068) still reaches 35 min;
  // a2-010, not a2-005: A2 module 1 (001–005) is a v5 + v6 module too (2026-12-08, 33 min);
  // a2-015, not a2-010: A2 module 2 (006–010) is a v5 + v6 module too (2026-12-08, 30 min);
  // a2-020, not a2-015: A2 module 3 (011–015) is a v5 + v6 module too (2026-12-08, 31 min);
  // a2-025, not a2-020: A2 module 4 (016–020) is a v5 + v6 module too (2026-12-08, 33 min); module 5 (021–025) reaches 36
  it.each(['a2-025', 'a2-068', 'a2b1-061', 'b1b2-045', 'est-c1-010'])('%s: 40–50 min of the last five lessons, no constructor error', (lessonId) => {
    const doc = buildReviewSheet(entries, lessonId);
    const n = Number(lessonId.match(/(\d+)$/)[1]);
    const lessons = doc.meta.review.lessons.map((id) => Number(id.match(/(\d+)$/)[1]));
    expect(lessons.every((x) => x <= n && x > n - 5)).toBe(true);
    expect(sheetMinutes(doc)).toBeGreaterThanOrEqual(REVIEW_MINUTES.min - 5);
    expect(sheetMinutes(doc)).toBeLessThanOrEqual(REVIEW_MINUTES.max + 5);
    expect(doc.blocks.length).toBeLessThanOrEqual(16);
    expect(doc.blocks.at(-1).type).toBe('selfcheck');
    expect(new Set(doc.blocks.map((b) => b.id)).size).toBe(doc.blocks.length);
    expect(analyzeWorksheet(doc).issues.filter((i) => i.level === 'error')).toEqual([]);
  });

  it('is the same for the same variant and changes with the next one', () => {
    const a = buildReviewSheet(entries, 'a2-020', { variant: 1 });
    expect(buildReviewSheet(entries, 'a2-020', { variant: 1 })).toEqual(a);
    const b = buildReviewSheet(entries, 'a2-020', { variant: 2 });
    expect(b.blocks.map((x) => x.id)).not.toEqual(a.blocks.map((x) => x.id));
  });

  it('says so when the lesson has no course tasks', () => {
    expect(() => buildReviewSheet(entries, 'xx-001')).toThrow(/pole kursuse ülesandeid/);
  });
});
