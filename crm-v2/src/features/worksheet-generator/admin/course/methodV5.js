// Gates G1–G13 of methodology v5 „lesson budget” for the Estonian B1 (A2→B1, a2b1-*) and B2 (B1→B2, b1b2-*) courses
// (docs/METHODOLOGY_B1_B2_V5.md §3–§6) and the A2 course (A1→A2, a2-*, docs/METHODOLOGY_A2_V5.md: a 60-min lesson, its
// own length stages, a short dictation allowed, ready phrases faded by the module's last lesson, a true diagnostic), and
// the C1 süvakursus (est-c1-*, docs/C1_V6_PLAN.md §3): an upper course like B2 with the Harno C1 lengths (V5.c1) and
// play counts, its backlog in methodV5BaselineC1.json until a module is rewritten, and English (docs/EN_V6_PLAN.md §4,
// owner 2026-12-09): English A2 + B1 (course en, en-a2-* / en-b1-*, V5.en: two stages read from the lesson id) and English
// B2 (course enb2, en-b2-*, V5.enb2: an upper course like B2 with the English state exam's lengths) — a lesson ≤ 90 min of
// work (≈ 60 in class + ≈ 30 Harjuta / home) with the Estonian B2 block budget; their backlogs in methodV5BaselineEn.json /
// methodV5BaselineEnB2.json (only fall) until a module is rewritten. Pure and node-importable (tools/course-audit/method-v5.mjs prints the report): no
// block registry, no React. The gates apply to the modules listed in strictModulesV5.json (methodV5.test.js); the report
// shows any module, so a content agent sees the gaps before switching a module on.
//
//   methodV5Input(mod)          a course module → { id, course, title, lessons: { [lessonId]: { kind, n, sheets } } }
//   methodV5Problems(input)     → [{ gate: 'G1'…'G13', code, lessonId, phase, blockId, text }]
//   methodV5Report(mod)         blocks and minutes per sheet and lesson + the problems
//   formatMethodV5Report(r)     the report as plain text lines
//
// What the gates read (block shapes of blocks.js / stationBlocks.js):
//   - hidden blocks (`hidden: true`, blocks.js hide()) are already off the sheets (courseSheet.js visibleBlocks);
//   - the textbook picture added to a sheet (data.artId / data.artFor) and word strips are not lesson blocks;
//   - lesson kinds: a teaching lesson, a module control (lesson.assessment), a full mock exam (an assessment at the
//     planned numbers, V5.mocks) and other sheets (oral, theory, diagnostic, e-exam: only G5–G7, G12 apply).
import { moduleSheets, PHASES } from './courseSheet.js';
import { clipScripts } from './listeningAudio.js';
import { sheetMinutes } from '../../../worksheet-studio/didactics/timeEstimate.js';
import { ITEMS } from '../../../worksheet-studio/didactics/depth.js';

