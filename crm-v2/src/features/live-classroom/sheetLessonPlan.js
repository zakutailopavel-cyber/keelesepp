// The room's step plan from the sheets on the board (owner 2026-12-21: a „Suuline osa” lesson b1b2-s08 on the board got
// the general Soojendus · Avasta · Harjuta · Kasuta · Kokkuvõte plan and its „Ütle” lines, which did not fit a monologue
// lesson). When the board's sheets come from one lesson and that lesson has no minute plan of its own
// (teacherPlanSteps.js, meta.teacherPage), the plan follows the sheets:
//  - a speaking lesson (meta.oral, suuline.js; or a sheet whose tasks are mostly speaking tasks): Soojendus 5 ·
//    Skeem ja näidis 5 · Monoloog 1…n (one step per claim on the sheet, ~10 min: 1 min to think, 2–3 min to talk, the
//    teacher's counter-question, the thought said again better) · Tagasiside 5 — as many claims as fit the lesson;
//  - any other lesson: Soojendus · only the phases on the board (Avasta / Harjuta / Kasuta, minutes weighted by each
//    sheet's own time estimate) · Kokkuvõte.
// The result has the shape of teacherPlanSteps() (steps, details by step id, …) plus `fromSheet` and `kind`, so the
// room's „Praegu” / „Tund praegu” cards read it the same way. Pure: nothing is read or written here.
import { sheetMinutes } from '../worksheet-studio/didactics/timeEstimate.js';
import { MAX_STEPS, scaleSteps } from './lessonPlan.js';
import { DEFAULT_FLOW } from './liveLayers.js';

const BASE_MINUTES = 60;
const PHASES = ['discover', 'practice', 'transfer'];
const PHASE_STEP = {
  discover: { id: 'discover', label: 'Avasta', minutes: 15 },
  practice: { id: 'practice', label: 'Harjuta', minutes: 20 },
  transfer: { id: 'transfer', label: 'Kasuta', minutes: 15 },
};
// blocks that are read or looked at, not done: they do not make a sheet a speaking sheet or not
const INFO = new Set(['text', 'tip', 'notice', 'image', 'wordstrip', 'vocab', 'phrasebank', 'selfcheck', 'rubric', 'exampart', 'examrubric']);
const MONOLOGUE_MINUTES = 10;
const FRAME_MINUTES = 15; // Soojendus 5 + Skeem ja näidis 5 + Tagasiside 5
const NB_VERB = 'Pärast „Näiteks”, „Seega”, „Järelikult” tuleb verb kohe teisele kohale: „Seega tasub proovida.”';

const text = (value) => String(value ?? '').replace(/\*+/g, '').replace(/\s+/g, ' ').trim();
const docOf = (sheet) => sheet?.worksheetDoc || null;
const phaseOf = (sheet) => sheet?.phase || docOf(sheet)?.meta?.phase || '';
const blocksOf = (sheet) => (docOf(sheet)?.blocks || []).filter((block) => block && !block.hidden);

// the lesson a sheet belongs to: the assignment's lesson, else the course sheet id (`ws_<lessonId>_<phase>`)
function lessonKey(sheet) {
  if (sheet?.lessonId) return String(sheet.lessonId);
  const match = String(docOf(sheet)?.id || '').match(/^ws_(.+)_(discover|practice|transfer)$/);
  return match ? match[1] : '';
}

/** The board's sheets when they are one lesson (one sheet, or every sheet with the same lesson), else []. */
export function oneLessonSheets(sheets = []) {
  const list = (Array.isArray(sheets) ? sheets : []).filter((sheet) => docOf(sheet));
  if (list.length <= 1) return list;
  const keys = new Set(list.map(lessonKey));
  return keys.size === 1 && !keys.has('') ? list : [];
}

