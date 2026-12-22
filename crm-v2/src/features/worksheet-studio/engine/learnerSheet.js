// The learner's copy of a sheet: what a person filling it may receive. The full sheet stays with the server (and staff);
// the copy keeps every task, its numbering and its answer fields (the same answer keys, so answers given on the copy
// are checked against the full sheet on the server), but carries no right answers, no teacher notes and no scripts.
//
// learnerSheet(doc, { seed }) → a new doc; the input is never changed. `seed`: a value the learner does not know (the
// server's own id of the link); it orders the word tiles of a word-order task and the options of the option tasks.
//
// Option tasks (choice, the choice form of exam listening, cloze, insertion) store the chosen option's number in the
// sheet's own order — and a course lists the right option first. Their options are reordered in the copy, so the
// answers given on it are numbers in the copy's order: learnerAnswers(doc, { seed }) turns them into the sheet's own
// numbers (fromLearner, before saving and checking) and back (toLearner, when a saved work is opened again).
//
// Fail-closed: every block type that is a task or carries scoring has its own rule below (BLOCK_RULES). A type with
// no rule — a new task type, or a type this build does not know — is left out of the copy, never passed on whole.
// learnerSheet.test.js lists every registered task type, so a new type needs a decision here.
//
// Rule kinds (LEARNER_RULE_KIND, also read by the test):
//   'blank'      the right answers are removed or replaced by a neutral placeholder
//   'open'       an open task: nothing to hide (the learner writes, speaks or ticks)
//   'visible'    the answer is the task itself and is on screen anyway (a clock, things to count, a colour key, a grid)
//   'positional' the answer is a position fixed by the task's shape (match: the order of the right column; picmatch:
//                the pictures' order and their files); hiding it needs answer keys of the copy's own
import { BLOCKS, exampleAnswers } from './registry.js';
import { LONG_GAP } from './gapWidth.js';
import { hasCheck } from './transcript.js';
import { groupItems } from './schema.js';
import { seededShuffle } from './blocks/tasks.jsx';
import { sentenceVariants } from './blocks/advanced.jsx';
import { crosswordLayout } from './crosswordLayout.js';
import { clozeGaps } from './blocks/clozeGaps.js';

export const LEARNER_SHEET_VERSION = 1;

// notes for the teacher and the course's own bookkeeping on any block: never part of the learner's copy
const TEACHER_FIELDS = ['teacher', 'explain', 'purpose', 'exit', 'home', 'mediaLog', 'peerReply', 'realAddressee', 'stretch', 'support', 'taskType', 'revisionOf'];
const META_TEACHER_FIELDS = ['teacherPage'];

// a gap keeps its width class (gapWidth.js: a whole-sentence answer gets a full line), never its text
const LONG_BLANK = '_'.repeat(LONG_GAP + 1);
const blankFor = (inner) => (Math.max(0, ...String(inner || '').split(/[|/]/).map((x) => x.trim().length)) > LONG_GAP ? LONG_BLANK : '');
const blankBrackets = (text) => (typeof text === 'string' ? text.replace(/\[([^\]]*)\]/g, (_, inner) => `[${blankFor(inner)}]`) : text);
// a non-empty stand-in where a block shows an answer field only when the item has an answer
const PRESENT = '_';
const plain = (value) => JSON.parse(JSON.stringify(value ?? null));
const mapList = (list, fn) => (Array.isArray(list) ? list.map((item, i) => (item && typeof item === 'object' ? fn(item, i) : item)) : list);
const without = (object, keys) => Object.fromEntries(Object.entries(object || {}).filter(([key]) => !keys.includes(key)));

// ---- option tasks: the options in the copy's own order (see above), without the right one's mark
// „*right one” → „right one” (an option that was only „*” keeps its place)
const unmarkOption = (option) => option.replace(/^\*/, '').trim() || '—';
const optionLines = (text) => String(text || '').split('\n').map((o) => o.trim()).filter(Boolean);
const permFor = (n, seed) => seededShuffle([...Array(n).keys()], seed);
const isChoiceList = (block) => block.type === 'choice' || (block.type === 'examlisten' && (block.data?.mode || 'choice') === 'choice');
const SENTENCE_GAP = /\[\[([^\]]*)\]\]/g;
const insertionOptions = (d) => [...[...String(d.passage || '').matchAll(SENTENCE_GAP)].map((m) => m[1].trim()), ...optionLines(d.extra)];

