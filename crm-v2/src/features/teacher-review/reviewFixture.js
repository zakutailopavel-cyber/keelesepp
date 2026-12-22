// A FICTIONAL review (no real teacher or learner) in the shape the school Mac writes
// (tools/lesson-transcriber/teacherReview.js buildReview) — for tests and the lab page /opetaja-tagasiside-lab.html.
const MIN = 60 * 1000;
export const fictionalReview = {
  v: 1,
  recordingId: 'lab-rec_0',
  parts: ['lab-rec_0'],
  teacherUid: 't-lab',
  teacherName: 'Õpetaja Lab',
  studentId: 'st-lab',
  studentLabel: 'Mari T.',
  title: 'B1 eksam',
  mode: 'live',
  startedAt: '2026-12-19T14:00:00Z',
  lang: 'et',
  numbers: {
    lang: 'et', lessonMs: 56 * MIN, separated: true, studentMs: 12 * MIN, teacherMs: 27 * MIN, roomMs: 0,
    studentTargetMs: 4 * MIN, teacherTargetMs: 3 * MIN, goalMs: 19 * MIN, studentTargetShare: 0.07, teacherTargetShare: 0.11,
    teacherTalkShare: 0.69, allTargetShare: 0.2, longestTurn: { startMs: 1420000, ms: 90000 }, longTurns: 1, recasts: 0,
    correctedAfterLong: false, questions: 0,
  },
  timeline: 'tt---oooooooootttoooooooootttoooo'.slice(0, 30),
  light: 'yellow',
  line: 'Õpilane rääkis eesti keeles 4 min (eesmärk ≥ 19)',
  good: [
    { key: 'long-turn', title: 'Pikk vastus', text: 'Õpilane rääkis 1,5 min järjest eesti keeles — selline ülesanne töötab, tee seda ka järgmisel korral.', atMs: 1420000 },
    { key: 'llm-hea-1', title: 'Selge eesmärk', text: 'Leppisite kokku selge eesmärgi (B1 suveks) ja õpilane kirjutab sõnu vihikusse.', atMs: null },
    { key: 'llm-hea-2', title: 'Arutelu eesti keeles', text: 'Lühike arutelu eesti keeles vaba aja teemal.', atMs: 2760000 },
  ],
  better: [
    { key: 'more-target', title: 'Räägi rohkem eesti keeles', text: 'Sinu kõnest oli eesti keeles 11 %. Küsi lihtsaid küsimusi eesti keeles ja oota vastust — õpilane saab aru rohkem, kui tundub.', atMs: 2216000 },
    { key: 'feedback', title: 'Paranda 2–3 viga kohe pärast pikka vastust', text: 'Korda õiget vormi ja lase õpilasel lause uuesti öelda — nii jääb see meelde.', atMs: 1510000 },
    { key: 'llm-teisiti-2', title: 'Anna materjal saidi kaudu', text: 'Siis on see õpilase ajaloos ja kodutöös, mitte vestluses.', atMs: null },
  ],
  next: ['Korda: „ma elan Tallinn” → „ma elan Tallinnas” (käänded: 3 viga tunnis).', 'Lihtminevik ja täisminevik: ärkasin → käisin, olen elanud.'],
  source: 'llm',
  model: 'gemma4:26b-a4b',
  createdAt: '2026-12-19T23:40:00Z',
  segments: [
    { track: 'teacher', path: 'lessonRecordings/lab-rec_0/teacher_000.webm', startMs: 0, durationMs: 56 * MIN },
    { track: 'student', path: 'lessonRecordings/lab-rec_0/student_000.webm', startMs: 0, durationMs: 56 * MIN },
  ],
};

