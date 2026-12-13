import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import PracticeLesson from '../../features/practice/PracticeLesson.jsx';
import { grammarOverview, loadCoursePool, loadStudentPractice, practiceCourseFor } from '../../features/practice/studentPractice.js';
import { GrammarOverview } from '../../features/students/GrammarPanel.jsx';
import { COURSE_LOADERS } from '../../features/worksheet-generator/admin/course/courseLoaders.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Harjuta” grammar for a FICTIONAL learner whose
// card says B1 → B2 while the teacher has held A2 → B1 lessons (the shape of most practice accounts on 2026-12-09).
// Before the fix the card's course (b2) had nothing held → no grammar card, no course sentences. /harjuta-lab.html
const student = { level: 'B1', targetLevel: 'B2', subject: 'Eesti keel' };
const lessons = [
  { topicLessonId: 'a2b1-001', status: 'Toimunud', date: '2026-11-20' },
  { topicLessonId: 'a2b1-002', status: 'Toimunud', date: '2026-11-27' },
];
const today = '2026-12-09';

function Lab() {
  const [state, setState] = useState(null);
  useEffect(() => {
    (async () => {
      const loaded = await loadCoursePool({ student, lessons, loaders: COURSE_LOADERS });
      const practice = await loadStudentPractice({ student, lessons, loaders: COURSE_LOADERS, seed: 'lab', today, loadForms: async () => null });
      setState({ overview: grammarOverview({ pool: loaded.pool, grammar: null, today, modules: loaded.modules, covered: loaded.covered }), practice });
    })();
  }, []);
  return <div style={{ maxWidth: 560, margin: '0 auto', padding: 16, display: 'grid', gap: 16 }}>
    <p className="form-hint">Mari Tamm (väljamõeldud): kaart B1 → B2 ({practiceCourseFor(student)}), tunnid a2b1-001, a2b1-002 → Harjuta kursus: <b>{practiceCourseFor(student, lessons)}</b></p>
    {state ? <>
      <div className="pf-column"><GrammarOverview overview={state.overview} onOpen={() => {}} onMistakes={() => {}} /></div>
      <PracticeLesson items={state.practice.items} lang="ru" onExit={() => {}} />
    </> : <p>Laen…</p>}
  </div>;
}

createRoot(document.getElementById('root')).render(<MemoryRouter><Lab /></MemoryRouter>);
