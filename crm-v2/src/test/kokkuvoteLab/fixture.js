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
    sheet('s1', 3, 'b1-12', 86, { g_read: { ok: 9, total: 10 }, g_listen: { ok: 8, total: 10 }, g_vocab: { ok: 7, total: 10 } }, { errorLog: [{ blockLabel: 'Eitus', given: 'Ma ei oskan.', correct: 'Ma ei oska.' }], reviewStatus: 'reviewed', reviewedAt: `${daysAgo(2)}T10:00:00Z`, teacherGrade: 4, skillGrades: { Grammatika: 3, Lugemine: 4 } }),
    sheet('s2', 6, 'b1-11', 72, { g_read: { ok: 8, total: 10 }, g_listen: { ok: 6, total: 10 }, g_write: { ok: 5, total: 10 } }, { errorLog: [{ blockLabel: 'Osastav', given: 'kaks kass', correct: 'kaks kassi' }, { blockLabel: 'Osastav', given: 'kolm raamat', correct: 'kolm raamatut' }], reviewStatus: 'reviewed', reviewedAt: `${daysAgo(5)}T10:00:00Z`, teacherGrade: 3, skillGrades: { Grammatika: 3 } }),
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
  // the real shape of users/{uid}.practice: learnDays = Harjuta activity; days = only the old „Minu vead” days
  const practice = { learnDays: [1, 3, 4, 6, 8, 10, 13, 15, 18, 22, 25].map(daysAgo), days: [daysAgo(35)] };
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
  // the shapes of the production data (kontrollija 2026-12-09), still fictional: the card says B1 → B2 and has two
  // subjects; the lessons held are this B1 course; a „Suuline osa” side lesson (module at the END of the course) was the
  // last one held; an English sheet carries the card's main subject „Eesti keel” (as homework.js writes it)
  const side = [1, 2, 3, 4].map((k) => ({ id: `b1-s0${k}`, title: `Suuline osa ${k}`, level: 'B1', subject: 'Eesti keel', roadmapModuleTitle: 'Suuline osa', roadmapModuleNumber: 7, roadmapLessonNumber: 100 + k, roadmapKind: 'lesson', supplement: true }));
  const realStudent = { ...student, id: 'demo-real', name: 'Kati Saar', level: 'B1', targetLevel: 'B2',
    enrollments: [{ subject: 'Eesti keel', level: 'B1', targetLevel: 'B2' }, { subject: 'Inglise keel', level: 'A2', targetLevel: 'B1' }] };
  const realLessons = [{ id: 'l1', date: daysAgo(1), status: 'Toimunud', topic: 'Suuline osa 1', topicLessonId: 'b1-s01', subject: 'Eesti keel' }, ...lessons];
  const englishSheet = { id: 'en1', status: 'done', completedAt: `${daysAgo(2)}T10:00:00Z`, lessonId: 'en-a2-003', subject: 'Eesti keel', title: 'Unit 3',
    score: { correct: 2, total: 10, pct: 20, perGoal: { g_read: { ok: 2, total: 10 } } }, errorLog: [{ blockLabel: 'negatives and questions', given: 'he not go', correct: "he doesn't go" }, { blockLabel: 'negatives and questions', given: 'she not like', correct: "she doesn't like" }] };
  const realRepository = { ...repository, curriculum: async () => [...curriculum, ...side], assignments: async () => [...assignments, englishSheet] };
  return { student, lessons, repository, emptyRepository, schedule, newLessons, newRepository, newStudent: { ...student, id: 'demo-new', name: 'Jaan Kask' }, realStudent, realLessons, realRepository, now };
}

// view=pilt: two FICTIONAL studio sheets with auto-check mistakes and a free written answer (Profiil → Kirjutamine /
// Grammatika read them through sheetErrors.js)
export function writingSheets(now = Date.parse('2026-12-08T12:00:00Z')) {
  const at = (n) => new Date(now - n * DAY).toISOString();
  const gaps = { id: 'g1', type: 'gaps', data: { title: 'Ma- või da-vorm', sentences: 'Ta saab mind [aidata].\nMa pean homme [minema].\nKas sa oskad [ujuda]?\nMul on vaja [lugeda].', showBank: 'no' } };
  const past = { id: 'g2', type: 'gaps', data: { title: 'Lihtminevik', sentences: 'Eile ma [läksin] poodi.\nNad [sõid] kooki.\nMe [ärkasime] vara.', showBank: 'no' } };
  const letter = { id: 'w1', type: 'writing', data: { title: 'Kiri sõbrale' } };
  return [
    { id: 'ws1', status: 'done', completedAt: at(3), title: 'Tervis 2', worksheetDoc: { blocks: [gaps, past, letter] },
      answers: { w1: 'Tere Kati!\nEile ma olin arsti juures, sest mul oli kõht valus. Arst ütles, et pean jooma palju vett. Täna on parem. Kas sa tuled laupäeval minu juurde?\nMari' },
      errorLog: [{ key: 'g1:0.0', answer: 'aitama' }, { key: 'g1:1.0', answer: 'minna' }, { key: 'g2:0.0', answer: 'lähen' }, { key: 'g2:2.0', answer: 'ärkame' }], teacherFeedback: 'Hea kiri! Vaata ma/da-vorm üle.' },
    { id: 'ws2', status: 'done', completedAt: at(8), title: 'Töö 4', worksheetDoc: { blocks: [gaps, past] },
      answers: {}, errorLog: [{ key: 'g1:2.0', answer: 'ujuma' }, { key: 'g2:1.0', answer: 'söövad' }] },
  ];
}
