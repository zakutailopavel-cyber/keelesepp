/* global URLSearchParams */
import { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthContext } from '../../app/AuthContext.jsx';
import WorksheetPlayer from '../../features/homework/WorksheetPlayer.jsx';
import StudentBoard from '../../features/board/StudentBoard.jsx';
import { RoomWorksheetContent } from '../../features/worksheet-studio/RoomWorksheetPanel.jsx';
import { sampleDocument } from '../../features/worksheet-studio/engine/sample.js';
import { convertLegacyWorksheet } from '../../features/worksheet-studio/engine/legacy.js';
import { catalogueBlocks } from './catalogue.js';
import { createBlock } from '../../features/worksheet-studio/engine/registry.js';
import { mathBlocks } from './mathSample.js';
import { overlayFiles, legacyWorksheetData, personalDoc, coloursDoc, imageFillDoc, whiteBandsDoc } from './samples.js';
import { examSheets } from './examSample.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build) that opens the real student player with a real or
// stress sheet and a fake repository. `e2e/layout` measures it; a person can open it too:
//   /sheet-lab.html?set=catalogue&theme=selge&done=1&room=1   (&script=<blockId>: the teacher shows that listening text)
const params = new URLSearchParams(globalThis.location.search);
const user = { uid: 'lab-student', displayName: 'Mari Lab', roles: ['student'] };

