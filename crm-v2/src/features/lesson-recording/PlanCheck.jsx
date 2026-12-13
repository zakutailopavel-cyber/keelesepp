import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { lessonsService } from '../../services/firebase/lessons.js';
import { topicCatalog } from '../../services/firebase/markTopic.js';
import { loadWordsForLessons } from '../vocabulary/lessonWords.js';
import { chosenTopicFields } from '../calendar/markAssist.js';
import { loadPlanCheck } from './planCheckLoader.js';

const api = {
  lessons: (studentId, user, isAdmin) => lessonsService.listByStudent(studentId, isAdmin ? {} : { teacherUid: user.uid }),
  catalog: () => topicCatalog(),
  words: (ids) => loadWordsForLessons(ids),
  setCourseLesson: (mark, lesson, user) => lessonsService.updateDetails(mark, { topic: mark.topic, topicLevel: mark.topicLevel, topicModule: mark.topicModule, topicLessonId: mark.topicLessonId, notes: mark.notes, ...chosenTopicFields(lesson, 'recording') }, user),
};
const DOT = { green: 'is-green', yellow: 'is-yellow', red: 'is-red', gray: 'is-gray' };

/**
 * „Kas tund läks plaani järgi?” (owner 2026-12-13) in the lesson analysis window, staff only: the course lesson of the
 * lesson's mark against what was said in the recording — a light and one sentence (lessonPlanMatch.planCheck). When the
 * recording points to another course lesson, one tap corrects the mark's course lesson (the note and the rest stay).
 * Outside the app (no signed-in user) nothing is read and nothing is shown.
 */
export default function PlanCheck({ recording, service = api, user: given = null, isAdmin: admin = null }) {
  const auth = useContext(AuthContext);
  const user = given || auth?.user || null;
  const isAdmin = admin ?? Boolean(user?.roles?.includes('admin'));
  const [loaded, setLoaded] = useState({ key: '', value: null });
  const [fixed, setFixed] = useState({ key: '', state: '' });
  const key = recording?.id && recording.studentId && user?.uid && Array.isArray(recording.transcript) && recording.transcript.length ? `${recording.id}|${user.uid}` : '';
  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    loadPlanCheck(recording, { lessons: (studentId) => service.lessons(studentId, user, isAdmin), catalog: service.catalog, words: service.words })
      .then((value) => { if (live) setLoaded({ key, value }); }).catch(() => { if (live) setLoaded({ key, value: null }); });
    return () => { live = false; };
    // one recording and one user per key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const value = key && loaded.key === key ? loaded.value : null;
  if (!value) return null;
  const { check, mark, other } = value;
  const state = fixed.key === key ? fixed.state : '';
  const fix = async () => {
    setFixed({ key, state: 'saving' });
    try { await service.setCourseLesson(mark, other.lesson, user); setFixed({ key, state: 'done' }); } catch { setFixed({ key, state: 'error' }); }
  };
  return <section className="lesson-report__card lesson-plan" aria-label="Kas tund läks plaani järgi?" data-light={check.light}>
    <h3>Kas tund läks plaani järgi?</h3>
    <p className="lesson-plan__line"><span className="lesson-report__tone"><i className={`lesson-report__dot ${DOT[check.light]}`} aria-hidden="true" />{check.word}</span></p>
    <p className="lesson-plan__sentence">{check.sentence}</p>
    {check.total ? <p className="lesson-report__evidence">Võtmesõnu kõlas {check.heard} / {check.total} · õpilane ütles ise {check.byStudent}{check.missing.length && check.light !== 'red' ? ` · kõlamata: ${check.missing.slice(0, 5).join(', ')}` : ''}</p> : null}
    {other?.lesson && mark && state !== 'done' ? <p className="lesson-plan__fix"><button type="button" className="button button--secondary" disabled={state === 'saving'} onClick={fix}>Märgi kursuse tunniks: {other.number ? `${other.number}. ` : ''}{other.title}</button>
      {state === 'error' ? <span role="alert"> Märget ei saanud muuta.</span> : null}</p> : null}
    {state === 'done' ? <p className="lesson-report__evidence" role="status">Tunni märkel on nüüd kursuse tund „{other.title}” (salvestuse järgi).</p> : null}
    <p className="form-hint">Reeglipõhine võrdlus: kursuse tunni võtmesõnad tunni tekstis. Ei kasuta tehisaru ega välist teenust.</p>
  </section>;
}
