// Quality gate for the course sheets (docs/B1_B2_COURSE_PRODUCTION.md §4). A sheet is publishable only when the
// constructor's own check finds no error, the level's didactic norms are mostly met, and the module stays varied:
// no two sheets of one phase share the same task sequence, neighbours differ, and each phase does its own job.
import { BLOCKS } from '../../../worksheet-studio/engine/registry.js';
import { analyzeWorksheet } from '../../../worksheet-studio/quality.js';
import { SHEET_MINUTES, blockMinutes, sheetMinutes } from '../../../worksheet-studio/didactics/timeEstimate.js';
import { harnoFor } from '../../../worksheet-studio/didactics/levels.js';
import BASELINE from './qualityBaseline.json';
import { isStationSheet, stationProblems } from './stations.js';
import { isExamSheet } from '../../../worksheet-studio/engine/examMode.js';

export { isExamSheet };

export const MIN_DIDACTIC_SCORE = 85;
const FORM = ['gaps', 'wordforms', 'table', 'transformation', 'dictation', 'translation'];
const MEANING = ['choice', 'truefalse', 'match', 'manymatch', 'categorize', 'crossword', 'reading', 'listening', 'adsmatch', 'examlisten'];
const SENTENCE = ['errorfix', 'wordorder', 'transformation'];
const PRODUCTIVE = ['speaking', 'writing', 'dialogue', 'rolecards', 'guidedletter', 'planning', 'examwriting', 'speakcard'];
// an exam sheet may open with its part header (exampart) or the exam listening
const SITUATION = ['text', 'tip', 'image', 'reading', 'listening', 'dialogue', 'exampart', 'examlisten'];
// tasks a teacher judges, not the player (a diagnostic check has none)
const OPEN_TASKS = ['speaking', 'writing', 'guidedletter', 'rolecards', 'planning', 'examwriting', 'speakcard', 'translation'];
// the rubric of a product: the checklist or the exam-scale rubric (§2.4 of COURSE_FINAL_SHAPE_B1.md)
const RUBRICS = ['rubric', 'examrubric'];
// the listening tasks a module's Harno coverage counts
const LISTENING = ['listening', 'examlisten'];

const tasks = (doc) => (doc.blocks || []).filter((b) => BLOCKS[b.type]?.task);
const typeSet = (doc) => new Set(tasks(doc).map((b) => b.type));
const has = (doc, list) => tasks(doc).some((b) => list.includes(b.type));
// templates v3 and v4 share the shape „fewer, fuller tasks” (5–9 a sheet); v4 replaces v3's fixed task list with
// variety rules (docs/COURSE_DESIGN_COMMUNICATIVE.md §12)
export const fullerTemplate = (meta) => ['v3', 'v4'].includes(meta?.template);
// a diagnostic check (meta.diagnostic, e.g. a2/kohakaanded.js): a short sheet of closed, scored tasks given as a baseline
// and again later in a parallel version with the same structure. It is a measurement, not a lesson: the lesson-shape rules
// (5–9 blocks, task variety, use at the end, neighbours differ, the module's balance) do not apply; the constructor's
// errors, the level norms and the keys still do, and every task must be scored by the player.
export const isDiagnostic = (doc) => Boolean(doc?.meta?.diagnostic);
// a speaking lesson (meta.oral, suuline.js): the same scheme on five claims on purpose, one sheet of speaking tasks plus a
// written homework. The lesson-shape rules do not apply either; the constructor's errors and the level norms still do.
export const isOral = (doc) => Boolean(doc?.meta?.oral);
// a theory sheet (meta.theory, b2/kaanded.js b1b2-k04 Avasta): an explanation the learner reads alone and comes back to —
// a block per declension type (an example table with one row to fill), the rules, a summary table. It keeps the phase's
// jobs, the constructor's errors, the level norms and the keys; it may have up to V3.theoryBlocks blocks, and its example
// tables are reference, not drills: the lesson's drill balance and „a drill type once a lesson” count the other sheets.
export const isTheory = (doc) => Boolean(doc?.meta?.theory);
// the parallel versions of a fixed format — a diagnostic check, a speaking lesson, an exam sheet (meta.exam: a mock exam,
// the level measurement „Tasememõõt” algus / keskel / lõpp, tasememoot.js) — have the same structure on purpose
const lessonDiagnostic = (phases) => Object.values(phases || {}).some((doc) => isDiagnostic(doc) || isOral(doc) || isExamSheet(doc));
const overlap = (a, b) => { const A = typeSet(a); const Bs = typeSet(b); const inter = [...A].filter((t) => Bs.has(t)).length; return inter / Math.max(1, new Set([...A, ...Bs]).size); };