export const V5 = Object.freeze({
  // G1: blocks per sheet and per lesson (§3)
  budget: {
    b1: { discover: 5, practice: 4, transfer: 5, lesson: 15 }, b2: { discover: 4, practice: 4, transfer: 5, lesson: 14 },
    // A2 (METHODOLOGY_A2_V5.md §3): a 60-min lesson (A2_CURRICULUM_100.md), so fewer blocks in the lesson
    a2: { discover: 5, practice: 4, transfer: 5, lesson: 14 },
    // C1 süvakursus (docs/C1_V6_PLAN.md §3): a 90-min lesson with the B2 budget
    c1: { discover: 4, practice: 4, transfer: 5, lesson: 14 },
    // English (docs/EN_V6_PLAN.md §7 q. 1, owner 2026-12-09): a sheet set ≤ 90 min of work with the Estonian B2 budget
    en: { discover: 4, practice: 4, transfer: 5, lesson: 14 },
    enb2: { discover: 4, practice: 4, transfer: 5, lesson: 14 },
  },
  // G1: a 90-min lesson: the 75-min core + buffer, by the sheets' time estimate (timeEstimate.js)
  lessonMinutes: 90,
  // G1: the A2 lesson is 60 min: a 50-min core + buffer
  a2LessonMinutes: 65,
  // G1 / G9 (A2): the placement diagnostic is one sheet, ≤ 10 blocks, about 30 min, without models
  diagnostic: { sheets: 1, blocks: 10, minutes: 35 },
  // G1 / §5: a module control is one sheet, 45 min, ≤ 10 blocks (the estimate may run 10 % over)
  control: { sheets: 1, blocks: 10, minutes: 50 },
  // G1, B1 only: a control with all four parts (docs/B1_ASSESSMENT_SPINE.md §1.1, 2026-11-29: R, L, W and S in 45 min +
  // 15 min feedback on the sheet) — still one sheet; four part headers, two tasks each for R and L, one task + rubric
  // for W and S, the result block and one self-check = 14 blocks
  spineControl: { sheets: 1, blocks: 14, minutes: 62 },
  // §5: full mock exams only at these lesson numbers (their exam format is not a lesson budget)
  // C1: 099 and 100 (a full mock at 050 waits for the owner's decision, docs/C1_V6_PLAN.md §6 q. 2: until then 050 is a
  // module control like every 10th lesson)
  // English B2: full mocks 030 and 050 (EN_V6_PLAN §6); English A2 / B1: every 5th lesson is a module control, no full mock
  mocks: { b1: [60, 80, 89, 90], b2: [20, 40, 60, 80, 89, 90], a2: [97, 99, 100], c1: [99, 100], enb2: [30, 50], en: [] },
  // G3: B1 lengths with a floor and a ceiling by lesson number (§3); „~50 + ~100” words = 45–110
  b1Stages: [
    { to: 20, stage: 'A2', text: [80, 150], audioSec: 90, write: [30, 60], speak: [30, 60] },
    { to: 40, stage: 'A2+', text: [120, 180], audioSec: 120, write: [50, 80], speak: [60, 90] },
    { to: 60, stage: 'A2+/B1-', text: [150, 220], audioSec: 150, write: [60, 90], speak: [90, 120] },
    { to: 90, stage: 'B1', text: [180, 300], audioSec: 210, write: [45, 110], speak: [120, 180] },
  ],
  // G3: A2 lengths by lesson number (METHODOLOGY_A2_V5.md §3): the A2 sheet norm of levels.js is the floor (a reading task
  // ≥ 80 words, a talk ≥ 45 s with its 25 % margin), the ceilings grow to the Harno A2 lengths at the end (reading ≈ 150
  // words, a dialogue up to 2.5 min, writing ≥ 25 + ≥ 30 words)
  a2Stages: [
    { to: 20, stage: 'A2 algus', text: [80, 120], audioSec: 75, write: [20, 45], speak: [35, 60] },
    { to: 50, stage: 'A2-', text: [80, 140], audioSec: 90, write: [25, 50], speak: [45, 75] },
    { to: 80, stage: 'A2', text: [100, 150], audioSec: 120, write: [30, 60], speak: [45, 90] },
    { to: 100, stage: 'A2 eksam', text: [100, 150], audioSec: 150, write: [30, 70], speak: [60, 120] },
  ],
  // G3 (A2): a module control may hold one reading of the Harno A2 exam's length (≈ 150 words, quality.js harnoProblems
  // asks a module for one text ≥ 120 words), whatever the stage
  a2ControlText: 150,
  // G5 (A2): a short dictation is allowed (owner 2026-11-04: only B1–C1 dropped it) — one a lesson, ≤ 6 sentences
  a2Dictation: { perLesson: 1, sentences: 6 },
  // G8 (A2): matching, sorting and word order stay on the sheet for beginners, from lesson 051 (stage A2) they go to Harjuta
  a2NoDrillFrom: 51,
  // G3 / G4: B2 (§3): reading 400–600, listening 3–4 min (clips 35–45 s, heard once), writing ~140 + ~180, a 1-min
  // monologue after 2 min preparation, a discussion ≤ 4 min
  b2: { text: [400, 600], audioSec: [180, 240], clipSec: 45, write: [126, 200], speak: [60, 240] },
  // G3 / G4 / G6: C1 (Harno C1, docs/HARNO_LEVEL_REQUIREMENTS.md; docs/C1_V6_PLAN.md §3): reading 450–650 (the exam's
  // texts ≈ 550–600), listening 3–10 min (news 2–3 min heard twice; a debate ≈ 7 min and a lecture ≈ 10 min heard once:
  // a recording over `onceFromSec` is played once, a shorter one twice), writing 160–260 (summary ≈ 180, opinion 220–260,
  // a hard cap), a 2-min talk after 3 min preparation (the floor), a discussion ≈ 7 min in pairs (the ceiling)
  c1: { text: [450, 650], audioSec: [180, 600], clipSec: 180, write: [160, 260], speak: [120, 420], onceFromSec: 180 },
  // G3 / G5 / G8 English A2 + B1 (docs/EN_V6_PLAN.md §4 p. 2; ENGLISH_COURSE_PLAN.md: the basic school English exam, B1):
  // the stage is read from the lesson id (en-a2-NNN, en-b1-NNN), lessons 001–050 each. A2 texts 80–150 words, writing
  // 40–60; B1 texts 150–300, writing up to 120 (the exam's e-mail 100–120; its short message 40–60 is the floor); speech
  // up to 2 min. Listening ceilings (A2 2 min, B1 3 min, read aloud twice by the teacher) are the methodist's [INF].
  // A2 keeps one short dictation a lesson (as the Estonian A2); matching / sorting / word order leave the A2 sheet from
  // lesson 026 (as Estonian A2 from 051 of 100) and are never on a B1 sheet (the learners are past A2).
  en: {
    a2: { stage: 'EN A2', text: [80, 150], audioSec: 120, write: [40, 60], speak: [30, 120], dictation: true, noDrillFrom: 26 },
    b1: { stage: 'EN B1', text: [150, 300], audioSec: 180, write: [40, 120], speak: [60, 120], dictation: false, noDrillFrom: 1 },
  },
  // G1 / G3 / G4 / G6 English B2 (docs/EN_V6_PLAN.md §4 p. 1; COURSE_FINAL_SHAPE_EN_B2.md §6): an upper course like B2.
  // Reading B1+ (001–015) 250–500 words, B2- / B2 (016–050) 300–700; listening 60–300 s (an interview or talk up to 5 min,
  // read by the teacher from the transcript); writing 100–220 (EW1 100–140, EW2 180–220); a turn 105–180 s (ES2 ≥ 1 min
  // 45 s). EL1 is heard once, every other recording twice. 005 is the diagnostic: one sheet, ≤ 10 blocks, one task a part.
  enb2: {
    stages: [{ to: 15, stage: 'EN B1+', text: [250, 500] }, { to: 50, stage: 'EN B2-/B2', text: [300, 700] }],
    audioSec: [60, 300], clipSec: 300, write: [100, 220], speak: [105, 180], onceFormats: ['EL1'],
    diagnosticAt: [5], diagnostic: { sheets: 1, blocks: 10, minutes: 50 },
  },
  // a pair task (an agreement or phone card) is timed for both partners: twice the stage's speech ceiling
  pairFactor: 2,
  // words per minute of the recorded voice (TartuNLP Neurokõne; stations.js: 320 words ≈ 2.5 min), when the audio file's
  // own length is not known
  wpm: 128,
  // a `writing` block counts sentences: about 8 words a sentence
  wordsPerSentence: 8,
  // G4: listening items of the long recording
  listenItems: [8, 12],
  // G8: drills beyond this many items go to Harjuta
  drillItems: 10,
  // G8: from this B1 lesson on (and in all of B2) these do not stand on lesson sheets (§4)
  noDrillFrom: 41,
});

// G7: the continuing story's cast (docs/COURSE_CAST.md) — at most one lesson per module mentions them
export const CAST = Object.freeze(['Sofia', 'Markus', 'Jaan', 'Anna', 'Liis', 'Viktor', 'Helgi', 'Kadri', 'Mia', 'Oskar', 'Muki', 'Bruno', 'Maret']);
// a name in an Estonian case form (Sofiale, Markusega, Jaani, Annal …)
const CAST_RE = new RegExp(`(?<![\\p{L}])(${CAST.join('|')})(?:i|e|a|u)?(?:le|l|lt|ga|st|s|sse|ks|ni|na|ta|t|d|de|sid)?(?![\\p{L}])`, 'gu');
// „Anna mulle …” is the imperative of andma, not Anna
const ANNA_VERB = /^Anna\s+(mulle|talle|meile|neile|teile|andeks|teada|märku|oma|see|seda|need|neid|üks|palun|edasi|vastus|nõu|luba|kõik)\b/iu;

