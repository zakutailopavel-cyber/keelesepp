import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { Modal } from '../../components/ui/index.js';
import { RecordingText } from '../../features/lesson-recording/TranscriptView.jsx';
import '../../styles/index.css';
import { fictionalProfile } from './speechProfileFixture.js';
import { confirmKey, errorKey as errorKeyOf } from '../../features/lesson-recording/errorReview.js';

// A page outside the app (vite dev only, not in the production build): the „Tunni analüüs” window on a FICTIONAL
// learner (Mari Tamm), no sign-in and no Firebase. For screenshots: /tunni-lab.html
const at = (i) => ({ startMs: i * 20000, endMs: i * 20000 + 18000 });
const lesson = (id, day, lines, analysis) => ({
  id, studentId: 'st-lab', studentName: 'Mari Tamm', status: 'done', startedAt: `${day}T15:00:00Z`, title: 'Tervis 2', teacherName: 'Õpetaja',
  // every line knows its language like the Mac's transcript (2026-12-21: Russian lines grey with „RU”, a doubtful one „ET?”)
  transcript: lines.map(([speaker, text, extra], i) => ({ speaker, text, lang: /[а-яё]/i.test(text) ? 'ru' : 'et', ...at(i), ...extra })), analysis,
});
const old1 = lesson('o1', '2026-12-01', [['teacher', 'Kuidas sul läheb? Räägi natuke.'], ['student', 'Hästi.'], ['teacher', 'Mida sa eile tegid?'], ['student', 'Kodus.'], ['teacher', 'Ja täna?']],
  { errors: [], focus: [{ key: 'inf', topic: 'pean + ma-vorm', count: 3, examples: [] }] });
old1.title = 'Tervis 1';
const old2 = lesson('o2', '2026-12-03', [['teacher', 'Mis sul valutab?'], ['student', 'Pea valutab.'], ['teacher', 'Kas sa käisid arsti juures?'], ['student', 'Ei.']], { errors: [], focus: [{ key: 'inf', topic: 'pean + ma-vorm', count: 2, examples: [] }] });
old2.title = 'Tervis 1';
const errors = [
  { said: 'ma pean juua palju teed', corrected: 'ma pean jooma palju teed', kind: 'vorm', startMs: 21000 },
  { said: 'ma pean minna arsti juurde', corrected: 'ma pean minema arsti juurde', kind: 'vorm', startMs: 81000 },
  { said: 'kaks päev', corrected: 'kaks päeva', kind: 'vorm', startMs: 141000 },
];
const now = lesson('r1', '2026-12-07', [
  ['teacher', 'Räägi, mis sinuga juhtus?'],
  ['student', 'Mul valutas pea ja ma olin väga väsinud. Ma ei läinud tööle kolm päeva.'],
  ['teacher', 'Ja mida arst ütles?'],
  ['student', 'Arst ütles, et ma pean juua palju teed ja ma pean minna arsti juurde uuesti.'],
  ['student', 'Kas apteegis saab ravimit ilma retseptita osta?'],
  ['teacher', 'Jah, mõnda saab.'],
  ['student', 'Ma olin haige kaks päev ja siis läksin apteeki ja ostsin rohtu.'],
  ['student', 'Kuidas öelda, kui ma tahan aega broneerida perearsti juurde?'],
  ['student', 'Подождите, а как сказать «записаться к врачу»?', { langP: 0.99 }],
  ['teacher', 'Panna aeg kinni. Ma panin aja perearsti juurde kinni.'],
  ['student', 'Ma panin aeg kinni perearsti juurde.', { langUnsure: true, langP: 0.98 }],
], {
  errors,
  focus: [
    { key: 'inf', topic: 'pean + ma-vorm', count: 2, examples: [{ said: 'ma pean juua', corrected: 'ma pean jooma' }] },
    { key: 'num', topic: 'arvsõna + osastav', count: 1, examples: [{ said: 'kaks päev', corrected: 'kaks päeva' }] },
  ],
  summary: { kokkuvote: 'Ученица уверенно рассказала о визите к врачу и сама задавала вопросы.', meeldis: ['Сама задала 2 вопроса'], raske: ['ma-/da-tegevusnimi после „pean”'], jargmiseks: ['Повторить pean + ma-vorm'] },
});
// „Kuidas õpilane räägib” (admin pilot): fictional speech profiles; `?teacher` shows the page as a teacher (no block)
old1.analysis.profile = fictionalProfile({ avg: 3.6, share: 4, caseKinds: 6, v2: 9, words: 120, per100: 11.2 });
old2.analysis.profile = fictionalProfile({ avg: 4.8, share: 12, caseKinds: 7, v2: 12, words: 240, per100: 10.1 });
now.analysis.profile = fictionalProfile();
now.analysis.errors.push({ said: 'Laupäeval me sõitsime Tartu', corrected: 'Laupäeval sõitsime me Tartusse', kind: 'sõnajärg', startMs: 134000 });
const asAdmin = !/[?&]teacher\b/.test(globalThis.location?.search || '');
const sheets = [{ id: 'w1', lessonId: 'b1-12', status: 'done', lessonTitle: 'Tervis 2', completedAt: '2026-12-08T10:00:00Z',
  score: { pct: 86, correct: 43, total: 50, perGoal: { g1: { ok: 9, total: 10 }, g2: { ok: 8, total: 10 }, g3: { ok: 2, total: 5 } } },
  worksheetDoc: { meta: { goals: { g1: 'lugemine', g2: 'sõnavara', g3: 'kirjutamine' } } } }];

