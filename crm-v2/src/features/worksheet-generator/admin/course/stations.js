// Lesson design v3 „stations” (docs/COURSE_DESIGN_STATIONS.md, owner 2026-11-09: „курс слабый, куча однотипных
// шаблонов … всё завязано на одном тексте или аудио — пропустишь его, и ничего не получается”).
// A lesson = 4–6 independent stations of 8–15 min. Each station starts with its own small input (a situation card, a
// chart, a short text, a short dialogue, an audio script) and can be skipped or reordered; at most one task of a lesson
// depends on an earlier station of the same sheet and then prints a fallback card. Every task says its purpose. The
// teacher gets one page per lesson (core 45-min path of three stations, one alternative, the short path, common errors).
//
// Authoring (module files, stationBlocks.js): `station(block, n, minutes, { final, needs })` marks the first block of a station,
// `purpose(block, text)` gives a task its purpose line, and the lesson carries `teacherPage: { goal, core, alt, short,
// errors }`. courseSheet.js puts the built teacher page on every sheet of the lesson (meta.teacherPage); the gates below
// read only the built sheets. Opt-in per module: MODULE.design: 'v3-stations' (the module's exam lessons keep v2 / v4).
import { ITEMS } from '../../../worksheet-studio/didactics/depth.js';
import { STATION_ITEMS, dialogueGaps, isExitCheck, isStationSheet, isTaskDesign } from '../../../worksheet-studio/didactics/stations.js';
import { mainText, studentText, words } from './academicValue.js';
import { EXIT_ITEMS, FINAL_KINDS, NOT_TASKS } from './stationBlocks.js';

export { STATIONS_DESIGN, isStationSheet } from '../../../worksheet-studio/didactics/stations.js';
export { EXIT_ITEMS, EXTENSION_MINUTES, FINAL_KINDS, exitCheck, extension, fallbackLine, homeTask, purpose, station } from './stationBlocks.js';
export { isTaskDesign } from '../../../worksheet-studio/didactics/stations.js';

export const ST = Object.freeze({
  stations: [4, 6], minutes: [8, 15], v5Minutes: [5, 25], v5TextWords: 150, blocks: 16, textWords: 120, audioWords: 320, dialogueLines: [4, 8],
  items: STATION_ITEMS, purposeWords: 6,
  // methodology v5 in the B2 course (docs/METHODOLOGY_B1_B2_V5.md §3, methodV5.js G1 / G3 / G4): the one input is a reading
  // of 400–600 words or a recording of 3–4 min (≈ 128 words a minute) with 8–12 items; the language station holds the
  // rule, two form tasks of 8–10 items and one register task; the exit is the self-check with three success criteria
  v5B2: { textWords: 600, audioWords: 560, items: [5, 12], closedPerStation: 3 },
  // design v4 „task-based” (§7, owner 2026-11-17): exactly 4 stations, ≤ 75 station minutes of a 90-min lesson (room for the
  // hook, the exit check and slack), one exit check (2–3 items) + one self-check on Kasuta
  taskStations: [4, 4], taskMinutes: 75, dependsMax: 1, coreStations: 3, coreMinutes: [35, 50], errorsMin: 2, goalChars: 200, scriptLines: 2,
});

const PHASES = ['discover', 'practice', 'transfer'];
const lines = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);
const gapsIn = (v) => (String(typeof v === 'string' ? v : JSON.stringify(v || '')).match(/\[[^\]]*\]/g) || []).length;
// every block type the course uses is a task except the content blocks (stationBlocks.js NOT_TASKS = engine `task: false`)
const isTask = (b) => Boolean(b?.type) && !NOT_TASKS.has(b.type);
// a „Mäletad?” tip (B.review) is no station block; `review` on a vocab block is the v6 list of old words (methodV6.js G18)
const isReviewTip = (b) => b?.type === 'tip' && Boolean(b.data?.review);
const own = (doc) => (doc?.blocks || []).filter((b) => !b.data?.artFor && !b.data?.artId && !isReviewTip(b));

