import { describe, expect, it } from 'vitest';
import { buildStudentSummary, checkByKind, courseSummary, CRITERIA, harjutaOf, parentTextOf, recurringMistakes, reviewList, verdictSentence } from './studentSummary.js';
import a2Roadmap from '../curriculum/a2Roadmap.json';
import a2Shard from '../../../../data/keelesepp-a2-roadmap-05.json';
import b2Shard from '../../../../data/keelesepp-b1-b2-roadmap-06.json';

// fictional learners only (public repo): no real names, emails or prices
const now = Date.parse('2026-12-08T12:00:00Z');
const daysAgo = (n) => new Date(now - n * 86400000).toISOString().slice(0, 10);
const held = (n, extra = {}) => ({ id: `l${n}`, date: daysAgo(n), status: 'Toimunud', topic: `Tund ${n}`, ...extra });
const absent = (n) => ({ id: `a${n}`, date: daysAgo(n), status: 'Puudus (mõjuva põhjuseta)' });
const noPercent = (text) => expect(text).not.toMatch(/%|\d/);

const sheet = (id, ago, perGoal, extra = {}) => ({
  id, status: 'done', completedAt: `${daysAgo(ago)}T10:00:00Z`, dueDate: daysAgo(ago + 1),
  worksheetDoc: { blocks: [{ id: 'b' }] }, answers: { 'b:0': 'x' }, score: { correct: 8, total: 10, pct: 80, perGoal }, ...extra,
});
const recording = (id, ago, errors, words = 120) => ({
  id, invitationId: id, status: 'done', startedAt: `${daysAgo(ago)}T09:00:00Z`, language: 'et',
  transcript: [{ speaker: 'student', text: 'Ma elan Tallinnas ja töötan koolis.' }, { speaker: 'teacher', text: 'Väga hea.' }],
  analysis: { checked: 12, errors, speech: { words, langWords: Math.round(words * 0.6) } },
});

describe('buildStudentSummary — no data at all', () => {
  it('says honestly „andmeid pole”, every row noData and null (never 0)', () => {
    const s = buildStudentSummary({ student: { id: 'x', level: 'A2', targetLevel: 'B1' }, now });
    expect(s.noData).toBe(true);
    expect(s.verdict.sentence).toBe('Andmeid on veel vähe: pärast 3 tundi tuleb esimene kokkuvõte.');
    expect(s.verdict.tone).toBe('none');
    expect(s.criteria).toHaveLength(8);
    expect(s.criteria.map((c) => c.key)).toEqual(CRITERIA.map((c) => c.key));
    for (const c of s.criteria) { expect(c.noData).toBe(true); expect(c.pct).toBeNull(); expect(c.trend).toBeNull(); }
    expect(s.mistakes).toEqual([]);
    expect(s.lessons).toEqual([]);
    expect(s.review).toEqual([]);
    expect(s.course).toMatchObject({ noData: true, courseTitle: null, lastModuleCheck: null });
    expect(s.beforeLesson.twoMistakes).toEqual([]);
    noPercent(s.parentText);
  });

  it('works with no arguments', () => {
    expect(buildStudentSummary().noData).toBe(true);
  });
});

describe('buildStudentSummary — only attendance', () => {
  const lessons = [held(2), held(9), absent(16), held(23), held(40)];
  const s = buildStudentSummary({ student: { level: 'A2', targetLevel: 'B1' }, lessons, now });

  it('fills only Kohalkäimine; the language rows stay noData', () => {
    const att = s.criteria.find((c) => c.key === 'attendance');
    expect(att).toMatchObject({ pct: 75, noData: false }); // 30 days: 3 of 4 (the lesson 40 days ago is outside)
    expect(s.criteria.filter((c) => !c.noData).map((c) => c.key)).toEqual(['attendance']);
    expect(s.noData).toBe(false);
  });

  it('lists the last 4 lessons, newest first, an absence tagged „puudus”', () => {
    expect(s.lessons.map((l) => l.date)).toEqual([daysAgo(2), daysAgo(9), daysAgo(16), daysAgo(23)]);
    expect(s.lessons[2].tag).toBe('puudus');
    expect(s.lessons[0]).toMatchObject({ lessonId: 'l2', title: 'Tund 2', tag: null });
  });

  it('the parent text has no numbers', () => noPercent(s.parentText));
});

