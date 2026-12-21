// „Tund praegu” (owner OK on mockup 1, 2026-12-17): the steps of the lesson plan from the lesson's own teacher page
// (meta.teacherPage of a V7 / stations sheet, stations.js teacherPage()). Pure: nothing is read or written here.
// The minute plan is a list of lines „7–22: Avasta — …”; a later content format may give a step as an object
// { from, to | minutes, label, do, say, wait, then, silent: [...], error } — both are read. Steps keep the shape the
// room's plan stores (id, label, minutes, spentMs); what the teacher reads during the step (do / say / wait …) stays in
// `details` by step id and is never stored.
import { MAX_STEPS, scaleSteps } from './lessonPlan.js';

const text = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const list = (value) => (Array.isArray(value) ? value.map((item) => (typeof item === 'string' ? text(item) : '')).filter(Boolean) : []);
// „7–22: …”, „7-22 min: …”, „7–22. …”
const PLAN_LINE = /^(\d{1,3})\s*[–-]\s*(\d{1,3})\s*(?:min\.?|мин\.?)?\s*[:.]\s+(.+)$/u;
// „Avasta — карта …”: a short name before the dash is the step's name
const NAMED = /^([^—–:]{1,28}?)\s+[—–]\s+(.+)$/u;

function splitLabel(body) {
  const named = body.match(NAMED);
  if (named && named[1].trim().split(/\s+/).length <= 3) return { label: named[1].trim(), rest: named[2].trim() };
  const words = body.split(/\s+/);
  return { label: words.slice(0, 2).join(' ').replace(/[,.;:]+$/, ''), rest: body };
}

// „станция 2 — …”, „пункт 1 — …”, „Jaam 3 · …”: the station of the sheet a plan line is about (first mention only)
const STATION_REF = /(?:станци[яиюейь]*|пункт[а-я]*|jaam|station)\s*(\d{1,2})(?!\d)/iu;
const stationRef = (body) => {
  const match = text(body).match(STATION_REF);
  return match ? Number(match[1]) : 0;
};

function lineStep(line) {
  const match = text(line).match(PLAN_LINE);
  if (!match) return null;
  const minutes = Number(match[2]) - Number(match[1]);
  if (!(minutes > 0)) return null;
  const { label, rest } = splitLabel(match[3].trim());
  return { label, minutes, station: stationRef(match[3]), detail: { do: rest } };
}

function objectStep(item) {
  const from = Number(item.from);
  const to = Number(item.to);
  const minutes = Number(item.minutes) > 0 ? Number(item.minutes) : to - from;
  const label = text(item.label);
  if (!(minutes > 0) || !label) return null;
  return {
    label,
    minutes,
    station: Number(item.station) > 0 ? Number(item.station) : stationRef(label),
    detail: { do: text(item.do), say: text(item.say), wait: text(item.wait), then: text(item.then), silent: list(item.silent), error: text(item.error) },
  };
}

const clean = (detail) => Object.fromEntries(Object.entries(detail).filter(([, value]) => (Array.isArray(value) ? value.length : value)));

/**
 * The plan of a teacher page as room steps, or null when the page has no usable minute plan (fewer than 2 timed steps —
 * then the room keeps its general plan). `lessonMinutes` (the calendar lesson's length): when it differs from the
 * plan's own total the steps are scaled to it, so the step timers fit the lesson actually booked.
 * → { steps, details, planMinutes, lessonMinutes, scaled, short, errors }
 */
export function teacherPlanSteps(page, { lessonMinutes = 0 } = {}) {
  if (!page || typeof page !== 'object' || !Array.isArray(page.plan)) return null;
  const parsed = page.plan
    .map((item) => (typeof item === 'string' ? lineStep(item) : item && typeof item === 'object' ? objectStep(item) : null))
    .filter(Boolean)
    .slice(0, MAX_STEPS);
  if (parsed.length < 2) return null;
  const own = parsed.map((step, index) => ({ id: `tp${index + 1}`, label: step.label.slice(0, 60), minutes: Math.min(240, Math.round(step.minutes)), spentMs: 0 }));
  const planMinutes = own.reduce((sum, step) => sum + step.minutes, 0);
  const booked = Math.round(Number(lessonMinutes) || 0);
  const scaled = booked >= own.length && booked !== planMinutes;
  const steps = scaled ? scaleSteps(own, booked) : own;
  return {
    steps,
    details: Object.fromEntries(parsed.map((step, index) => [own[index].id, clean(step.detail)])),
    // step id → the station number of the sheet it is about (0 = not known); used to follow the highlighted task
    stations: Object.fromEntries(parsed.map((step, index) => [own[index].id, step.station || 0])),
    planMinutes,
    lessonMinutes: scaled ? booked : planMinutes,
    scaled,
    short: text(page.short),
    errors: list(page.errors),
  };
}