/** A speaking (monologue) sheet: a „Suuline osa” lesson, or one whose tasks are (nearly) all speaking tasks. */
export function isSpeakingSheet(sheet) {
  if (docOf(sheet)?.meta?.oral) return true;
  const tasks = blocksOf(sheet).filter((block) => !INFO.has(block.type));
  const speaking = tasks.filter((block) => block.type === 'speaking').length;
  // a written homework at the end does not make it a writing lesson
  const rest = tasks.length - speaking - (tasks.at(-1)?.type === 'writing' ? 1 : 0);
  return speaking >= 2 && rest === 0;
}

// „1. Väide: Sularaha kaotamine oleks viga.” → „Sularaha kaotamine oleks viga.”
const claimText = (title) => text(title).replace(/^\d+\.\s*/, '').replace(/^väide\s*:\s*/i, '');
// the teacher's counter-question of a claim („Pärast vastust küsi: „Aga kas …?” Seejärel …”)
const counterOf = (note) => {
  const match = text(note).match(/küsi:\s*„(.+?)”/u);
  return match ? match[1] : '';
};
// „Mõtle 1 minut, räägi 2–3 minutit. …” → „2–3 minutit”; else from the task's seconds
const talkOf = (block) => {
  const match = text(block?.data?.instruction).match(/räägi\s+(\d+\s*[–-]\s*\d+\s*minutit?)/iu);
  if (match) return match[1];
  const min = Math.round((Number(block?.data?.minSec) || 120) / 60);
  const max = Math.round((Number(block?.data?.maxSec) || 180) / 60);
  return min === max ? `${min} minutit` : `${min}–${max} minutit`;
};

function speakingPlan(sheets, lessonMinutes) {
  const sheet = sheets.find(isSpeakingSheet);
  const title = text(docOf(sheet)?.meta?.title);
  const blocks = blocksOf(sheet);
  const claims = blocks.filter((block) => block.type === 'speaking');
  const booked = Math.round(Number(lessonMinutes) || 0);
  const total = booked > 0 ? booked : BASE_MINUTES;
  // as many claims as fit the lesson at ~10 min each (the others stay on the sheet as spare ones)
  const fit = Math.max(1, Math.min(claims.length, MAX_STEPS - 3, Math.floor((total - FRAME_MINUTES) / MONOLOGUE_MINUTES) || 1));
  const used = claims.slice(0, fit);
  const spare = claims.length - used.length;
  const nb = blocks.find((block) => block.type === 'notice' && /^nb/i.test(text(block.data?.title)));
  const errors = [text(String(nb?.data?.lines || nb?.data?.text || '').split('\n')[0]) || NB_VERB];
  const own = [
    { id: 'ls_warmup', label: 'Soojendus', minutes: 5 },
    { id: 'ls_model', label: 'Skeem ja näidis', minutes: 5 },
    ...used.map((block, index) => ({ id: `ls_mono${index + 1}`, label: `Monoloog ${index + 1}`, minutes: MONOLOGUE_MINUTES, block: block.id })),
    { id: 'ls_feedback', label: 'Tagasiside', minutes: 5 },
  ];
  const details = {
    ls_warmup: {
      do: `Teema: „${title || 'tänane teema'}”. Küsi 2–3 lühikest küsimust: mida õpilane sellest arvab, mis on tema kogemus.`,
      say: title ? `Mis sulle teemast „${title}” esimesena meelde tuleb?` : 'Mis sulle selle teemaga esimesena meelde tuleb?',
    },
    ls_model: {
      do: 'Loe koos skeem: väide → selgitus → näide → järeldus. Õpilane näitab näidises iga osa ja sidesõna.',
      say: 'Kus on näidises selgitus? Mis sõnaga algab näide?',
    },
    ...Object.fromEntries(used.map((block, index) => {
      const claim = claimText(block.data?.title);
      const last = index === used.length - 1;
      const counter = counterOf(block.data?.teacher) || 'Mida sa vastaksid inimesele, kes arvab vastupidi?';
      return [`ls_mono${index + 1}`, {
        kind: 'monologue',
        // what the teacher says first: the claim and the task; the counter-question comes after the monologue
        say: `${claim ? `Väide ${index + 1}: ${claim} ` : ''}Mõtle 1 minut, siis räägi ${talkOf(block)}.`,
        do: `Ära katkesta — märgi vead üles. Pärast küsi: „${counter}” ja palu sama mõte selgemini uuesti öelda.`,
        ...(last && spare ? { then: `Kui aega jääb, võta lehelt järgmine väide (varus ${spare}).` } : {}),
        silent: ['Anna skeemist järgmine samm: „Miks see nii on?” või „Too üks näide oma elust.”'],
      }];
    })),
    ls_feedback: {
      do: 'Nimeta üks asi, mis õnnestus. Siis 3 viga tänastest monoloogidest: õpilane ütleb iga lause ise õigesti. Kodutöö: kirjalik arvamus lehe lõpus.',
      say: 'Mis sul täna kõige paremini välja tuli? Ütle see lause veel kord õigesti.',
    },
  };
  return finish(own, details, errors, booked, 'speaking');
}