// [{ key, perm }]: the copy's option p is the sheet's option perm[p]
function optionMaps(block, seed) {
  const d = block.data || {};
  if (isChoiceList(block)) {
    return (Array.isArray(d.questions) ? d.questions : []).map((q, qi) => ({ key: `${qi}`, perm: permFor(optionLines(q?.options).length, `${seed}:${block.id}:q${qi}`) }));
  }
  if (block.type === 'cloze') return clozeGaps(d.passage).map((options, gi) => ({ key: `${gi}`, perm: permFor(options.length, `${seed}:${block.id}:g${gi}`) }));
  if (block.type === 'insertion') {
    const perm = permFor(insertionOptions(d).length, `${seed}:${block.id}:i`);
    return [...String(d.passage || '').matchAll(SENTENCE_GAP)].map((_, gi) => ({ key: `${gi}`, perm }));
  }
  return [];
}

// choice questions: the options reordered, the marker gone; several right ones keep the checkboxes (`multi`)
const choiceQuestions = (questions, maps) => mapList(questions, (q, qi) => {
  const out = without(q, ['script']);
  if (typeof q.options !== 'string') return out;
  const list = optionLines(q.options);
  const perm = maps[qi]?.perm || list.map((_, i) => i);
  const multi = list.filter((o) => o.startsWith('*')).length > 1;
  return { ...out, options: perm.map((i) => unmarkOption(list[i])).join('\n'), ...(multi ? { multi: true } : {}) };
});
const unmarkQuestions = (questions) => mapList(questions, (q) => without(q, ['script']));

// cloze: „{*käin|käisin|käima}” → the options of each gap reordered, unmarked
function clozePassage(text, maps) {
  if (typeof text !== 'string') return text;
  let gi = -1;
  return text.replace(/\{([^}]*)\}/g, (_, inner) => {
    gi += 1;
    const list = inner.split('|').map((o) => o.trim()).filter(Boolean);
    const perm = maps[gi]?.perm || list.map((_, i) => i);
    return `{${perm.map((i) => unmarkOption(list[i])).join('|')}}`;
  });
}

// insertion: the taken-out sentences and the extra ones dealt anew — the gaps of the copy hold options in the copy's
// order (a gap's own text is never shown, only the options), the rest is its „extra”
function insertionData(d, maps) {
  const options = insertionOptions(d);
  const perm = maps[0]?.perm;
  if (!perm || typeof d.passage !== 'string') return d;
  // (a square bracket inside a sentence would end the gap: it is shown round)
  const dealt = perm.map((i) => options[i].replace(/\[/g, '(').replace(/\]/g, ')'));
  let gi = -1;
  const passage = d.passage.replace(SENTENCE_GAP, () => { gi += 1; return `[[${dealt[gi]}]]`; });
  return { ...d, passage, extra: dealt.slice(gi + 1).join('\n') };
}

// reading / video: a question ending in [answer] stays a scored question, without the answer (a placeholder, not an
// empty one: an empty key would accept any text there)
const blankQuestionLines = (text) => (typeof text === 'string'
  ? text.split('\n').map((line) => line.replace(/\[[^\]]*\]\s*$/, `[${PRESENT}]`)).join('\n')
  : text);

// a whole correct sentence (error fix, transformation) is a key only without „…” (advanced.jsx scoreSentences)
const hasFixedAnswer = (answer) => sentenceVariants(answer).some((variant) => !/…|\.\.\./.test(variant));

// word order: the words of each sentence in an order the learner cannot undo (the seed is not hers)
function tileLine(line, seed) {
  if (!line.trim()) return line;
  const words = line.trim().replace(/[.!?]$/, '').split(/\s+/).filter(Boolean);
  if (words.length < 2) return words.join(' ');
  let tiles = seededShuffle(words, seed);
  if (tiles.join(' ') === words.join(' ')) tiles = [...words].reverse();
  if (tiles.join(' ') === words.join(' ')) tiles = [...words.slice(1), words[0]];
  return tiles.join(' ');
}

