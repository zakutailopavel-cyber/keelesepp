// „Tasememõõt” (owner 2026-11-29): the four course measurements keep one format — three variants with different topics,
// a letter with four points and a one-minute card with three support points, four criteria 0–5 with all six levels
// described, three marked samples (2, 3, 5) of about the right length, no dictation, ids that do not clash.
import { describe, expect, it } from 'vitest';
import { LEVEL_MEASURES, MEASURE_PARTS } from './tasememootIndex.js';
import { COURSE_MODULES, moduleNumber, moduleSheets } from './registry.js';

const COURSES = Object.keys(LEVEL_MEASURES);

describe('Tasememõõt', () => {
  it('has a measurement for A2, B1, B2 and C1', () => expect(COURSES).toEqual(['a2', 'b1', 'b2', 'c1']));

  for (const course of COURSES) {
    const m = LEVEL_MEASURES[course];
    const mod = COURSE_MODULES.find((x) => x.MODULE.id === m.moduleId);
    describe(course, () => {
      it('is a supplement in its course whose number does not clash with a numbered module', () => {
        expect(mod?.MODULE).toMatchObject({ course, supplement: true });
        const others = COURSE_MODULES.filter((x) => x.MODULE.course === course && x !== mod).map(moduleNumber);
        expect(others).not.toContain(moduleNumber(mod));
      });

      it('has algus, keskel and lõpp in one format with three different topics', () => {
        expect(m.variants.map((v) => v.part)).toEqual(MEASURE_PARTS);
        expect(new Set(m.variants.map((v) => v.topic)).size).toBe(3);
        expect(new Set(m.variants.map((v) => v.speaking.question)).size).toBe(3);
        for (const v of m.variants) {
          expect(v.writing.points).toHaveLength(4);
          expect(v.speaking.prompts).toHaveLength(3);
        }
        expect(m.words).toEqual(course === 'a2' ? [70, 90] : [100, 140]);
      });

      it('describes every score 0–5 of the four criteria', () => {
        expect(m.criteria.map((c) => c.name)).toEqual(['Kiri · sisu', 'Kiri · keel', 'Kõne · sisu', 'Kõne · keel']);
        for (const c of m.criteria) {
          expect(c.max).toBe(5);
          expect(c.levels).toHaveLength(6);
          c.levels.forEach((t) => expect(t.length).toBeGreaterThan(8));
        }
      });

      it('has marked writing samples for 2, 3 and 5 points; the 5-point one is in the word range', () => {
        expect(m.samples.map((s) => s.score)).toEqual([2, 3, 5]);
        const five = m.samples[2];
        expect(five.words).toBeGreaterThanOrEqual(m.words[0] - 5);
        expect(five.words).toBeLessThanOrEqual(m.words[1] + 5);
        expect(m.samples[0].words).toBeLessThan(five.words);
      });

      it('builds four sheets (three measurements and the guide), with no dictation and a 4 × 0–5 rubric', () => {
        const sheets = moduleSheets(mod);
        const ids = [...m.variants.map((v) => v.lessonId), m.guide.lessonId];
        expect(Object.keys(sheets)).toEqual(ids);
        for (const v of m.variants) {
          const doc = sheets[v.lessonId].discover;
          const types = doc.blocks.map((b) => b.type);
          expect(types).toEqual(expect.arrayContaining(['examwriting', 'speaking', 'examrubric']));
          expect(types).not.toContain('dictation');
          const rubric = doc.blocks.find((b) => b.type === 'examrubric');
          expect(rubric.data.criteria.map((c) => c.max)).toEqual([5, 5, 5, 5]);
          expect(doc.meta.badge).toContain('Tasememõõt');
        }
        const guide = sheets[m.guide.lessonId].discover;
        expect(guide.blocks.filter((b) => b.type === 'table')).toHaveLength(2);
        expect(guide.blocks.filter((b) => b.id.startsWith('tm_g_n'))).toHaveLength(3);
      });
    });
  }
});