// „Kas tund aitas?” (review v2, tools/lesson-transcriber/lessonHelp.js) — invented numbers and sentences
const MIN_MS = 60 * 1000;
export const fictionalHelp = {
  v: 1,
  name: 'Mari',
  compared: 4,
  goal: {
    mark: { lessonId: 'a2b1-040', title: 'Naabriga kokkuleppel', level: 'B1', module: 'mooduli kontroll', number: 40, note: 'Suulised harjutused tahvlilt' },
    words: { total: 15, said: [] },
    structure: {
      key: 'opinion', label: 'arvamus ja põhjendus', sentences: 29,
      uses: [{ label: 'sest', count: 17 }, { label: 'ma arvan, et', count: 3 }, { label: 'olen / ei ole nõus', count: 9 }],
      errors: 3, firstError: { text: 'Ma ei ole nõus sellega vastu.', atMs: 1470000 }, lastErrorMs: 1621000, laterCorrect: 5,
      example: { text: 'Ma ei ole sellega nõus, sest pärast trenni tahan ma lihtsalt puhata.', atMs: 1739000 }, trend: 'improved',
    },
    mismatch: true,
  },
  uptake: {
    total: 5, taken: 4,
    items: [
      { atMs: 931000, wrong: 'videoid', teacher: 'videosid', learner: 'videosid', ok: true, later: 0, laterExamples: [] },
      { atMs: 1489000, wrong: 'tahab', teacher: 'tahavad', learner: 'Tahavad midagi.', ok: true, later: 2, laterExamples: ['õpilased tahavad', 'noored tahavad'] },
      { atMs: 1784000, wrong: 'taskurahud', teacher: 'taskuraha', learner: 'Taskuraha …', ok: true, later: 0, laterExamples: [] },
      { atMs: 1796000, wrong: 'tahavad', teacher: 'taha', learner: 'nad ei taha töötada', ok: true, later: 0, laterExamples: [] },
      { atMs: 1360000, wrong: 'neil', teacher: 'neid', learner: '', ok: false, later: 0, laterExamples: [] },
    ],
  },
  trend: {
    days: ['2026-11-22', '2026-11-29', '2026-12-10', '2026-12-13'],
    rows: [
      { key: 'speakMs', label: 'Kõne eesti keeles, min', values: [4.9 * MIN_MS, 2 * MIN_MS, 8.2 * MIN_MS, 10.6 * MIN_MS], today: 15.5 * MIN_MS, arrow: 'up', better: true },
      { key: 'longestMs', label: 'Pikim vastus', values: [49000, 35000, 56000, 99000], today: 197000, arrow: 'up', better: true },
      { key: 'longTurns', label: 'Pikki vastusi (≥ 30 s)', values: [3, 1, 5, 7], today: 10, arrow: 'up', better: true },
      { key: 'lemmas', label: 'Eri sõnu (algvorme)', values: [129, 46, 110, 114], today: 145, arrow: 'up', better: true },
      { key: 'errorsPer100', label: 'Vigu 100 sõna kohta', values: [6.1, null, 5.6, 4.7], today: 3.0, arrow: 'down', better: true, min: 4.7, max: 6.1 },
      { key: 'subordinate', label: 'Kõrvallauseid (et, kui, sest)', values: [32, 41, 9, 16], today: 23, arrow: 'flat', better: null },
    ],
    better: 5,
    unreliable: [{ day: '2026-11-29', speakMs: 2 * MIN_MS }],
  },
  today: { day: '', speakMs: 15.5 * MIN_MS, longestMs: 197000, longTurns: 10, lemmas: 145, errorsPer100: 3, subordinate: 23, reliable: true },
  retention: {
    day: '2026-12-13',
    mark: { lessonId: 'a2b1-039', title: 'Õppimisprobleem ja lahendus', level: 'B1', number: 39 },
    words: { total: 15, used: ['teema', 'aru saama', 'puuduma'] },
    forms: ['sisse astuda', 'hakkama saada', 'kolmandal päeval'],
    formsUsed: [],
    recurring: { key: 'order', label: 'sõnajärg', example: { said: 'Näiteks ma tegelen spordiga.', corrected: 'Näiteks tegelen ma spordiga.' }, counts: [{ day: '2026-12-10', n: 1 }, { day: '2026-12-13', n: 3 }], today: 8 },
    little: false,
  },
  verdict: { tone: 'yes', label: 'Pigem jah', text: 'Mari rääkis eesti keeles rohkem ja pikemalt kui neljas eelmises tunnis, tegi vähem vigu (3 viga 100 sõna kohta, varem kuni 6,1) ja ütles 4 parandust 5-st kohe õigesti järele. Märgitud tunni sõnu tunnis ei olnud — kontrolli märget.' },
  unsure: 5,
};
export const fictionalReviewV2 = { ...fictionalReview, v: 2, help: fictionalHelp };
export const fictionalLittleHelp = {
  v: 1, name: 'Mari', compared: 0,
  goal: { mark: null, words: null, structure: null, mismatch: false },
  uptake: { total: 0, taken: 0, items: [] }, trend: null, today: { speakMs: 1.4 * MIN_MS }, retention: null,
  verdict: { tone: 'little', label: 'Andmeid vähe', text: 'Mari rääkis eesti keeles 1,4 min ja tunnis ei olnud ühtki parandust — selle tunni kohta ei saa öelda, kas see aitas.' },
  unsure: 0,
};

export const fictionalIndex = [
  { recordingId: 'lab-rec_0', startedAt: '2026-12-19T14:00:00Z', teacherUid: 't-lab', teacherName: 'Õpetaja Lab', studentLabel: 'Mari T.', title: 'B1 eksam', light: 'yellow', line: 'Õpilane rääkis eesti keeles 4 min (eesmärk ≥ 19)', lessonMin: 56 },
  { recordingId: 'lab-rec_1', startedAt: '2026-12-19T09:00:00Z', teacherUid: 't-lab', teacherName: 'Õpetaja Lab', studentLabel: 'Grupp 2.–3. klass', title: '', light: 'green', line: 'Õpilane rääkis eesti keeles 18 min (eesmärk ≥ 15)', lessonMin: 45 },
  { recordingId: 'lab-rec_2', startedAt: '2026-12-19T16:00:00Z', teacherUid: 't-lab2', teacherName: 'Õpetaja Kaks', studentLabel: 'Jaan K.', title: '', light: 'red', line: 'Õpetaja rääkis 80 % kõneajast', lessonMin: 50 },
];