// one sheet: [{ code, text }]
export function sheetProblems(doc) {
  const out = [];
  const { issues, didactics } = analyzeWorksheet(doc);
  issues.filter((i) => i.level === 'error').forEach((i) => out.push({ code: 'error', text: i.text }));
  // check: the didactic check's own id (block + rule), so a known problem is recognised in the baseline
  didactics?.issues?.filter((i) => i.level === 'warning').forEach((i) => out.push({ code: 'norm', check: i.code.split(':').pop(), text: i.text }));
  if ((didactics?.score ?? 100) < MIN_DIDACTIC_SCORE) out.push({ code: 'didactic', text: `didaktiline skoor ${didactics.score} < ${MIN_DIDACTIC_SCORE}: ${didactics.issues.map((i) => i.text).join(' · ')}` });
  const ids = (doc.blocks || []).map((b) => b.id);
  if (new Set(ids).size !== ids.length) out.push({ code: 'ids', text: 'korduvad ploki id-d' });
  if (isDiagnostic(doc)) {
    // speaking and writing are judged by the teacher (a writing task's score only counts sentences and keywords)
    const open = (doc.blocks || []).filter((b) => BLOCKS[b.type]?.task && (!BLOCKS[b.type]?.score || OPEN_TASKS.includes(b.type)));
    if (open.length) out.push({ code: 'diagnostic-open', text: `kontroll: ülesanne, mida ei kontrollita automaatselt (${open.map((b) => b.id).join(', ')})` });
    if (!tasks(doc).length) out.push({ code: 'diagnostic-empty', text: 'kontroll: lehel pole ülesandeid' });
    return out;
  }
  // an exam sheet (meta.exam, the 9th-grade e-exam mocks, docs/EXAM_9KL_E_EKSAM.md): one part of the real exam in its own
  // format (owner 2026-11-18: „the exam must match the real format exactly”) — not a lesson, so the lesson-shape rules
  // (block count, 40–55 min, task variety, how it ends, the phase jobs) do not apply; the constructor's errors, the
  // didactic check with its exam exemptions (didacticCheck.js EXAM_EXEMPT) and the ids still do
  if (isExamSheet(doc)) return out;
  if (isOral(doc)) {
    if (!(doc.blocks || []).some((b) => b.type === 'speaking')) out.push({ code: 'oral-empty', text: 'suuline tund: lehel pole rääkimisülesandeid' });
    return out;
  }
  // design v3 „stations” (docs/COURSE_DESIGN_STATIONS.md): a sheet holds one or two independent stations, so the sheet's
  // own shape (6–18 / 5–9 blocks, 40–55 min, ≥ 4–5 types, how it ends, the phase jobs of v3 / v4, a situation first in
  // Kasuta, two productive types and a rubric in Kasuta) is replaced by the lesson's station rules (stations.js). Kept:
  // the constructor's errors and level norms above, the one-to-one note of pair work, long texts in paragraphs and the
  // picture's own questions.
  if (isStationSheet(doc)) return [...out, ...fullerProblems(doc), ...oneToOneProblems(doc)];
  // methodology v5 „lesson budget” (meta.methodV5, strictModulesV5.json): a lesson is one fixed shape of 3 / 4 / 5 blocks
  // (docs/METHODOLOGY_B1_B2_V5.md §3) checked by methodV5.js G1–G13, so the sheet's own shape rules of v2–v4 (types per
  // sheet, how it ends, review / notice / talk on Avasta, a use task on Harjuta, a situation first in Kasuta) are not
  // applied; kept: the constructor's errors and level norms above, the one-to-one note, paragraphs, picture questions
  if (doc.meta?.methodV5) return [...out, ...fullerProblems(doc), ...oneToOneProblems(doc)];
  // a word strip is added to the sheet (art/wordStrips.js), it is not a block of the lesson's shape
  const n = doc.blocks.filter((b) => b.type !== 'wordstrip').length;
  // lesson template v3 (docs/COURSE_DESIGN_COMMUNICATIVE.md §11, owner 2026-10-18: „столько блоков не надо”): 5–9 full
  // tasks a sheet; the textbook picture added to the sheet is not counted
  const v3 = fullerTemplate(doc.meta) && !doc.meta?.assessment;
  const own = (doc.blocks || []).filter((b) => !b.data?.artFor && !b.data?.artId && !(b.type === 'tip' && b.data?.review)).length;
  // a sheet is a whole lesson (owner 2026-10-10: 60 min lesson, 40–55 min of work on the sheet)
  const maxOwn = isTheory(doc) ? V3.theoryBlocks : V3.blocks[1];
  // methodology v5 (meta.methodV5, strictModulesV5.json): the lesson budget (methodV5.js G1) replaces the block count
  // and the 40–55 min per sheet
  const v5 = Boolean(doc.meta?.methodV5);
  if (!v5 && (v3 ? own < V3.blocks[0] || own > maxOwn : n < 6 || n > 18)) out.push({ code: 'length', text: v3 ? `${own} plokki (${isTheory(doc) ? 'teooria' : 'v3'}: ${V3.blocks[0]}–${maxOwn})` : `${n} plokki (lubatud 6–18)` });
  const minutes = sheetMinutes(doc);
  // an exam lesson's sheet is the exam part itself (Harno's written part takes 2–3 hours): no upper bound there
  const maxMinutes = doc.meta?.assessment ? Infinity : SHEET_MINUTES.max;
  if (!v5 && !doc.meta?.shortSheet && (minutes < SHEET_MINUTES.min || minutes > maxMinutes)) out.push({ code: 'minutes', text: `tööaeg ≈ ${minutes} min (terve tund ${SHEET_MINUTES.min}–${SHEET_MINUTES.max} min)` });
  const minTypes = v3 ? V3.types : 5;
  if (typeSet(doc).size < minTypes) out.push({ code: 'variety', text: `ainult ${typeSet(doc).size} erinevat ülesandetüüpi (vähemalt ${minTypes})` });
  const last = doc.blocks[doc.blocks.length - 1]?.type;
  // design v2 (docs/COURSE_DESIGN_COMMUNICATIVE.md): a sheet may end with the task itself; a self-check only once a lesson
  const v2 = doc.meta?.design === 'v2';
  // an exam lesson's sheet is the exam part itself: it ends with its last exam task, in the author's order (registry.js
  // lessonOrder no longer moves speaking and writing to the end, docs/COURSE_FINAL_SHAPE_B1.md §9)
  const examEnd = Boolean(doc.meta?.assessment) && Boolean(BLOCKS[last]?.task);
  const endsWell = last === 'selfcheck' || RUBRICS.includes(last) || (v2 && PRODUCTIVE.includes(last)) || examEnd;
  if (!endsWell) out.push({ code: 'end', text: v2 ? 'leht lõpeb ülesande, rubriigi või enesehinnanguga' : 'leht lõpeb enesehinnangu või rubriigiga' });
  const phase = doc.meta?.phase;
  // v2: the Harjuta sheet of an exam lesson is the exam's reading and listening part — exam formats, not practice jobs
  if (v3 && doc.meta?.template === 'v4') out.push(...v4Problems(doc, phase));
  else if (v3) out.push(...v3Problems(doc, phase));
  else if (phase === 'practice' && !(v2 && doc.meta?.assessment)) {
    if (!has(doc, FORM)) out.push({ code: 'practice-form', text: 'Harjuta: puudub vormiülesanne' });
    if (!has(doc, MEANING)) out.push({ code: 'practice-meaning', text: 'Harjuta: puudub tähendusülesanne' });
    if (!has(doc, SENTENCE)) out.push({ code: 'practice-sentence', text: 'Harjuta: puudub lause tasandi ülesanne (viga / sõnajärg / teisendus)' });
    if (!has(doc, PRODUCTIVE)) out.push({ code: 'practice-use', text: 'Harjuta: puudub suuline või kirjalik kasutus' });
  }
  if (phase === 'transfer') {
    if (!SITUATION.includes(doc.blocks[0]?.type)) out.push({ code: 'transfer-situation', text: 'Kasuta: leht algab uue olukorraga' });
    const productive = new Set(tasks(doc).filter((b) => PRODUCTIVE.includes(b.type)).map((b) => b.type));
    if (productive.size < 2) out.push({ code: 'transfer-use', text: 'Kasuta: vähemalt kaks eri tüüpi suulist / kirjalikku ülesannet' });
    // v2: the use task has one assessed result
    if (v2 && !(doc.blocks || []).some((b) => RUBRICS.includes(b.type))) out.push({ code: 'transfer-rubric', text: 'Kasuta: ülesande tulemust hindab rubriik' });
  }
  return out;
}

