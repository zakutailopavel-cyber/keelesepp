import { isInLesson } from './inLesson.js';
import { text, pohitekst, notice, tip, image, vocab, wordstrip } from './blocks/content.jsx';
import { taskBlocks } from './blocks/tasks.jsx';
import { productiveBlocks } from './blocks/productive.jsx';
import { extraBlocks } from './blocks/extra.jsx';
import { advancedBlocks } from './blocks/advanced.jsx';
import { diagram } from './blocks/diagram.jsx';
import { pictureBlocks } from './blocks/picture.jsx';
import { examBlocks } from './blocks/exam.jsx';
import { chart } from './blocks/chart.jsx';
import { harnoBlocks } from './blocks/harno.jsx';
import { kidsBlocks } from './blocks/kids.jsx';
import { clubBlocks } from './blocks/club.jsx';
import { video } from './blocks/video.jsx';
import { mathBlocks } from './blocks/math.jsx';
import { geofigure } from './blocks/geofigure.jsx';
import { magazineBlocks } from './blocks/magazine.jsx';
import { v7Blocks } from './blocks/v7.jsx';
import { thoughtBlocks } from './blocks/thoughts.jsx';
import { newId } from './schema.js';
import { provideScoreChecker } from './storedScore.js';
import { isMetaKey } from './metaKeys.js';

// One registry = one source of truth for every host (Õppevara builder, homework player, Live Classroom, print).
export const BLOCKS = { text, pohitekst, notice, tip, image, vocab, wordstrip, ...taskBlocks, ...examBlocks, ...harnoBlocks, ...pictureBlocks, ...extraBlocks, video, ...productiveBlocks, ...advancedBlocks, diagram, chart, ...kidsBlocks, ...clubBlocks, ...mathBlocks, geofigure, ...magazineBlocks, ...v7Blocks, ...thoughtBlocks };

export const GROUPS = ['Grammatika ja sõnavara', 'Skeemid', 'Teemad', 'Tekst ja heli', 'Pildid', 'Kõne ja kirjutamine', 'Lastele', 'Matemaatika', 'Kujundus'];

// A palette key is a block type, or `type:variant` for a block that offers ready variants (the scheme kinds).
const splitKey = (key) => String(key || '').split(':');
export const isPaletteKey = (key) => {
  const [type, variant] = splitKey(key);
  const def = BLOCKS[type];
  return Boolean(def && (!variant || def.variants?.some((v) => v.variant === variant)));
};

// What the palette shows: every block a teacher adds by hand (not `hidden`), a block with variants as one entry per variant.
export function paletteEntries() {
  return Object.values(BLOCKS).filter((def) => !def.hidden).flatMap((def) => (def.variants?.length
    ? def.variants.map((v) => ({ key: `${def.type}:${v.variant}`, label: v.label, hint: v.hint, icon: v.icon || def.icon, group: def.group, task: def.task }))
    : [{ key: def.type, label: def.label, icon: def.icon, group: def.group, task: def.task }]));
}

export function createBlock(key) {
  const [type, variant] = splitKey(key);
  const def = BLOCKS[type];
  // a palette alias (`saveAs`, e.g. „Põhitekst”) is stored as the block it stands for
  return { id: newId(), type: def.saveAs || type, width: def.width, span: def.width === 'full' ? 12 : 6, tone: def.tone, data: variant ? def.create(variant) : def.create() };
}

// Task modifications (spec §2): block.opts = { cols: 1|2|3, example: bool, shuffle: bool, keepOrder: bool (choice: options
// are mixed unless set), size: 'small'|'large' }.
export const COLUMN_BLOCKS = new Set(['gaps', 'choice', 'truefalse', 'wordorder', 'reading', 'listening', 'selfcheck', 'categorize', 'wordforms', 'errorfix', 'translation']);
export const SHUFFLE_BLOCKS = new Set(['choice', 'wordforms', 'errorfix']);

// Answers of the first item when "Näide" is on: shown solved, never scored.
// The learner's copy (learnerSheet.js) carries them as `exampleShown`: its own data has no answers to take them from.
export function exampleAnswers(block) {
  const def = BLOCKS[block?.type];
  if (!block?.opts?.example) return {};
  if (block.exampleShown && typeof block.exampleShown === 'object') return block.exampleShown;
  return def?.example ? def.example(block.data || {}) || {} : {};
}

// Numbering is derived, never stored: moving a task renumbers the sheet automatically.
// `start`: a lesson whose second sheet goes on from the first (doc.meta.taskStart, MODULE.continueNumbers) — the class
// works through „Vali” and „Otsusta” as one row of stations, so „Otsusta” starts at 4, not again at 1
export function numberTasks(blocks, start = 0) {
  let n = Number(start) || 0;
  return Object.fromEntries(blocks.map((b) => [b.id, BLOCKS[b.type]?.task ? ++n : null]));
}
export const numberDoc = (doc) => numberTasks(doc?.blocks || [], doc?.meta?.taskStart);

