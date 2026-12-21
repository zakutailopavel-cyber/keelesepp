import { useMemo } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import GroupRoom from '../../features/live-classroom/GroupRoom.jsx';
import { defaultPlanSteps } from '../../features/live-classroom/lessonPlan.js';
import { worksheetPageTitle } from '../../features/board/boardModel.js';

// sheet-lab ?live=group: the real group room (2026-12-21 layers: Kiht 1 „Tund” with the group matrix and „Abiline”,
// Kiht 3 „Lõpeta tund”), every service faked in memory. &liveRole=student shows a member's room. Invented names and
// answers (public repo): Jaan and Anna both write „poes” for „poodi” (a common error), Anna needs help in task 3.
const noop = () => {};
const params = new globalThis.URLSearchParams(globalThis.location?.search || '');
const teacherRole = params.get('liveRole') !== 'student';
const user = teacherRole ? { uid: 'lab-teacher-uid', displayName: 'Õpetaja', roles: ['teacher'] } : { uid: 'u-mari', displayName: 'Mari', roles: ['student'] };
const members = [['s-mari', 'u-mari', 'Mari'], ['s-jaan', 'u-jaan', 'Jaan'], ['s-anna', 'u-anna', 'Anna'], ['s-karl', 'u-karl', 'Karl']]
  .map(([studentId, studentUid, studentName]) => ({ studentId, studentUid, studentName }));
const room = { id: 'lab-group', teacherUid: 'lab-teacher-uid', teacherName: 'Õpetaja', title: 'B1 · Kaupluses', status: 'open', memberUids: members.map((m) => m.studentUid), members, createdAt: new Date(Date.now() - 12 * 60_000).toISOString() };

const doc = { meta: { title: 'Kaupluses' }, blocks: [
  { id: 'intro', type: 'text', data: { text: 'Klient: Tere! Ma ostsin eile selle jope, aga see on liiga väike.' } },
  { id: 'g1', type: 'gaps', data: { title: 'Kuhu sa lähed?', sentences: 'Ma lähen [poodi].\nTa läks [kassasse].' } },
  { id: 'g2', type: 'gaps', data: { title: 'Mida klient ütleb?', sentences: 'Ma tahaksin [raha] tagasi saada.\nKas ma saaksin [suurema] suuruse?' } },
  { id: 'c3', type: 'choice', data: { title: 'Mida klient soovib?', questions: [{ q: 'Klient soovib …', options: 'abi\n*teist suurust\nuut poodi' }, { q: 'Jope on …', options: '*liiga väike\nliiga suur\nõige' }] } },
  { id: 'g4', type: 'gaps', data: { title: 'Kus?', sentences: 'Ma olen [poes].\nTa töötab [kassas].' } },
  { id: 'g5', type: 'gaps', data: { title: 'Lõpeta lause', sentences: 'Aitäh, [head] päeva!' } },
] };
const answersOf = {
  's-mari': { 'g1:0.0': 'poodi', 'g1:1.0': 'kassasse', 'g2:0.0': 'raha', 'g2:1.0': 'suurema', 'c3:0': 1, 'c3:1': 0 },
  's-jaan': { 'g1:0.0': 'poes', 'g1:1.0': 'kassasse', 'g2:0.0': 'raha', 'g2:1.0': 'suurem', 'c3:0': 1 },
  's-anna': { 'g1:0.0': 'poes', 'g1:1.0': 'kassas', 'g2:0.0': 'raha', 'g2:1.0': 'suurema', 'c3:0': 0, 'c3:1': 2 },
  's-karl': { 'g1:0.0': 'poodi', 'g1:1.0': 'kassasse', 'g2:0.0': 'raha', 'g2:1.0': 'suurema', 'c3:0': 1, 'c3:1': 0, 'g4:0.0': 'poes', 'g4:1.0': 'kassas' },
};
const opened = new Date(Date.now() - 6 * 60_000).toISOString();
const invitations = members.map((m) => ({ id: `inv-${m.studentId}`, studentId: m.studentId, studentUid: m.studentUid, studentName: m.studentName, roomKey: 'lab-group', status: 'accepted', respondedAt: new Date(Date.now() - 11 * 60_000).toISOString() }));
const sheetOf = (member) => ({ id: `lab-${member.studentId}`, studentId: member.studentId, studentName: member.studentName, title: 'Kaupluses', phase: 'practice', status: 'in_progress',
  worksheetDoc: doc, answers: answersOf[member.studentId] || {}, liveRoomKey: 'lab-group', liveOpenedAt: opened });