// the crossword's grid as drawn, without its letters
function crosswordGrid(rows) {
  const layout = crosswordLayout(rows);
  return {
    width: layout.width,
    height: layout.height,
    cells: layout.cells.map(({ x, y, refs, number }) => ({ x, y, refs: refs.map(({ i, k }) => ({ i, k })), number })),
    words: layout.words.map(({ i, x, y, dir, length, number }) => ({ i, x, y, dir, length, number })),
  };
}

// categorize: the learner sees all items in one alphabetical bank; in her copy the items are dealt to the groups in that
// order, so the groups' lists say nothing about the right group (the keys follow the alphabetical bank, unchanged)
function dealtGroups(groups) {
  if (!Array.isArray(groups) || !groups.length) return groups;
  const lines = groups.some((g) => g?.lines);
  const items = groups.flatMap((g) => groupItems(g || {})).sort((a, b) => a.localeCompare(b, 'et'));
  return groups.map((g, gi) => ({
    ...without(g, ['words', 'lines']),
    words: items.filter((_, i) => i % groups.length === gi).join(lines ? '\n' : ', '),
    ...(lines ? { lines: true } : {}),
  }));
}

// V7 infogap: role 'A' (the default) or 'B' — that card only, as `roleA` (the card the block shows) with `myRole`;
// 'both' — both cards (the teacher opened the other one, or a self-study learner after her own attempt)
export const INFOGAP_ROLES = ['A', 'B', 'both'];
export function infogapCard(d, role = 'A') {
  const r = INFOGAP_ROLES.includes(role) ? role : 'A';
  if (r === 'both') return { ...d, myRole: 'both' };
  const own = r === 'B' ? d.roleB : d.roleA;
  return { ...without(d, ['roleA', 'roleB']), roleA: own ?? '', myRole: r };
}

const field = (d, key, fn) => (key in d ? { [key]: fn(d[key]) } : {});
const dropTranscript = (d, def) => (hasCheck(def, d) ? without(d, ['transcript']) : d);