// Lesson template v3 (§11): every phase has its fixed jobs — Avasta: a text to think about, the language noticed in it,
// one full language task, a conversation; Harjuta: the exam's text tasks and a monologue; Kasuta: a situation with
// arguments, a speech, a letter or an essay, a rubric.
export const V3 = { blocks: [5, 9], theoryBlocks: 16, types: 4, moduleTypes: 12, neighbour: 0.85, drillShare: 0.4, useShare: 0.25 };
const V3_EXAM_TEXT = ['insertion', 'listening', 'choice', 'manymatch', 'truefalse'];
function fullerProblems(doc) {
  const out = [];
  const need = (ok, code, text) => { if (!ok) out.push({ code, text }); };
  // the picture's questions are about this picture (its brief's `prompts`), not the generic set
  need(!(doc.blocks || []).some((b) => b.data?.artFor && b.data?.generic), 'v3-art-prompts', 'pildi kõrval on üldküsimused — pildi lähteülesandes on vaja oma küsimusi (prompts)');
  // a long text is in paragraphs: easier to read, and the page can break between them
  (doc.blocks || []).filter((b) => ['reading', 'cloze', 'formtext', 'insertion'].includes(b.type)).forEach((b) => {
    const text = String(b.data?.passage || '');
    if (text.split(/\s+/).length > 180 && !/\n\s*\n/.test(text)) out.push({ code: 'v3-paragraphs', text: `${b.id}: pikk tekst ühe lõiguna — jaga lõikudeks` });
  });
  return out;
}
function v3Problems(doc, phase) {
  const out = fullerProblems(doc);
  const any = (list) => (doc.blocks || []).some((b) => list.includes(b.type));
  const need = (ok, code, text) => { if (!ok) out.push({ code, text }); };
  if (phase === 'discover') {
    need(any(['reading', ...LISTENING]), 'v3-text', 'Avasta: tekst, mille üle mõelda (lugemine või kuulamine)');
    need(any(['notice']), 'v3-notice', 'Avasta: keele märkamine tekstist (notice)');
    need(tasks(doc).some((b) => FORM.includes(b.type) || SENTENCE.includes(b.type) || ['cloze', 'formtext'].includes(b.type)), 'v3-language', 'Avasta: üks täis keeleülesanne');
    need(any(['speaking', 'dialogue', 'rolecards', 'speakcard']), 'v3-talk', 'Avasta: vestlus teksti teemal');
  }
  if (phase === 'practice') {
    need(any(['cloze']), 'v3-cloze', 'Harjuta: valiklünktekst (Harno lugemise 3. ülesanne)');
    need(any(['formtext']), 'v3-formtext', 'Harjuta: „Pane sõnad õigesse vormi” tekstis');
    need(any(V3_EXAM_TEXT), 'v3-exam-text', 'Harjuta: teine eksamiformaat (lause lünka, kuulamine, valik- või sobitusülesanne)');
    need(any(['speaking']), 'v3-monologue', 'Harjuta: monoloog plaani järgi');
  }
  if (phase === 'transfer') {
    need(any(['rolecards', 'speakcard']), 'v3-situation', 'Kasuta: olukord poolt- ja vastuargumentidega (rollikaardid)');
    need(any(['speaking']), 'v3-speech', 'Kasuta: sõnavõtt');
    need(any(['guidedletter', 'writing', 'examwriting']), 'v3-writing', 'Kasuta: kiri või arutlus');
  }
  return out;
}