async function loadDoc(set) {
  // file:<name>: a sheet saved locally under public/__labtmp/<name>.json (never committed) — to replay a real case
  if (set.startsWith('file:')) return (await globalThis.fetch(`/__labtmp/${set.slice(5)}.json`)).json();
  if (set === 'catalogue') return { ...sampleDocument(), id: 'lab-catalogue', blocks: catalogueBlocks() };
  if (set === 'sample') return sampleDocument();
  if (set === 'vocabrows') return { ...sampleDocument(), id: 'lab-vocabrows', blocks: [{ id: 'v1', type: 'vocab', width: 'full', data: { title: 'Sõnavara', columns: '4', words: 'rahulik, rahuliku, rahulikku – спокойный\nuudishimulik, uudishimuliku, uudishimulikku – любознательный\nkohusetundlik, kohusetundliku, kohusetundlikku – добросовестный\nnõudlik, nõudliku, nõudlikku – требовательный\nseltskondlik, seltskondliku, seltskondlikku – общительный\nkinnine, kinnise, kinnist – замкнутый\nkannatlik, kannatliku, kannatlikku – терпеливый\nkannatamatu, kannatamatu, kannatamatut – нетерпеливый\nenesekindel, enesekindla, enesekindlat – уверенный в себе\notsustusvõimetu, otsustusvõimetu, otsustusvõimetut – нерешительный\navatud, avatud, avatut – открытый\naus, ausa, ausat – честный' } }] };
  if (set === 'math') return { ...sampleDocument(), id: 'lab-math', meta: { ...sampleDocument().meta, title: 'Matemaatika: ruutfunktsioon' }, blocks: mathBlocks() };
  if (set === 'personal') return personalDoc();
  if (set === 'colours') return coloursDoc();
  if (set === 'imagefill') return imageFillDoc();
  if (set === 'valged-aared') return whiteBandsDoc();
  // „Põhitekst” beside a picture (owner 2026-12-21): the half-width text block with its instruction line
  if (set === 'pohitekst') {
    const base = sampleDocument();
    return { ...base, id: 'lab-pohitekst', meta: { ...base.meta, title: 'MINA' }, blocks: [
      { ...createBlock('image'), id: 'pic', data: { img: { src: '/textbook-art/words/a2/bussipeatus.webp' }, aspect: '4:3', caption: '' } },
      { ...createBlock('pohitekst'), id: 'main', data: { instruction: 'Loe teksti. Siis vasta küsimustele.', heading: 'Martin', text: 'Tere! Mina olen Martin. Ma olen 16-aastane ja elan Tallinnas.\n\nIga hommik sõidan ma bussiga kooli. Bussis ma kuulan muusikat ja vaatan aknast välja.' } },
      ...base.blocks.slice(0, 2),
    ] };
  }
  // „Mõttemullid” beside a picture (owner 2026-12-22, blocks/thoughts.jsx): Martin's ideas right of his half-width picture;
  // &style=speech: speech bubbles, &side=right: the picture on the right, &write=1: the last bubble left to the learner
  if (set === 'mottemullid') {
    const base = sampleDocument();
    const style = params.get('style') === 'speech' ? 'speech' : 'thought';
    const right = params.get('side') === 'right';
    const bubbles = [
      { text: 'Võib-olla lähen pärast kooli trenni.' },
      { text: 'Ma võiksin sõbraga kinno minna.' },
      { text: 'Aga homme on kontrolltöö, pean õppima.' },
      params.get('write') ? { text: 'Ma arvan, et Martin peaks', write: true } : { text: 'Või ma lihtsalt magan terve päeva.' },
    ];
    const pic = { ...createBlock('image'), id: 'pic', data: { img: { src: '/textbook-art/words/a2/opilane.webp' }, aspect: '3:4', caption: '' } };
    const bubblesBlock = { ...createBlock('thoughts'), id: 'mullid', data: { ...createBlock('thoughts').data, title: 'Martini päev', instruction: 'Loe juttumullid ja aita Martinil otsustada, mida täna teha.', style, side: right ? 'right' : 'left', bubbles } };
    return { ...base, id: 'lab-mottemullid', meta: { ...base.meta, title: 'MINA', level: 'A2' }, blocks: [
      ...(right ? [bubblesBlock, pic] : [pic, bubblesBlock]),
      { ...createBlock('writing'), id: 'kirjuta', data: { ...createBlock('writing').data, title: 'Mida Martin teeb?', instruction: 'Kirjuta 3–4 lauset: mida Martin täna teeb ja miks?' } },
    ] };
  }
  // „Sõnade tase” (editor/WordLevelTools.jsx, owner mockup 2026-12-21): the Martin text on a B1 sheet (course A2→B1)
  if (set === 'sonatase') {
    const base = sampleDocument();
    const read = createBlock('reading');
    return { ...base, id: 'lab-sonatase', meta: { ...base.meta, title: 'Martin räägib endast', level: 'B1', goals: { g1: 'Kirjeldan iseloomu' } }, blocks: [
      { ...read, id: 'martin', data: { ...read.data, title: 'Loe Martini tutvustust', instruction: 'Loe tekst läbi. Mis on Martini kolm iseloomuomadust?', passageTitle: '', passage: 'Minu nimi on Martin. Olen kuusteist aastat vana ja elan Tartus. Iseloomult olen üsna rahulik, uudishimulik ja kohusetundlik. Mulle meeldib ennast proovile panna, näiteks matkata või uusi asju õppida. Mind huvitab, kuidas asjad toimivad. Sõbrad ütlevad, et olen alati tasakaalus, isegi siis, kui midagi läheb valesti. Mõnikord olen siiski liiga põhjalik, natuke perfektsionist ja hajameelne. Pärast kooli sõidan bussiga koju. Raskel päeval saan ma ise hakkama.', questions: 'Mis on Martini kolm iseloomuomadust?\nMida Martin vabal ajal teeb?' } },
      { ...createBlock('writing'), id: 'kirjuta', data: { ...createBlock('writing').data, title: 'Kirjuta endast', instruction: 'Kirjuta 4–5 lauset: milline sa oled?' } },
    ] };
  }
  // „Asenda lihtsamaga” with synonyms in inflected forms (Eesti Wordnet, didactics/synonyms.js), a B1 sheet
  if (set === 'sonatase-vormid') {
    const base = sampleDocument();
    const read = createBlock('reading');
    return { ...base, id: 'lab-sonatase-vormid', meta: { ...base.meta, title: 'Uus õpilane', level: 'B1' }, blocks: [
      { ...read, id: 'vormid', data: { ...read.data, title: 'Loe teksti', instruction: 'Loe tekst läbi.', passageTitle: '', passage: 'Õpetaja kiitis hoolikat õpilast. Uus õpilane omandas keele kiiresti. Alguses ta soostus kõigega, mida õpetaja ütles. Hiljem nägi ta hajameelsemaid klassikaaslasi.', questions: 'Kes kiitis õpilast?' } },
    ] };
  }
  // the e-exam's interactions (docs/E_EXAM_ENGINE.md): eexam-w | eexam-l | eexam-r
  if (examSheets[set]) return examSheets[set]();
  // Ajaarvestus (docs/AJAARVESTUS.md): a C1 writing sheet; &review=1 opens the teacher's review of it
  if (set === 'kirjand') return (await import('./timeSample.jsx')).kirjandDoc();
  if (set === 'legacy-converted') return convertLegacyWorksheet(legacyWorksheetData(), { title: 'Vana tööleht', level: 'A2' });
  // course:<lessonId>:<phase>[:v3]: a real course sheet; v3: the archived template v3 file, the copy old assignments hold
  const [, lessonId, phase, old] = set.split(':');
  const { COURSE_MODULES, buildCourseSheet } = await import('../../features/worksheet-generator/admin/course/registry.js');
  if (old === 'v3') {
    const files = import.meta.glob('../../features/worksheet-generator/admin/course/archive/v3/*/*.js');
    for (const load of Object.values(files)) {
      const mod = await load();
      if (mod.LESSONS?.[lessonId]) return buildCourseSheet(mod, lessonId, phase);
    }
    throw new Error(`${lessonId} v3: not in the archive`);
  }
  // the children's courses (kids/sheets.js) and mathematics (math/sheets.js) are not in COURSE_MODULES
  const { KIDS_MODULES } = await import('../../features/worksheet-generator/admin/course/kids/sheets.js');
  const { MATH_MODULES } = await import('../../features/worksheet-generator/admin/course/math/sheets.js');
  const mod = [...COURSE_MODULES, ...KIDS_MODULES, ...MATH_MODULES].find((item) => item.LESSONS?.[lessonId]);
  if (!mod) {
    // „Sorteerimata” (admin/sorteerimata, docs/SORTEERIMATA.md): materials outside the courses, built without a module
    const { SORTEERIMATA_SHEETS } = await import('../../features/worksheet-generator/admin/sorteerimata/index.js');
    const loose = SORTEERIMATA_SHEETS.find((s) => s.lessonId === lessonId && s.phase === phase);
    if (loose) return loose.doc;
    throw new Error(`${lessonId}: no such lesson`);
  }
  return buildCourseSheet(mod, lessonId, phase);
}