// ---------- the stations of a lesson ----------
// lesson: { discover: [blocks], practice: [...], transfer: [...] } (module file) or { phase: doc } (built sheets)
const blocksOfPhase = (x) => (Array.isArray(x) ? x : own(x));
export function stationsOf(lesson) {
  const out = [];
  for (const phase of PHASES) {
    let cur = null;
    for (const b of blocksOfPhase(lesson?.[phase] || [])) {
      if (b.hidden || b.data?.artFor || b.data?.artId || isReviewTip(b)) continue;
      if (b.data?.station) { cur = { ...b.data.station, phase, blocks: [] }; out.push(cur); }
      if (cur && cur.phase === phase) cur.blocks.push(b);
      else (out.orphans ||= []).push({ phase, id: b.id });
    }
  }
  return out;
}

// the teacher's page of a lesson (Russian is fine for the teacher): goal, stations with minutes and sheet, the core
// 45-min path, one alternative, the short path, common errors
const PHASE_LABEL = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta' };
export function teacherPage(lesson, phaseLabels = null) {
  const page = lesson?.teacherPage;
  if (!page) return null;
  const list = stationsOf(lesson);
  const core = [...(page.core || [])];
  const stations = list.map((s) => ({
    n: s.n, title: s.title, minutes: s.minutes, sheet: phaseLabels?.[s.phase] || PHASE_LABEL[s.phase], phase: s.phase,
    core: core.includes(s.n), alt: page.alt === s.n, final: s.final || '', needs: s.needs?.from || null,
    tasks: s.blocks.filter(isTask).map((b) => ({ id: b.id, type: b.type, purpose: b.data?.purpose || '', teacher: String(b.data?.teacher || '').trim() })),
  }));
  return {
    goal: String(page.goal || '').trim(), stations, core, alt: page.alt ?? null,
    coreMinutes: stations.filter((s) => s.core).reduce((n, s) => n + s.minutes, 0),
    totalMinutes: stations.reduce((n, s) => n + s.minutes, 0),
    short: String(page.short || '').trim(), errors: (page.errors || []).map(String), notes: (page.notes || []).map(String),
    // design v4: what to say in the hook, the minute plan, where the answers come from, how a small group runs it
    hook: String(page.hook || '').trim(), plan: (page.plan || []).map(String), sources: String(page.sources || '').trim(), groups: String(page.groups || '').trim(),
  };
}

// plain text of the teacher page (for print, the review and a quick look in a test)
export function teacherPageText(page, title = '') {
  if (!page) return '';
  const row = (s) => `${s.n}. ${s.title} — ${s.minutes} мин · лист ${s.sheet}${s.core ? ' · ЯДРО' : ''}${s.alt ? ' · альтернатива' : ''}${s.final ? ` · финал (${s.final})` : ''}${s.needs ? ` · нужна станция ${s.needs} (есть карточка-замена)` : ''}`;
  return [
    title ? `Страница учителя: ${title}` : 'Страница учителя',
    `Цель: ${page.goal}`,
    ...(page.hook ? [`Крючок (что сказать): ${page.hook}`] : []),
    ...(page.plan?.length ? ['План по минутам:', ...page.plan.map((e) => `– ${e}`)] : []),
    'Станции:', ...page.stations.map(row),
    `Ядро на 45 минут: станции ${page.core.join(', ')} (${page.coreMinutes} мин). Альтернатива: станция ${page.alt}.`,
    `Если мало времени: ${page.short}`,
    'Типичные ошибки:', ...page.errors.map((e) => `– ${e}`),
    ...(page.notes.length ? ['Заметки:', ...page.notes.map((e) => `– ${e}`)] : []),
    ...(page.sources ? [`Источники ответов: ${page.sources}`] : []),
    ...(page.groups ? [`Мини-группа: ${page.groups}`] : []),
    ...page.stations.flatMap((s) => s.tasks.filter((t) => t.teacher).map((t) => `Карточка учителя (станция ${s.n}, ${t.id}): ${t.teacher}`)),
  ].join('\n');
}