// Lesson template v4 (owner 2026-10-22: „много диктантов и исправления ошибок, разнообразия и ситуаций не хватает”;
// docs/COURSE_DESIGN_COMMUNICATIVE.md §12): no fixed task list — each phase does its job in its own way.
// Avasta: an input to think about (text, listening, chat, cards), the language noticed in it, a talk; no drills that
// test before the learner has met the form (error correction, translation, dictation).
// Harjuta: a ladder of different tasks — a task type at most once a sheet, at most two form / sentence drills, it
// ends in use. Kasuta: a situation with someone to talk to and a result; no form or sentence drills at all.
export const V4 = { practiceDrills: 2, moduleListening: 2, moduleCaps: { errorfix: 2, translation: 1, dictation: 2 } };
const DRILLS = [...new Set([...FORM, ...SENTENCE])];
const V4_NOT_DISCOVER = ['errorfix', 'translation', 'dictation'];
// a task that needs other learners („paariline”, „rühm”, „klass”, „käi ringi”) says how it runs one-to-one (teach())
const GROUP_WORK = /paarili|paaris|\brühma(?:s|le|ga|töö)|\brühmas|\bgrupis|\bklassis|käi ringi|kursusekaaslas|vahetage|teised küsivad/i;
const PAIR_TASKS = ['rolecards', 'speakcard'];
const studentText = (b) => Object.entries(b.data || {}).filter(([k, v]) => typeof v === 'string' && !['explain', 'teacher', 'transcript'].includes(k)).map(([, v]) => v).join(' ');
// a pair or group task says how it runs one-to-one (teach()); v4 and v3-stations sheets
function oneToOneProblems(doc) {
  const solo = tasks(doc).filter((b) => (PAIR_TASKS.includes(b.type) || GROUP_WORK.test(studentText(b))) && !String(b.data?.teacher || '').trim());
  return solo.length ? [{ code: 'v4-one-to-one', text: `paaris- või rühmatöö ilma üks-ühele variandita (${solo.map((b) => b.id).join(', ')}): lisa teach(block, '…')` }] : [];
}
function v4Problems(doc, phase) {
  const out = [...fullerProblems(doc), ...oneToOneProblems(doc)];
  const blocks = doc.blocks || [];
  const any = (list) => blocks.some((b) => list.includes(b.type));
  const need = (ok, code, text) => { if (!ok) out.push({ code, text }); };
  const drills = tasks(doc).filter((b) => DRILLS.includes(b.type));
  if (phase === 'discover') {
    need(blocks.some((b) => b.data?.review), 'v4-review', 'Avasta: algab kordamisega „Mäletad?” (B.review)');
    need(any(['reading', 'dialogue', 'profiles', 'adsmatch', ...LISTENING]) || blocks.some((b) => b.data?.artId), 'v4-input', 'Avasta: sisend, mille üle mõelda (tekst, kuulamine, vestlus, pilt)');
    need(any(['notice']), 'v4-notice', 'Avasta: keele märkamine (notice)');
    need(any(['speaking', 'dialogue', 'rolecards', 'speakcard']), 'v4-talk', 'Avasta: vestlus teemal');
    const early = blocks.filter((b) => V4_NOT_DISCOVER.includes(b.type)).map((b) => b.type);
    need(!early.length, 'v4-early-drill', `Avasta: ${[...new Set(early)].join(', ')} kontrollib enne, kui õpilane on vormi kohanud`);
  }
  if (phase === 'practice') {
    const seen = tasks(doc).map((b) => b.type).filter((t, i, list) => list.indexOf(t) !== i);
    need(!seen.length, 'v4-repeat', `Harjuta: sama ülesandetüüp kaks korda (${[...new Set(seen)].join(', ')})`);
    need(drills.length <= V4.practiceDrills, 'v4-drills', `Harjuta: ${drills.length} vormi- / lauseharjutust (v4: kuni ${V4.practiceDrills})`);
    need(any(['speaking', 'writing', 'rolecards', 'dialogue', 'examwriting', 'speakcard']), 'v4-use', 'Harjuta: lõpus kasutus (räägi, kirjuta, rollimäng)');
  }
  if (phase === 'transfer') {
    need(!drills.length, 'v4-transfer-drill', `Kasuta: vormiharjutus (${drills.map((b) => b.type).join(', ')}) — siin on olukord ja tulemus`);
    need(any(['rolecards', 'dialogue', 'speakcard']), 'v4-partner', 'Kasuta: olukord, kus on kellega rääkida (rollikaardid või vestlus)');
  }
  return out;
}