function fakeRepository(pushers, assignment) {
  const log = { drafts: [], submits: [] };
  globalThis.__lab = { log, pushers };
  const failing = () => globalThis.__labFailSave === true;
  // the teacher's live view (role=teacher): the assignment comes through the subscription, a click points at a task
  let live = assignment;
  const push = (patch) => { live = { ...live, ...patch }; pushers.forEach((onNext) => onNext(live)); };
  return {
    setWorksheetLiveFocus: async ({ blockId }) => push({ liveFocus: { blockId } }),
    setWorksheetShown: async ({ shown }) => push({ liveShown: shown }),
    setWorksheetLiveStep: async ({ on, open }) => push({ liveStep: { on, open } }),
    // the text of a listening task shown to the learner (Näita õpilasele)
    setWorksheetTranscript: async ({ blockId, on }) => push({ liveTranscripts: on ? [...new Set([...(live.liveTranscripts || []), blockId])] : (live.liveTranscripts || []).filter((id) => id !== blockId) }),
    saveSubmissionAnnotations: async () => {},
    saveWorksheetDraft: async (payload) => { log.drafts.push(payload); if (failing()) throw new Error('Võrgu viga'); },
    submitWorksheet: async (payload) => { log.submits.push(payload); },
    saveSelfAssessment: async () => {},
    uploadRecording: async () => ({ url: 'https://example.invalid/rec.webm' }),
    subscribeWorksheetAssignment: (_id, onNext) => { pushers.push(onNext); if (params.get('role') === 'teacher') globalThis.setTimeout(() => onNext(live), 0); return () => {}; },
  };
}

