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

// Every V7 course (course key ending in „v7”: b1v7, b2v7, …) runs the V7 gates; the first lesson of each course has no
// lesson before it, so it needs no „missed the lesson” example.
const V7_MODULES = COURSE_MODULES.filter((mod) => /v7$/.test(String(mod.MODULE.course || '')));
const V7_FIRST_LESSONS = new Set(Object.values(Object.groupBy(V7_MODULES, (mod) => mod.MODULE.course))
  .map((mods) => Object.keys(mods[0].LESSONS)[0]));

// V7 gates (docs/V7_LESSON_CHECKLIST.md): the checks of the author's checklist a machine can make. Every lesson after
// the first starts with a „missed the lesson” example; the decision leaves on the carry strip „Minu otsus”; the news
// (twist) never stands on the first sheet and never before the pair task (infogap) it changes.
describe.each(V7_MODULES.map((mod) => [mod.MODULE.id, mod]))('V7 gates %s', (_id, mod) => {
  it.each(Object.entries(mod.LESSONS))('%s: missed-lesson example, carry strip, news after the pair task', (lessonId, lesson) => {
    const n = lessonId.slice(-3);
    const discover = lesson.discover || [];
    const practice = lesson.practice || [];
    const ids = practice.map((b) => b.id);
    if (!V7_FIRST_LESSONS.has(lessonId)) expect(discover.some((b) => /_d_(nolesson|default)$/.test(b.id))).toBe(true);
    expect(discover.some((b) => b.type === 'twist')).toBe(false);
    const twist = practice.findIndex((b) => b.type === 'twist');
    if (twist > -1) expect(twist).toBeGreaterThan(practice.findIndex((b) => b.type === 'infogap'));
    const carry = ids.indexOf(`${n}_p_carry`);
    expect(carry).toBeGreaterThan(-1);
    // the strip records the final choice: it stands after the pair task and the news
    expect(carry).toBeGreaterThan(Math.max(twist, practice.findIndex((b) => b.type === 'infogap')));
  });
});

// V7 order gate (owner, 2026-12-19, pilot lesson 001): the carry strip „Minu otsus → järgmine tund” records the FINAL
// choice, so on „Otsusta” it is the last task — after the analysis and the new case — with only the self-check after it.
describe.each(COURSE_MODULES.filter((mod) => /^b[12]v7-/.test(String(mod.MODULE.id))).map((mod) => [mod.MODULE.id, mod]))('V7 order %s', (_id, mod) => {
  it.each(Object.entries(mod.LESSONS))('%s: carry strip is the last task before the self-check', (lessonId, lesson) => {
    const ids = (lesson.practice || []).map((b) => b.id);
    const carry = ids.findIndex((id) => /_p_carry$/.test(id));
    expect(carry, `${lessonId}: no carry strip`).toBeGreaterThan(-1);
    expect(ids.slice(carry + 1).filter((id) => !/_p_criteria$/.test(id)), `${lessonId}: tasks after the carry strip`).toEqual([]);
  });
});

// V7 gates from the live lesson 001 (owner, 2026-12-17): help speaks of the same people as the task next to it, and
// the facts of role B (its numbers) never stand on role A's card. The transcript of a voice message is hidden on
// screen by the chat block itself (engine/blocks/v7.test.jsx).
describe.each(V7_MODULES.map((mod) => [mod.MODULE.id, mod]))('V7 sheet gates %s', (_id, mod) => {
  it.each(Object.entries(mod.LESSONS))('%s: help names the people of its task; role B numbers stay off role A', (lessonId, lesson) => {
    const text = (b) => JSON.stringify(b?.data || {});
    const sheetsBefore = [];
    for (const list of [lesson.discover || [], lesson.practice || [], lesson.transfer || []]) {
      const people = new Set(list.filter((b) => b.type === 'chat').flatMap((b) => (b.data.people || []).map((p) => p.name.split(' ')[0])));
      list.forEach((b, i) => {
        if (b.type !== 'hints') return;
        const near = text(list[i - 1]) + text(list[i + 1]);
        const named = [...people].filter((name) => text(b).includes(name));
        expect(named.filter((name) => !near.includes(name)), `${b.id} names someone the neighbouring task does not`).toEqual([]);
      });
      list.forEach((b, i) => {
        if (b.type !== 'infogap') return;
        const nums = (t) => new Set((String(t || '').match(/\d+(?:[,.]\d+)?/g) || []));
        const a = nums(b.data.roleA);
        // a shared total („12 õpilast 20-st”) is context, not a fact to find out
        const totals = new Set((String(b.data.roleB || '').match(/\d+(?=-st\b)/g) || []));
        // context both partners already have: a number the learner read before the pair task (earlier sheets of the
        // lesson, earlier blocks of this sheet) or the shared situation of the role swap, stated on both cards
        const seen = nums(JSON.stringify([...sheetsBefore, ...list.slice(0, i)].map((x) => x.data)));
        const swap = (t) => String(t || '').split(/\*\*Rollivahetus:?\*\*:?/)[1] || '';
        const swapA = nums(swap(b.data.roleA));
        const shared = [...nums(swap(b.data.roleB))].filter((n) => swapA.has(n));
        const leaked = [...nums(b.data.roleB)].filter((n) => a.has(n) && !totals.has(n) && !/^[1-9]$/.test(n)
          && !String(b.data.task || '').includes(n) && !seen.has(n) && !shared.includes(n));
        expect(leaked, `${b.id}: role A shows role B's numbers`).toEqual([]);
      });
      sheetsBefore.push(...list);
    }
  });
});

// Regression of the live lesson 001 (owner, 2026-12-17): the learner reads whom and why the district is chosen
// before the map; the districts, then both voice messages, then the task with its help next to it.
describe('V7 gates cover every V7 course', () => {
  it('b1v7 and b2v7 modules are checked; each course\'s first lesson is exempt from the missed-lesson example', () => {
    expect(new Set(V7_MODULES.map((mod) => mod.MODULE.course))).toEqual(new Set(['b1v7', 'b2v7']));
    expect([...V7_FIRST_LESSONS].sort()).toEqual(['b1v7-001', 'b2v7-001']);
  });
});

describe('V7 lesson 001 Avasta order', () => {
  it('goal → map → district photos → Mari and Artur → task → help', async () => {
    const { LESSONS } = await import('./b1v7/module01.js');
    const ids = LESSONS['b1v7-001'].discover.map((b) => b.id);
    const order = ['001_d_goal', '001_d_map', '001_d_kesklinn', '001_d_mustamae', '001_d_mari', '001_d_artur', '001_d_who', '001_d_whohelp'].map((id) => ids.indexOf(id));
    expect(order.every((i) => i > -1)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    const goal = LESSONS['b1v7-001'].discover[order[0]];
    expect(goal.data.text).toMatch(/Mari.*Artur/);
    const help = JSON.stringify(LESSONS['b1v7-001'].discover[order[7]].data);
    expect(help).toContain('Mari'); expect(help).toContain('Artur');
  });
});