// v4, per lesson and per module: a drill type once a lesson; listening in the module; error correction, translation and
// dictation are spice, not the staple (exam lessons are not counted)
export function v4ModuleProblems(sheets) {
  const out = [];
  const lessons = Object.entries(sheets).filter(([, phases]) => !lessonDiagnostic(phases) && Object.values(phases).some((d) => d.meta?.template === 'v4' && !d.meta?.assessment && !d.meta?.methodV5));
  if (!lessons.length) return out;
  const count = {};
  for (const [lessonId, phases] of lessons) {
    const types = Object.values(phases).filter((d) => !isTheory(d)).flatMap((d) => tasks(d).map((b) => b.type));
    types.forEach((t) => { count[t] = (count[t] || 0) + 1; });
    const twice = [...new Set(types.filter((t, i) => DRILLS.includes(t) && types.indexOf(t) !== i))];
    if (twice.length) out.push({ lessonId, phase: '*', code: 'v4-lesson-repeat', text: `sama harjutus tunni mitmes etapis (${twice.join(', ')})` });
  }
  const heard = LISTENING.reduce((n, t) => n + (count[t] || 0), 0);
  if (!isSupplement(sheets) && heard < V4.moduleListening) out.push({ lessonId: '*', phase: '*', code: 'v4-listening', text: `moodulis ${heard} kuulamist (v4: vähemalt ${V4.moduleListening})` });
  Object.entries(V4.moduleCaps).forEach(([type, max]) => {
    if ((count[type] || 0) > max) out.push({ lessonId: '*', phase: '*', code: 'v4-cap', text: `moodulis ${count[type]} × ${type} (v4: kuni ${max})` });
  });
  return out;
}

