/* global localStorage, URLSearchParams, location, setTimeout, clearTimeout */
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import '../../styles/index.css';
import '../../features/calendar/calendarV2.css';
import '../../features/lesson-recording/lessonRecording.css';
import LessonPanel from '../../features/calendar/LessonPanel.jsx';
import LessonNoteHost, { askLessonMark } from '../../features/calendar/LessonNoteHost.jsx';
import LessonNoteField from '../../features/calendar/LessonNoteField.jsx';
import LessonEndPanel from '../../features/live-classroom/LessonEndPanel.jsx';
import DifficultyTrendCard from '../../features/students/DifficultyTrendCard.jsx';
import PlanCheck from '../../features/lesson-recording/PlanCheck.jsx';
import { PracticePlanLine } from '../../features/students/PracticeFlow.jsx';
import { assistFromRecording } from '../../features/calendar/markAssist.js';

// A page outside the app (vite dev only, not in the production build): the mark window of a „Toimunud” lesson — the
// required note (owner 2026-12-13, PR 1727) with the course lesson, the recording's draft and „Mis oli raske?” — on
// FICTIONAL learners (Mari Tamm, Jaan Kask), a fictional course and a fictional lesson text; no sign-in, no Firebase.
// /markus-lab.html?view=panel | dialog | dialog-plain | group | live | trend | plan | harjuta
try { localStorage.clear(); } catch { /* lab only */ }
const view = new URLSearchParams(location.search).get('view') || 'panel';
const today = new Date().toISOString().slice(0, 10);
const item = { id: 'lab', occurrenceId: 'lab:1', occurrenceDate: today, time: '16:00', duration: 60, studentId: 'st-lab', studentName: 'Mari Tamm', teacher: 'Õpetaja', status: 'Planeeritud' };
const user = { uid: 't-lab', roles: ['teacher'], displayName: 'Õpetaja' };

const L = (n, title) => ({ id: `lab-0${n}`, title, number: n, level: 'B1', moduleKey: 'm2', moduleTitle: 'Kodu ja linn' });
const courseLessons = [L(10, 'Pere ja sugulased'), L(11, 'Teenused'), L(12, 'Kodu ja ümbrus'), L(13, 'Linn ja tee'), L(14, 'Ilm ja aastaajad')];
const catalog = { levels: [{ key: 'B1', label: 'B1', modules: [{ key: 'm2', label: 'Kodu ja linn', lessons: courseLessons }] }], byId: new Map(courseLessons.map((l) => [l.id, l])) };
const words = {
  'lab-011': ['juuksur', 'pank', 'postkontor', 'kingsepp', 'broneerima', 'hind', 'arve'].map((et) => ({ et })),
  'lab-012': ['korter', 'köök', 'elutuba', 'magamistuba', 'naaber', 'trepikoda', 'rõdu', 'üürima'].map((et) => ({ et })),
  'lab-013': ['ristmik', 'foor', 'sild', 'peatus', 'pöörama', 'kaugel', 'väljak'].map((et) => ({ et })),
};
const line = (speaker, text) => ({ speaker, text, startMs: 0, endMs: speaker === 'student' ? 6000 : 1500 });
const filler = Array.from({ length: 12 }, () => line('teacher', 'Väga hea, räägi palun veel natuke ja ütle terve lause.'));
const homeText = [line('teacher', 'Räägi oma korterist. Mitu tuba seal on?'), line('student', 'Minu korteris on köök, elutuba ja üks magamistuba.'), line('teacher', 'Kas sul on rõdu ka?'), line('student', 'Jah, rõdu on väike. Naaber elab samas trepikojas.'), ...filler];
const cityText = [line('student', 'Ma lähen otse ja ristmikul pööran vasakule. Foori juures on sild.'), line('student', 'Väljak ei ole kaugel, see on peatuse kõrval.'), ...filler];
const focus = [{ key: 'cases', topic: 'Kohakäänded', count: 4 }, { key: 'verb', topic: 'Tegusõna vormid', count: 2 }];
const recordingOf = (transcript) => ({ id: 'rec-lab', studentId: 'st-lab', status: 'done', startedAt: `${today}T14:00:00.000Z`, occurrenceDate: today, transcript, analysis: { errors: [], focus } });
const offered = courseLessons[2];
const base = { catalog, offered, previous: courseLessons[1], hasCourse: true };
// the lesson was recorded and its text is ready; ?rec=city: the recording is about another course lesson
const recorded = new URLSearchParams(location.search).get('rec') === 'city' ? cityText : homeText;
const withRecording = async () => ({ ...base, ...assistFromRecording({ recording: recordingOf(recorded), catalog, offered, words }) });
const plain = async () => ({ ...base, recorded: false, difficulties: [], draft: '', suggestion: null });