// G8: drill types that leave the lesson sheet for Harjuta (§4): crosswords, matching, sorting, word order, „Mäletad?”
const OFF_SHEET = new Set(['crossword', 'match', 'manymatch', 'categorize', 'wordorder']);
// G8: form drills whose item count is capped on the lesson sheet (comprehension items of a text or recording are not)
const FORM_DRILLS = new Set(['gaps', 'wordforms', 'errorfix', 'transformation', 'wordorder', 'translation', 'match', 'manymatch', 'categorize', 'crossword']);
// G3: input texts and recordings
const TEXT_INPUT = { reading: 'passage', cloze: 'passage', insertion: 'passage', formtext: 'passage', text: 'text' };
const AUDIO = new Set(['listening', 'examlisten']);
const RUBRICS = new Set(['examrubric', 'rubric', 'selfcheck']);
// keys whose strings the learner does not read (teacher notes, keys, files)
const NOT_LEARNER = new Set(['explain', 'teacher', 'img', 'audio', 'src', 'artId', 'artFor', 'from', 'hash', 'opener', 'station', 'extension', 'purposeNote', 'hiddenWhy']);

const lines = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);
// words of a text without the task markup: {*right|wrong} → right, [[sentence]] → sentence, [form|alt] → form
export function words(text) {
  const clean = String(text || '')
    .replace(/\{\*?([^|}]*)[^}]*\}/g, '$1')
    .replace(/\[\[|\]\]/g, ' ')
    .replace(/\[([^\]|]*)[^\]]*\]/g, '$1')
    .replace(/[*_#>]/g, ' ');
  return clean.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
}
const lessonNumber = (lessonId) => { const m = String(lessonId).match(/(\d{3})$/); return m ? Number(m[1]) : null; };
const isArt = (b) => Boolean(b?.data?.artId || b?.data?.artFor);
// the blocks of a sheet that count: no textbook picture, no word strip, nothing hidden
export const ownBlocks = (doc) => (doc?.blocks || []).filter((b) => !b.hidden && !isArt(b) && b.type !== 'wordstrip');

// every string the learner reads in a block
export function learnerText(value, key = '') {
  if (NOT_LEARNER.has(key)) return [];
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap((v) => learnerText(v));
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => learnerText(v, k));
  return [];
}
const blockText = (b) => learnerText(b?.data || {}).join('\n');

export function castMentions(text) {
  const found = [];
  for (const m of String(text || '').matchAll(CAST_RE)) {
    if (m[1] === 'Anna' && ANNA_VERB.test(String(text).slice(m.index))) continue;
    found.push(m[1]);
  }
  return found;
}

// seconds of one recording: the audio file's own length (listeningAudio.json) or the words at the voice's pace
function recordings(b) {
  const d = b.data || {};
  const clips = clipScripts(b);
  if (clips.length) return clips.map((c) => ({ clip: true, sec: Math.round((words(c.script) / V5.wpm) * 60) }));
  const sec = Math.round(Number(d.audio?.seconds)) || Math.round((words(d.transcript || d.sentences) / V5.wpm) * 60);
  return [{ clip: false, sec }];
}
const listenItems = (b) => (b.type === 'examlisten' ? ITEMS.examlisten(b.data || {}) : Math.max((String(b.data?.sentences || '').match(/\[[^\]]*\]/g) || []).length, 0) || lines(b.data?.sentences).length);
const textWords = (b) => {
  if (TEXT_INPUT[b.type]) return words(b.data?.[TEXT_INPUT[b.type]]);
  if (b.type === 'dialogue') return words((b.data?.lines || []).map((l) => l?.text || '').join(' '));
  if (b.type === 'adsmatch') return words((b.data?.ads || []).map((a) => `${a.title || ''} ${a.text || ''}`).join(' '));
  return 0;
};
// [min, max] words of a writing task
function writingWords(b) {
  const d = b.data || {};
  if (b.type === 'writing') return [(Number(d.minSent) || 0) * V5.wordsPerSentence, (Number(d.maxSent) || 0) * V5.wordsPerSentence];
  if (b.type === 'guidedletter' || b.type === 'examwriting') {
    if (b.type === 'examwriting' && lines(d.questions).length) return null; // a questionnaire, not a text
    return [Number(d.minWords) || 0, Number(d.maxWords) || 0];
  }
  return null;
}
const isSpeech = (b) => (b.type === 'speaking' || b.type === 'speakcard') && Number(b.data?.maxSec) > 0;
// an analytic rubric: ≥ 4 criteria, each with a descriptor (hint) or level descriptors
export const isAnalyticRubric = (b) => (b?.type === 'examrubric' || b?.type === 'rubric')
  && Array.isArray(b.data?.criteria) && b.data.criteria.length >= 4
  && b.data.criteria.every((c) => String(c?.hint || c?.descriptor || '').trim() || (Array.isArray(c?.levels) && c.levels.length >= 2));
// G9: a hidden-information card: the teacher's card holds „Varjatud info” (b1b2-006) or the block says so
export const isHiddenInfoCard = (b) => ['rolecards', 'speakcard'].includes(b?.type)
  && (b.data?.hiddenInfo === true || /varjatud info|hidden info/i.test(`${b.data?.teacher || ''}\n${blockText(b)}`));
// G9: a speech / a text without ready phrases and without a given opening
const hasPhrasebank = (doc) => (doc?.blocks || []).some((b) => b.type === 'phrasebank' && !b.hidden);
const freeSpeech = (b, doc) => b.type === 'speaking' && !String(b.data?.tipText || '').trim() && !hasPhrasebank(doc);
const freeWriting = (b, doc) => !hasPhrasebank(doc) && (
  (b.type === 'writing' && !String(b.data?.keywords || '').trim())
  || ((b.type === 'guidedletter' || b.type === 'examwriting') && !String(b.data?.opening || '').trim() && !lines(b.data?.questions).length));
