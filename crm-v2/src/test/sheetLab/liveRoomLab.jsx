import { useMemo, useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import LiveRoom from '../../features/live-classroom/LiveRoom.jsx';
import { worksheetPageTitle } from '../../features/board/boardModel.js';
import DeviceCheckNotice from '../../features/device-check/DeviceCheckNotice.jsx';
import { defaultPlanSteps } from '../../features/live-classroom/lessonPlan.js';

// sheet-lab ?live=1: the real Live Classroom (student side) around the lab sheet, every service faked in memory — to try
// typing into the sheet with the whole room (tab bar, dock, video windows, poll card, pet) on top. &focus=<blockId> puts
// the teacher's spotlight on a task.
// Room layout checks (small screens): &liveRole=teacher shows the teacher's room; &call=1 uses the browser's camera
// (Chromium --use-fake-device-for-media-stream) and shows the call buttons after „Alusta kõnet” / „Liitu kõnega”;
// &rec=1 the student's „Tundi salvestatakse”; &timer=1 a running countdown; &poll=1 a quick poll for the student;
// &hints=1 the teacher's „Täna harjutada” box; &device=1 the teacher's warning about the student's device.
// &screen=1 the other side shares a wide screen (a drawn 2560×1280 desktop with small text: ScreenStage zoom);
// &sharing=1 the teacher shares the screen (the „Juhi vaadet” hint).
// The layered lesson (2026-12-20, teacher): &plan=1 the lesson plan runs at its third step (10 min in); &marks=1 the
// teacher's „Viga” marks on the sheet (Abiline shows them); &speech=1 a running recording with the learner's live text
// („Õpilane räägib · otse”) whose possible errors Abiline turns into hints. Abiline v2 (2026-12-21) with &speech=1:
// &abiline=hint (default: the Mac's hint queue, 2 hints), =ok (no hint yet), =reading (reads from the sheet), =lag (Mac behind).
// With &liveRole=teacher a right-click on a task opens the teacher's block menu (its actions change the in-memory sheet).
const noop = () => {};
const params = new globalThis.URLSearchParams(globalThis.location?.search || '');
const flag = (name) => params.get(name) === '1';
const deviceService = { forStudent: async () => ({ deviceCheck: { status: 'warn', issues: ['speaker'], browser: 'Chrome / Windows', at: new Date().toISOString() } }) };
const unsub = () => noop;
const teacherRole = params.get('liveRole') === 'teacher';
const user = teacherRole ? { uid: 'lab-teacher-uid', displayName: 'Jaan Kask', roles: ['teacher'] } : { uid: 'lab-student-uid', displayName: 'Mari Lab', roles: ['student'] };
const invitation = { id: 'lab-inv', roomKey: 'lab-inv', studentId: 'lab-student', studentUid: 'lab-student-uid', studentName: 'Mari Lab', teacherName: 'Jaan Kask', title: 'Eesti keel', status: 'accepted', respondedAt: new Date().toISOString() };

// invented live lines (public repo): „poes” for „poodi” twice, one word-order slip, one line still being checked
const labLiveLines = [
  { seq: 1, startMs: 412000, text: 'Eile ma läksin poes ja ostsin leiba.', errors: [{ from: 3, to: 4, fix: 'poodi', kind: 'vorm' }], status: 'done', audio: 'live-000001-412000.webm', audioOffsetMs: 300 },
  { seq: 2, startMs: 431000, text: 'Täna ma olen väga väsinud.', errors: [{ from: 0, to: 3, fix: 'Täna olen ma', kind: 'sõnajärg' }], status: 'done', audio: 'live-000002-431000.webm', audioOffsetMs: 200 },
  { seq: 3, startMs: 455000, text: 'Homme ma lähen jälle poes, sest seal on head saiad.', errors: [{ from: 4, to: 5, fix: 'poodi,', kind: 'vorm' }], status: 'done', audio: 'live-000003-455000.webm', audioOffsetMs: 400 },
  { seq: 4, startMs: 470000, text: 'Mulle meeldib seal käia.', errors: [], status: 'checking' },
];
// Abiline v2: what the Mac writes next to the lines (tools/lesson-transcriber/liveHints.js) — invented sentences
const labMode = params.get('abiline') || 'hint';
const labHints = [
  { id: 'h-eitus', lineSeq: 6, startMs: 488000, atMs: 488000, sentence: 'Nad ei tahavad töötada.', from: 2, to: 3, said: 'tahavad', fix: 'taha', context: 'ei', kind: 'eitus', label: 'Eitus', prompt: '„Nad tahavad töötada”. Aga eitavalt?', count: 3 },
  { id: 'h-palju-kord', lineSeq: 8, startMs: 520000, atMs: 640000, sentence: 'Ma käisin seal palju korda.', from: 4, to: 5, said: 'korda.', fix: 'kordi', context: 'palju', kind: 'palju', label: 'Osastav · arv', prompt: '„Ma käisin seal palju ….” — palju + mitmuse osastav. Kuidas ütled?', count: 2 },
];
const labMoreLines = [
  { seq: 5, startMs: 478000, endMs: 480000, text: 'Nu kak skazat…', errors: [], status: 'done', filter: 'foreign' },
  { seq: 6, startMs: 488000, endMs: 491000, text: 'Nad ei tahavad töötada.', errors: [{ from: 2, to: 3, fix: 'taha', kind: 'vorm' }], status: 'done', audio: 'live-000006-488000.webm', audioOffsetMs: 200 },
  { seq: 7, startMs: 500000, endMs: 502000, text: 'Ja see…', errors: [], status: 'done', filter: 'fragment' },
  { seq: 8, startMs: 520000, endMs: 523000, text: 'Ma käisin seal palju korda.', errors: [{ from: 4, to: 5, fix: 'kordi', kind: 'vorm' }], status: 'done', audio: 'live-000008-520000.webm', audioOffsetMs: 100 },
  { seq: 9, startMs: 526000, endMs: 528000, text: 'Palju kordi.', errors: [], status: 'done', glued: true },
];
const labFile = () => ({
  v: 2,
  hints: labMode === 'hint' ? labHints : [],
  summary: { total: 42, selfCorrected: 4, reading: labMode === 'reading', lagMs: labMode === 'lag' ? 25000 : 2800, waiting: labMode === 'lag' ? 6 : 0 },
});
const labRecording = flag('speech') ? { id: 'lab-rec', t0: Date.now() - 8 * 60_000 } : null;

function services(assignment) {
  // as Firestore does: every saved draft comes back to every listener as a new copy of the assignment
  let sheet = { ...assignment, liveRoomKey: 'lab-inv', liveOpenedAt: new Date().toISOString() };
  // &older=N: N sheets of earlier lessons (other rooms, one a day back) with their board pages — „Varasemad tunnid (N)”
  const older = Array.from({ length: Math.min(30, Number(params.get('older')) || 0) }, (_, i) => ({
    ...assignment, id: `lab-old-${i + 1}`, title: `Varasem tööleht ${i + 1}`, liveRoomKey: `lab-old-room-${i + 1}`,
    liveOpenedAt: new Date(Date.now() - (i + 1) * 86_400_000).toISOString(), status: 'done',
  }));
  const pages = [...older.slice().reverse().map((item) => ({ id: `pg-${item.id}`, title: worksheetPageTitle(item.title) })), { id: 'pg-sheet', title: worksheetPageTitle(sheet.title) }];
  const data = {};
  const boards = new Map();
  let nextId = 0;
  const drafts = [];
  const rooms = new Set();
  const lists = new Set();
  const singles = new Set();
  const emit = () => {
    rooms.forEach((onChange) => onChange([sheet]));
    lists.forEach((onChange) => onChange([sheet, ...older]));
    singles.forEach((onChange) => onChange(sheet));
  };
  const patch = (next) => { sheet = { ...sheet, ...next, worksheetDoc: JSON.parse(JSON.stringify(sheet.worksheetDoc)) }; emit(); };
  globalThis.__labLive = { drafts, patch };
  return {
    board: {
      subscribePages: (_s, onChange) => { onChange(pages); return noop; },
      // the board's own parts are kept in memory too (to try „Vali ja täida” on a line or a note over the sheet)
      subscribeElements: (_s, pageId, onChange) => { boards.set(pageId, onChange); onChange(data[pageId] || []); return () => boards.delete(pageId); },
      add: async (_s, pageId, element) => { const id = `el-${(nextId += 1)}`; data[pageId] = [...(data[pageId] || []), { id, ...element, revision: 1 }]; boards.get(pageId)?.([...data[pageId]]); return id; },
      update: async (_s, pageId, element, change) => { data[pageId] = (data[pageId] || []).map((item) => (item.id === element.id ? { ...item, ...change } : item)); boards.get(pageId)?.([...data[pageId]]); },
      remove: async (_s, pageId, id) => { data[pageId] = (data[pageId] || []).filter((item) => item.id !== id); boards.get(pageId)?.([...data[pageId]]); },
      clear: async () => 0, addPage: async () => 'pg-x',
    },
    chat: { subscribeByStudent: (_id, onChange) => { onChange([]); return noop; }, send: async () => {} },
    library: { list: async () => ({ curriculumLessons: [] }), assign: async () => ({}), uploadFile: async () => ({}) },
    homework: {
      subscribeRoomWorksheets: (_q, onChange) => { rooms.add(onChange); onChange([sheet]); return () => rooms.delete(onChange); },
      subscribeStudentLiveWorksheets: (_id, onChange) => { lists.add(onChange); onChange([sheet, ...older]); return () => lists.delete(onChange); },
      subscribeWorksheetAssignment: (id, onChange) => {
        const old = older.find((item) => item.id === id);
        if (old) { globalThis.setTimeout(() => onChange(old), 0); return noop; }
        singles.add(onChange); globalThis.setTimeout(() => onChange(sheet), 0); return () => singles.delete(onChange);
      },
      saveWorksheetDraft: async (payload) => { drafts.push(payload); globalThis.setTimeout(() => patch({ answers: payload.answers, status: 'in_progress' }), 50); },
      submitWorksheet: async () => {},
      saveSelfAssessment: async () => {},
      // the teacher's block menu (right-click on a task): kept in memory, the room reacts as with Firestore
      setWorksheetLiveFocus: async ({ blockId, big, spot }) => { patch({ liveFocus: { blockId, ...(big ? { big } : {}), ...(spot ? { spot } : {}), at: new Date().toISOString() } }); },
      setWorksheetBlockFlag: async ({ blockId, flag, on, text }) => {
        if (flag === 'lock') { patch({ liveLocked: on ? [...new Set([...(sheet.liveLocked || []), blockId])] : (sheet.liveLocked || []).filter((id) => id !== blockId) }); return; }
        const field = flag === 'note' ? 'liveNotes' : 'liveRepeat';
        const map = { ...(sheet[field] || {}) };
        if (on) map[blockId] = { ...(flag === 'note' ? { text } : {}), at: new Date().toISOString() }; else delete map[blockId];
        patch({ [field]: map });
      },
      readWorksheetBlockAloud: async ({ blockId }) => { patch({ liveRead: { blockId, at: new Date().toISOString() } }); },
      moveWorksheetBlock: async ({ blockId, dir }) => {
        const blocks = [...sheet.worksheetDoc.blocks]; const at = blocks.findIndex((b) => b.id === blockId); const to = at + (dir === 'up' ? -1 : 1);
        if (to < 0 || to >= blocks.length) throw new Error('Serv'); [blocks[at], blocks[to]] = [blocks[to], blocks[at]];
        sheet = { ...sheet, worksheetDoc: { ...sheet.worksheetDoc, blocks } }; emit();
      },
      duplicateWorksheetBlock: async ({ blockId }) => {
        const blocks = sheet.worksheetDoc.blocks; const at = blocks.findIndex((b) => b.id === blockId);
        sheet = { ...sheet, worksheetDoc: { ...sheet.worksheetDoc, blocks: [...blocks.slice(0, at + 1), { ...blocks[at], id: `${blockId}-k${Date.now()}` }, ...blocks.slice(at + 1)] } }; emit();
      },
      saveSubmissionAnnotations: async ({ annotations }) => { patch({ annotations }); },
      setWorksheetLiveStep: async ({ on, open }) => { patch({ liveStep: { on, open } }); },
      setWorksheetShown: async ({ shown }) => { patch({ liveShown: shown }); },
      copyWorksheetBlock: async ({ blockId }) => ({ id: `copy-${blockId}` }),
      clearWorksheetBlockAnswers: async ({ blockId }) => { patch({ answers: Object.fromEntries(Object.entries(sheet.answers || {}).filter(([key]) => !key.startsWith(`${blockId}:`))) }); },
      removeWorksheetBlock: async ({ blockId }) => { sheet = { ...sheet, worksheetDoc: { ...sheet.worksheetDoc, blocks: sheet.worksheetDoc.blocks.filter((block) => block.id !== blockId) } }; emit(); },
    },
    call: {
      signalService: { subscribe: unsub, send: async () => {} },
      presenceService: { heartbeat: async () => {}, markOffline: async () => {}, subscribe: (_id, onChange) => { onChange([]); return noop; } },
      mediaDevices: flag('call') ? globalThis.navigator?.mediaDevices || null : null,
      turnService: { get: async () => null },
      ...(flag('call') && !teacherRole ? { autoAnswer: false } : {}),
    },
    countdown: { subscribe: (_k, _id, onChange) => { onChange(flag('timer') ? { running: true, remainingMs: 300000, durationMs: 300000, label: 'Lugemine', updatedAt: Date.now() } : null, {}); return noop; }, set: async () => {} },
    poll: {
      subscribe: (_k, _id, onChange) => { onChange?.(flag('poll') ? { status: 'open', round: 1, mode: 'choice', question: 'Kumb on õige?', options: ['Ma lähen koju', 'Ma lähe koju'], correctIndex: 0 } : null); return noop; },
      subscribeAnswers: unsub, subscribeMyAnswer: unsub, subscribeKey: unsub, start: async () => {}, answer: async () => {}, close: async () => {},
    },
    recording: {
      subscribeForStudent: (_q, onChange) => { onChange(flag('rec') ? [{ id: 'rec-1', status: 'recording' }] : []); return noop; },
      subscribeTranscribers: (onChange) => { onChange(flag('speech') ? [{ host: 'lab-mac', state: 'idle', lastSeenAt: new Date().toISOString(), live: { on: true } }] : []); return noop; },
      subscribeLiveLines: (_id, onData) => { onData(flag('speech') ? [...labLiveLines, ...labMoreLines] : [], flag('speech') ? labFile() : {}); return noop; },
      dismissError: async () => ({}),
      // ▶ in the lab: no real file (the button shows; pressing it says the sound cannot be played)
      audioUrl: async () => { throw new Error('lab: no audio'); },
      listForStudent: async () => (flag('hints') ? [{ id: 'r1', invitationId: 'inv-old', startedAt: '2026-11-01T10:00:00Z', analysis: { errors: [
        { said: 'Täna ma olen väsinud.', corrected: 'Täna olen ma väsinud.', kind: 'sõnajärg', startMs: 1000 },
        { said: 'Eile ma läksin poodi.', corrected: 'Eile läksin ma poodi.', kind: 'sõnajärg', startMs: 2000 },
      ] } }] : []),
    },
    plan: (() => {
      const listeners = new Set();
      const at = (min) => new Date(Date.now() - min * 60_000).toISOString();
      let stored = flag('plan') ? { steps: defaultPlanSteps({ minutes: 60 }).map((step, i) => ({ ...step, spentMs: i === 0 ? 4 * 60_000 : i === 1 ? 3 * 60_000 : 0 })), current: 2, startedAt: at(10), stepStartedAt: at(3), attendance: {} } : null;
      return {
        subscribe: (_k, onChange) => { listeners.add(onChange); onChange(stored); return () => listeners.delete(onChange); },
        save: async (_k, value) => { stored = { ...(stored || {}), ...value }; listeners.forEach((fn) => fn(stored)); },
      };
    })(),
    moments: { add: async (r) => ({ id: 'm1', ...r }), addMany: async (rs) => rs.map((r, i) => ({ id: `m${i}`, ...r })), setLabel: async () => {}, remove: async () => {} },
    // „Sõnad” of the lesson: one word of the teacher (linked to the lesson) and one the student added himself just now
    words: (() => {
      let list = [
        { id: 'w1', studentId: 'lab-student', invitationId: 'lab-inv', word: 'hommikusöök', translation: 'завтрак', forms: 'hommikusöök, hommikusöögi, hommikusööki', createdAt: new Date(Date.now() - 600000).toISOString() },
        { id: 'w2', studentId: 'lab-student', invitationId: '', source: 'student', word: 'tavaliselt', translation: 'обычно', createdAt: new Date(Date.now() + 1000).toISOString() },
      ];
      const listeners = new Set();
      return {
        subscribe: unsub, list: async () => list, listForStudent: async () => list,
        subscribeForStudent: (_id, onData) => { listeners.add(onData); onData(list); return () => listeners.delete(onData); },
        add: async (input) => { list = [...list, { id: `w${list.length + 1}`, ...input, createdAt: new Date().toISOString() }]; listeners.forEach((fn) => fn(list)); },
        remove: async (id) => { list = list.filter((item) => item.id !== id); listeners.forEach((fn) => fn(list)); },
      };
    })(),
    pet: { subscribe: unsub, load: async () => null },
  };
}

// a wide desktop drawn on a canvas, sent as the other side's screen
function fakeScreen() {
  const canvas = globalThis.document.createElement('canvas');
  canvas.width = 2560; canvas.height = 1280;
  const g = canvas.getContext('2d');
  const draw = () => {
    g.fillStyle = '#f4f5fb'; g.fillRect(0, 0, 2560, 1280);
    g.fillStyle = '#24294a'; g.fillRect(0, 0, 2560, 90);
    g.fillStyle = '#fff'; g.fillRect(620, 150, 1320, 1080);
    g.fillStyle = '#24294a'; g.font = '700 34px sans-serif'; g.fillText('Ülesanne. Pane sulgudes olevad sõnad õigesse käändesse.', 680, 230);
    g.font = '24px sans-serif';
    for (let i = 0; i < 26; i += 1) g.fillText(`${i + 1}. Tänapäeva noorte huvid ja eelistused on väga erinevad (tehnoloogia) ja (sotsiaalmeedia).`, 680, 300 + i * 34);
  };
  draw();
  return canvas.captureStream ? canvas.captureStream(2) : null;
}

export default function LiveRoomLab({ assignment, focus = '' }) {
  const s = useMemo(() => {
    const marks = flag('marks') ? { annotations: [
      { id: 'm1', color: 'error', selectedText: 'lähen', parandus: 'läksin', selgitus: 'Eile → lihtminevik.' },
      { id: 'm2', color: 'error', selectedText: 'minema', parandus: 'minna', selgitus: 'vaja + da-tegevusnimi.' },
    ] } : {};
    return services({ ...assignment, ...marks, ...(focus ? { liveFocus: { blockId: focus } } : {}) });
  }, [assignment, focus]);
  const auth = useMemo(() => ({ user }), []);
  // the teacher's „Kõneaeg” pill shows once there is a local stream (the fake camera)
  const [streams, setStreams] = useState({ local: null, remote: null });
  const labCall = useMemo(() => {
    if (flag('screen')) return { remoteScreen: { active: true, stream: fakeScreen() } };
    if (flag('sharing')) return { screenSharing: true, roomChannelOpen: true, sendRoom: noop, onRoomMessage: () => noop, stopScreenShare: async () => {} };
    return null;
  }, []);
  return <AuthContext.Provider value={auth}><MemoryRouter>
    <LiveRoom invitation={invitation} role={teacherRole ? 'teacher' : 'student'} user={user} planService={s.plan} momentsService={s.moments} callProps={{ ...s.call, onMediaStreams: setStreams }} boardService={s.board} messagesRepository={s.chat} library={s.library}
      worksheetProps={{ homework: s.homework, library: s.library }} homeworkService={s.homework} recordingService={s.recording} countdownService={s.countdown} pollService={s.poll} wordsService={s.words}
      stageNotice={teacherRole && flag('device') ? <DeviceCheckNotice className="dcn-room" viewer={user} studentId="lab-student" onClose={noop} service={deviceService} /> : null}
      streams={streams} labCall={labCall} labRecording={labRecording} onLeave={noop} onEndLesson={noop} student={{ subject: 'Eesti keel', recordingConsent: flag('speech') }} />
  </MemoryRouter></AuthContext.Provider>;
}