function Dialog({ assist }) {
  useEffect(() => { const timer = setTimeout(() => askLessonMark(item, { user, assist }), 50); return () => clearTimeout(timer); }, [assist]);
  return <><div style={{ padding: 24 }}><p>Kalender (taust)</p></div><LessonNoteHost /></>;
}

function Group() {
  return <div className="lp" style={{ position: 'static', maxWidth: 460 }}><div className="attendance-sheet lp-attendance">
    <LessonNoteField value="" onChange={() => {}} label="Märkus kogu grupile (näevad õpilased ja lapsevanemad)" rows={2} showError />
    {['Mari Tamm', 'Jaan Kask'].map((name) => <section key={name}><div><strong>{name}</strong><small>A2</small></div><div><button className="button button--secondary">Kohal</button><button className="button button--secondary">Puudub</button><button className="button button--secondary">Teatas</button></div></section>)}
  </div></div>;
}

// „Raskused · viimased 8 tundi”: eight fictional marks, newest first
const marks = [['cases'], [], ['cases'], ['cases', 'verb'], ['cases', 'verb', 'pronunciation'], ['cases', 'verb'], ['cases'], ['cases']]
  .map((difficulties, index) => ({ id: `m${index}`, studentId: 'st-lab', date: `2026-12-${String(12 - index).padStart(2, '0')}`, status: 'Toimunud', difficulties }));
const grammar = { points: { locatives: { asked: 22, right: 14 }, partitive: { asked: 12, right: 9 }, 'past-simple': { asked: 10, right: 8 } } };

const planService = (transcript, lessonId) => ({
  lessons: async () => [{ id: 'mark-lab', studentId: 'st-lab', date: today, status: 'Toimunud', topicLessonId: lessonId, topic: 'Kodu ja ümbrus', notes: 'Tegime: kodu kirjeldus.' }],
  catalog: async () => catalog, words: async () => words, setCourseLesson: async () => ({}),
});

const services = { summaryService: { save: async () => ({}) }, wordsService: { subscribeForStudent: () => () => {} }, homeworkService: { listForLesson: async () => [] }, boardCopies: { save: async () => [] }, saveHandoff: () => {} };
const practiceRows = [{ key: 'lesson', label: 'Viimane tund: Kodu ja ümbrus', count: 4 }, { key: 'hard:cases', label: 'Käänded (sinu raskus)', count: 3 }, { key: 'hard:verb', label: 'Verbivormid (sinu raskus)', count: 2 }, { key: 'own', label: 'Sinu laused tunnist', count: 2 }, { key: 'review', label: 'Kordamine: varasemad tunnid', count: 3 }];

createRoot(document.getElementById('root')).render(<MemoryRouter>
  {view === 'panel' ? <LessonPanel item={item} today={today} catalog={catalog} student={{ id: 'st-lab', name: 'Mari Tamm', level: 'B1' }} history={[{ id: 'h1', studentId: 'st-lab', date: '2026-12-07', status: 'Toimunud', topicLessonId: 'lab-011', topic: 'Teenused' }]} viewer={user} markAssist={withRecording} deviceCheck={{ latest: async () => null, subscribe: () => () => {} }} onClose={() => {}} onDone={async () => true} /> : null}
  {view === 'dialog' ? <Dialog assist={withRecording} /> : null}
  {view === 'dialog-plain' ? <Dialog assist={plain} /> : null}
  {view === 'group' ? <Group /> : null}
  {view === 'live' ? <div style={{ maxWidth: 520 }}><LessonEndPanel invitation={{ id: 'inv-lab', studentId: 'st-lab' }} user={{ uid: 't-lab' }} lessonKey="lab:1|x" {...services} /></div> : null}
  {view === 'trend' ? <div style={{ maxWidth: 560, padding: 16 }}><DifficultyTrendCard lessons={marks} grammar={grammar} recordings={[recordingOf(homeText)]} /></div> : null}
  {view === 'plan' ? <div className="lesson-report is-good" style={{ maxWidth: 760, padding: 16, display: 'grid', gap: 14 }}>
    <PlanCheck recording={recordingOf(homeText)} user={user} service={planService(homeText, 'lab-012')} />
    <PlanCheck recording={{ ...recordingOf(cityText), id: 'rec-lab-2' }} user={user} service={planService(cityText, 'lab-012')} />
  </div> : null}
  {view === 'harjuta' ? <div style={{ maxWidth: 520, padding: 16 }}><PracticePlanLine rows={practiceRows} /></div> : null}
</MemoryRouter>);
