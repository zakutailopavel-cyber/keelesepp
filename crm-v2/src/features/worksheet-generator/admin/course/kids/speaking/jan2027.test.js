import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GROUPS, PICTURE_BRIEFS, SLOT, SLOT_TOTAL, SPEAKING_PROGRAMS, WAVE_AT, clockPlan, partMinutes, toRun } from './jan2027.js';
import { teacherRun, partMinutes as enginePartMinutes } from '../teacherSheet.js';

const PUBLIC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../../../public');
const lessons = SPEAKING_PROGRAMS.flatMap((program) => program.lessons.map((lesson) => ({ program, lesson })));
const steps = (lesson) => [...lesson.part1, ...lesson.part2];
// every picture source of a lesson: child page, screens, kit
const pictures = (lesson) => JSON.stringify([lesson.child, lesson.screens, lesson.kit]).match(/\/kids-art\/[a-z-]+\.svg/g) || [];
const placeholders = (lesson) => [...JSON.stringify([lesson.child, lesson.screens]).matchAll(/"ph":"([^"]+)"/g)].map((m) => m[1]);

describe('kids speaking programme, January 2027 (ks58, ks811)', () => {
  it('two new programmes with three Sundays each; the old k56 / k11 ids are not reused', () => {
    expect(SPEAKING_PROGRAMS.map((p) => p.id)).toEqual(['ks58', 'ks811']);
    expect(lessons.map(({ lesson }) => lesson.id)).toEqual(['ks58-001', 'ks58-002', 'ks58-003', 'ks811-001', 'ks811-002', 'ks811-003']);
    expect(lessons.map(({ lesson }) => lesson.iso)).toEqual(['2027-01-10', '2027-01-17', '2027-01-24', '2027-01-10', '2027-01-17', '2027-01-24']);
  });

  it('the Sunday is 10:00–12:00 = 5 + 45 + 20 + 45 + 5, each part exactly 45 minutes', () => {
    expect(SLOT_TOTAL).toBe(120);
    lessons.forEach(({ lesson }) => {
      expect(partMinutes(lesson.part1), `${lesson.id} 1. osa`).toBe(SLOT.part);
      expect(partMinutes(lesson.part2), `${lesson.id} 2. osa`).toBe(SLOT.part);
      const plan = clockPlan(lesson);
      expect(plan[0].from).toBe('10:00');
      expect(plan.at(-1).to).toBe('12:00');
      expect(plan.find((p) => p.kind === 'snack')).toMatchObject({ from: '10:50', to: '11:10', min: 20 });
      // consecutive steps: every step starts where the last one ended
      plan.slice(1).forEach((p, i) => expect(p.from, `${lesson.id} ${p.step?.name}`).toBe(plan[i].to));
    });
  });

  it('every step has minutes, grouping, the Russian description and Estonian phrases with a translation', () => {
    lessons.forEach(({ lesson }) => steps(lesson).forEach((s) => {
      expect(s.min, `${lesson.id} ${s.name}`).toBeGreaterThan(0);
      expect(Object.keys(GROUPS), `${lesson.id} ${s.name}`).toContain(s.group);
      expect(s.do.length, `${lesson.id} ${s.name}`).toBeGreaterThan(20);
      expect(s.say.length, `${lesson.id} ${s.name}`).toBeGreaterThan(0);
      s.say.forEach(([et, ru]) => expect(Boolean(et && ru), `${lesson.id} ${s.name}: ${et}`).toBe(true));
    }));
  });

  it('each part says what to add and what to drop; the snack has its Estonian phrases', () => {
    lessons.forEach(({ lesson }) => {
      [lesson.if1, lesson.if2].forEach((x) => expect(Boolean(x.more && x.less), lesson.id).toBe(true));
      expect(lesson.snack.say.length, lesson.id).toBeGreaterThanOrEqual(3);
      expect(lesson.snack.say.some(([et]) => /Head isu/.test(et)), lesson.id).toBe(true);
    });
  });

  it('screens and sheet tasks named in the steps exist', () => {
    lessons.forEach(({ lesson }) => {
      const screenIds = lesson.screens.map((s) => s.id);
      const tasks = lesson.child.sections.flatMap((sec) => (sec.type === 'row' ? sec.items : [sec])).filter((sec) => sec.n).map((sec) => `ül ${sec.n}`);
      [...steps(lesson), lesson.arrival].forEach((s) => {
        if (s.screen) expect(screenIds, `${lesson.id} ${s.name || 'saabumine'}`).toContain(s.screen);
        if (s.sheet) expect(tasks, `${lesson.id} ${s.name}`).toContain(s.sheet);
      });
      // every task of the child page is used in the run
      tasks.forEach((t) => expect(steps(lesson).some((s) => s.sheet === t), `${lesson.id} ${t}`).toBe(true));
    });
  });

  it('pictures exist on disk; missing pictures are placeholders with a brief', () => {
    lessons.forEach(({ lesson }) => {
      pictures(lesson).forEach((src) => expect(fs.existsSync(path.join(PUBLIC, src)), `${lesson.id} ${src}`).toBe(true));
      placeholders(lesson).forEach((id) => expect(PICTURE_BRIEFS[id], `${lesson.id} ${id}`).toBeTruthy());
    });
  });

  it('speaking-first load: new words ≤ 8 (5–8) / ≤ 10 (8–11), movement in every part, the sheet is one task block', () => {
    lessons.forEach(({ program, lesson }) => {
      expect(lesson.newWords.length, lesson.id).toBeLessThanOrEqual(program.young ? 8 : 10);
      [lesson.part1, lesson.part2].forEach((part, i) => expect(part.some((s) => s.group === 'stand' || s.group === 'walk'), `${lesson.id} part ${i + 1}`).toBe(true));
      // paper work (tables) never longer than 11 minutes in a row
      steps(lesson).filter((s) => s.group === 'tables').forEach((s) => expect(s.min, `${lesson.id} ${s.name}`).toBeLessThanOrEqual(11));
      if (program.young) expect(lesson.targets.young && lesson.targets.old, lesson.id).toBeTruthy();
    });
  });

  it('the three Sundays of a group are not one template: different opening, form and first step', () => {
    SPEAKING_PROGRAMS.forEach((program) => {
      const ls = program.lessons;
      expect(new Set(ls.map((l) => l.opening)).size, program.id).toBe(3);
      expect(new Set(ls.map((l) => l.form[0])).size, program.id).toBe(3);
      // the first step after the ritual (the hook) differs
      expect(new Set(ls.map((l) => l.part1.find((s) => !/Tere-ring/.test(s.name)).name)).size, program.id).toBe(3);
    });
  });

  it('never „урок 1/2” — the halves are „1. osa” and „2. osa”', () => {
    expect(JSON.stringify(SPEAKING_PROGRAMS)).not.toMatch(/урок [12]\b|Урок [12]\b/);
  });

  it('the run converts to the kids sheet engine format (teacherSheet.js) with 45 + 45 minutes', () => {
    lessons.forEach(({ lesson }) => {
      const run = teacherRun({ run: toRun(lesson) }, {});
      expect(run.detailed).toBe(true);
      expect(enginePartMinutes(run.part1), lesson.id).toBe(45);
      expect(enginePartMinutes(run.part2), lesson.id).toBe(45);
    });
  });
  it('Astra 20.12: obligatory speech before 10:47 — the one step running at 10:47 is the hand-washing wave', () => {
    const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
    lessons.forEach(({ lesson }) => {
      const at = toMin(WAVE_AT);
      const p1 = clockPlan(lesson).filter((p) => p.kind === 'part1');
      const running = p1.filter((p) => toMin(p.from) <= at && at < toMin(p.to));
      expect(running.length, lesson.id).toBe(1);
      expect(running[0].step.wave, `${lesson.id} ${running[0].step.name}`).toBe(true);
      expect(steps(lesson).filter((s) => s.wave).length, lesson.id).toBe(1);
    });
  });

  it('Astra 20.12: every turn-taking / performance step says how many children it holds and what to do with a big group', () => {
    const turnTaking = (s) => [13, 24, 25, 30, 32, 33].includes(s.bank) || /^Lõpp|^Teeme ise|^Telefonis|^Kool tagurpidi|^Reportaaž|^Memo|pood$/.test(s.name);
    lessons.forEach(({ lesson }) => {
      const tt = steps(lesson).filter(turnTaking);
      expect(tt.length, lesson.id).toBeGreaterThan(2);
      tt.forEach((s) => expect(Boolean(s.fit?.cap && s.fit?.big), `${lesson.id} ${s.name}`).toBe(true));
    });
  });

  it('Astra 20.12: at the snack every child makes one request on the topic of the day', () => {
    lessons.forEach(({ lesson }) => {
      const [et, ru] = lesson.snack.ask || [];
      expect(Boolean(et && ru), lesson.id).toBe(true);
    });
  });

  it('Astra 20.12 Estonian: 24.01 (5–8) has one „klots” only; 17.01 (8–11) asks full „Kas sa …?” questions and the call has two branches', () => {
    const [, ks58b, ks58c] = SPEAKING_PROGRAMS[0].lessons;
    const [ks811a, ks811b] = SPEAKING_PROGRAMS[1].lessons;
    expect(JSON.stringify(ks58c)).not.toMatch(/klotsid|klotse|blocks\.svg/);
    expect(JSON.stringify(ks58c)).toMatch(/klots\.svg/);
    const find = ks811b.child.sections.find((s) => s.type === 'find');
    expect(find.rows).toHaveLength(6);
    find.rows.forEach(([, q]) => expect(q).toMatch(/^Kas sa .+\?$/));
    const dialog = ks811b.child.sections.flatMap((s) => (s.type === 'row' ? s.items : [s])).find((s) => s.type === 'dialog');
    expect(dialog.branches.map((b) => b.label)).toEqual(['Jah', 'Ei']);
    expect(ks811b.screens.find((s) => s.id === 'E2').branches).toBe(dialog.branches);
    // 10.01 (8–11): singular „sõber” in the word bank, neutral word order in the retelling
    expect(JSON.stringify(ks811a)).not.toMatch(/sõbrad|Vaheajal ta käis/);
    // 17.01 (5–8): the 16 details are split 8 + 8 between the two „Teeme ise” stages
    expect(ks58b.prepare.make).toMatch(/I = .*\(8\); II = .*\(8\)/);
  });
});