describe('criteria trend', () => {
  it('is the last 30 days minus the 30 before: up when attendance got better', () => {
    // 30–60 days ago: 2 held, 2 absent (50 %); the last 30 days: 4 of 4 (100 %)
    const lessons = [held(3), held(10), held(17), held(24), held(35), absent(40), held(45), absent(50)];
    const att = buildStudentSummary({ lessons, now }).criteria.find((c) => c.key === 'attendance');
    expect(att.pct).toBe(100); // the same 30-day window as the trend (B9), not the verdict's 60 days
    expect(att.trend).toBe(50);
  });

  it('down when attendance got worse', () => {
    const lessons = [absent(3), held(10), absent(17), held(24), held(35), held(40), held(45), held(50)];
    const att = buildStudentSummary({ lessons, now }).criteria.find((c) => c.key === 'attendance');
    expect(att.trend).toBeLessThan(0);
  });

  it('no trend when the earlier window has too little data', () => {
    const lessons = [held(3), held(10), held(17)];
    expect(buildStudentSummary({ lessons, now }).criteria.find((c) => c.key === 'attendance').trend).toBeNull();
  });
});

describe('harjutaOf', () => {
  it('3 practice days a week = 100 %, none → null (not 0)', () => {
    const days = Array.from({ length: 13 }, (_, i) => daysAgo(i * 2));
    expect(harjutaOf(days, now).pct).toBe(100);
    expect(harjutaOf([daysAgo(1), daysAgo(3)], now)).toMatchObject({ days: 2, pct: 16 });
    expect(harjutaOf([], now)).toEqual({ days: 0, pct: null });
  });
});

describe('recurringMistakes', () => {
  const grouped = [
    { status: 'done', startedAt: `${daysAgo(2)}T09:00:00Z`, analysis: { errors: [
      { said: 'Ma ei loen.', corrected: 'Ma ei loe.', kind: 'vorm' },
      { said: 'Eile ma läksin poodi.', corrected: 'Eile läksin ma poodi.', kind: 'sõnajärg' },
      { said: 'kahtlane', corrected: 'kahtlane lause', unsure: true },
    ] } },
    { status: 'done', startedAt: `${daysAgo(9)}T09:00:00Z`, analysis: { errors: [
      { said: 'Ta ei tuleb.', corrected: 'Ta ei tule.', kind: 'vorm' },
      { said: 'Ma ostsin leib.', corrected: 'Ma ostsin leiba.', kind: 'vorm' },
    ] } },
    // older than the window: not counted
    { status: 'done', startedAt: `${daysAgo(90)}T09:00:00Z`, analysis: { errors: [{ said: 'Me ei läheme.', corrected: 'Me ei lähe.' }] } },
  ];
  const assignments = [{ status: 'done', completedAt: `${daysAgo(5)}T10:00:00Z`, errorLog: [
    { blockLabel: 'Eitus', given: 'Ma ei oskan.', correct: 'Ma ei oska.' },
    { blockLabel: 'Eitus', given: '(vastamata)', correct: 'Ma ei tea.' },
  ] }];

  it('groups lesson and sheet errors by the grammar rule, most frequent first, with one example', () => {
    const list = recurringMistakes({ grouped, assignments, since: daysAgo(30) });
    expect(list.length).toBeLessThanOrEqual(4);
    const top = list[0];
    expect(top.count).toBe(3); // three „ei + present” mistakes from 2 lessons and a sheet
    expect(top.ruleId).toBeTruthy();
    expect(top.sources).toEqual(['lesson', 'sheet']);
    expect(top.example).toEqual({ wrong: 'Ma ei loen.', right: 'Ma ei loe.' });
    // the unsure error and the unanswered gap are not mistakes; the 90-day-old lesson is outside the window
    expect(list.reduce((n, m) => n + m.count, 0)).toBeLessThanOrEqual(5);
  });

  it('reads studio sheets through describe()', () => {
    const doc = { blocks: [{ id: 'g' }] };
    const studio = [{ status: 'done', completedAt: `${daysAgo(1)}T10:00:00Z`, worksheetDoc: doc, errorLog: [{ key: 'g:0.0', answer: 'loen' }, { key: 'g:1.0', answer: 'tuleb' }] }];
    const describeFn = () => [{ answer: 'Ma ei loen.', expected: 'Ma ei loe.', task: 'Ülesanne 2 · Eitus' }, { answer: 'Ta ei tuleb.', expected: 'Ta ei tule.', task: 'Ülesanne 2 · Eitus' }];
    const list = recurringMistakes({ assignments: studio, since: daysAgo(30), describe: describeFn });
    expect(list).toHaveLength(1);
    expect(list[0]).toMatchObject({ count: 2, sources: ['sheet'] });
  });

  it('nothing → []', () => expect(recurringMistakes()).toEqual([]));
});