// „Harjutusse lähevad” (mockup harjuta-own 02): the learner's own sentences of the lesson, read and switched in memory
const practiceStats = {
  id: 'r1', teacherUid: 't-lab', date: '2026-12-07T15:00:00Z', visibleFrom: new Date(Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate() + 1, 6)).toISOString(), hidden: {},
  practice: [
    { said: 'Ma pean minna arsti juurde.', corrected: 'Ma pean minema arsti juurde.', key: 'elab1', topic: 'verb', rule: '', startMs: 81000, span: { said: [2, 3], corrected: [2, 3] } },
    { said: 'Arst ütles, et ma pean juua palju teed.', corrected: 'Arst ütles, et ma pean jooma palju teed.', key: 'elab2', topic: 'verb', rule: '', startMs: 21000, span: { said: [5, 6], corrected: [5, 6] } },
    { said: 'Ma olin haige kaks päev.', corrected: 'Ma olin haige kaks päeva.', key: 'elab3', topic: 'form', rule: 'forms', startMs: 141000, span: { said: [4, 5], corrected: [4, 5] } },
    { said: 'Laupäeval me sõitsime Tartu.', corrected: 'Laupäeval sõitsime me Tartusse.', key: 'elab4', topic: 'order', rule: 'word-order', startMs: 134000, span: { said: [1, 4], corrected: [1, 4] } },
  ],
};
now.analysis.errors.push({ said: 'Ma tahan broneerida aega.', corrected: 'Ma tahaksin aega broneerida.', kind: 'vorm', unsure: true, startMs: 220000 });
// „▶ Kuula” at each error: fictional audio files (a short silent WAV); `?deleted` = after the 60-day audio deletion
now.segments = [
  { track: 'student', path: 'lessonRecordings/r1/student_000.webm', startMs: 0, durationMs: 300000 },
  { track: 'teacher', path: 'lessonRecordings/r1/teacher_000.webm', startMs: 0, durationMs: 300000 },
];
if (/[?&]deleted\b/.test(globalThis.location?.search || '')) now.audioDeletedAt = '2026-12-10T00:00:00Z';
const silentWav = () => {
  const rate = 4000; const n = rate * 300; /* 5 min, as long as the fictional files */ const buf = new DataView(new ArrayBuffer(44 + n));
  const text = (o, t) => [...t].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)));
  text(0, 'RIFF'); buf.setUint32(4, 36 + n, true); text(8, 'WAVEfmt '); buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, 1, true);
  buf.setUint32(24, rate, true); buf.setUint32(28, rate, true); buf.setUint16(32, 1, true); buf.setUint16(34, 8, true); text(36, 'data'); buf.setUint32(40, n, true);
  for (let i = 0; i < n; i += 1) buf.setUint8(44 + i, 128);
  return URL.createObjectURL(new globalThis.Blob([buf], { type: 'audio/wav' }));
};
const labService = {
  audioUrl: async () => silentWav(),
  dismissError: async ({ error, reason }) => ({ key: errorKeyOf(error), entry: { said: error.said, corrected: error.corrected, reason, byName: 'Õpetaja', at: new Date().toISOString() } }),
  restoreError: async ({ key }) => ({ key, undoneAt: new Date().toISOString() }),
  confirmError: async ({ error }) => ({ key: confirmKey(errorKeyOf(error)), entry: { confirmedAt: new Date().toISOString(), byUid: 't-lab', byName: 'Õpetaja' } }),
  lessonPractice: async () => practiceStats,
  setPracticeHidden: async ({ keys, hidden }) => { keys.forEach((k) => { if (hidden) practiceStats.hidden[k] = { byUid: 't-lab', at: 'now' }; else delete practiceStats.hidden[k]; }); return keys; },
};

createRoot(document.getElementById('root')).render(<MemoryRouter>
  <AuthContext.Provider value={{ user: { uid: 't-lab', displayName: 'Õpetaja', roles: [asAdmin ? 'admin' : 'teacher'] } }}>
    <Modal open title="Tunni analüüs · 7. dets, 17:00 · Tervis 2" onClose={() => {}} className="modal--transcript">
      <RecordingText recording={now} history={[old1, old2, now]} sheets={sheets} studentName="Mari Tamm" studentId="st-lab" isAdmin={asAdmin} reviewService={labService} />
    </Modal>
  </AuthContext.Provider>
</MemoryRouter>);