// an in-memory board: what is drawn stays and comes back through the subscription, as from Firestore
function boardService() {
  const pages = [{ id: 'pg-1', title: 'Tööleht: Labori tööleht' }];
  // ?tabs=1: many long lesson pages, to see the page bar (BoardPageTabs) fold, scroll and group
  if (params.get('tabs')) {
    ['Probleemi lahendamine grammatikaga', 'Vahehindamine 1 — tunnid 1–20', 'Minu pere ja sugulased'].forEach((lesson, index) => ['Avasta', 'Harjuta', 'Kasuta'].forEach((phase) => pages.push({ id: `pg-${index}-${phase}`, title: `Tööleht: ${lesson} · ${phase}` })));
    pages.push({ id: 'pg-day', title: 'Tund 04.11.2026' });
  }
  const data = {};
  const listeners = {};
  const key = (pageId) => pageId || 'board';
  // ?pair=1 has two boards on one page: every listener of a page hears its changes
  const emit = (pageId) => (listeners[key(pageId)] || new Set()).forEach((fn) => fn([...(data[key(pageId)] || [])]));
  let next = 0;
  // &lat=250: a new element is answered (and shown) only after this many ms, as a slow Firestore `addDoc` — to try
  // typing into a new text before the server has answered (tahvel audit 2026-12-20, T1)
  const lat = Math.max(0, Number(params.get('lat')) || 0);
  return {
    root: 'whiteboards',
    subscribePages: (_s, onChange) => { onChange(pages); return () => {}; },
    subscribeElements: (_s, pageId, onChange) => { (listeners[key(pageId)] ||= new Set()).add(onChange); onChange([...(data[key(pageId)] || [])]); return () => listeners[key(pageId)].delete(onChange); },
    add: async (_s, pageId, element) => { if (lat) await new Promise((resolve) => { globalThis.setTimeout(resolve, lat); }); next += 1; const id = `el-${next}`; data[key(pageId)] = [...(data[key(pageId)] || []), { id, ...element, revision: 1 }]; emit(pageId); return id; },
    update: async (_s, pageId, element, patch) => { data[key(pageId)] = (data[key(pageId)] || []).map((item) => (item.id === element.id ? { ...item, ...patch } : item)); emit(pageId); },
    remove: async (_s, pageId, id) => { data[key(pageId)] = (data[key(pageId)] || []).filter((item) => item.id !== id); emit(pageId); },
    clear: async () => 0, addPage: async () => 'pg-2', renamePage: async () => {},
  };
}
// „Pildid”: a small school bank instead of Firestore's mediaAssets
const labBank = { list: async () => [{ id: 'lab-1', kind: 'image', src: '/textbook-art/a2/a2-001/a2-001-avasta-1.webp', caption: 'Anna keelekeskuses', tags: ['anna', 'keelekeskus'], width: 1600, height: 1067 }] };
const labNotes = { add: async (record) => { (globalThis.__labNotes ||= []).push(record); return `note-${globalThis.__labNotes.length}`; }, update: async () => {} };
// „📘 Reegel” → „Minu reeglid”: one invented own rule of the lab teacher, kept in memory
const labRules = (() => {
  const list = [{ id: 'lab-rule-1', ownerUid: 'lab-teacher', title: 'Kellaajad', block: { type: 'notice', data: { title: 'Kellaajad', lines: 'kell kolm = 15.00\npool neli = 15.30', ownRule: true } } }];
  return { list: async () => [...list], create: async (record) => { const made = { id: `lab-rule-${list.length + 1}`, ownerUid: 'lab-teacher', ...record }; list.unshift(made); return made; } };
})();
// ?room=1&pair=1: the teacher's board (left) and the student's (right) side by side, joined by an in-memory „call”
// (liveDrafts.js messages) — to see the teacher's pen on the student's screen
function labChannel() {
  const ends = [new Set(), new Set()];
  const end = (me, name) => ({ peerName: name, send: (message) => ends[1 - me].forEach((fn) => fn(message)), subscribe: (fn) => { ends[me].add(fn); return () => ends[me].delete(fn); } });
  return [end(0, 'Mari Lab'), end(1, 'Õpetaja Lab')];
}