describe('reviewList — never ahead of the lessons held', () => {
  const item = (lessonId, n, grammar) => ({
    id: `${lessonId}/${n}`, course: 'b1', level: 'B1', lessonId, moduleId: 'm1', moduleIndex: 0, phase: 'practice',
    type: 'form', before: `Lause ${lessonId} ${n}`, after: '.', answers: [`vorm${n}`], options: [`vorm${n}`, 'vale'], grammar, explain: { et: '' },
  });
  const many = (lessonId, grammar) => Array.from({ length: 6 }, (_, i) => item(lessonId, i + 1, [grammar]));
  const items = [...many('a2b1-001', 'partitive'), ...many('a2b1-002', 'partitive'), ...many('a2b1-003', 'conditional')];
  const grammar = {
    at: daysAgo(1),
    points: {
      partitive: { right: 2, asked: 8, lastAt: daysAgo(1), recent: [false, false, true, false, false, true, false, false] },
      conditional: { right: 0, asked: 5, lastAt: daysAgo(1), recent: [false, false, false, false, false] },
    },
    wrong: [{ id: 'a2b1-003/1', at: daysAgo(2) }, { id: 'a2b1-002/3', at: daysAgo(1) }],
  };
  const lessons = [held(7, { topicLessonId: 'a2b1-002' })];
  const words = [{ id: 'w1', word: 'kõrvits', translation: 'pumpkin', box: 0, reviews: 2, reviewedAt: daysAgo(1) }, { id: 'w2', word: 'õun', box: 4, reviews: 5 }];

  it('only topics and sentences of held lessons; grammar first, then sentences, then words', () => {
    const list = reviewList({ items, grammar, words, lessons, now });
    expect(list.map((r) => r.kind)).toEqual(['grammar', 'sentence', 'word']);
    expect(list[0].id).toBe('partitive');
    expect(list[1].id).toBe('a2b1-002/3');
    expect(list.some((r) => r.id === 'conditional' || String(r.id).startsWith('a2b1-003'))).toBe(false);
    expect(list[2]).toMatchObject({ label: 'kõrvits' });
  });

  it('no held course lesson → no course items at all (only forgotten words)', () => {
    expect(reviewList({ items, grammar, words, lessons: [], now }).map((r) => r.kind)).toEqual(['word']);
    expect(reviewList({ items, grammar, lessons: [{ ...held(3, { topicLessonId: 'a2b1-003' }), status: 'Tühistatud' }], now })).toEqual([]);
  });

  it('at most 5', () => {
    const lotsOfWords = Array.from({ length: 9 }, (_, i) => ({ id: `w${i}`, word: `sõna${i}`, box: 0, reviews: 1 }));
    expect(reviewList({ words: lotsOfWords, now })).toHaveLength(5);
  });
});