// rule(data, { seed, block, def }) → the learner's data
const rule = (kind, project = (d) => d) => ({ kind, project });
const BLOCK_RULES = {
  gaps: rule('blank', (d) => ({ ...d, ...field(d, 'sentences', blankBrackets) })),
  choice: rule('blank', (d, { maps }) => ({ ...d, ...field(d, 'questions', (list) => choiceQuestions(list, maps)) })),
  truefalse: rule('blank', (d) => ({ ...d, ...field(d, 'statements', (list) => mapList(list, (s) => without(s, ['answer']))) })),
  match: rule('positional'),
  manymatch: rule('open'),
  pictures: rule('blank', (d) => ({ ...d, ...field(d, 'items', (list) => mapList(list, (it) => (String(it.answer || '').trim() ? { ...it, answer: PRESENT } : without(it, ['answer'])))) })),
  clock: rule('visible', (d) => ({ ...d, ...field(d, 'items', (list) => mapList(list, (it) => without(it, ['extra']))) })),
  cloze: rule('blank', (d, { maps }) => ({ ...d, ...field(d, 'passage', (text) => clozePassage(text, maps)) })),
  formtext: rule('blank', (d) => ({ ...d, ...field(d, 'passage', (text) => (typeof text === 'string' ? text.replace(/\[([^\]]*)\](?=\s*\()/g, (_, inner) => `[${blankFor(inner)}]`) : text)) })),
  insertion: rule('blank', (d, { maps }) => insertionData(d, maps)),
  adsmatch: rule('blank', (d) => ({ ...d, ...field(d, 'situations', (list) => mapList(list, (s) => ({ ...s, answer: '' }))) })),
  examlisten: rule('blank', (d, { def, block, maps }) => ({
    ...dropTranscript(d, def),
    ...field(d, 'questions', (list) => (isChoiceList(block) ? choiceQuestions(list, maps) : unmarkQuestions(list))),
    ...field(d, 'statements', (list) => mapList(list, (s) => without(s, ['answer']))),
    ...field(d, 'speakers', (list) => mapList(list, (s) => ({ ...s, answer: '' }))),
  })),
  examwriting: rule('open'),
  speakcard: rule('open'),
  // the points are the teacher's; the learner sees the scale (names and maximum points)
  examrubric: rule('open', (d) => ({ ...d, ...field(d, 'criteria', (list) => mapList(list, (c) => without(c, ['hint']))) })),
  picmatch: rule('positional'),
  scenelabel: rule('blank', (d) => ({ ...d, ...field(d, 'pins', (list) => mapList(list, (p) => ({ ...p, answer: '' }))) })),
  profiles: rule('blank', (d) => ({ ...d, ...field(d, 'people', (list) => mapList(list, (p) => ({ ...p, ...field(p, 'sentences', blankBrackets) }))) })),
  picrows: rule('open'),
  dialogue: rule('blank', (d) => ({ ...d, ...field(d, 'lines', (list) => mapList(list, (l) => ({ ...l, ...field(l, 'text', blankBrackets) }))) })),
  reading: rule('blank', (d) => ({ ...d, ...field(d, 'questions', blankQuestionLines) })),
  listening: rule('blank', (d, { def }) => ({ ...dropTranscript(d, def), ...field(d, 'sentences', blankBrackets) })),
  table: rule('blank', (d) => ({ ...d, ...field(d, 'rows', blankBrackets) })),
  categorize: rule('blank', (d) => ({ ...d, ...field(d, 'groups', dealtGroups) })),
  wordorder: rule('blank', (d, { seed, block }) => ({ ...d, ...field(d, 'sentences', (text) => (typeof text === 'string' ? text.split('\n').map((line, i) => tileLine(line, `${seed}:${block.id}:${i}`)).join('\n') : text)) })),
  video: rule('blank', (d) => ({ ...d, ...field(d, 'questions', blankQuestionLines) })),
  speaking: rule('open'),
  writing: rule('open'),
  selfcheck: rule('open'),
  wordforms: rule('blank', (d) => ({ ...d, ...field(d, 'rows', (list) => mapList(list, (r) => ({ ...r, answer: '' }))) })),
  errorfix: rule('blank', (d) => ({ ...d, ...field(d, 'rows', (list) => mapList(list, (r) => ({ ...r, answer: hasFixedAnswer(r.answer) ? PRESENT : '' }))) })),
  transformation: rule('blank', (d) => ({ ...d, ...field(d, 'rows', (list) => mapList(list, (r) => ({ ...r, answer: hasFixedAnswer(r.answer) ? PRESENT : '' }))) })),
  // a dictation is heard, never read: one line per sentence to write
  dictation: rule('blank', (d) => ({ ...d, ...field(d, 'sentences', (text) => (typeof text === 'string' ? text.split('\n').map((line) => (line.trim() ? PRESENT : line)).join('\n') : text)) })),
  translation: rule('open'),
  wordsearch: rule('visible'),
  crossword: rule('blank', (d) => (Array.isArray(d.rows) ? { ...d, grid: crosswordGrid(d.rows), rows: d.rows.map((r) => ({ ...without(r, ['answer']), answer: '' })) } : d)),
  // the partner's card is part of the pair task (the room, the print); out of scope here
  rolecards: rule('open'),
  planning: rule('open'),
  guidedletter: rule('open'),
  rubric: rule('open'),
  diagram: rule('blank', (d) => ({ ...d, ...Object.fromEntries(['center', 'nodes', 'left', 'right', 'leftItems', 'both', 'rightItems'].filter((key) => key in d).map((key) => [key, blankBrackets(d[key])])) })),
  coloring: rule('visible'),
  tracing: rule('open'),
  counting: rule('visible'),
  letterhunt: rule('visible'),
  comic: rule('open'),
  // „Mõttemullid”: the ideas are the task's text; a writing bubble holds no answer, only an optional sentence start
  thoughts: rule('open'),
  mathtask: rule('blank', (d) => ({ ...d, ...field(d, 'parts', (list) => mapList(list, (p) => ({ ...without(p, ['solution']), answer: String(p.answer || '').trim() ? PRESENT : '' }))) })),
  email: rule('open'),
  ankeet: rule('open'),
  summary: rule('open'),
  letterparts: rule('blank', (d) => ({ ...d, ...field(d, 'rows', (list) => mapList(list, (r) => ({ ...r, part: '' }))) })),
  // V7 (blocks/v7.jsx): a message thread with an optional reply; the voice messages' text opens after listening
  chat: rule('open'),
  decision: rule('open'),
  criteria: rule('open'),
  // the numbers to work out are not in the copy (the server checks against the full sheet)
  calc: rule('blank', (d) => ({ ...d, ...field(d, 'ask', (list) => mapList(list, (a) => ({ ...a, answers: (Array.isArray(a.answers) ? a.answers : []).map(() => '') }))) })),
  // a pair task: the learner gets her own card only (infogapCard below); the other card stays with the teacher
  infogap: rule('blank', (d, { roles, block }) => infogapCard(d, roles?.[block.id])),
};

