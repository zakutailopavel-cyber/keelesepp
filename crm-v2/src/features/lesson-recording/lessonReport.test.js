import { describe, expect, it } from 'vitest';
import { LIGHT, goalLightOf, lessonReport, sheetLight, toneTag, topicName } from './lessonReport.js';
import { lessonVerdict, plainVerdict } from './lessonVerdict.js';

// fictional learner „Mari Tamm”; every line 10 s, so the share follows the line counts
const line = (speaker, text, i) => ({ speaker, text, startMs: i * 10000, endMs: i * 10000 + 10000 });
function lesson(id, day, { student = [], teacher = [], analysis = null } = {}) {
  const transcript = [];
  const n = Math.max(student.length, teacher.length);
  for (let i = 0; i < n; i += 1) {
    if (teacher[i]) transcript.push(line('teacher', teacher[i], transcript.length));
    if (student[i]) transcript.push(line('student', student[i], transcript.length));
  }
  return { id, studentId: 'st-1', status: 'done', startedAt: `${day}T15:00:00Z`, title: 'Tervis 2', transcript, analysis };
}
const focus = [
  { key: 'inf', topic: 'pean + ma-vorm (ma pean minema)', count: 2, examples: [{ said: 'ma pean juua', corrected: 'ma pean jooma' }] },
  { key: 'num', topic: 'arvsõna + osastav', count: 1, examples: [{ said: 'kaks päev', corrected: 'kaks päeva' }] },
];
const errors = [{ said: 'ma pean juua', corrected: 'ma pean jooma' }, { said: 'ma pean süüa', corrected: 'ma pean sööma' }, { said: 'kaks päev', corrected: 'kaks päeva' }];
const talky = ['Eile mul valutas pea ja ma läksin arsti juurde kell kümme hommikul.', 'Kas apteegis saab ravimit ilma retseptita osta?', 'Arst ütles, et ma pean palju vett jooma ja puhkama.', 'Kuidas öelda, kui ma tahan aega broneerida?'];

describe('plainVerdict', () => {
  it('says what went well and the main worry without numbers', () => {
    const v = lessonVerdict({ id: 'x', words: 200, share: 60, utterance: 9, per100: 2, questions: 0 });
    const text = plainVerdict(v, 'Mari');
    expect(text).toMatch(/^Mari /);
    expect(text).toMatch(/aga ei küsinud ise küsimusi\.$/);
    expect(text).not.toMatch(/\d/);
  });
  it('„more than half” only when the share is over 50 %', () => {
    const v = lessonVerdict({ id: 'x', words: 200, share: 50, utterance: 9, per100: 2, questions: 4 });
    expect(plainVerdict(v, 'Mari')).not.toMatch(/rohkem kui pool/);
  });
  it('too little speech', () => {
    expect(plainVerdict(lessonVerdict({ words: 0 }), 'Mari')).toBe('Mari rääkis tunnis liiga vähe, et tundi hinnata.');
  });
});