describe('buildStudentSummary — full data (fictional learner Mari Tamm)', () => {
  const student = { id: 'demo', name: 'Mari Tamm', level: 'A2', targetLevel: 'B1' };
  const curriculum = [1, 2, 3, 4].map((n) => ({ id: `b1-${n}`, title: n === 2 ? 'Kontroll 1: kodu' : `Tund ${n}`, level: 'B1', roadmapModuleTitle: n <= 2 ? 'Kodu' : 'Töö', roadmapModuleNumber: n <= 2 ? 1 : 2, roadmapLessonNumber: n, ...(n === 2 ? { roadmapKind: 'assessment' } : {}) }));
  const lessons = [held(2, { topicLessonId: 'b1-3', notes: 'Rääkis palju.' }), held(9, { topicLessonId: 'b1-2' }), held(16, { topicLessonId: 'b1-1' }), absent(23), held(30), held(37)];
  const assignments = [
    sheet('s1', 3, { g_read: { ok: 9, total: 10 }, g_listen: { ok: 6, total: 10 } }, { title: 'Lugemisleht' }),
    sheet('s2', 10, { g_read: { ok: 8, total: 10 }, g_listen: { ok: 5, total: 10 } }, { errorLog: [{ blockLabel: 'Eitus', given: 'Ma ei oskan.', correct: 'Ma ei oska.' }] }),
    sheet('s3', 12, {}, { title: 'Kontroll 1: kodu', lessonId: 'b1-2', score: { correct: 8, total: 10, pct: 80 } }),
  ];
  const recordings = [
    recording('r1', 2, [{ said: 'Ma ei loen.', corrected: 'Ma ei loe.', kind: 'vorm' }, { said: 'Ta ei tuleb.', corrected: 'Ta ei tule.', kind: 'vorm' }]),
    recording('r2', 9, [{ said: 'Me ei läheme.', corrected: 'Me ei lähe.', kind: 'vorm' }]),
  ];
  const s = buildStudentSummary({ student, lessons, assignments, recordings, harjuta: { days: [daysAgo(1), daysAgo(3), daysAgo(5)] }, course: { curriculum }, now });

  it('verdict: a plain sentence without numbers and a next step', () => {
    expect(s.noData).toBe(false);
    noPercent(s.verdict.sentence);
    expect(s.verdict.sentence).not.toMatch(/Teekond|sõnavara/i); // vocabulary has no data: never named
    expect(s.verdict.nextStep.length).toBeGreaterThan(10);
  });

  it('8 criteria; measured ones carry a number, the rest noData', () => {
    const by = Object.fromEntries(s.criteria.map((c) => [c.key, c]));
    expect(by.reading.noData).toBe(false);
    expect(by.listening.noData).toBe(false);
    expect(by.grammar.noData).toBe(false);
    expect(by.speaking.noData).toBe(false);
    expect(by.attendance.pct).toBe(80); // 30 days: 4 held of 5
    expect(by.homework.noData).toBe(false);
    expect(by.homework.basis).toMatch(/Harjuta 3 päeva/);
    expect(by.vocabulary).toMatchObject({ noData: true, pct: null });
  });

  it('mistakes, lessons, course, before-lesson card and parent text', () => {
    expect(s.mistakes[0]).toMatchObject({ count: 4 });
    expect(s.lessons).toHaveLength(4);
    expect(s.lessons[0]).toMatchObject({ lessonId: 'l2', note: 'Rääkis palju.' });
    expect(['hästi', 'kordame', null]).toContain(s.lessons[0].tag);
    expect(s.course).toMatchObject({ courseTitle: 'B1', modulesTotal: 2, modulesDone: 1, noData: false });
    expect(s.course.currentModule.title).toMatch(/Töö/);
    expect(s.course.lastModuleCheck).toMatchObject({ pct: 80, grade: 4, title: 'Kontroll 1: kodu' });
    expect(s.beforeLesson.twoMistakes.length).toBeGreaterThan(0);
    expect(s.beforeLesson.twoMistakes[0]).toMatch(/→/);
    noPercent(s.parentText);
    expect(s.parentText).not.toMatch(/Mari|Tamm/);
  });
});