// ---------- gates ----------
// what the learner reads or hears at a station, and how long it may be
const TEXT_INPUT = ['reading', 'cloze', 'formtext', 'insertion', 'text', 'profiles', 'adsmatch'];
const AUDIO_INPUT = ['listening', 'examlisten'];
// a closed, scored task (one per station input at most) and its item count
const CLOSED_EXTRA = {
  listening: (d) => gapsIn(d.sentences),
  reading: (d) => lines(d.questions).filter((q) => /\[[^\]]+\]\s*$/.test(q)).length,
  cloze: (d) => (String(d.passage || '').match(/\{/g) || []).length,
  diagram: (d) => gapsIn([d.nodes, d.center, d.leftItems, d.rightItems, d.both].join('\n')),
  dialogue: (d) => gapsIn(d.lines),
  table: (d) => gapsIn(d.rows),
  crossword: (d) => (d.rows || []).length,
};
// design v4 (§7.3): a chat without gaps is an input, not a closed task — its gaps are counted in the line texts
export const closedItems = (b, v4 = false) => {
  if (v4 && b.type === 'dialogue') return dialogueGaps(b.data);
  const f = ITEMS[b.type] || CLOSED_EXTRA[b.type];
  return f ? f(b.data || {}) : 0;
};
const isClosed = (b, v4 = false) => isTask(b) && closedItems(b, v4) > 0;
// no group work at all (the course runs one-to-one) and no monologue said again
const GROUP = /(?:kolm|kolmelt|kolmele|mitu|mitmelt|kõigilt)\s+(?:inimes|kaaslas|õpilas|naabri)|kaaslastelt|klassikaaslas|kursusekaaslas|(?<!\p{L})rühma|(?<!\p{L})grupis|käi ringi|küsitle (?:kolme|mitut|kõiki)/iu;
const REPEAT = /(?:kaks|kolm) korda|teist korda|teisel korral|uuesti|iga kord lühemalt|3\s*[-–]\s*2\s*[-–]\s*1|4\s*[-–]\s*3\s*[-–]\s*2/iu;
const SPEAK = ['speaking', 'speakcard', 'rolecards'];
// „Rollimäng: eesmärk, mitte stsenaarium”: the learner's role card gives the situation, the goal and constraints, never a
// list of what to say; the teacher's card (teach() note) holds the hidden information, the obstacles and the success condition
const SCRIPT_LINE = /^\s*(?:\d+[.)]\s*)?(?:Ütle|Küsi|Selgita|Tervita|Paku|Viita|Lepi|Räägi|Kirjelda|Vasta|Põhjenda|Palu|Nõua|Täna|Kinnita|Korda|Lõpeta|Alusta)(?!\p{L})/u;
const learnerCard = (b) => (b.type === 'speakcard' ? String(b.data?.cardA?.items || '').split('\n')
  : b.type === 'rolecards' ? String(b.data?.roleA || '').split(/\n|(?<=[.!?])\s+/) : []);
export const scriptLines = (b) => learnerCard(b).filter((line) => SCRIPT_LINE.test(line)).length;
// the student's text of a block without its purpose line (the purpose is checked on its own)
const taskText = (b) => studentText({ ...b, data: { ...b.data, purpose: '' } });
const inputWords = (b) => words(mainText(b));
// methodology v5 B1 (docs/METHODOLOGY_B1_B2_V5.md §3, methodV5.js G3): the one text's ceiling grows with the stage —
// lessons 001–040 150 words (as before), 041–060 (A2+/B1-) 220, 061–090 (B1) 300
const v5B1TextWords = (lessonId) => {
  const n = Number(String(lessonId).match(/-(\d{3})$/)?.[1]) || 0;
  return n > 60 ? 300 : n > 40 ? 220 : ST.v5TextWords;
};

