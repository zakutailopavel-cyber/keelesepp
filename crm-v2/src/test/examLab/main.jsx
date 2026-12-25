/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import StudentWorksPanel from '../../features/students/StudentWorksPanel.jsx';
import SubmissionReviewModal from '../../features/homework/SubmissionReviewModal.jsx';
import { RUBRIC_SCALES } from '../../features/worksheet-studio/engine/blocks/harnoScales.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Eksami tulemus” (docs/EXAM_RESULT.md) on a
// FAKE student, fake services, no sign-in and no Firebase reads or writes. For screenshots:
//   /exam-lab.html              student card „Tööd”: the exam card, writing not marked yet
//   /exam-lab.html?view=done    the same exam with the writing marked
//   /exam-lab.html?view=hinda   the check window of the writing part with „Hindamine eksami skaalal”
const params = new URLSearchParams(globalThis.location.search);
const view = params.get('view');
const criteria = RUBRIC_SCALES.E9W.criteria;
const writingDoc = { meta: { exam: 'E9', level: 'B1', title: 'Kirjutamine' }, blocks: [
  { id: 'h', type: 'exampart', data: { skill: 'W', part: 'I osa · Kirjutamine', minutes: 70, tasks: 2, points: 20, target: 60, exam: 'E9' } },
  { id: 'w1', type: 'examwriting', data: { title: '1. ülesanne. Vasta sõbra kirjale.', instruction: 'Kirjuta umbes 100 sõna.', situation: 'Käisid muuseumiööl.', points: 'kus ja kellega\nmis meeldis', minWords: 80, maxWords: 120, lines: 6 } },
  { id: 'r1', type: 'examrubric', data: { title: 'Hindamine.', scale: 'E9W', criteria } },
  { id: 'w2', type: 'examwriting', data: { title: '2. ülesanne. Kirjuta arvamus.', instruction: 'Kirjuta umbes 120 sõna.', situation: 'Kas koolis peaks olema rohkem liikumist?', points: 'sinu arvamus\nkaks põhjust', minWords: 100, maxWords: 140, lines: 6 } },
  { id: 'r2', type: 'examrubric', data: { title: 'Hindamine.', scale: 'E9W', criteria } },
] };
const headerDoc = (part, points) => ({ meta: { exam: 'E9', level: 'B1' }, blocks: [{ id: 'h', type: 'exampart', data: { part, points, minutes: 50, exam: 'E9' } }] });
const answers = { 'w1:text': 'Tere, Kris! Laupäeval käisin muuseumiööl koos emaga. Me käisime kunstimuuseumis ja meremuuseumis.', 'w2:text': 'Minu arvates peaks koolis olema rohkem liikumist, sest lapsed istuvad liiga palju.' };
const raw = (worksheetDoc, extra = {}) => ({ lessonId: 'exam-lab', lessonTitle: '9. kl proovieksam 1', assignedAt: '2026-12-20T09:00:00.000Z', studentId: 'demo', status: 'done', worksheetDoc, ...extra });
const row = (id, worksheetDoc, extra = {}, more = {}) => ({ id, submissionKind: 'worksheet', studentId: 'demo', studentName: 'Näide Õpilane', title: `9. kl proovieksam 1 · ${id}`, status: 'done', answers: more.answers || {}, score: null, percentage: null, reviewStatus: 'pending', completedAt: '2026-12-20T12:00:00.000Z', annotations: [], skillGrades: {}, ...extra, source: raw(worksheetDoc, more) });
const marked = view === 'done' ? { r1: [4, 3], r2: [4, 3] } : { r1: [4, 3] };
const items = [
  row('I Kirjutamine', writingDoc, {}, { phase: 'discover', answers, rubricScores: marked }),
  row('II Kuulamine', headerDoc('II osa · Kuulamine', 20), { score: { correct: 29, total: 35 }, percentage: 83, reviewStatus: 'reviewed' }, { phase: 'practice', assignedAt: '2026-12-20T09:00:04.000Z' }),
  row('III Lugemine', headerDoc('III osa · Lugemine ja keele struktuur', 40), { score: { correct: 49, total: 65 }, percentage: 75, reviewStatus: view === 'done' ? 'reviewed' : 'pending' }, { phase: 'transfer', assignedAt: '2026-12-20T09:00:08.000Z' }),
];
const api = {
  listSubmissionsByStudentIds: async () => items,
  listWorksheetAssignmentsByStudentIds: async () => [],
  saveRubricScores: async () => { throw new Error('Demo: ei salvesta.'); },
  reviewSubmission: async () => { throw new Error('Demo: ei salvesta.'); },
  saveSubmissionAnnotations: async () => [],
};
const user = { uid: 't', displayName: 'Õpetaja', roles: ['teacher'] };

createRoot(document.getElementById('root')).render(<AuthContext.Provider value={{ user }}><MemoryRouter><main className="page-content" style={{ maxWidth: 1100, display: 'grid', gap: 16 }}>
  {view === 'hinda'
    ? <SubmissionReviewModal submission={{ ...items[0], answers }} staff repository={api} user={user} onClose={() => {}} />
    : <StudentWorksPanel student={{ id: 'demo', name: 'Näide Õpilane' }} user={user} homeworkApi={api} privateWorksheetApi={{ listDraftsByStudent: async () => [] }} />}
</main></MemoryRouter></AuthContext.Provider>);