export const LEARNER_RULE_KIND = Object.freeze(Object.fromEntries(Object.entries(BLOCK_RULES).map(([type, r]) => [type, r.kind])));

// a type that may hold answers: a task, or anything that scores or keys
export const answersMayLive = (def) => Boolean(def && (def.task || def.score || def.answers || def.answerKeys || def.keyItems || def.expectedText));

// an answer value through an option map: a number (or several), kept in its own type; null when it fits no option
function mapValue(value, fn) {
  if (Array.isArray(value)) return value.map((v) => mapValue(v, fn)).filter((v) => v !== null);
  if (value === '' || value === null || value === undefined) return value;
  const n = Number(value);
  if (!Number.isInteger(n)) return null;
  const out = fn(n);
  if (!Number.isInteger(out) || out < 0) return null;
  return typeof value === 'string' ? String(out) : out;
}
const toCopy = (perm) => (n) => perm.indexOf(n);
const fromCopy = (perm) => (n) => (n >= 0 && n < perm.length ? perm[n] : -1);

function mapBlockAnswers(answers, blockId, maps, fn) {
  const byKey = new Map(maps.map((m) => [`${blockId}:${m.key}`, m.perm]));
  return Object.fromEntries(Object.entries(answers).flatMap(([key, value]) => {
    const perm = byKey.get(key);
    if (!perm) return [[key, value]];
    const mapped = mapValue(value, fn(perm));
    return mapped === null ? [] : [[key, mapped]];
  }));
}

const seedOf = (doc, seed) => String(seed || doc?.id || '');

function learnerBlock(block, seed, roles) {
  const def = BLOCKS[block?.type];
  if (!def) return null;
  const data = without(block.data && typeof block.data === 'object' ? block.data : {}, TEACHER_FIELDS);
  const known = BLOCK_RULES[block.type];
  if (!known) return answersMayLive(def) ? null : { ...block, data };
  const maps = optionMaps(block, seed);
  const out = { ...block, data: known.project(data, { seed, block, def, maps, roles }) };
  // the solved example („Näide”) stays solved: its answers are shown to everyone (an option's number in the copy's order)
  if (block.opts?.example) {
    const example = exampleAnswers(block);
    if (Object.keys(example).length) {
      out.exampleShown = Object.fromEntries(Object.entries(example).map(([key, value]) => {
        const map = maps.find((m) => m.key === key);
        return [key, map ? mapValue(value, toCopy(map.perm)) ?? value : value];
      }));
    }
  }
  return out;
}

export function learnerSheet(doc, { seed = '', roles = null } = {}) {
  if (!doc || typeof doc !== 'object' || !Array.isArray(doc.blocks)) return doc;
  const source = plain(doc);
  const blocks = [];
  for (const block of source.blocks) {
    let out = null;
    try { out = learnerBlock(block, seedOf(source, seed), roles); } catch { out = null; }
    if (out) blocks.push(out);
  }
  return { ...source, meta: without(source.meta, META_TEACHER_FIELDS), blocks, learnerCopy: LEARNER_SHEET_VERSION, ...(roles && Object.keys(roles).length ? { roles: { ...roles } } : {}) };
}

export const isLearnerSheet = (doc) => Boolean(doc?.learnerCopy);

// The answers of the copy ↔ the answers of the full sheet (the same keys; an option task's numbers follow the copy's
// order). { toLearner(answers), fromLearner(answers) }; other answers pass unchanged, a number that fits no option is
// dropped.
export function learnerAnswers(doc, { seed = '' } = {}) {
  const blocks = (Array.isArray(doc?.blocks) ? doc.blocks : []).map((block) => {
    try { return { id: block.id, maps: optionMaps(block, seedOf(doc, seed)) }; } catch { return { id: block.id, maps: [] }; }
  }).filter((b) => b.maps.length);
  const run = (answers, fn) => blocks.reduce((out, b) => mapBlockAnswers(out, b.id, b.maps, fn), { ...(answers || {}) });
  return { toLearner: (answers) => run(answers, toCopy), fromLearner: (answers) => run(answers, fromCopy) };
}