// A supplement (MODULE.supplement, e.g. b2/kaanded.js): extra homework sheets for a grammar topic, not a module of the
// roadmap. Its sheets keep every sheet rule; the module's exam coverage (listening, an exam-length text) stays the job of
// the roadmap modules.
export const isSupplement = (sheets) => Object.values(sheets).some((lesson) => Object.values(lesson).some((d) => d.meta?.supplement));

// a module: { [lessonId]: { practice: doc, transfer: doc, … } } → [{ lessonId, phase, code, text }]
export function moduleProblems(sheets) {
  // a course for the teacher himself (meta.audience 'teacher': „Õpetaja pedagoogika”, ped/) is no language-learner sheet:
  // the level norms, Harno formats and lesson shapes below do not judge it — its own gates are ped/ped.test.js
  if (Object.values(sheets).some((lesson) => Object.values(lesson).some((doc) => doc?.meta?.audience === 'teacher'))) return [];
  const out = [];
  for (const lessonId of Object.keys(sheets)) {
    for (const [phase, doc] of Object.entries(sheets[lessonId])) sheetProblems(doc).forEach((p) => out.push({ lessonId, phase, ...p }));
  }
  // the parallel versions of a diagnostic check have the same structure on purpose: the module rules skip them; a station
  // lesson (v3-stations) is checked by its own variety rules (stations.js: openings, final kinds), not by sheet sequences
  // a v5 lesson (meta.methodV5) has the same 3 / 4 / 5 shape in every lesson by design: no sequence or neighbour rules
  const lessonIds = Object.keys(sheets).filter((id) => !lessonDiagnostic(sheets[id]) && !Object.values(sheets[id]).some(isStationSheet) && !Object.values(sheets[id]).some((d) => d.meta?.methodV5));
  for (const lessonId of lessonIds) {
    const docs = Object.values(sheets[lessonId]);
    if (new Set(docs.map((d) => tasks(d).map((b) => b.type).join('|'))).size !== docs.length) out.push({ lessonId, phase: '*', code: 'phases-same', text: 'tunni etappidel on sama ülesannete jada' });
  }
  for (const phase of ['discover', 'practice', 'transfer']) {
    const list = lessonIds.filter((id) => sheets[id][phase]).map((id) => [id, sheets[id][phase]]);
    const seqs = list.map(([, d]) => tasks(d).map((b) => b.type).join('|'));
    if (new Set(seqs).size !== seqs.length) out.push({ lessonId: '*', phase, code: 'module-same', text: 'mooduli kahel lehel on sama ülesannete jada' });
    for (let i = 1; i < list.length; i += 1) {
      const o = overlap(list[i - 1][1], list[i][1]);
      if (o > (fullerTemplate(list[i][1].meta) ? V3.neighbour : 0.75)) out.push({ lessonId: list[i][0], phase, code: 'neighbour', text: `liiga sarnane eelmise tunniga (${Math.round(o * 100)}% samu ülesandetüüpe)` });
    }
  }
  const taught = Object.fromEntries(lessonIds.map((id) => [id, sheets[id]]));
  out.push(...harnoProblems(sheets));
  if (lessonIds.length) out.push(...varietyProblems(taught));
  out.push(...v4ModuleProblems(sheets));
  out.push(...stationProblems(sheets));
  return out;
}