export function lessonStationProblems(lessonId, phases) {
  const docs = Object.entries(phases || {});
  if (!docs.length || !docs.some(([, d]) => isStationSheet(d))) return [];
  const out = [];
  const add = (phase, code, text) => out.push({ lessonId, phase, code, text });
  const list = stationsOf(phases);
  const v4 = docs.some(([, d]) => isTaskDesign(d));
  const [lo, hi] = v4 ? ST.taskStations : ST.stations;
  if (list.length < lo || list.length > hi) add('*', 'st-stations', `${list.length} jaama (${v4 ? 'v4 task-based' : 'v3-stations'}: ${lo}–${hi})`);
  const load = list.reduce((n, s) => n + (Number(s.minutes) || 0), 0);
  if (v4 && load > ST.taskMinutes) add('*', 'st-load', `jaamad kokku ${load} min (v4: kuni ${ST.taskMinutes} min 90-minutilisest tunnist)`);
  (list.orphans || []).forEach((o) => add(o.phase, 'st-stations', `${o.id}: plokk enne lehe esimest jaama — iga leht algab jaamaga (station())`));
  list.forEach((s, i) => { if (s.n !== i + 1) add(s.phase, 'st-stations', `jaam ${s.n} on ${i + 1}. kohal — jaamad on nummerdatud järjest`); });
  const blocks = docs.flatMap(([, d]) => own(d));
  if (blocks.length > ST.blocks) add('*', 'st-blocks', `${blocks.length} plokki tunnis (v3-stations: kuni ${ST.blocks})`);

  const depends = list.filter((s) => s.needs);
  if (depends.length > ST.dependsMax) add('*', 'st-depends', `${depends.length} jaama sõltub eelmisest (kuni ${ST.dependsMax})`);
  depends.forEach((s) => {
    const from = list.find((x) => x.n === s.needs.from);
    if (!from || from.n >= s.n) add(s.phase, 'st-depends', `jaam ${s.n} sõltub jaamast ${s.needs.from}, mis ei ole enne seda`);
    else if (from.phase !== s.phase) add(s.phase, 'st-depends', `jaam ${s.n} sõltub teise lehe jaamast ${from.n} (lehtede vahel sõltuvust ei ole)`);
    const printed = s.blocks.some((b) => /Kui jätsid jaama \d+ vahele/.test(studentText(b)));
    if (!printed) add(s.phase, 'st-depends', `jaam ${s.n}: asenduskaart („Kui jätsid jaama … vahele”) ei ole lehel`);
  });

  // methodology v5 (meta.methodV5, docs/METHODOLOGY_B1_B2_V5.md §3): the 75-min core is 5 + 15 + 20 + 25 + 5 min, so a
  // station may take 5–25 min there (the lesson's total is G1 in methodV5.js)
  const v5 = docs.some(([, d]) => d?.meta?.methodV5);
  const v5b2 = v5 && /^b1b2-/.test(String(lessonId));
  const items = v5b2 ? ST.v5B2.items : ST.items;
  for (const s of list) {
    const [mlo, mhi] = v5 ? ST.v5Minutes : ST.minutes;
    if (!(s.minutes >= mlo && s.minutes <= mhi)) add(s.phase, 'st-minutes', `jaam ${s.n} „${s.title}”: ${s.minutes} min (${mlo}–${mhi})`);
    const closed = s.blocks.filter((b) => isClosed(b, v4) && !(v4 && isExitCheck(b)));
    if (closed.length > (v5b2 ? ST.v5B2.closedPerStation : 1)) add(s.phase, 'st-closed', `jaam ${s.n}: ${closed.length} suletud ülesannet (${closed.map((b) => b.id).join(', ')}; kuni 1 ühe sisendi kohta)`);
    for (const b of s.blocks) {
      if (b.data?.opener) continue; // the module's front page (docs/COURSE_DESIGN_COMMUNICATIVE.md §13.2) is its own genre
      // methodology v5: the lesson's one text keeps the stage's ceiling (methodV5.js G3, A2: 150 words)
      const textMax = v5b2 ? ST.v5B2.textWords : v5 ? v5B1TextWords(lessonId) : ST.textWords;
      const audioMax = v5b2 ? ST.v5B2.audioWords : ST.audioWords;
      if (TEXT_INPUT.includes(b.type) && inputWords(b) > textMax) add(s.phase, 'st-input', `${b.id}: tekst ${inputWords(b)} sõna (kuni ${textMax})`);
      if (AUDIO_INPUT.includes(b.type) && inputWords(b) > audioMax) add(s.phase, 'st-input', `${b.id}: helitekst ${inputWords(b)} sõna (kuni ${audioMax}, ≈ ${Math.round(audioMax / 128 * 2) / 2} min)`);
      if (b.type === 'dialogue') {
        const n = (b.data?.lines || []).length;
        if (n < ST.dialogueLines[0] || n > ST.dialogueLines[1]) add(s.phase, 'st-input', `${b.id}: dialoogis ${n} repliiki (${ST.dialogueLines.join('–')})`);
      }
    }
  }

  for (const [phase, doc] of docs) {
    for (const b of own(doc).filter(isTask)) {
      const p = String(b.data?.purpose || '').trim();
      if (p.split(/\s+/).filter(Boolean).length < ST.purposeWords) add(phase, 'st-purpose', `${b.id}: eesmärgirida puudub või on liiga lühike (purpose(block, 'kes, kellele, mis tulemus'))`);
      const n = closedItems(b, v4);
      if (v4 && isExitCheck(b)) {
        // v5 B2: the exit may be the self-check „Ma oskan …” with three success criteria (no scored items); methodology v6
        // (docs/METHODOLOGY_V6.md §2 a, methodV6.js G14): the exit is a mini-performance — 30–60 s of speech or one line of
        // writing — with no scored items
        const selfExit = v5b2 && b.type === 'selfcheck';
        const performExit = v5 && ['speaking', 'writing'].includes(b.type);
        if (phase !== 'transfer' || (!selfExit && !performExit && (n < EXIT_ITEMS[0] || n > EXIT_ITEMS[1]))) add(phase, 'st-exit', `${b.id}: väljumiskontroll on Kasuta lehel ja sellel on ${EXIT_ITEMS.join('–')} punkti (praegu ${n})`);
      } else if (n && b.type !== 'insertion' && (n < items[0] || n > items[1])) add(phase, 'st-items', `${b.id}: ${n} punkti (suletud ülesanne: ${items.join('–')})`);
      // v6 G25: the module's peer exchange (data.peerReply) happens after the lesson; it is not group work in the 1:1 lesson
      if (!b.data?.peerReply && GROUP.test(taskText(b))) add(phase, 'st-group', `${b.id}: rühmatöö või „küsi mitmelt” — tund on üks-ühele, õpetaja on partner päris põhjusega`);
      if (scriptLines(b) > ST.scriptLines) add(phase, 'st-script', `${b.id}: õppija rollikaart on stsenaarium (${scriptLines(b)} rida „Ütle / Küsi / Selgita …”) — anna olukord, eesmärk ja piirangud; info ja takistused on õpetaja kaardil`);
      if (SPEAK.includes(b.type) && REPEAT.test(taskText(b))) add(phase, 'st-repeat', `${b.id}: sama monoloog uuesti („kaks korda”, „uuesti” …)`);
    }
  }

  if (v4) {
    const transfer = own(phases.transfer);
    const exits = docs.flatMap(([, d]) => own(d)).filter(isExitCheck);
    if (exits.length !== 1 || !transfer.some(isExitCheck)) add('transfer', 'st-exit', `väljumiskontrolle ${exits.length} (v4: täpselt 1, Kasuta lehel: exitCheck(…))`);
    if (transfer.filter((b) => b.type === 'selfcheck').length !== 1) add('transfer', 'st-exit', 'v4: Kasuta lõpus on üks enesehinnang „Ma oskan …” (B.selfcheck)');
  }

  const finals = list.filter((s) => s.final);
  if (finals.length !== 1) add('transfer', 'st-final', `lõpujaamu ${finals.length} (täpselt 1: station(…, { final }))`);
  else if (finals[0].phase !== 'transfer') add(finals[0].phase, 'st-final', `lõpujaam ${finals[0].n} on lehel ${finals[0].phase} (Kasuta lehel)`);

  const page = docs[0][1].meta?.teacherPage;
  if (!page) add('*', 'st-teacher', 'õpetaja leht puudub (tunni teacherPage: goal, core, alt, short, errors)');
  else {
    const nums = list.map((s) => s.n);
    if (!page.goal || page.goal.length > ST.goalChars || /\n/.test(page.goal)) add('*', 'st-teacher', `eesmärk on üks rida (kuni ${ST.goalChars} märki)`);
    const core = page.core || [];
    if (core.length !== ST.coreStations || new Set(core).size !== core.length || !core.every((n) => nums.includes(n))) add('*', 'st-teacher', `põhitee on ${ST.coreStations} olemasolevat jaama (praegu ${core.join(', ') || '—'})`);
    else if (page.coreMinutes < ST.coreMinutes[0] || page.coreMinutes > ST.coreMinutes[1]) add('*', 'st-teacher', `põhitee ${page.coreMinutes} min (${ST.coreMinutes.join('–')})`);
    if (!nums.includes(page.alt) || core.includes(page.alt)) add('*', 'st-teacher', 'alternatiivne jaam on olemas ja ei ole põhiteel');
    if (finals.length === 1 && !core.includes(finals[0].n)) add('*', 'st-teacher', `lõpujaam ${finals[0].n} kuulub põhiteele`);
    if (!page.short) add('*', 'st-teacher', '„kui aega on vähe” tee puudub');
    if ((page.errors || []).length < ST.errorsMin) add('*', 'st-teacher', `tüüpvigu ${(page.errors || []).length} (vähemalt ${ST.errorsMin})`);
    if (v4 && !(page.hook && page.plan?.length && page.sources)) add('*', 'st-teacher', 'v4: õpetaja lehel on konks (hook), minutiplaan (plan) ja vastuste allikad (sources)');
  }
  return out;
}