function Lab({ assignment }) {
  const pushers = useMemo(() => [], []);
  const repository = useMemo(() => fakeRepository(pushers, assignment), [pushers, assignment]);
  const [open, setOpen] = useState(true);
  const teacher = params.get('role') === 'teacher';
  const service = useMemo(() => boardService(), []);
  const pair = useMemo(() => labChannel(), []);
  const auth = useMemo(() => ({ user: teacher ? { uid: 'lab-teacher', displayName: 'Õpetaja Lab', roles: ['teacher'] } : user }), [teacher]);
  if (params.get('room')) {
    const content = <RoomWorksheetContent current={assignment} role={teacher ? 'teacher' : 'student'} homework={repository} />;
    // ?room=1&board=1: the plain board page (no worksheet) to try the drawing tools
    const sheet = params.get('board') ? {} : { worksheet: { id: assignment.id, title: 'Labori tööleht', content }, initialPageId: 'pg-1' };
    if (params.get('pair')) {
      const [teacherEnd, studentEnd] = pair;
      const studentContent = <RoomWorksheetContent current={assignment} role="student" homework={repository} />;
      const studentSheet = params.get('board') ? {} : { worksheet: { id: assignment.id, title: 'Labori tööleht', content: studentContent }, initialPageId: 'pg-1' };
      const teacherUser = { uid: 'lab-teacher', displayName: 'Õpetaja Lab', roles: ['teacher'] };
      return <div style={{ position: 'fixed', inset: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, background: '#e4e7ec' }}>
        <AuthContext.Provider value={{ user: teacherUser }}><div className="lab-room" style={{ position: 'relative' }}><StudentBoard studentId="lab-student" user={teacherUser} staff variant="room" service={service} noteService={labNotes} mediaBank={labBank} ruleTemplates={labRules} live={teacherEnd} {...sheet} /></div></AuthContext.Provider>
        <AuthContext.Provider value={{ user }}><div className="lab-room" style={{ position: 'relative' }}><StudentBoard studentId="lab-student" user={user} variant="room" service={service} noteService={labNotes} live={studentEnd} {...studentSheet} /></div></AuthContext.Provider>
      </div>;
    }
    return <AuthContext.Provider value={auth}><div className="lab-room" style={{ position: 'fixed', inset: 0 }}><StudentBoard studentId="lab-student" user={auth.user} staff={teacher} variant="room" service={service} noteService={labNotes} mediaBank={labBank} ruleTemplates={labRules} insetRight={Number(params.get('inset') || 0)} {...sheet} /></div></AuthContext.Provider>;
  }
  if (!open) return <button type="button" onClick={() => setOpen(true)}>Ava</button>;
  return <AuthContext.Provider value={auth}><WorksheetPlayer assignment={assignment} repository={repository} readOnly={params.get('readonly') === '1'} onClose={() => setOpen(false)} onSubmitted={() => {}} /></AuthContext.Provider>;
}

