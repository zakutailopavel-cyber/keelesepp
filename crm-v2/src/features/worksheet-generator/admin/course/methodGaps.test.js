import { COURSE_MODULES } from './registry.js';
import { courseMethodGaps, courseModules, examFormatGaps, recyclingShare, vocabStems } from './methodGaps.js';

const COURSES = ['a2', 'b1', 'b2', 'c1'];
const gaps = COURSES.flatMap((c) => courseMethodGaps(COURSE_MODULES, c));
const v4 = new Set(COURSE_MODULES.filter((m) => m.MODULE.template === 'v4').map((m) => m.MODULE.id));

describe('methodology across a course (docs/METHODOLOGY_STANDARD.md §2)', () => {
  it('a module in lesson template v4 has no gap: listening, vocabulary, recycling', () => {
    expect(gaps.filter((g) => v4.has(g.module)).map((g) => `${g.module} ${g.code}: ${g.text}`)).toEqual([]);
  });

  // known gaps of the older modules; a rewritten module leaves the list (remove it here)
  it('lists the known gaps of the older modules', () => {
    // est-c1-module-08 left the listening list with its v6 part 1 (2026-12-09: new recording c1_072_d_radiob)
    expect(gaps.filter((g) => g.code === 'listening').map((g) => g.module)).toEqual([]);
    // a2-module-09 left the list with A2 module 8 in the final shape (its words come back in module 9);
    // est-c1-module-08 left it with module 8 part 2 (2026-12-09): it uses 31 % of module 7's words again (review words
    // and role cards, docs/C1_V6_PLAN.md);
    // est-c1-module-09 (< 30 % of module 8's words): module 8 part 2 got v6 vocabulary boxes without commas in the
    // explanations (2026-12-09), so every word now counts — module 9's v6 rewrite reviews them and leaves the list
    // est-c1-module-09 left it with its v6 part 1 (2026-12-09): review words from module 8 in every vocabulary box of 081–085
    expect(gaps.filter((g) => g.code === 'recycling').map((g) => g.module)).toEqual([]);
    // A2 left the list with module 20 in the final shape; est-c1 left it with module 10 part 1 (2026-12-09): every C1
    // module now has v6 vocabulary boxes
    expect([...new Set(gaps.filter((g) => g.code === 'no-vocabulary').map((g) => g.module.split('-module')[0]))]).toEqual([]);
  });

  it('every course trains every Harno exam format at least once', () => {
    expect(COURSES.flatMap((c) => examFormatGaps(COURSE_MODULES, c).map((g) => `${c} ${g.id}`))).toEqual([]);
  });

  it('leaves supplements (extra homework sheets) out of the course sequence', () => {
    const b2 = courseModules(COURSE_MODULES, 'b2').map((m) => m.MODULE.id);
    expect(b2).toHaveLength(18);
    expect(b2).not.toContain('b1b2-kaanded-01');
  });

  it('measures recycling by word stems', () => {
    const mod = (id, words, text) => ({ MODULE: { id, course: 'x' }, LESSONS: { l: { discover: [{ type: 'vocab', data: { words } }, { type: 'text', data: { text } }] } } });
    const prev = mod('x-module-01', 'kohtuma — встречаться, eelmisel nädalal — на прошлой неделе, saama — получать', '');
    expect(vocabStems(prev)).toEqual(['kohtu', 'eelmise']);
    expect(recyclingShare(prev, mod('x-module-02', '', 'Me kohtusime eile.'))).toBe(0.5);
  });
});