// what a station does: its task types in order (the input card, notes and words are not counted)
const signature = (s) => s.blocks.filter(isTask).map((b) => b.type).join('+') || s.blocks.map((b) => b.type).join('+');
export function stationProblems(sheets) {
  const ids = Object.keys(sheets || {});
  const station = ids.filter((id) => Object.values(sheets[id]).some(isStationSheet));
  if (!station.length) return [];
  const out = station.flatMap((id) => lessonStationProblems(id, sheets[id]));
  const add = (code, text, lessonId = '*') => out.push({ lessonId, phase: '*', code, text });
  const lists = station.map((id) => [id, stationsOf(sheets[id])]);
  // variety: no two lessons open with the same two stations, and the final task kinds rotate
  const openings = new Map();
  lists.forEach(([id, list]) => {
    // methodology v5 (meta.methodV5): every lesson has the same 4-station shape by design (quality.js skips the sequence
    // and neighbour rules too); its input alternates between reading and listening (methodV5.js G4)
    if (Object.values(sheets[id]).some((d) => d?.meta?.methodV5)) return;
    const key = list.slice(0, 2).map(signature).join(' | ');
    if (openings.has(key)) add('st-opening', `algab samade jaamadega kui ${openings.get(key)} (${key})`, id);
    else openings.set(key, id);
  });
  const kinds = new Map();
  lists.forEach(([id, list]) => {
    const kind = list.find((s) => s.final)?.final;
    if (kind && kinds.has(kind)) add('st-final-kind', `lõpuülesanne „${kind}” nagu tunnis ${kinds.get(kind)} (otsus / plaan / kaebus / nõuanne / selgitus / läbirääkimine / esitlus)`, id);
    else if (kind) kinds.set(kind, id);
  });
  // a self-check at most once a module
  const checks = ids.filter((id) => !Object.values(sheets[id]).some(isTaskDesign)).reduce((n, id) => n + Object.values(sheets[id]).reduce((m, d) => m + own(d).filter((b) => b.type === 'selfcheck').length, 0), 0);
  if (checks > 1) add('st-selfcheck', `enesehinnang ${checks} korda moodulis (v3-stations: kuni 1)`);
  return out;
}