function services() {
  const sheets = Object.fromEntries(members.map((member) => [member.studentId, sheetOf(member)]));
  // a member's lab: the teacher has already put the sheet's page on the group board
  const pages = teacherRole ? [] : [{ id: 'pg-sheet', title: worksheetPageTitle('Kaupluses · Harjuta'), order: 1 }];
  const pageListeners = new Set();
  const data = {};
  const boards = new Map();
  let nextId = 0;
  const key = (pageId) => pageId || 'main';
  return {
    room: {
      subscribe: (_id, cb) => { cb(room); return noop; }, subscribeSignals: () => noop, sendSignal: async () => {},
      heartbeat: async () => {}, subscribePresence: (_id, cb) => { cb(members.slice(0, 3).map((m) => ({ uid: m.studentUid, online: true, lastSeenIso: new Date().toISOString() }))); return noop; },
      close: async () => {}, subscribeMessages: (_id, cb) => { cb([]); return noop; }, sendMessage: async () => {},
    },
    board: {
      subscribePages: (_s, cb) => { pageListeners.add(cb); cb([...pages]); return () => pageListeners.delete(cb); },
      subscribeElements: (_s, pageId, cb) => { boards.set(key(pageId), cb); cb(data[key(pageId)] || []); return () => boards.delete(key(pageId)); },
      add: async (_s, pageId, element) => { const id = `el-${(nextId += 1)}`; data[key(pageId)] = [...(data[key(pageId)] || []), { id, ...element, revision: 1 }]; boards.get(key(pageId))?.([...data[key(pageId)]]); return id; },
      update: async () => {}, remove: async () => {}, clear: async () => 0, addPage: async () => 'pg-x',
      addWorksheetPage: async (_s, title) => { const id = 'pg-sheet'; if (!pages.some((p) => p.id === id)) { pages.push({ id, title, order: 1 }); pageListeners.forEach((cb) => cb([...pages])); } return id; },
    },
    homework: {
      subscribeRoomWorksheets: ({ studentId }, cb) => { cb(sheets[studentId] ? [sheets[studentId]] : []); return noop; },
      subscribeWorksheetAssignment: (id, cb) => { globalThis.setTimeout(() => cb(Object.values(sheets).find((s) => s.id === id)), 0); return noop; },
      saveWorksheetDraft: async () => {}, submitWorksheet: async () => {}, saveSelfAssessment: async () => {},
      setWorksheetLiveFocus: async () => {}, saveSubmissionAnnotations: async () => {}, setWorksheetLiveStep: async () => {}, setWorksheetShown: async () => {},
    },
    plan: (() => {
      const listeners = new Set();
      const at = (min) => new Date(Date.now() - min * 60_000).toISOString();
      let stored = { steps: defaultPlanSteps({ minutes: 60 }).map((step, i) => ({ ...step, spentMs: i === 0 ? 4 * 60_000 : i === 1 ? 3 * 60_000 : 0 })), current: 2, startedAt: at(10), stepStartedAt: at(3), attendance: {} };
      return {
        subscribe: (_k, cb) => { listeners.add(cb); cb(stored); return () => listeners.delete(cb); },
        save: async (_k, value) => { stored = { ...stored, ...value }; listeners.forEach((fn) => fn(stored)); },
      };
    })(),
    quiet: { subscribe: (_k, _id, cb) => { cb?.(null, {}); return noop; }, subscribeAnswers: () => noop, subscribeMyAnswer: () => noop, subscribeKey: () => noop, set: async () => {}, start: async () => {}, answer: async () => {}, close: async () => {} },
    game: { subscribe: (_id, cb) => { cb(null); return noop; } },
    recording: { subscribeTranscribers: (cb) => { cb([]); return noop; }, listForStudent: async () => [], subscribeForStudent: (_q, cb) => { cb([]); return noop; } },
    words: { addSheetErrors: async ({ cards }) => cards.length },
    library: { list: async () => ({ curriculumLessons: [] }), assign: async () => ({ assignments: [] }) },
  };
}

// &click=<button text>: press that button once the room is drawn (for screenshots of Kiht 3 or the hint after a click)
const clickText = params.get('click') || '';
if (clickText) {
  globalThis.setTimeout(() => {
    const button = [...globalThis.document.querySelectorAll('button')].find((item) => item.textContent.trim() === clickText);
    button?.click();
  }, 1200);
}

export default function GroupRoomLab() {
  const s = useMemo(() => services(), []);
  const auth = useMemo(() => ({ user }), []);
  return <AuthContext.Provider value={auth}><MemoryRouter>
    <GroupRoom roomId="lab-group" role={teacherRole ? 'teacher' : 'student'} user={user} service={s.room} boardService={s.board} library={s.library} sheetLibrary={s.library}
      homework={s.homework} wordsService={s.words} planService={s.plan} countdownService={s.quiet} pollService={s.quiet} gameService={s.game} recordingService={s.recording}
      invitations={teacherRole ? invitations : []} callOptions={{ turnService: { iceServers: async () => ({}) }, mediaDevices: null }} onLeave={noop} onEnd={noop} />
  </MemoryRouter></AuthContext.Provider>;
}