// G4: a question that asks to infer (the author's view, a hint, a reason, a conclusion)
const INFERENCE = /\b(miks|järeld|vihja|autor|kirjutaja|hoiak|suhtu|eesmär|peab silmas|kaudselt|millest võib|mida .{0,30}(arvab|tahab|mõtleb)|arvab|mõtleb|tähendab)/iu;
// G4 English (enb2): the same mental acts in English questions
const INFERENCE_EN = /\b(why|infer|impl(y|ies|ied)|suggest|author|writer|speaker'?s? (view|attitude|opinion|purpose)|attitude|purpose|tone|conclude|what does .{0,40}mean|most likely|probably|in order to)/iu;
const LISTEN_FOLLOW = /kuula|kuuld|salvest|listen|recording|heard|hear/i;
// G13: a real source (title + https URL) or a real addressee
const URL_RE = /https:\/\/[^\s)\]>»”"]+/;
// G11: the thresholds, one way everywhere (§2.9)
const HARNO_THRESHOLD = /Harno\p{L}*[^.\n]{0,60}?(?:lävend|soorit|läbi|alates|vähemalt|piir)[^.\n%]{0,25}?(\d{2})\s?%/giu;
const ZERO_PART = /(ükski|ühegi|üheski)[^.\n]{0,40}(0 punkti|null|nulli)|0 punkti[^.\n]{0,30}(ühe(gi|s)ki|osa)/iu;
// G11 English: the course target „≥ 80 % in every part”, and for English B2 the exam's B2 line (75 %; EN_V6_PLAN §3)
const EN_THRESHOLDS = { en: [80], enb2: [75, 80] };
// G12 English: „without pauses” is above A2 / B1
const NO_PAUSES = /pausideta|without (any )?paus(e|ing)|no paus(es|ing)/i;
const PCT = (n) => new RegExp(`(?<![\\d,.])${n}\\s?%`);

function lessonKind(course, lessonId, lesson, sheets) {
  const docs = Object.values(sheets);
  // English B2: 005 is the diagnostic (one task a part, no timing; EN_V6_PLAN §6)
  if (course === 'enb2' && V5.enb2.diagnosticAt.includes(lessonNumber(lessonId))) return 'diagnostic';
  // A2: the placement diagnostic is its own kind (one sheet, no models)
  if (course === 'a2' && (lesson?.placement || docs.some((d) => d.meta?.diagnostic))) return 'diagnostic';
  if (docs.some((d) => d.meta?.oral || d.meta?.theory || d.meta?.diagnostic || d.meta?.exam)) return 'other';
  if (!lesson?.assessment && !docs.some((d) => d.meta?.assessment)) return 'lesson';
  return (V5.mocks[course] || []).includes(lessonNumber(lessonId)) ? 'mock' : 'control';
}
function b1Stage(n) { return V5.b1Stages.find((s) => n <= s.to) || V5.b1Stages[V5.b1Stages.length - 1]; }
function a2Stage(n) { return V5.a2Stages.find((s) => n <= s.to) || V5.a2Stages[V5.a2Stages.length - 1]; }
// English A2 + B1: the stage is in the lesson id (both run 001–050)
const enStage = (lessonId) => (/^en-b1-/.test(String(lessonId)) ? V5.en.b1 : V5.en.a2);
// English B2: the profile of the lesson's stage (B1+ texts up to 015, then B2- / B2)
function enb2Profile(n) {
  const s = V5.enb2.stages.find((x) => n <= x.to) || V5.enb2.stages[V5.enb2.stages.length - 1];
  return { ...V5.enb2, text: s.text, stage: s.stage };
}
// A2 diagnostic (G9): a block that shows the learner a model before the learner's own answer
const MODEL_TYPES = new Set(['notice', 'vocab', 'phrasebank']);
function diagnosticModel(b) {
  const d = b.data || {};
  if (MODEL_TYPES.has(b.type)) return b.type;
  if (b.type === 'tip' && d.review) return '„Mäletad?”';
  if (b.type === 'speaking' && String(d.tipText || '').trim()) return 'valmis fraasid (tipText)';
  if (b.type === 'writing' && String(d.keywords || '').trim()) return 'märksõnad (keywords)';
  if ((b.type === 'guidedletter' || b.type === 'examwriting') && String(d.opening || '').trim()) return 'antud algus (opening)';
  if (b.type === 'rolecards' && `${d.phrasesA || ''}${d.phrasesB || ''}`.trim()) return 'valmis fraasid (phrasesA / phrasesB)';
  return '';
}

// a course module → the gates' input (sheets built by the course builder, hidden blocks already out)
export function methodV5Input(mod, sheets = moduleSheets(mod)) {
  const ids = Object.keys(sheets);
  const moduleNo = Number(String(mod.MODULE.id).split('-').pop()) || 1;
  return {
    id: mod.MODULE.id, course: mod.MODULE.course, title: mod.MODULE.title,
    lessons: Object.fromEntries(ids.map((lessonId, i) => [lessonId, {
      kind: lessonKind(mod.MODULE.course, lessonId, mod.LESSONS[lessonId], sheets[lessonId]),
      // a lesson id without a number (a supplement) takes its place in the module
      n: lessonNumber(lessonId) ?? (moduleNo - 1) * 5 + i + 1,
      sheets: sheets[lessonId],
    }])),
  };
}

export const GATES = {
  G1: 'tunni maht (plokid lehel ja tunnis, minutid; kontroll: üks leht, ≤ 10 plokki, 45 min)',
  G2: 'vanad normid (40–55 min lehel, ≥ 25 min drille) ei kehti: lehel on meta.methodV5',
  G3: 'pikkused tasemeastme järgi (alam- ja ülempiir), üks sisend tunnis',
  G4: 'B2 / C1 sisend: lugemine ≥ 400 (C1 ≥ 450) sõna + ≥ 2 järeldusküsimust või kuulamine ≥ 3 min + 8–12 punkti; lüngad ilma sõnapangata',
  G5: 'etteütlust ei ole (A2: üks lühike etteütlus tunnis, ≤ 6 lauset)',
  G6: 'kuulamine: kuulamiste arv on määratud (2×, B2 klipid 1×, C1 uudised ≤ 3 min 2× ja arutelu / loeng 1×), kontrollis lukus',
  G7: 'loo tegelased kõige rohkem ühes tunnis mooduli kohta',
  G8: 'kaunistused: ≤ 1 nõuanne tunnis, examrubric ainult kontrollis, risti-, sobitus- ja järjestusülesanded Harjutasse',
  G9: 'iseseisvus: üks kõne ja üks tekst ilma fraaside ja alguseta, üks varjatud infoga rollikaart moodulis (A2: mooduli viimases tunnis; diagnostikas mudeleid ei ole)',
  G10: 'B2 / C1 kirjutamise analüütiline hindamisjuhend (4 kriteeriumi kirjeldustega)',
  G11: 'lävendid ühtemoodi: Harno 60 %, KeeleSepp 70 % / 80 % (A2: ka „ükski osa ei ole 0 punkti”)',
  G12: 'A2/B1 hindamisjuhendis ei ole „pausideta”',
  G13: 'seosülesanne: päris allikas (pealkiri + https-link) või päris adressaat',
};