// ---------- v4 topics (§7.1 rule 7, §7.3) ----------
// One everyday topic a teaching lesson, all different, work at most once a module. A themed module (MODULE.theme, owner
// 2026-11-18: module 6 „Tööelu” is about work in every lesson) may give its theme's topic to several lessons; each of
// them then names its own sub-topic (`subtopic`), all different, so the module still varies (job search, contract,
// colleagues, own business …). Every other topic still comes once; work stays ≤ 1 unless it is the theme.
export const V4_TOPICS = Object.freeze(['languages', 'home', 'work', 'freetime', 'money', 'health', 'town', 'neighbours', 'family', 'learning', 'culture', 'nature']);
export function v4TopicProblems(module, lessons) {
  const theme = module?.theme || '';
  const out = [];
  const teaching = Object.entries(lessons || {}).filter(([, l]) => !l.assessment);
  if (theme && !V4_TOPICS.includes(theme)) out.push(`mooduli teema ${theme} ei ole loendis`);
  teaching.forEach(([id, l]) => { if (!V4_TOPICS.includes(l.topic)) out.push(`${id}: teema ${l.topic || '—'} ei ole loendis`); });
  const others = teaching.filter(([, l]) => !theme || l.topic !== theme).map(([, l]) => l.topic);
  const twice = others.filter((t, i) => others.indexOf(t) !== i);
  if (twice.length) out.push(`sama teema mitmes tunnis: ${[...new Set(twice)].join(', ')}`);
  const themed = teaching.filter(([, l]) => theme && l.topic === theme);
  themed.filter(([, l]) => !l.subtopic).forEach(([id]) => out.push(`${id}: mooduli teema tunnil puudub alateema (subtopic)`));
  const subs = themed.map(([, l]) => l.subtopic).filter(Boolean);
  const subTwice = subs.filter((t, i) => subs.indexOf(t) !== i);
  if (subTwice.length) out.push(`sama alateema mitmes tunnis: ${[...new Set(subTwice)].join(', ')}`);
  return out;
}