async function start() {
  const set = params.get('set') || 'catalogue';
  const base = { id: 'lab-assignment', studentId: 'lab-student', title: 'Labori tööleht', subject: 'Eesti keel', level: 'A2', topic: 'Minu päev', status: params.get('done') ? 'done' : 'open', answers: {} };
  let assignment;
  if (set === 'overlay') assignment = { ...base, files: overlayFiles(), worksheetData: { blocks: [] } };
  else if (set === 'legacy') assignment = { ...base, worksheetData: legacyWorksheetData() };
  else {
    // &tolge=uk|en|none: the sheet in that translation language (docs/TRANSLATION_LANGUAGE.md); the lab adds a few sample
    // uk / en words of a2-002 to the real dictionary (its uk / en are still empty), so the screenshot shows them
    const language = params.get('tolge');
    const loaded = await loadDoc(set);
    const doc = language ? await (async () => {
      const [{ withTranslationLanguage, loadTranslationDictionary }, { withLabTranslations }] = await Promise.all([import('../../features/curriculum/translationLanguage.js'), import('./translationSample.js')]);
      return withTranslationLanguage(loaded, language, { dictionary: withLabTranslations(await loadTranslationDictionary()) });
    })() : loaded;
    // the constructor's views of the same sheet (studioLab.jsx): ?view=edit | print | studio (the whole constructor)
    if (params.get('view')) {
      const { StudioLab, renderStudioPage } = await import('./studioLab.jsx');
      // &theme=moodne: the same view in another sheet theme (before / after pictures)
      // &textsize=S|L: the sheet's „Teksti suurus” (meta.textSize, engine/textSize.js)
      const viewDoc = { ...doc, meta: { ...doc.meta, ...(params.get('theme') ? { theme: params.get('theme') } : {}), ...(params.get('textsize') ? { textSize: params.get('textsize') } : {}) } };
      if (params.get('view') === 'studio') {
        await renderStudioPage(createRoot(document.getElementById('root')), viewDoc, { uid: 'lab-teacher', displayName: 'Õpetaja Lab', roles: ['teacher'] });
        return;
      }
      createRoot(document.getElementById('root')).render(<StudioLab doc={viewDoc} view={params.get('view')} pick={params.get('pick') || 'notice'} />);
      return;
    }
    const theme = params.get('theme');
    const density = params.get('density');
    const textSize = params.get('textsize');
    assignment = { ...base, title: doc.meta?.title || base.title, worksheetDoc: { ...doc, meta: { ...doc.meta, ...(theme ? { theme } : {}), ...(density ? { density } : {}), ...(textSize ? { textSize } : {}) } } };
  }
  // &script=<blockId>: the teacher already shows the text of that listening task (assignment.liveTranscripts)
  if (params.get('script')) assignment.liveTranscripts = params.get('script').split(',');
  const saved = params.get('answers');
  if (saved) assignment.answers = JSON.parse(saved);
  globalThis.__labDoc = assignment.worksheetDoc;
  // ?live=group: the group room with its layers (groupRoomLab.jsx, its own invented sheet)
  if (params.get('live') === 'group') {
    const { default: GroupRoomLab } = await import('./groupRoomLab.jsx');
    createRoot(document.getElementById('root')).render(<GroupRoomLab />);
    return;
  }
  // &state=<name>: the assignment's stored live fields (answers, liveFocus, status …) from public/__labtmp/<name>.json
  if (params.get('state')) Object.assign(assignment, await (await globalThis.fetch(`/__labtmp/${params.get('state')}.json`)).json());
  if (params.get('live')) {
    const { default: LiveRoomLab } = await import('./liveRoomLab.jsx');
    createRoot(document.getElementById('root')).render(<LiveRoomLab assignment={assignment} focus={params.get('focus') || ''} />);
    return;
  }
  if (params.get('review')) {
    const { ReviewLab } = await import('./timeSample.jsx');
    createRoot(document.getElementById('root')).render(<ReviewLab />);
    return;
  }
  createRoot(document.getElementById('root')).render(<Lab assignment={assignment} />);
}
start().catch((error) => { document.body.textContent = `LAB ERROR: ${error.message}`; globalThis.__labError = error.message; });
