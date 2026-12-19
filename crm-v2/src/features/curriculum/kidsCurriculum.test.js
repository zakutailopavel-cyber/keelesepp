import { describe, expect, it } from 'vitest';
import { kidsCurriculumRecords } from './kidsCurriculum.js';
import { KIDS_MODULES, KIDS_PROGRAMS } from '../worksheet-generator/admin/course/kids/sheets.js';

// lessons with their own detailed run (kids/teacherSheet.js, 20.12.2026): the CRM plan follows the run, not plans.js
const RUN = new Set(KIDS_PROGRAMS.flatMap((p) => p.lessons.map((l, i) => (l.run ? `${p.id}-${String(i + 1).padStart(3, '0')}` : '')).filter(Boolean)));

describe('children’s courses in Õppevara', () => {
  const records = kidsCurriculumRecords();
  it('56 lessons with the ids, titles and levels of the sheets', () => {
    expect(records).toHaveLength(56);
    const lessons = Object.assign({}, ...KIDS_MODULES.map((mod) => Object.fromEntries(Object.entries(mod.LESSONS).map(([id, l]) => [id, { ...l, module: mod.MODULE }]))));
    records.forEach((r) => {
      expect(lessons[r.id], r.id).toBeDefined();
      expect(r.title).toBe(lessons[r.id].title);
      expect(r.level).toBe(lessons[r.id].module.level);
    });
  });
  it('every lesson has the teacher’s plan minute by minute and a home task', () => {
    records.forEach((r) => {
      expect(r.description, r.id).toMatch(/Ход урока \(60 мин\)|1-я ЧАСТЬ \(45 мин\)/);
      expect(r.description, r.id).toMatch(/Домой \(родителям\)/);
      expect(r.description.split('\n').filter((l) => /^\d\. /.test(l)).length, r.id).toBeGreaterThanOrEqual(5);
    });
    expect(records.filter((r) => r.roadmapTag === 'Pidu').map((r) => r.id)).toEqual(['k56-012', 'k67-012', 'k89-012', 'k11-020']);
  });

  it('the speaking club 10–12: two lessons of 45 min with a snack, 12 meetings, in the „Lastele” tab', () => {
    const club = records.filter((r) => r.id.startsWith('k11-'));
    expect(club).toHaveLength(20);
    expect(club.map((r) => r.roadmapModuleNumber)).toEqual([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5]);
    expect(club.filter((r) => r.roadmapTag === 'Projekt').map((r) => r.id)).toEqual(['k11-004', 'k11-008', 'k11-012', 'k11-016']);
    club.forEach((r) => {
      expect(r.level).toBe('Klubi 10–12 a');
      expect(r.description, r.id).toMatch(/1-я ЧАСТЬ \(45 мин\)[\s\S]*ПЕРЕКУС[\s\S]*2-я ЧАСТЬ \(45 мин\)/);
      expect(r.contactMinutes).toBe(90);
    });
  });
});

describe('speaking club variety (owner 2026-11-21: „давай разбавим”)', () => {
  const club = kidsCurriculumRecords().filter((r) => r.id.startsWith('k11-'));
  it('every meeting has two movement breaks, a „Leia keegi” format, no stickers; sheets 1–2 are the lessons, 3 the cards', () => {
    for (const r of club) {
      expect(r.description, r.id).not.toMatch(/наклейк|Паспорт клуба/);
      expect(r.description, r.id).toMatch(/лист 3 «Kaardid»/);
      if (RUN.has(r.id)) {
        expect(r.description.match(/^\d+\. Движение/gm)?.length, r.id).toBe(2);
        continue;
      }
      expect(r.description.match(/Разминка-движение \(3 мин\)/g)?.length, r.id).toBe(2);
      expect(r.description, r.id).toMatch(/— сегодня (подписи|бинго|репортёр|наперегонки)/);
      expect(r.description, r.id).not.toMatch(/наклейк|Паспорт клуба/); // owner 2026-11-22: no stickers for 9–11
      expect(r.description, r.id).toMatch(/лист 3 «Kaardid»/);
    }
  });
  it('neighbouring meetings differ: other breaks, other „Leia keegi” format, other start of lesson 1', () => {
    const breaks = (d) => d.match(/Разминка-движение \(3 мин\): «([^»]+)»/g).join('|');
    const find = (d) => d.match(/— сегодня (\S+)/)[1];
    const first = (d) => d.split('1-я ЧАСТЬ (45 мин):\n')[1].split('\n')[1];
    for (let i = 1; i < club.length; i += 1) {
      if (RUN.has(club[i].id) || RUN.has(club[i - 1].id)) continue;
      expect(breaks(club[i].description), club[i].id).not.toBe(breaks(club[i - 1].description));
      expect(find(club[i].description), club[i].id).not.toBe(find(club[i - 1].description));
      expect(first(club[i].description), club[i].id).not.toBe(first(club[i - 1].description));
    }
  });
  it('the talk grows: pairs in modules 1–2, threes in 3–4, the whole group in module 5', () => {
    const byId = Object.fromEntries(club.map((r) => [r.id, r.description]));
    expect(byId['k11-002']).toMatch(/Рассказ в парах/);
    expect(byId['k11-010']).toMatch(/Рассказ в тройках/);
    expect(byId['k11-018']).toMatch(/Минута рассказа и «Ma oskan» \(13 мин\)/);
  });
});

