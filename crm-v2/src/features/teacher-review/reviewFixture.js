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

export const fictionalIndex = [
  { recordingId: 'lab-rec_0', startedAt: '2026-12-19T14:00:00Z', teacherUid: 't-lab', teacherName: 'Õpetaja Lab', studentLabel: 'Mari T.', title: 'B1 eksam', light: 'yellow', line: 'Õpilane rääkis eesti keeles 4 min (eesmärk ≥ 19)', lessonMin: 56 },
  { recordingId: 'lab-rec_1', startedAt: '2026-12-19T09:00:00Z', teacherUid: 't-lab', teacherName: 'Õpetaja Lab', studentLabel: 'Grupp 2.–3. klass', title: '', light: 'green', line: 'Õpilane rääkis eesti keeles 18 min (eesmärk ≥ 15)', lessonMin: 45 },
  { recordingId: 'lab-rec_2', startedAt: '2026-12-19T16:00:00Z', teacherUid: 't-lab2', teacherName: 'Õpetaja Kaks', studentLabel: 'Jaan K.', title: '', light: 'red', line: 'Õpetaja rääkis 80 % kõneajast', lessonMin: 50 },
];