export function methodV5Problems(input) {
  const out = [];
  const { course } = input;
  const b2 = course === 'b2';
  const a2 = course === 'a2';
  const c1 = course === 'c1';
  const en = course === 'en';
  const enb2 = course === 'enb2';
  const english = en || enb2;
  // the upper courses (B2, C1, English B2) share the rules with their own lengths (V5.b2 / V5.c1 / V5.enb2); A2, B1 and
  // English A2 + B1 go by stages
  const upper = b2 || c1 || enb2;
  const UP = c1 ? 'C1' : enb2 ? 'EN B2' : 'B2';
  const budget = V5.budget[upper || a2 || en ? course : 'b1'];
  const lessonMinutes = a2 ? V5.a2LessonMinutes : V5.lessonMinutes;
  const freeIn = {}; // A2: free speech / writing per teaching lesson (G9 fading)
  const add = (gate, code, lessonId, phase, text, blockId = '') => out.push({ gate, code, lessonId, phase, blockId, text });
  const castLessons = [];
  let freeSpeak = 0; let freeWrite = 0; let hiddenCards = 0; let links = 0; let oldSheets = 0;

  for (const [lessonId, lesson] of Object.entries(input.lessons || {})) {
    const { kind, n } = lesson;
    const sheets = lesson.sheets || {};
    const phases = Object.keys(sheets);
    const all = phases.flatMap((p) => ownBlocks(sheets[p]).map((b) => ({ b, p, doc: sheets[p] })));
    const teaching = kind === 'lesson';
    const prof = b2 ? V5.b2 : c1 ? V5.c1 : enb2 ? enb2Profile(n) : null;
    const stage = upper ? null : a2 ? a2Stage(n) : en ? enStage(lessonId) : b1Stage(n);

    // G2: the sheet is built as a v5 sheet (its old minute and drill norms off), counted over the module
    oldSheets += phases.filter((p) => !sheets[p]?.meta?.methodV5).length;

    // G1: the lesson budget
    if (teaching) {
      phases.forEach((p) => {
        const count = ownBlocks(sheets[p]).length;
        if (count > (budget[p] ?? Infinity)) add('G1', 'G1-sheet', lessonId, p, `${count} plokki lehel ${PHASES[p]?.label || p} (≤ ${budget[p]})`);
      });
      if (all.length > budget.lesson) add('G1', 'G1-lesson', lessonId, '*', `${all.length} plokki tunnis (≤ ${budget.lesson})`);
      const minutes = phases.reduce((m, p) => m + sheetMinutes(sheets[p]), 0);
      if (minutes > lessonMinutes) add('G1', 'G1-minutes', lessonId, '*', `tunni töö ≈ ${minutes} min (≤ ${lessonMinutes}: ${a2 ? '50 min tuum 60-minutilises tunnis' : '75 min tuum'} + puhver)`);
    } else if (kind === 'control') {
      const fourParts = ['b1', 'en', 'enb2'].includes(course) && ['R', 'L', 'W', 'S'].every((skill) => all.some(({ b }) => b.type === 'exampart' && b.data?.skill === skill));
      const limit = fourParts ? V5.spineControl : V5.control;
      if (phases.length > limit.sheets) add('G1', 'G1-control-sheets', lessonId, '*', `kontrollis ${phases.length} lehte (üks leht, 45 min)`);
      if (all.length > limit.blocks) add('G1', 'G1-control-blocks', lessonId, '*', `kontrollis ${all.length} plokki (≤ ${limit.blocks})`);
      const minutes = phases.reduce((m, p) => m + sheetMinutes(sheets[p]), 0);
      if (minutes > limit.minutes) add('G1', 'G1-control-minutes', lessonId, '*', `kontroll ≈ ${minutes} min (${fourParts ? '45 min + 15 min tagasisidet' : '45 min'})`);
    } else if (kind === 'diagnostic') {
      // A2: a true placement diagnostic — one short sheet, the learner's own first attempt without models (English B2 005:
      // one task a part, ≈ 45 min)
      const diag = enb2 ? V5.enb2.diagnostic : V5.diagnostic;
      if (phases.length > diag.sheets) add('G1', 'G1-diag-sheets', lessonId, '*', `diagnostikas ${phases.length} lehte (üks leht)`);
      if (all.length > diag.blocks) add('G1', 'G1-diag-blocks', lessonId, '*', `diagnostikas ${all.length} plokki (≤ ${diag.blocks})`);
      const minutes = phases.reduce((m, p) => m + sheetMinutes(sheets[p]), 0);
      if (minutes > diag.minutes) add('G1', 'G1-diag-minutes', lessonId, '*', `diagnostika ≈ ${minutes} min (≤ ${diag.minutes}${enb2 ? ', üks ülesanne osa kohta' : ', umbes 30 min'})`);
      all.forEach(({ b, p }) => { const model = diagnosticModel(b); if (model) add('G9', 'G9-diag-model', lessonId, p, `${b.id}: diagnostikas on mudel (${model}) — õppija esimene katse on ilma toeta`, b.id); });
    }

    // G3: lengths with a floor and a ceiling (mock exams keep the real exam's lengths)
    if (teaching || kind === 'control' || kind === 'diagnostic') {
      const textCeil = upper ? prof.text[1] : a2 && kind === 'control' ? Math.max(stage.text[1], V5.a2ControlText) : stage.text[1];
      const audioCeil = upper ? prof.audioSec[1] : stage.audioSec;
      const writeCeil = upper ? prof.write[1] : stage.write[1];
      const speakCeil = upper ? prof.speak[1] : stage.speak[1];
      const where = upper ? (enb2 ? `${UP} tund ${String(n).padStart(3, '0')}, ${prof.stage}` : UP) : en ? `${stage.stage} tund ${String(n).padStart(3, '0')}` : `${a2 ? 'A2' : 'B1'} tund ${String(n).padStart(3, '0')}, ${stage.stage}`;
      let longestText = 0; let longestAudio = 0; let longestWrite = 0; let longestSpeak = 0; let writes = 0; let speeches = 0;
      const inputs = [];
      all.forEach(({ b, p }) => {
        const w = textWords(b);
        if (w) {
          longestText = Math.max(longestText, w);
          if (w > textCeil) add('G3', 'G3-text', lessonId, p, `${b.id}: tekst ${w} sõna (${where}: kuni ${textCeil})`, b.id);
          if (b.type !== 'cloze' && b.type !== 'formtext' && b.type !== 'insertion' && w >= (upper ? 200 : stage.text[0])) inputs.push(b.id);
        }
        if (AUDIO.has(b.type)) {
          recordings(b).forEach((r) => {
            const ceil = upper && r.clip ? prof.clipSec : audioCeil;
            if (r.sec > ceil) add('G3', 'G3-audio', lessonId, p, `${b.id}: salvestus ≈ ${r.sec} s (${where}${r.clip ? ', klipp' : ''}: kuni ${ceil} s)`, b.id);
            if (!r.clip) longestAudio = Math.max(longestAudio, r.sec);
          });
          const main = recordings(b).filter((r) => !r.clip).reduce((m, r) => Math.max(m, r.sec), 0);
          if (main >= (upper ? 90 : 60)) inputs.push(b.id);
        }
        const ww = writingWords(b);
        if (ww) {
          writes += 1;
          longestWrite = Math.max(longestWrite, ww[1]);
          if (ww[1] > writeCeil) add('G3', 'G3-writing', lessonId, p, `${b.id}: kirjutamine kuni ${ww[1]} sõna (${where}: kuni ${writeCeil})`, b.id);
        }
        if (isSpeech(b)) {
          speeches += 1;
          const sec = Number(b.data.maxSec);
          const ceil = b.type === 'speakcard' && !upper ? speakCeil * V5.pairFactor : speakCeil;
          longestSpeak = Math.max(longestSpeak, b.type === 'speakcard' && !upper ? sec / V5.pairFactor : sec);
          if (sec > ceil) add('G3', 'G3-speech', lessonId, p, `${b.id}: rääkimine kuni ${sec} s (${where}${b.type === 'speakcard' ? ', paaris' : ''}: kuni ${ceil} s)`, b.id);
        }
      });
      if (teaching) {
        const textFloor = upper ? prof.text[0] : stage.text[0];
        const audioFloor = upper ? prof.audioSec[0] : Math.round(stage.audioSec / 2);
        if (longestText < textFloor && longestAudio < audioFloor) add('G3', 'G3-input-short', lessonId, '*', `pikim tekst ${longestText} sõna, pikim salvestus ${longestAudio} s (${where}: tekst vähemalt ${textFloor} sõna või salvestus ${audioFloor} s)`);
        const writeFloor = upper ? prof.write[0] : stage.write[0];
        if (writes && longestWrite < writeFloor) add('G3', 'G3-writing-short', lessonId, '*', `pikim kirjutamine ${longestWrite} sõna (${where}: vähemalt ${writeFloor})`);
        const speakFloor = upper ? prof.speak[0] : stage.speak[0];
        if (speeches && longestSpeak < speakFloor) add('G3', 'G3-speech-short', lessonId, '*', `pikim kõne ${longestSpeak} s (${where}: vähemalt ${speakFloor} s)`);
        if (inputs.length > 1) add('G3', 'G3-inputs', lessonId, '*', `${inputs.length} sisendit tunnis (${inputs.join(', ')}): üks tekst või üks salvestus`);
      }
    }

    // G4: the B2 / C1 input rule
    if (upper && teaching) {
      const reads = all.filter(({ b }) => ['reading', 'cloze', 'insertion', 'formtext'].includes(b.type) && textWords(b) >= prof.text[0]);
      const readOk = reads.some(({ b, doc }) => {
        const own = lines(b.data?.questions).map((q) => q.replace(/\[.*$/, ''));
        const near = ownBlocks(doc).filter((x) => x.type === 'choice').flatMap((x) => (x.data?.questions || []).map((q) => q?.q || ''));
        return [...own, ...near].filter((q) => (english ? INFERENCE_EN : INFERENCE).test(q)).length >= 2;
      });
      const listenOk = all.some(({ b, doc }) => {
        if (!AUDIO.has(b.type)) return false;
        const sec = recordings(b).filter((r) => !r.clip).reduce((m, r) => Math.max(m, r.sec), 0);
        if (sec < prof.audioSec[0]) return false;
        const follow = ownBlocks(doc).filter((x) => ['choice', 'truefalse'].includes(x.type) && LISTEN_FOLLOW.test(`${x.data?.title || ''} ${x.data?.instruction || ''}`))
          .reduce((m, x) => m + (ITEMS[x.type]?.(x.data || {}) || 0), 0);
        const items = listenItems(b) + follow;
        return items >= V5.listenItems[0] && items <= V5.listenItems[1];
      });
      if (!readOk && !listenOk) add('G4', 'G4-input', lessonId, '*', `${UP} sisend puudub: lugemine ≥ ${prof.text[0]} sõna ja ≥ 2 järeldusküsimust või kuulamine ≥ ${Math.round((prof.audioSec[0] / 60) * 10) / 10} min ja ${V5.listenItems.join('–')} punkti`);
      all.filter(({ b }) => b.type === 'gaps' && b.data?.showBank === 'yes').forEach(({ b, p }) => add('G4', 'G4-bank', lessonId, p, `${b.id}: lüngad sõnapangaga (${UP}: ilma pangata)`, b.id));
    }

    // G5: no dictation in B1–C1; A2 keeps one short dictation a lesson (owner 2026-11-04)
    const dictations = all.filter(({ b }) => b.type === 'dictation');
    const dictationOk = a2 || (en && stage.dictation);
    if (!dictationOk) dictations.forEach(({ b, p }) => add('G5', 'G5-dictation', lessonId, p, `${b.id}: etteütlus (B1–C1 ei ole)`, b.id));
    else {
      if (dictations.length > V5.a2Dictation.perLesson) add('G5', 'G5-dictation-many', lessonId, '*', `${dictations.length} etteütlust tunnis (A2: ≤ ${V5.a2Dictation.perLesson})`);
      dictations.filter(({ b }) => lines(b.data?.sentences).length > V5.a2Dictation.sentences)
        .forEach(({ b, p }) => add('G5', 'G5-dictation-long', lessonId, p, `${b.id}: etteütluses ${lines(b.data.sentences).length} lauset (A2: ≤ ${V5.a2Dictation.sentences})`, b.id));
    }

    // G6: the play count of every recording; locked in controls and mock exams
    all.filter(({ b }) => AUDIO.has(b.type)).forEach(({ b, p }) => {
      const plays = Number(b.data?.plays);
      const clips = clipScripts(b).length > 0;
      // B1: twice. B2: a set of short clips once, a recording twice — a B2 recording over a minute is not heard once.
      // C1 (Harno C1): news up to 3 min twice (L1), a debate ≈ 7 min and a lecture ≈ 10 min once (L2, L3)
      const longest = recordings(b).reduce((m, r) => Math.max(m, r.sec), 0);
      const c1Once = c1 && longest > V5.c1.onceFromSec;
      // English (EN_V6_PLAN §3: the teacher reads the transcript aloud): EL1 once, every other recording twice
      const enOnce = english && V5.enb2.onceFormats.includes(b.tag?.harno);
      const ok = english ? plays === (enOnce ? 1 : 2) : c1 ? plays === (c1Once ? 1 : 2) : !b2 ? plays === 2 : clips ? plays === 1 : plays === 2 || (plays === 1 && longest <= 60);
      const want = english ? (enOnce ? 'EL1 1×' : 'inglise: 2× (EL1 1×)') : c1 ? `C1: ${c1Once ? `üle ${V5.c1.onceFromSec / 60} min (arutelu, loeng) 1×` : `uudised kuni ${V5.c1.onceFromSec / 60} min 2×`}`
        : !b2 ? '2×' : clips ? 'B2 klipid 1×' : 'B2: 2×, lühike klipp (≤ 60 s) 1×';
      if (!(plays > 0)) add('G6', 'G6-plays', lessonId, p, `${b.id}: kuulamiste arv on määramata (${want})`, b.id);
      else if (!ok) add('G6', 'G6-plays', lessonId, p, `${b.id}: kuulatakse ${plays}× (${want})`, b.id);
      if ((kind === 'control' || kind === 'mock' || kind === 'diagnostic') && !b.data?.lockPlays) add('G6', 'G6-lock', lessonId, p, `${b.id}: kontrollis on kuulamine lukus (lockPlays)`, b.id);
    });

    // G7: the cast
    const cast = new Set(all.flatMap(({ b }) => castMentions(blockText(b))));
    if (cast.size) castLessons.push(`${lessonId} (${[...cast].join(', ')})`);

    // G8: decoration and off-sheet drills
    if (teaching) {
      const tips = all.filter(({ b }) => b.type === 'tip' && !b.data?.review);
      if (tips.length > 1) add('G8', 'G8-tips', lessonId, '*', `${tips.length} nõuannet / „Kas teadsid?” tunnis (≤ 1): ${tips.map(({ b }) => b.id).join(', ')}`);
      const b2Writing = upper && all.some(({ b }) => (writingWords(b)?.[1] || 0) >= 120);
      all.filter(({ b }) => b.type === 'examrubric' && !(b2Writing && isAnalyticRubric(b) && b.data?.scale !== 'S'))
        .forEach(({ b, p }) => add('G8', 'G8-examrubric', lessonId, p, `${b.id}: eksami hindamisjuhend tavalises tunnis (ainult kontrollis; B2 / C1: kirjutamise analüütiline juhend)`, b.id));
      if (upper || n >= (a2 ? V5.a2NoDrillFrom : en ? stage.noDrillFrom : V5.noDrillFrom)) {
        all.filter(({ b }) => OFF_SHEET.has(b.type) || (b.type === 'tip' && b.data?.review))
          .forEach(({ b, p }) => add('G8', 'G8-off-sheet', lessonId, p, `${b.id}: ${b.data?.review ? '„Mäletad?”' : b.type} kuulub Harjutasse, mitte tunnilehele`, b.id));
      }
      all.filter(({ b }) => FORM_DRILLS.has(b.type) && (ITEMS[b.type]?.(b.data || {}) || 0) > V5.drillItems)
        .forEach(({ b, p }) => add('G8', 'G8-drill-long', lessonId, p, `${b.id}: ${ITEMS[b.type](b.data || {})} punkti (tunnilehel ≤ ${V5.drillItems}, ülejäänu Harjutasse)`, b.id));
    }

    // G9: independence (counted over the module)
    if (teaching) {
      const speak = all.filter(({ b, doc }) => freeSpeech(b, doc)).length;
      const write = all.filter(({ b, doc }) => freeWriting(b, doc)).length;
      freeSpeak += speak;
      freeWrite += write;
      freeIn[lessonId] = { n, speak, write };
      hiddenCards += all.filter(({ b }) => isHiddenInfoCard(b)).length;
    }

    // G10: B2 / C1 writing is graded by an analytic rubric
    if (upper && teaching) {
      const long = all.filter(({ b }) => (writingWords(b)?.[1] || 0) >= 120);
      if (long.length && !all.some(({ b }) => isAnalyticRubric(b))) add('G10', 'G10-rubric', lessonId, '*', `${long.map(({ b }) => b.id).join(', ')}: ${UP} kirjutamisel puudub analüütiline hindamisjuhend (4 kriteeriumi kirjeldustega)`);
    }

    // G11: thresholds named one way
    all.forEach(({ b, p }) => {
      for (const m of blockText(b).matchAll(HARNO_THRESHOLD)) {
        if (m[1] !== '60') add('G11', 'G11-harno', lessonId, p, `${b.id}: Harno lävend ${m[1]} % (Harno: sooritatud alates 60 %)`, b.id);
      }
    });
    if (kind === 'control' || kind === 'mock') {
      const text = all.map(({ b }) => blockText(b)).join('\n');
      const missing = (english ? EN_THRESHOLDS[course] : [60, 70, 80]).filter((x) => !PCT(x).test(text));
      if (missing.length) add('G11', 'G11-thresholds', lessonId, '*', `kontrollis pole nimetatud ${missing.map((x) => `${x} %`).join(', ')} (${english ? `${enb2 ? 'Harno B2 joon 75 %, ' : ''}KeeleSepp eesmärk ≥ 80 % igas osas` : 'Harno 60 %, KeeleSepp eksamiks valmis 70 %, sertifikaat 80 %'})`);
      // Harno A2: 60 % of the total and no part with zero points (HARNO_LEVEL_REQUIREMENTS.md)
      if (a2 && !ZERO_PART.test(text)) add('G11', 'G11-zero', lessonId, '*', 'kontrollis pole öeldud Harno teist tingimust: ükski osa ei tohi olla 0 punkti');
    }

    // G12: no „pausideta” in an A2 / B1 rubric
    all.filter(({ b, doc }) => RUBRICS.has(b.type) && /^(A2|B1(?!\+))/.test(String(doc?.meta?.level || '')) && NO_PAUSES.test(JSON.stringify(b.data || {})))
      .forEach(({ b, p }) => add('G12', 'G12-pauses', lessonId, p, `${b.id}: „pausideta” A2/B1 hindamisjuhendis (üle taseme)`, b.id));

    // G13: a real source or addressee
    if (teaching) links += all.filter(({ b }) => b.data?.realAddressee || (URL_RE.test(blockText(b)) && String(b.data?.title || b.data?.heading || '').trim())).length;
  }

  const lessons = Object.values(input.lessons || {});
  const teachingLessons = lessons.filter((l) => l.kind === 'lesson').length;
  if (oldSheets) add('G2', 'G2-flag', '*', '*', `${oldSheets} lehte ilma meta.methodV5-ta (moodul pole strictModulesV5.json-is): vanad 40–55 min ja ≥ 25 min drillide normid kehtivad`);
  if (castLessons.length > 1) add('G7', 'G7-cast', '*', '*', `loo tegelased ${castLessons.length} tunnis (≤ 1): ${castLessons.join('; ')}`);
  if (teachingLessons && a2) {
    // A2: ready phrases are allowed early and faded by the module's end — its last teaching lesson has the free tasks
    const last = Object.entries(freeIn).sort(([, x], [, y]) => y.n - x.n)[0];
    if (last && !last[1].speak) add('G9', 'G9-speech', last[0], '*', 'mooduli viimases tunnis pole rääkimisülesannet ilma valmis fraasideta (A2: toed kaovad mooduli lõpuks)');
    if (last && !last[1].write) add('G9', 'G9-writing', last[0], '*', 'mooduli viimases tunnis pole kirjutamist ilma fraaside ja antud alguseta (A2: toed kaovad mooduli lõpuks)');
  } else if (teachingLessons) {
    if (!freeSpeak) add('G9', 'G9-speech', '*', '*', 'moodulis pole ühtegi rääkimisülesannet ilma valmis fraasideta (speaking ilma tipText-ita, lehel pole fraasipanka)');
    if (!freeWrite) add('G9', 'G9-writing', '*', '*', 'moodulis pole ühtegi kirjutamist ilma fraaside ja antud alguseta');
  }
  if (teachingLessons) {
    if (!hiddenCards) add('G9', 'G9-hidden-card', '*', '*', 'moodulis pole varjatud infoga rollikaarti (õpetaja kaardil „Varjatud info: …” või data.hiddenInfo)');
    if (!links) add('G13', 'G13-link', '*', '*', 'moodulis pole seosülesannet: plokk päris allikaga (pealkiri + https-link) või päris adressaadiga (data.realAddressee)');
  }
  return out;
}

// blocks and minutes per sheet and lesson + the problems, for content agents (tools/course-audit/method-v5.mjs)
export function methodV5Report(mod, sheets = moduleSheets(mod)) {
  const input = methodV5Input(mod, sheets);
  const problems = methodV5Problems(input);
  const lessons = Object.entries(input.lessons).map(([id, l]) => {
    const per = Object.fromEntries(Object.entries(l.sheets).map(([p, doc]) => [p, { blocks: ownBlocks(doc).length, minutes: sheetMinutes(doc) }]));
    return {
      id, kind: l.kind, n: l.n, sheets: per,
      blocks: Object.values(per).reduce((m, s) => m + s.blocks, 0),
      minutes: Object.values(per).reduce((m, s) => m + s.minutes, 0),
      problems: problems.filter((p) => p.lessonId === id),
    };
  });
  const byGate = Object.fromEntries(Object.keys(GATES).map((g) => [g, problems.filter((p) => p.gate === g).length]));
  return { id: input.id, course: input.course, title: input.title, lessons, problems, byGate, module: problems.filter((p) => p.lessonId === '*') };
}

export function formatMethodV5Report(report, { gates = null } = {}) {
  const budget = V5.budget[['a2', 'b2', 'c1', 'en', 'enb2'].includes(report.course) ? report.course : 'b1'];
  const minutes = report.course === 'a2' ? V5.a2LessonMinutes : V5.lessonMinutes;
  const keep = (p) => !gates || gates.includes(p.gate);
  const out = [`${report.id} „${report.title}” — v5 rikkumisi ${report.problems.filter(keep).length}`,
    `  eelarve: Avasta ≤ ${budget.discover} · Harjuta ≤ ${budget.practice} · Kasuta ≤ ${budget.transfer} · tund ≤ ${budget.lesson} plokki, ≤ ${minutes} min; kontroll 1 leht ≤ ${V5.control.blocks} plokki`,
    `  väravad: ${Object.entries(report.byGate).filter(([g]) => !gates || gates.includes(g)).map(([g, n]) => `${g} ${n}`).join(' · ')}`];
  report.lessons.forEach((l) => {
    const sheets = ['discover', 'practice', 'transfer'].map((p) => (l.sheets[p] ? `${p[0].toUpperCase()} ${l.sheets[p].blocks}/${l.sheets[p].minutes}′` : `${p[0].toUpperCase()} –`)).join('  ');
    out.push(`  ${l.id} [${l.kind}]  ${sheets}  = ${l.blocks} plokki, ≈ ${l.minutes} min`);
    l.problems.filter(keep).forEach((p) => out.push(`      ${p.gate} ${p.phase === '*' ? '' : `${p.phase}: `}${p.text}`));
  });
  if (report.module.filter(keep).length) out.push('  moodul:');
  report.module.filter(keep).forEach((p) => out.push(`      ${p.gate} ${p.text}`));
  return out;
}