// review of PR 1391: the plan in the CRM and the plan printed on the sheets were two different plans
describe('5–6, 6–7 and the club: the CRM plan is the plan printed on the sheets', () => {
  const records = kidsCurriculumRecords().filter((r) => /^k(56|67|11)-/.test(r.id));
  const sheets = Object.assign({}, ...KIDS_MODULES.map((mod) => mod.LESSONS));
  const crmSteps = (description, part) => [...description.split(`${part}-я ЧАСТЬ (45 мин):\n`)[1].split('\n\n')[0].matchAll(/^\d+\. (.+?) \((\d+) мин\)(?: \[[^\]]*\])?: \S/gm)].map((m) => `${m[1]} — ${m[2]}`);
  // the teacher sheet (meta.teacherPage.plan): „0–7: name [where] — …” lines between „1. osa” and „2. osa”
  const sheetSteps = (plan, part) => {
    const from = plan.findIndex((l) => l.startsWith(`${part}. osa`));
    const to = part === 1 ? plan.findIndex((l) => l.startsWith('2. osa')) : plan.length;
    return plan.slice(from + 1, to).filter((l) => /^\d+–\d+: /.test(l));
  };
  // a CRM step „name — 7” is the teacher-sheet line „0–7: name …” (a name may itself contain „ — ”)
  const sameSteps = (crm, lines) => crm.length === lines.length && crm.every((step, i) => {
    const min = Number(step.split(' — ').pop());
    const name = step.slice(0, step.lastIndexOf(' — '));
    const [, a, b, rest] = lines[i].match(/^(\d+)–(\d+): (.*)$/);
    return Number(b) - Number(a) === min && rest.startsWith(name);
  });
  it('56 lessons: the same steps in the same order with the same minutes, 45 + 45 with the snack between', () => {
    expect(records).toHaveLength(44);
    for (const r of records) {
      expect(r.description, r.id).toMatch(/1-я ЧАСТЬ \(45 мин\):[\s\S]*ПЕРЕКУС \(10–15 мин\)[\s\S]*2-я ЧАСТЬ \(45 мин\):/);
      [1, 2].forEach((part) => {
        const phase = `part ${part}`;
        const steps = crmSteps(r.description, part);
        expect(sameSteps(steps, sheetSteps(sheets[r.id].teacherSheet.plan, part)), `${r.id} ${phase}: ${steps.join(' | ')}`).toBe(true);
        expect(steps.length, `${r.id} ${phase}`).toBeGreaterThanOrEqual(5);
        expect(steps.reduce((sum, step) => sum + Number(step.split(' — ').pop()), 0), `${r.id} ${phase}`).toBe(45);
      });
      // no step without a description, no task that is not on the sheets
      expect(r.description, r.id).not.toMatch(/^\d+\. .*мин\): *$/m);
      const text = JSON.stringify(sheets[r.id]);
      ['Kirjuta lünka', 'Pane sõnad järjekorda', 'кроссворд', 'Lauamäng', 'Ühenda sõna ja pilt', 'Pildikaardid', 'Joonista ja räägi'].forEach((task) => {
        if (r.description.includes(task)) expect(text.toLowerCase().includes(task === 'кроссворд' ? 'ristsõna' : task.toLowerCase()), `${r.id}: ${task}`).toBe(true);
      });
    }
  });
  it('5–6 and 6–7: every lesson has a second game on the same topic (owner 2026-11-28)', () => {
    for (const r of records.filter((x) => !x.id.startsWith('k11'))) {
      expect(r.description.match(/^\d+\. Игра[^(]* \(\d+ мин\)(?: \[[^\]]*\])?: \S/gm)?.length, r.id).toBe(2);
      if (RUN.has(r.id)) continue;
      expect(r.description, r.id).toMatch(/та же тема шире/);
      expect(r.description, r.id).toMatch(/Подвижная минутка \(5 мин\): \S/);
    }
  });
});

describe('preschool module 1 with Kriksu (owner 2026-11-22)', () => {
  const young = kidsCurriculumRecords().filter((r) => /^k56-00[1-4]$/.test(r.id));
  it('lessons 1–4: comic, board game, stickers; from lesson 2 a review of the last lesson', () => {
    for (const r of young) {
      expect(r.description, r.id).toMatch(/Kriksu[^(\n]* \(7 мин\)/);
      expect(r.description, r.id).toMatch(/Lauamäng/);
      expect(r.description, r.id).toMatch(/наклейка в карточку Kriksu/);
      if (r.id !== 'k56-001') expect(r.description, r.id).toMatch(/Повторение[^(\n]* \(5 мин\)/);
    }
  });
});

describe('speaking club module 1: every lesson is exactly 45 minutes (review 2026-11-22)', () => {
  const club = kidsCurriculumRecords().filter((r) => /^k11-00[1-4]$/.test(r.id));
  it('lesson 1 and lesson 2 add up to 45', () => {
    for (const r of club) {
      for (const part of ['1-я ЧАСТЬ (45 мин):', '2-я ЧАСТЬ (45 мин):']) {
        const body = r.description.split(part)[1].split('\n\n')[0];
        const minutes = [...body.matchAll(/^\d+\. [^\n]*?\((\d+) мин/gm)].reduce((sum, m) => sum + Number(m[1]), 0);
        expect(minutes, `${r.id} ${part}`).toBe(45);
      }
    }
  });
});
