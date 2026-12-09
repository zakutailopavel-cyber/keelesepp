// A FICTIONAL learner for the „Kokkuvõte” lab and the render test (public repo: no real names, emails or prices).
// The data goes through the real buildStudentSummary(): only the reads are fake.
const DAY = 86400000;

export function kokkuvoteFixture(now = Date.parse('2026-12-08T12:00:00Z')) {
  const daysAgo = (n) => new Date(now - n * DAY).toISOString().slice(0, 10);
  const student = { id: 'demo', name: 'Mari Tamm', subject: 'Eesti keel', level: 'A2', targetLevel: 'B1' };
  // 6 modules × 5 lessons; the 5th lesson of a module is its check
  const modules = ['Kodu', 'Töö', 'Tervis', 'Vaba aeg', 'Reisimine', 'Kool'];
  const curriculum = modules.flatMap((title, m) => [1, 2, 3, 4, 5].map((k) => {
    const n = m * 5 + k;
    return { id: `b1-${n}`, title: k === 5 ? `Kontroll ${m + 1}: ${title.toLowerCase()}` : `${title} ${k}`, level: 'B1', roadmapModuleTitle: title, roadmapModuleNumber: m + 1, roadmapLessonNumber: n, roadmapKind: k === 5 ? 'assessment' : 'lesson' };
  }));
  const held = (ago, n, extra = {}) => ({ id: `l${ago}`, date: daysAgo(ago), status: 'Toimunud', topic: curriculum[n - 1].title, topicLessonId: `b1-${n}`, ...extra });
  const lessons = [
    held(2, 12, { notes: 'Rääkis palju, laused pikemad.' }), held(5, 11), held(9, 10, { notes: 'Kontroll tehtud.' }), held(12, 9),
    { id: 'l7', date: daysAgo(7), status: 'Puudus (teatas)', topic: 'Töö 5' }, held(19, 8), held(23, 7), held(26, 6),
    held(33, 5), held(37, 4), held(40, 3), held(44, 2), held(47, 1),
  ];
  const sheet = (id, ago, lessonId, pct, perGoal = {}, extra = {}) => ({
    id, status: 'done', completedAt: `${daysAgo(ago)}T10:00:00Z`, dueDate: daysAgo(ago + 1), lessonId, title: curriculum.find((c) => c.id === lessonId)?.title || 'Tööleht',
    worksheetDoc: { blocks: [{ id: 'b' }] }, answers: { 'b:0': 'x' }, score: { correct: pct, total: 100, pct, perGoal }, ...extra,
  });
  const assignments = [
    sheet('s1', 3, 'b1-12', 86, { g_read: { ok: 9, total: 10 }, g_listen: { ok: 8, total: 10 }, g_vocab: { ok: 7, total: 10 } }, { errorLog: [{ blockLabel: 'Eitus', given: 'Ma ei oskan.', correct: 'Ma ei oska.' }] }),
    sheet('s2', 6, 'b1-11', 72, { g_read: { ok: 8, total: 10 }, g_listen: { ok: 6, total: 10 }, g_write: { ok: 5, total: 10 } }, { errorLog: [{ blockLabel: 'Osastav', given: 'kaks kass', correct: 'kaks kassi' }, { blockLabel: 'Osastav', given: 'kolm raamat', correct: 'kolm raamatut' }] }),
    sheet('s3', 9, 'b1-10', 78, {}, { score: { correct: 78, total: 100, pct: 78 } }),
    sheet('s4', 13, 'b1-9', 64, { g_read: { ok: 7, total: 10 }, g_listen: { ok: 7, total: 10 }, g_write: { ok: 6, total: 10 } }),
    sheet('s5', 20, 'b1-8', 81, { g_read: { ok: 8, total: 10 }, g_listen: { ok: 7, total: 10 } }),
    sheet('s6', 34, 'b1-5', 74, {}, { score: { correct: 74, total: 100, pct: 74 } }),
    sheet('s7', 38, 'b1-4', 70, { g_read: { ok: 7, total: 10 }, g_listen: { ok: 6, total: 10 } }),
    { id: 's8', status: 'assigned', dueDate: daysAgo(-2), lessonId: 'b1-13', title: 'Tervis 3' },
  ];
  const recording = (id, ago, errors, words = 140) => ({
    id, invitationId: id, status: 'done', startedAt: `${daysAgo(ago)}T09:00:00Z`, language: 'et',
    transcript: [{ speaker: 'student', text: 'Ma elan Tallinnas ja töötan koolis.' }, { speaker: 'teacher', text: 'Väga hea.' }],
    analysis: { checked: 14, errors, speech: { words, langWords: Math.round(words * 0.6) } },
  });
  const recordings = [
    recording('r1', 2, [{ said: 'Ma ei loen.', corrected: 'Ma ei loe.', kind: 'vorm' }, { said: 'Eile ma läksin poodi.', corrected: 'Eile läksin ma poodi.', kind: 'sõnajärg' }]),
    recording('r2', 12, [{ said: 'Ta ei tuleb.', corrected: 'Ta ei tule.', kind: 'vorm' }, { said: 'Homme ma lähen.', corrected: 'Homme lähen ma.', kind: 'sõnajärg' }]),
  ];
  const words = [
    { id: 'w1', word: 'retsept', translation: 'рецепт', box: 0, reviews: 3, reviewedAt: daysAgo(1) },
    { id: 'w2', word: 'palavik', translation: 'температура', box: 0, reviews: 2, reviewedAt: daysAgo(2) },
    { id: 'w3', word: 'õun', box: 4, reviews: 6 },
  ];
  const practice = { days: [1, 3, 4, 6, 8, 10, 13, 15, 18, 22, 25].map(daysAgo) };
  const repository = {
    assignments: async () => assignments,
    recordings: async () => recordings,
    stats: async () => [],
    words: async () => words,
    presence: async () => ({ hasAccount: true, practice }),
    curriculum: async () => curriculum,
    courseItems: async () => [],
  };
  const emptyRepository = Object.fromEntries(Object.keys(repository).map((key) => [key, async () => (key === 'presence' ? { hasAccount: false } : [])]));
  // the card's calendar: two lessons a week (Monday, Friday) from 3 months ago, no end
  const startDate = daysAgo(90);
  const schedule = [
    { id: 'sched-mon', recurring: true, startDate, day: 'Mon', time: '15:00', status: 'Planeeritud', subject: 'Eesti keel' },
    { id: 'sched-fri', recurring: true, startDate, day: 'Fri', time: '15:00', status: 'Planeeritud', subject: 'Eesti keel' },
  ];
  // a new learner (Jaan, fictional): 2 lessons, 1 sheet, no recordings
  const newLessons = lessons.slice(0, 2);
  const newRepository = { ...emptyRepository, assignments: async () => assignments.slice(0, 1), curriculum: async () => curriculum };
  return { student, lessons, repository, emptyRepository, schedule, newLessons, newRepository, newStudent: { ...student, id: 'demo-new', name: 'Jaan Kask' }, now };
}