/** The first teacher page with a usable plan: the open sheet's first, then the room's other sheets. */
export function roomTeacherPage(current, sheets = []) {
  const pageOf = (item) => item?.worksheetDoc?.meta?.teacherPage || null;
  const candidates = [current, ...(Array.isArray(sheets) ? sheets : [])];
  for (const item of candidates) {
    const page = pageOf(item);
    if (page && teacherPlanSteps(page)) return page;
  }
  return null;
}

/** Whether the stored plan still is this teacher plan (same step ids and names): only then the details belong to it. */
export const samePlan = (stored = [], steps = []) => stored.length === steps.length
  && stored.every((step, index) => step.id === steps[index].id && step.label === steps[index].label);

/**
 * Where the lesson stands against the plan at `clock` (lessonPlan.js planClock): the minutes in the lesson, and how
 * many minutes behind the plan it runs (0 = on schedule; the running step has its planned minutes before it counts).
 */
export function scheduleState(steps = [], clock = {}) {
  const totalMin = Math.floor((clock.totalMs || 0) / 60_000);
  if (!clock.started || clock.done) return { totalMin, behindMin: 0 };
  const plannedEnd = steps.slice(0, clock.index + 1).reduce((sum, step) => sum + step.minutes, 0) * 60_000;
  const behindMin = Math.floor(Math.max(0, (clock.totalMs || 0) - plannedEnd) / 60_000);
  return { totalMin, behindMin };
}

const PHASE_LABEL = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta' };

// The station number of a block: from the teacher page's station list (stations.js teacherPage: stations[].tasks ids),
// else the last block before it on its sheet that opens a station (`data.station.n`). 0 = not known.
function blockStation(page, sheet, blockId) {
  for (const station of Array.isArray(page?.stations) ? page.stations : []) {
    if ((station?.tasks || []).some((task) => task?.id === blockId) && Number(station.n) > 0) return Number(station.n);
  }
  let current = 0;
  for (const block of sheet?.worksheetDoc?.blocks || []) {
    if (Number(block?.data?.station?.n) > 0) current = Number(block.data.station.n);
    if (block?.id === blockId) return current;
  }
  return 0;
}

/**
 * The task the teacher highlighted on the board (the yellow frame, worksheetAssignments.liveFocus { blockId, at }):
 * the newest highlight of the room's sheets → { key, sheet, blockId } or null.
 */
export function roomFocus(sheets = []) {
  let best = null;
  for (const sheet of Array.isArray(sheets) ? sheets : []) {
    const focus = sheet?.liveFocus;
    if (!focus?.blockId) continue;
    const at = Date.parse(String(focus.at || '')) || 0;
    if (!best || at > best.at) best = { at, sheet, blockId: focus.blockId };
  }
  return best ? { key: `${best.sheet.id || ''}:${best.blockId}:${best.at}`, sheet: best.sheet, blockId: best.blockId } : null;
}

/**
 * The index of the plan step a highlighted task belongs to, or -1 when it cannot be told (then nothing switches).
 * 1) the task's station number (block data / teacher page) ↔ the step whose plan line names that station
 *    („станция 2”, „пункт 2”, „Jaam 2”); 2) else the sheet's phase (Avasta / Harjuta / Kasuta) ↔ the one step with that
 *    name. More than one matching step → -1.
 */
export function stepForFocus(teacherPlan, page, sheet, blockId) {
  if (!teacherPlan || !sheet || !blockId) return -1;
  const steps = teacherPlan.steps || [];
  const only = (test) => {
    const hits = steps.map((step, index) => (test(step) ? index : -1)).filter((index) => index >= 0);
    return hits.length === 1 ? hits[0] : -1;
  };
  // a plan built from the sheet knows its blocks' steps (sheetLessonPlan.js: a claim → its „Monoloog n”)
  const byBlock = teacherPlan.blockSteps?.[blockId];
  if (byBlock) {
    const index = steps.findIndex((step) => step.id === byBlock);
    if (index >= 0) return index;
  }
  const station = blockStation(page, sheet, blockId);
  if (station) {
    const index = only((step) => teacherPlan.stations?.[step.id] === station);
    if (index >= 0) return index;
  }
  const label = PHASE_LABEL[sheet.phase || sheet.worksheetDoc?.meta?.phase || ''];
  return label ? only((step) => step.label.toLowerCase() === label.toLowerCase()) : -1;
}
