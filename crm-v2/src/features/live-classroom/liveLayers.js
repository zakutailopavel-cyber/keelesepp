// The teacher's layered live lesson (owner OK on the mockup 2026-12-20, printimiseks/live-abiline-makett): Kiht 1
// „Tund” shows only what the lesson needs now — the step („Praegu”), the learner's live text, „Abiline” (one hint at a
// time) and the talk share; Kiht 2 „⋯ Rohkem” holds every other tool; Kiht 3 „Lõpeta tund” is one screen. Pure helpers:
// nothing is read or written here.
import { TALK_LOW } from './talkMeter.js';

// A lesson without its own minute plan runs the room's default steps (lessonPlan.js defaultPlanSteps: Soojendus ·
// Avasta · Harjuta · Kasuta · Kokkuvõte); each gets one short line of what to do and what to say. A plan the teacher
// wrote by hand gets the same lines when a step carries one of these names.
export const DEFAULT_FLOW = Object.freeze({
  warmup: { do: 'Küsi 2–3 lihtsat küsimust eelmise tunni teemast.', say: 'Mida sa eile tegid? Räägi kolme lausega.' },
  discover: { do: 'Avasta leht: õpilane loeb ja leiab uue vormi ise, sina ära seleta ette.', say: 'Vaata teksti. Mis on siin uut?' },
  practice: { do: 'Harjuta lehel. Lase õpilasel ise parandada, enne kui ütled vastuse.', say: 'Vaata veel kord. Mis vorm siia sobib?' },
  transfer: { do: 'Õpilane räägib ise, sina kuulad ja märgid vead — ära katkesta.', say: 'Räägi oma elust. Kasuta tänast vormi.' },
  summary: { do: 'Korda 2–3 tänast viga, anna kodutöö ja vajuta „Lõpeta tund”.', say: 'Mida sa täna õppisid? Mis oli raske?' },
});
const BY_LABEL = { soojendus: 'warmup', avasta: 'discover', harjuta: 'practice', kasuta: 'transfer', kokkuvõte: 'summary' };

/** The default line of a step (by its id, else by its name), or null. */
export function defaultFlowFor(step) {
  if (!step) return null;
  if (DEFAULT_FLOW[step.id]) return DEFAULT_FLOW[step.id];
  const key = BY_LABEL[String(step.label || '').trim().toLowerCase()];
  return key ? DEFAULT_FLOW[key] : null;
}

/**
 * Where the lesson is for the „Praegu” card: the step (the first one before the clock runs), what to do / say (the
 * lesson's own minute plan first, else the default line), the next step and the share of the step's time used.
 * `details`: teacherPlanSteps().details, only when the room's stored plan is that plan (samePlan).
 */
export function nowStep(plan, clock, details = {}) {
  const steps = plan?.steps || [];
  const index = clock?.started ? clock.index : 0;
  const done = Boolean(clock?.done);
  const step = done ? null : steps[index] || null;
  const own = (step && details?.[step.id]) || {};
  const fallback = defaultFlowFor(step) || {};
  const following = done ? null : steps[index + 1] || null;
  const stepMs = clock?.started && !done ? clock.stepMs || 0 : 0;
  const plannedMs = step ? step.minutes * 60_000 : 0;
  return {
    index,
    count: steps.length,
    done,
    step,
    do: own.do || fallback.do || '',
    say: own.say || (own.do ? '' : fallback.say || ''),
    silent: own.silent || [],
    error: own.error || '',
    following,
    followingDo: (following && (details?.[following.id]?.do || defaultFlowFor(following)?.do)) || '',
    stepMs,
    plannedMs,
    progress: plannedMs ? Math.min(1, stepMs / plannedMs) : 0,
    over: Boolean(clock?.over),
  };
}

const TALK_AGAIN_MS = 10 * 60_000;

/**
 * „Abiline”: the hints of this moment, most concrete first — the teacher's own „Viga” marks on the sheet (newest
 * first, with the fix), tasks with wrong answers, the learner talking little, the step's typical error, what to ask
 * when the learner is silent. `dismissed` { key: ms } hides a hint („Hiljem”); the talk hint comes back after 10 min.
 * → [{ key, kind: mark|task|talk|step|silent, where, said?, fix?, why?, text }]
 */
export function assistantHints({ today = { marks: [], tasks: [] }, now = {}, errors = [], talk = null, dismissed = {}, at = Date.now() } = {}) {
  const hints = [];
  [...(today.marks || [])].reverse().forEach((mark) => hints.push({
    key: `mark:${mark.key}`, kind: 'mark', where: `Lehel · ${mark.sheet}`, said: mark.said, fix: mark.corrected, why: mark.why,
    text: mark.corrected ? '' : 'Küsi õpilaselt, kuidas see õigesti on.',
  }));
  (today.tasks || []).forEach((task) => hints.push({
    // a new wrong answer in the same task brings the hint back
    key: `task:${task.key}:${task.wrong}`, kind: 'task', where: `Lehel · ${task.num ? `ül. ${task.num}` : task.sheet}`,
    text: `${task.title || 'Ülesanne'}: ${task.wrong} ${task.wrong === 1 ? 'vale vastus' : 'valet vastust'}. Küsi, kuidas õpilane mõtles, ja lase tal ise parandada.`,
  }));
  const share = talk?.recent?.share ?? null;
  if (share !== null && share < TALK_LOW) {
    hints.push({ key: 'talk', kind: 'talk', where: 'Kõneaeg', text: `Õpilane räägib vähe (${Math.round(share * 100)} % viimasel 10 minutil). Küsi avatud küsimus ja oota 5 sekundit.` });
  }
  if (now.error) hints.push({ key: `step-error:${now.step?.id || ''}`, kind: 'step', where: 'Sage viga sellel sammul', text: now.error });
  else if (errors.length && now.step) hints.push({ key: `lesson-errors:${now.step.id}`, kind: 'step', where: 'Tunni tüüpviga', text: errors[0] });
  if (now.silent?.length) hints.push({ key: `silent:${now.step?.id || ''}`, kind: 'silent', where: 'Kui õpilane vaikib', text: now.silent[0] });
  return hints.filter((hint) => {
    const when = dismissed[hint.key];
    if (!when) return true;
    return hint.kind === 'talk' && at - when >= TALK_AGAIN_MS;
  });
}

// „Lisa kodutöösse” from a sheet mark: the learner corrects the form himself (the answer is not given away)
export const markHomeworkTask = (said) => `Paranda tunnis tehtud viga: „${String(said || '').replace(/\s+/g, ' ').trim().slice(0, 200)}”`;

/** Kiht 3 „Mis tehti”: each step with its state and minutes spent (the running one up to now). */
export function doneSteps(plan, clock) {
  const steps = plan?.steps || [];
  return steps.map((step, index) => {
    const running = clock?.started && !clock.done && index === clock.index;
    const spentMs = running ? clock.stepMs : step.spentMs || 0;
    const state = running ? 'now' : spentMs > 0 ? 'done' : clock?.started && (clock.done || index < clock.index) ? 'skipped' : 'ahead';
    return { id: step.id, label: step.label, minutes: step.minutes, spentMin: Math.round(spentMs / 60_000), state };
  });
}