describe('lessonReport', () => {
  const old1 = lesson('o1', '2026-12-01', { student: ['Jah.'], teacher: ['Kuidas läheb?', 'Ja edasi?', 'Hästi.'], analysis: { errors: [], focus: [{ key: 'inf', topic: 'pean + ma-vorm', count: 3 }] } });
  const old2 = lesson('o2', '2026-12-03', { student: ['Ei tea.'], teacher: ['Mida sa tegid?', 'Räägi.', 'Hea.'], analysis: { errors: [], focus: [] } });
  const now = lesson('r1', '2026-12-07', { student: talky, teacher: ['Räägi!'], analysis: { errors, focus } });

  it('one sentence, the evidence, and the next step from the most frequent error topic', () => {
    const r = lessonReport({ recording: now, history: [old1, old2, now], name: 'Mari Tamm' });
    expect(r.headline).toMatch(/^Mari .*Veel tuleb harjutada: „pean \+ ma-vorm”\.$/);
    expect(r.headline).not.toMatch(/%/);
    expect(r.next).toMatch(/^5 min alguses: „pean \+ ma-vorm” õpilase enda kahe lausega\./);
    expect(r.evidence).toMatch(/^Salvestuse põhjal · Mari \d+ sõna, 2 küsimust · 3 viga$/);
    expect(r.compared).toBe(2);
  });

  it('five lights in the mockup order; sheet and goal grey without the sheets', () => {
    const r = lessonReport({ recording: now, history: [old1, old2, now], name: 'Mari' });
    expect(r.lights.map((l) => l.key)).toEqual(['speech', 'errors', 'words', 'sheet', 'goal']);
    const by = Object.fromEntries(r.lights.map((l) => [l.key, l]));
    expect(by.speech.light).toBe(LIGHT.green);
    expect(by.speech.detail).toMatch(/tavaliselt .*▲/);
    // a topic repeats in the lesson: at least yellow
    expect(by.errors.light).not.toBe(LIGHT.green);
    expect(by.errors.value).toBe('3');
    expect(by.words.detail).toBe('esimest korda Mari kõnes');
    expect(by.sheet.light).toBe(LIGHT.gray);
    expect(by.sheet.word).toBe('Andmeid pole');
    expect(by.goal.light).toBe(LIGHT.gray);
  });

  it('„Korda järgmiseks”: topics by count with one sentence each', () => {
    const r = lessonReport({ recording: now, history: [old1, old2, now] });
    expect(r.repeat).toEqual([
      { n: 1, key: 'inf', topic: 'pean + ma-vorm', count: 2, said: 'ma pean juua', corrected: 'ma pean jooma' },
      { n: 2, key: 'num', topic: 'arvsõna + osastav', count: 1, said: 'kaks päev', corrected: 'kaks päeva' },
    ]);
  });

  it('„Kokkuvõttes”: newest first, this lesson marked, the typical error counted over the lessons so far', () => {
    const r = lessonReport({ recording: now, history: [now, old2, old1] });
    expect(r.recent.map((x) => x.id)).toEqual(['r1', 'o2', 'o1']);
    expect(r.recent[0]).toMatchObject({ current: true, date: '07.12' });
    expect(r.recent[1].tag).toBe('kordame');
    expect(r.typical).toEqual({ topic: 'pean + ma-vorm', total: 5, thisLesson: 2 });
    expect(r.studentId).toBe('st-1');
  });

  it('an earlier lesson does not count later lessons; a first lesson has no comparison', () => {
    const r = lessonReport({ recording: old1, history: [old1, old2, now] });
    expect(r.compared).toBe(0);
    expect(r.recent).toHaveLength(1);
    expect(r.lights.find((l) => l.key === 'words').light).toBe(LIGHT.gray);
    expect(r.typical.total).toBe(3);
  });

  it('a lesson without the AI analysis: errors grey, the next step from the verdict', () => {
    const plain = lesson('r2', '2026-12-08', { student: talky, teacher: ['Räägi!'] });
    const r = lessonReport({ recording: plain, history: [plain] });
    expect(r.lights.find((l) => l.key === 'errors')).toMatchObject({ light: LIGHT.gray, word: 'Ei analüüsitud' });
    expect(r.repeat).toEqual([]);
    expect(r.typical).toBeNull();
    expect(r.next).toBe(r.verdict.next);
    expect(r.headline).not.toMatch(/Veel tuleb harjutada/);
  });

  it('no recording → null', () => {
    expect(lessonReport({})).toBeNull();
  });
});

describe('sheet and goal lights', () => {
  const sheet = (o) => ({ status: 'done', lessonTitle: 'Tervis 2', completedAt: '2026-12-08T10:00:00Z', score: { pct: 86, correct: 43, total: 50 }, ...o });
  it('the sheet: average of done sheets, the latest one in the detail', () => {
    expect(sheetLight([sheet()])).toMatchObject({ light: LIGHT.green, value: '86 %', word: 'Hästi', detail: '„Tervis 2” · tehtud 08.12 · 43 / 50 õigesti' });
    expect(sheetLight([sheet({ score: { pct: 60 } })]).light).toBe(LIGHT.yellow);
    expect(sheetLight([sheet({ score: { pct: 40 } })]).light).toBe(LIGHT.red);
  });
  it('not done or not known is grey, never red', () => {
    expect(sheetLight([{ status: 'assigned' }])).toMatchObject({ light: LIGHT.gray, word: 'Leht tegemata' });
    expect(sheetLight([])).toMatchObject({ light: LIGHT.gray, detail: 'tunni lehte pole antud' });
    expect(sheetLight(null)).toMatchObject({ light: LIGHT.gray, word: 'Andmeid pole' });
  });
  it('goals: reached from 70 % right, list and map shapes', () => {
    const doc = { meta: { goals: { g1: 'lugemine', g2: 'sõnavara', g3: 'kirjutamine' } } };
    const g = goalLightOf([sheet({ worksheetDoc: doc, score: { pct: 80, perGoal: { g1: { ok: 4, total: 5 }, g2: { ok: 7, total: 10 }, g3: { ok: 1, total: 4 } } } })]);
    expect(g).toMatchObject({ light: LIGHT.yellow, value: '2 / 3', word: 'Osaliselt' });
    expect(g.detail).toBe('lugemine ✓ · sõnavara ✓ · kirjutamine · harjutan');
    const list = goalLightOf([sheet({ worksheetDoc: { meta: { goals: [{ id: 'a', label: 'rääkimine' }] } }, score: { perGoal: { a: { ok: 3, total: 3 } } } })]);
    expect(list).toMatchObject({ light: LIGHT.green, value: '1 / 1', word: 'Täidetud' });
    expect(goalLightOf([sheet()])).toMatchObject({ light: LIGHT.gray });
    expect(goalLightOf(null).light).toBe(LIGHT.gray);
  });
});

describe('helpers', () => {
  it('topic names without the example; tone tags as in „Kokkuvõte”', () => {
    expect(topicName('Падеж после глагола: kuhu? (lähen raamatukokku)')).toBe('Падеж после глагола');
    expect(toneTag('good')).toBe('hästi');
    expect(toneTag('alarm')).toBe('kordame');
    expect(toneTag('none')).toBeNull();
  });
});