function phasePlan(sheets, lessonMinutes) {
  const present = PHASES.filter((phase) => sheets.some((sheet) => phaseOf(sheet) === phase));
  if (!present.length) return null;
  // the sheets' own time estimates weigh the phases (timeEstimate.js); when one is not known (under 5 min — an empty or
  // a hand-made sheet) the general minutes stay for all
  const estimates = present.map((phase) => sheets.filter((sheet) => phaseOf(sheet) === phase)
    .reduce((sum, sheet) => sum + (sheetMinutes(docOf(sheet)) || 0), 0));
  const known = estimates.every((minutes) => minutes >= 5);
  const own = [
    { id: 'warmup', label: 'Soojendus', minutes: 5 },
    ...present.map((phase, index) => ({ ...PHASE_STEP[phase], minutes: known ? Math.min(60, estimates[index]) : PHASE_STEP[phase].minutes })),
    { id: 'summary', label: 'Kokkuvõte', minutes: 5 },
  ];
  const details = Object.fromEntries(own.map((step) => [step.id, { ...DEFAULT_FLOW[step.id] }]));
  return finish(own, details, [], Math.round(Number(lessonMinutes) || 0) || BASE_MINUTES, 'phases');
}

function finish(own, details, errors, booked, kind) {
  const base = own.map(({ id, label, minutes }) => ({ id, label, minutes, spentMs: 0 }));
  const planMinutes = base.reduce((sum, step) => sum + step.minutes, 0);
  const scaled = booked >= base.length && booked !== planMinutes;
  const steps = scaled ? scaleSteps(base, booked) : base;
  return {
    steps,
    details,
    stations: {},
    // a highlighted task on the board → its step (a claim → its monologue)
    blockSteps: Object.fromEntries(own.filter((step) => step.block).map((step) => [step.block, step.id])),
    planMinutes,
    lessonMinutes: scaled ? booked : planMinutes,
    scaled,
    short: '',
    errors,
    fromSheet: true,
    kind,
  };
}

/**
 * The plan of the board's sheets, or null when they are not one lesson / have no known phase (then the room keeps the
 * general plan). `lessonMinutes`: the booked lesson length (the steps are scaled to it; 0 = 60 min).
 * → teacherPlanSteps() shape + { fromSheet: true, kind: 'speaking' | 'phases', blockSteps }
 */
export function sheetLessonPlan(sheets = [], { lessonMinutes = 0 } = {}) {
  const lesson = oneLessonSheets(sheets);
  if (!lesson.length) return null;
  if (lesson.some(isSpeakingSheet)) return speakingPlan(lesson, lessonMinutes);
  return phasePlan(lesson, lessonMinutes);
}

/** Steps the room made by itself from a sheet (sheetLessonPlan speaking ids) — not written by the teacher. */
export const isSheetPlan = (steps = []) => Array.isArray(steps) && steps.length > 0 && steps.every((step) => String(step?.id || '').startsWith('ls_'));