// Design v2 (docs/COURSE_DESIGN_COMMUNICATIVE.md §5): a module is varied on purpose — consecutive lessons open a
// phase differently, neighbours share at most 60 % of the task types, the module uses ≥ 16 block types, at most one
// self-check per lesson. Modules written before v2 are not checked here.
const OPENERS = new Set(['text', 'tip', 'image', 'heading']);
// the textbook picture and its „Vaata pilti” card (art/textbookArt.js) are added to the sheet, not its opening task
const openingOf = (doc) => (doc.blocks || []).find((b) => !OPENERS.has(b.type) && !b.data?.artFor)?.type || '';
export function varietyProblems(sheets) {
  const ids = Object.keys(sheets);
  const first = Object.values(sheets[ids[0]] || {})[0];
  if (first?.meta?.design !== 'v2') return [];
  const out = [];
  const docs = ids.flatMap((id) => Object.values(sheets[id]));
  const types = new Set(docs.flatMap((d) => (d.blocks || []).filter((b) => b.type !== 'wordstrip').map((b) => b.type)));
  const v3 = fullerTemplate(first?.meta);
  const minTypes = v3 ? V3.moduleTypes : 16;
  if (types.size < minTypes) out.push({ lessonId: '*', phase: '*', code: 'module-variety', text: `moodulis on ${types.size} plokitüüpi (${v3 ? first.meta.template : 'v2'}: vähemalt ${minTypes})` });
  out.push(...balanceProblems(sheets));
  for (const id of ids) {
    const checks = Object.values(sheets[id]).filter((d) => (d.blocks || []).some((b) => b.type === 'selfcheck')).length;
    if (checks > 1) out.push({ lessonId: id, phase: '*', code: 'selfcheck-once', text: `enesehinnang ${checks} lehel (v2: üks kord tunnis)` });
  }
  for (const phase of ['discover', 'practice', 'transfer']) {
    const list = ids.filter((id) => sheets[id][phase] && !sheets[id][phase].meta?.assessment).map((id) => [id, sheets[id][phase]]);
    for (let i = 1; i < list.length; i += 1) {
      if (openingOf(list[i - 1][1]) === openingOf(list[i][1])) out.push({ lessonId: list[i][0], phase, code: 'same-opening', text: `algab samamoodi kui eelmine tund (${openingOf(list[i][1])})` });
      const o = overlap(list[i - 1][1], list[i][1]);
      const limit = v3 ? V3.neighbour : 0.6;
      if (o > limit) out.push({ lessonId: list[i][0], phase, code: 'neighbour-v2', text: `liiga sarnane eelmise tunniga (${Math.round(o * 100)}% samu ülesandetüüpe, kuni ${Math.round(limit * 100)}%)` });
    }
  }
  return out;
}