describe('module check by the lesson kind', () => {
  // every kind value of the course data (docs/KOKKUVOTE_MODEL.md)
  const notChecks = ['lesson', 'theme', 'grammar', 'vocabulary', 'communication', 'reading', 'listening', 'writing', 'integrated', 'project', 'review'];
  const student = { level: 'A2', targetLevel: 'B1' };
  const lesson = (n, extra = {}) => ({ id: `x-${n}`, title: `Tund ${n}`, level: 'B1', roadmapModuleTitle: 'Kodu', roadmapModuleNumber: 1, roadmapLessonNumber: n, ...extra });
  const done = (lessonId, ago, pct, extra = {}) => sheet(`s-${lessonId}`, ago, {}, { lessonId, title: `Leht ${lessonId}`, score: { correct: pct, total: 100, pct }, ...extra });
  const checkOf = (curriculum, assignments) => courseSummary({ student, curriculum, assignments }).lastModuleCheck;

  it.each(['assessment', 'check'])('kind „%s” is the check, whatever the title says', (kind) => {
    const curriculum = [lesson(1, { roadmapKind: 'theme' }), lesson(2, { roadmapKind: kind })];
    // a newer theme sheet named „Kontroll…” must not take its place
    const assignments = [done('x-2', 10, 70, { title: 'Mida ma oskan?' }), done('x-1', 1, 95, { title: 'Kontroll 9' })];
    expect(checkOf(curriculum, assignments)).toMatchObject({ pct: 70, title: 'Tund 2' }); // the course lesson's own title
  });

  it.each(notChecks)('kind „%s” is never a check: not by title, sheet meta or old lesson fields', (kind) => {
    const curriculum = [lesson(1, { roadmapKind: kind, assessment: true, format: 'exam' })];
    const meta = { blocks: [{ id: 'b' }], meta: { assessment: true, format: 'exam' } };
    expect(checkOf(curriculum, [done('x-1', 1, 90, { title: 'Kontroll 1', worksheetDoc: meta })])).toBeNull();
  });

  it('reads `kind` of a roadmap record when there is no roadmapKind', () => {
    expect(checkOf([lesson(1, { kind: 'assessment' })], [done('x-1', 1, 60)])).toMatchObject({ pct: 60 });
    expect(checkOf([lesson(1, { kind: 'theme' })], [done('x-1', 1, 60, { title: 'Kontroll 1' })])).toBeNull();
  });

  it('the kids party („Pidu”) is marked check in the data but tests nothing', () => {
    const curriculum = [lesson(1, { roadmapKind: 'check', roadmapTag: 'Pidu' })];
    expect(checkOf(curriculum, [done('x-1', 1, 100, { title: 'Kontroll' })])).toBeNull();
  });

  it('falls back to the old signs only without a kind', () => {
    const noKind = [lesson(1)];
    expect(checkOf(noKind, [done('x-1', 1, 80, { title: 'Kontroll 1' })])).toMatchObject({ pct: 80 });
    expect(checkOf([lesson(1, { assessment: true })], [done('x-1', 1, 81)])).toMatchObject({ pct: 81 });
    // a sheet from outside the course (own sheet of the teacher, another course) is not „Viimane kontroll” (B12)
    expect(checkOf(noKind, [done('oma', 1, 82, { worksheetDoc: { blocks: [], meta: { format: 'exam' } } })])).toBeNull();
    expect(checkOf(noKind, [done('x-1', 1, 83)])).toBeNull();
  });

  it('checkByKind: true / false from the kind, null without one', () => {
    expect(checkByKind({ roadmapKind: 'Assessment' })).toBe(true);
    expect(checkByKind({ roadmapKind: 'theme' })).toBe(false);
    expect(checkByKind({ title: 'Kontroll' })).toBeNull();
    expect(checkByKind(undefined)).toBeNull();
  });

  it('the mock exams in the course plans count as checks (a2-097, a2-099, b1b2-089)', () => {
    const lessons = [...a2Roadmap.modules, ...b2Shard.modules].flatMap((m) => m.lessons);
    const a2Data = a2Shard.modules.flatMap((m) => m.lessons);
    ['a2-097', 'a2-099', 'b1b2-089'].forEach((id) => expect(checkByKind(lessons.find((l) => l.id === id))).toBe(true));
    ['a2-097', 'a2-099'].forEach((id) => expect(checkByKind(a2Data.find((l) => l.id === id))).toBe(true));
  });
});

describe('parentTextOf', () => {
  it('plain words, no numbers, for every tone', () => {
    noPercent(parentTextOf(null));
    noPercent(parentTextOf({ tone: 'good', strongest: { key: 'reading', label: 'Lugemine', pct: 90 }, weakest: null }));
    const alarm = parentTextOf({ tone: 'alarm', strongest: null, weakest: { key: 'homework', label: 'Kodutööd', pct: 20 } });
    noPercent(alarm);
    expect(alarm).toMatch(/kodune töö/);
  });
});

