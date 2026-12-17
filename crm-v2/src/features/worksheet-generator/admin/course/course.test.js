import { COURSE_MODULES, moduleSheets } from './registry.js';
import fs from 'node:fs';
import { moduleProblems, problemKey, splitByBaseline } from './quality.js';
import { moduleReport } from './readiness.js';
import { keysProblems } from '../../../worksheet-studio/didactics/gates.js';
import STRICT_MODULES from './strictModules.json';

// Update the baseline after fixing course content (or once, when a check is introduced):
//   UPDATE_QUALITY_BASELINE=1 npx vitest run src/features/worksheet-generator/admin/course
const UPDATE = Boolean(globalThis.process?.env?.UPDATE_QUALITY_BASELINE);
const BASELINE_FILE = 'src/features/worksheet-generator/admin/course/qualityBaseline.json'; // run from crm-v2

describe.each(COURSE_MODULES.map((mod) => [mod.MODULE.id, mod]))('course module %s', (_id, mod) => {
  it.skipIf(UPDATE)('passes the quality gate (constructor check, level norms, variety, Harno) — no problem beyond the baseline', () => {
    const { fresh, fixed } = splitByBaseline(mod.MODULE.id, moduleProblems(moduleSheets(mod)));
    expect(fresh.map((p) => `${p.lessonId} ${p.phase} ${p.code}: ${p.text}`)).toEqual([]);
    // fixed problems leave the baseline, so they cannot come back unnoticed (run with UPDATE_QUALITY_BASELINE=1)
    expect(UPDATE ? [] : fixed).toEqual([]);
  });
  it('keeps answer keys inside the sheet', () => {
    for (const lesson of Object.values(moduleSheets(mod))) {
      for (const doc of Object.values(lesson)) {
        for (const b of doc.blocks) {
          if (b.type === 'choice') b.data.questions.forEach((q) => expect(q.options.split('\n').filter((o) => o.startsWith('*'))).toHaveLength(1));
          if (b.type === 'gaps') expect(b.data.sentences.split('\n').every((s) => s.includes('['))).toBe(true);
        }
      }
    }
  });
});

describe.skipIf(!UPDATE)('quality baseline', () => {
  it('writes the current problems of every module', () => {
    const baseline = Object.fromEntries(COURSE_MODULES.map((mod) => [mod.MODULE.id, moduleProblems(moduleSheets(mod)).map(problemKey).sort()]).filter(([, keys]) => keys.length));
    fs.writeFileSync(BASELINE_FILE, `${JSON.stringify(baseline, null, 1)}\n`);
  });
});

// Answer keys must work everywhere (one right option, a correction that differs from the error, a sort item in one
// group…): a broken key is a wrong mark for the learner, not a style question.
describe.each(COURSE_MODULES.map((mod) => [mod.MODULE.id, mod]))('answer keys of %s', (_id, mod) => {
  it('have no key errors', () => {
    const errors = Object.entries(moduleSheets(mod)).flatMap(([lessonId, phases]) => Object.entries(phases)
      .flatMap(([phase, doc]) => keysProblems(doc).filter((p) => p.level === 'error').map((p) => `${lessonId} ${phase}: ${p.text}`)));
    expect(errors).toEqual([]);
  });
});

// Modules brought to the ideal curriculum (owner 2026-10-14) stay there: every lesson passes every quality gate
// (depth, keys, level, uniqueness, vocabulary). Add a module to strictModules.json when it is done.
describe.each(COURSE_MODULES.filter((mod) => STRICT_MODULES.includes(mod.MODULE.id)).map((mod) => [mod.MODULE.id, mod]))('strict module %s', (_id, mod) => {
  it('passes every quality gate', () => {
    const report = moduleReport(mod);
    const problems = Object.entries(report.lessons).flatMap(([lessonId, lesson]) => [
      ...Object.entries(lesson.sheets).flatMap(([phase, list]) => list.map((p) => `${lessonId} ${phase} ${p.gate}: ${p.text}`)),
      ...lesson.module.map((p) => `${lessonId} ${p.gate}: ${p.text}`),
    ]);
    expect(problems).toEqual([]);
  });
});

// every exam-part header carries its course's Harno exam, so the sheet shows the real weighting and pass rule
// (docs/HARNO_LEVEL_REQUIREMENTS.md „Verified exam table”)
describe('exam-part headers name the course exam', () => {
  it.each([['a2', 'A2'], ['b1', 'B1'], ['b2', 'B2'], ['enb2', 'EN-RE']])('course %s → Harno %s', (course, level) => {
    const parts = COURSE_MODULES.filter((m) => m.MODULE.course === course)
      .flatMap((m) => Object.entries(moduleSheets(m)).flatMap(([lessonId, sheets]) => Object.values(sheets)
        // an exam sheet of another format (meta.exam: the 9th-grade e-exam mock in the B1 course) names its own exam
        .filter((doc) => !doc.meta?.exam).flatMap((doc) => doc.blocks)
        .filter((b) => b.type === 'exampart').map((b) => ({ lessonId, b }))));
    expect(parts.length).toBeGreaterThan(0);
    // docs/B1_ASSESSMENT_SPINE.md §1.4: the early B1 controls (005–025) name Harno A2 for the parts whose B1 format is not
    // taught yet — comparable with the A2-level entry test 001
    const spineA2 = course === 'b1' ? new Set(['a2b1-005', 'a2b1-010', 'a2b1-015', 'a2b1-020', 'a2b1-025']) : new Set();
    expect([...new Set(parts.filter(({ lessonId, b }) => !(spineA2.has(lessonId) && b.data.exam === 'A2')).map(({ b }) => b.data.exam))]).toEqual([level]);
  });
});

// V7 gates (docs/V7_LESSON_CHECKLIST.md): the checks of the author's checklist a machine can make. Every lesson after
// the first starts with a „missed the lesson” example; the decision leaves on the carry strip „Minu otsus”; the news
// (twist) never stands on the first sheet and never before the pair task (infogap) it changes.
describe.each(COURSE_MODULES.filter((mod) => String(mod.MODULE.id).startsWith('b1v7-')).map((mod) => [mod.MODULE.id, mod]))('V7 gates %s', (_id, mod) => {
  it.each(Object.entries(mod.LESSONS))('%s: missed-lesson example, carry strip, news after the pair task', (lessonId, lesson) => {
    const n = lessonId.slice(-3);
    const discover = lesson.discover || [];
    const practice = lesson.practice || [];
    const ids = practice.map((b) => b.id);
    if (lessonId !== 'b1v7-001') expect(discover.some((b) => /_d_(nolesson|default)$/.test(b.id))).toBe(true);
    expect(discover.some((b) => b.type === 'twist')).toBe(false);
    const twist = practice.findIndex((b) => b.type === 'twist');
    if (twist > -1) expect(twist).toBeGreaterThan(practice.findIndex((b) => b.type === 'infogap'));
    const carry = ids.indexOf(`${n}_p_carry`);
    expect(carry).toBeGreaterThan(-1);
    // the strip records the final choice: it stands after the pair task and the news
    expect(carry).toBeGreaterThan(Math.max(twist, practice.findIndex((b) => b.type === 'infogap')));
  });
});