// v3 balance (Nation's four strands: about a quarter of the time each): in a lesson the sentence and form drills take at
// most 40 % of the minutes, speaking and writing at least 25 %. Exam text tasks (option gaps, forms in a text) count as
// reading, not as drill.
const DRILL = [...FORM, ...SENTENCE, 'choice', 'match', 'manymatch', 'categorize', 'crossword', 'truefalse'];
export function balanceProblems(sheets) {
  const out = [];
  for (const [lessonId, phases] of Object.entries(sheets)) {
    const docs = Object.values(phases).filter((d) => !isTheory(d));
    if (docs.some((d) => d.meta?.assessment || isDiagnostic(d)) || !docs.some((d) => fullerTemplate(d.meta))) continue;
    const minutes = (pick) => docs.reduce((n, d) => n + (d.blocks || []).filter(pick).reduce((m, b) => m + blockMinutes(b, d.meta?.level, d.meta?.design, d.meta?.template), 0), 0);
    const all = minutes(() => true) || 1;
    const drill = minutes((b) => DRILL.includes(b.type)) / all;
    const use = minutes((b) => PRODUCTIVE.includes(b.type)) / all;
    if (drill > V3.drillShare) out.push({ lessonId, phase: '*', code: 'v3-drill', text: `harjutused ${Math.round(drill * 100)}% tunni ajast (v3: kuni ${V3.drillShare * 100}%)` });
    if (use < V3.useShare) out.push({ lessonId, phase: '*', code: 'v3-use', text: `rääkimine ja kirjutamine ${Math.round(use * 100)}% tunni ajast (v3: vähemalt ${V3.useShare * 100}%)` });
  }
  return out;
}

// What the module must train for its Harno exam (levels.js HARNO): a listening task and at least one reading text near
// the exam's longest text. Checked per module, not per sheet: one exam-length text a module is enough.
export function harnoProblems(sheets) {
  const docs = Object.values(sheets).flatMap((lesson) => Object.values(lesson));
  const harno = harnoFor(docs[0]?.meta?.level, docs[0]?.meta?.language);
  if (!harno || isSupplement(sheets)) return [];
  const out = [];
  const blocks = docs.flatMap((d) => d.blocks || []);
  if (harno.listening && !blocks.some((b) => LISTENING.includes(b.type))) out.push({ lessonId: '*', phase: '*', code: 'harno-listening', text: `moodulis pole ühtki kuulamisülesannet (Harno ${harno.level} eksamil on kuulamine veerand punktidest)` });
  const longest = Math.max(0, ...blocks.filter((b) => b.type === 'reading').map((b) => String(b.data?.passage || '').split(/\s+/).filter(Boolean).length));
  const want = Math.round(harno.longestText * 0.8);
  if (longest < want) out.push({ lessonId: '*', phase: '*', code: 'harno-reading', text: `pikim lugemistekst on ${longest} sõna — Harno ${harno.level} eksami pikim tekst on ~${harno.longestText} sõna; vähemalt üks tekst moodulis ≥ ${want} sõna` });
  return out;
}

// The quality baseline (qualityBaseline.json): problems the course had when a check was introduced. They are shown but
// do not lock publishing; a new problem does, and a fixed one must leave the baseline (the course test says how).
export const problemKey = (p) => [p.lessonId, p.phase, p.check || p.code].join('|');
export function splitByBaseline(moduleId, problems, baseline = BASELINE) {
  const left = new Map();
  (baseline[moduleId] || []).forEach((k) => left.set(k, (left.get(k) || 0) + 1));
  const fresh = []; const known = [];
  problems.forEach((p) => {
    const k = problemKey(p);
    if (left.get(k)) { known.push(p); left.set(k, left.get(k) - 1); } else fresh.push(p);
  });
  const fixed = [...left].flatMap(([k, n]) => Array(n).fill(k));
  return { fresh, known, fixed };
}

// the type mix of a course part, for the production page and the docs
export function typeMix(docs) {
  const count = {};
  docs.forEach((d) => tasks(d).forEach((b) => { count[b.type] = (count[b.type] || 0) + 1; }));
  return Object.entries(count).sort((a, b) => b[1] - a[1]);
}