describe('verdictSentence — the dark band of the mockup', () => {
  // pct per criterion key; a key left out = no data
  const rows = (pcts) => CRITERIA.map(({ key, label }) => ({ key, label, pct: pcts[key] ?? null, noData: pcts[key] === undefined }));
  const say = (pcts, options) => verdictSentence(rows(pcts), options).sentence;

  it('the mockup numbers give the mockup sentence (attendance 94 is not praised)', () => {
    expect(say({ listening: 82, reading: 78, writing: 54, speaking: 66, grammar: 61, vocabulary: 74, attendance: 94, homework: 64 }))
      .toBe('Kuulamine ja lugemine on tugevad, kirjutamine jääb maha.');
  });

  it('only the two strongest and the single weakest', () => {
    expect(say({ listening: 80, reading: 90, grammar: 85, writing: 50, speaking: 40 })).toBe('Lugemine ja grammatika on tugevad, rääkimine jääb maha.');
  });

  it('single strong: singular verb', () => {
    expect(say({ reading: 75, grammar: 70 })).toBe('Lugemine on tugev.');
    expect(say({ reading: 80, writing: 59 })).toBe('Lugemine on tugev, kirjutamine jääb maha.');
  });

  it('all even (60–74)', () => {
    expect(say({ listening: 60, reading: 74, grammar: 66, attendance: 100 })).toBe('Kõik oskused on ühtlased, edasi samas tempos.');
  });

  it('all weak', () => {
    expect(say({ listening: 40, reading: 30, grammar: 50 })).toBe('Kõik oskused vajavad veel tööd, kõige rohkem lugemine.');
    expect(say({ listening: 30, reading: 30, grammar: 30 })).toBe('Kõik oskused vajavad veel tööd.');
    expect(say({ listening: 40, reading: 40, grammar: 40, attendance: 20 })).toBe('Kõik oskused vajavad veel tööd, kõige rohkem kohalkäimine.');
  });

  it('a weak habit is named in the singular; two skills are not „all skills”', () => {
    expect(say({ homework: 30 })).toBe('Kodune töö jääb maha.');
    expect(say({ reading: 40, grammar: 50 })).toBe('Lugemine jääb maha.');
  });

  it('too little data: „pärast 3 tundi” only before the third lesson', () => {
    expect(say({})).toBe('Andmeid on veel vähe: pärast 3 tundi tuleb esimene kokkuvõte.');
    expect(say({ reading: 65 }, { heldLessons: 2 })).toBe('Andmeid on veel vähe: pärast 3 tundi tuleb esimene kokkuvõte.');
    expect(say({ attendance: 100 }, { heldLessons: 8 })).toBe('Andmeid on veel vähe: oskuste kokkuvõtteks on vaja töölehti ja salvestatud tunde.');
  });

  it('a criterion with noData is never named, whatever its number', () => {
    const list = rows({ reading: 80 }).map((c) => (c.key === 'writing' ? { ...c, pct: 10, noData: true } : c));
    expect(verdictSentence(list).sentence).toBe('Lugemine on tugev.');
  });
});

describe('verdict: next step, tone and parent text follow the sentence', () => {
  const lessons = [held(2), absent(9), absent(16), held(23)];
  const s = buildStudentSummary({ lessons, now });

  it('names the weak habit everywhere', () => {
    expect(s.verdict.sentence).toBe('Kohalkäimine jääb maha.');
    expect(s.verdict.nextStep).toMatch(/Kohalolek on madal/);
    expect(s.verdict.tone).toBe('alarm');
    expect(s.parentText).toMatch(/tundides käimine/);
    noPercent(s.parentText);
  });

  it('does not claim undone homework when only Harjuta is low', () => {
    const done = [1, 2].map((n) => sheet(`h${n}`, n * 3, {}, { score: undefined }));
    const low = buildStudentSummary({ assignments: done, harjuta: { days: [daysAgo(1)] }, now });
    expect(low.verdict.sentence).toBe('Kodune töö jääb maha.');
    expect(low.verdict.nextStep).toMatch(/Harjuta päevad/);
  });
});