// Score every scorable block; returns per-block and per-goal summaries (evidence for the learner profile).
// A block with no answer at all was done in the lesson (orally, on paper) or left for the teacher: it is not scored,
// so it does not pull the result down (owner 2026-10-27: „там, где нет ответов, мы делали — не должно портить
// картину”). `block.ungraded` (Inspector „Ei hinnata”) keeps a block out of the score always, and so does a pair task
// done in the lesson (engine/inLesson.js).
const filled = (value) => value !== undefined && value !== null && String(value).trim() !== '';
// a bookkeeping value (metaKeys.js: the part's clock, the plays of a recording) is no answer
export const blockAnswered = (block, answers = {}) => Object.keys(answers).some((key) => key.startsWith(`${block.id}:`) && !isMetaKey(key) && filled(answers[key]));

export function scoreDocument(doc, answers = {}) {
  const perBlock = {};
  const perGoal = {};
  const skipped = [];
  for (const b of doc.blocks) {
    const def = BLOCKS[b.type];
    if (!def?.score) continue;
    if (b.ungraded) skipped.push({ id: b.id, reason: 'ungraded' });
    else if (isInLesson(b)) skipped.push({ id: b.id, reason: 'inLesson' });
    else if (!blockAnswered(b, answers)) skipped.push({ id: b.id, reason: 'unanswered' });
    const get = (k) => answers[`${b.id}:${k}`];
    const example = exampleAnswers(b);
    // the block itself is the third argument (a picture match mixes its pictures by the block id)
    const items = def.score(b.data, get, b).filter((item) => !(item.key in example));
    perBlock[b.id] = items;
    if (skipped.some((item) => item.id === b.id)) continue;
    const goal = b.goal || '_none';
    perGoal[goal] = perGoal[goal] || { ok: 0, total: 0 };
    perGoal[goal].ok += items.filter((i) => i.ok).length;
    perGoal[goal].total += items.length;
  }
  return { perBlock, perGoal, skipped };
}

// Everything a check produces, in one place: per-field marks for the sheet, per-goal evidence,
// the overall score for the assignment record and the open (teacher-judged) work.
export function checkDocument(doc, answers = {}) {
  const { perBlock, perGoal, skipped } = scoreDocument(doc, answers);
  const results = {};
  let correct = 0;
  let total = 0;
  const left = new Set(skipped.map((item) => item.id));
  Object.entries(perBlock).forEach(([bid, items]) => items.forEach((it) => {
    results[`${bid}:${it.key}`] = it.ok ? 'ok' : 'bad';
    if (left.has(bid)) return; // marks still shown; the result counts only answered, graded blocks
    total += 1;
    if (it.ok) correct += 1;
  }));
  const speak = doc.blocks.filter((b) => b.type === 'speaking' && !isInLesson(b))
    .map((b) => ({ id: b.id, goal: b.goal, recorded: !!answers[`${b.id}:audioUrl`], seconds: answers[`${b.id}:seconds`] || 0 }));
  // answers whose task is not on this sheet (the sheet was changed after she answered): never a mistake, only reported
  const unmatched = unmatchedAnswers(doc, answers).length;
  const score = { correct, total, pct: total ? Math.round((correct / total) * 100) : 0, perGoal, ...(skipped.length ? { skippedBlocks: skipped.map((item) => item.id) } : {}), ...(unmatched ? { unmatched } : {}) };
  return { results, perGoal, speak, score, skipped };
}

// Filled answer keys („blockId:item”) whose block is not on the sheet. Scoring walks the sheet's blocks, so such an
// answer is never counted (neither right nor wrong); the count tells the teacher that the sheet and the answers differ.
export function unmatchedAnswers(doc, answers = {}) {
  const ids = new Set((doc?.blocks || []).map((block) => String(block.id)));
  return Object.keys(answers || {}).filter((key) => {
    const at = key.indexOf(':');
    return at > 0 && filled(answers[key]) && !key.endsWith(':error') && !isMetaKey(key) && !ids.has(key.slice(0, at));
  });
}

// How many answerable fields have an answer (scorable fields plus voice recordings).
export function answerProgress(doc, answers = {}) {
  const { results, speak } = checkDocument(doc, answers);
  // a pair task is done in the lesson: the learner at home is not asked for it
  // …and the teacher's own fields (an exam rubric's points, def.staffOnly) are not asked of the learner either
  const home = new Set(doc.blocks.filter((block) => isInLesson(block) || BLOCKS[block.type]?.staffOnly).map((block) => block.id));
  const openKeys = doc.blocks.filter((block) => !home.has(block.id)).flatMap((block) => {
    const def = BLOCKS[block.type];
    return typeof def?.answerKeys === 'function' ? def.answerKeys(block.data || {}).map((key) => `${block.id}:${key}`) : [];
  });
  // a block with its own answer fields (answerKeys) is answered in those; its scored items may be counters on the
  // text (writing: sentences, keywords) that no one fills in and that kept the counter below N/N
  const own = new Set(doc.blocks.filter((block) => typeof BLOCKS[block.type]?.answerKeys === 'function').map((block) => block.id));
  const scored = Object.keys(results).filter((k) => !own.has(k.slice(0, k.indexOf(':'))) && !home.has(k.slice(0, k.indexOf(':'))));
  const keys = [...new Set([...scored, ...openKeys])];
  const answered = keys.filter((k) => {
    const v = answers[k];
    return v !== undefined && v !== null && String(v).trim() !== '';
  }).length + speak.filter((x) => x.recorded).length;
  return { answered, total: keys.length + speak.length };
}

// storedScore.js re-checks old stored scores with these rules; it does not import this file (see there)
provideScoreChecker(checkDocument);
