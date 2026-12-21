// The teacher's layered live lesson (owner OK on the mockup 2026-12-20, printimiseks/live-abiline-makett): Kiht 1
// „Tund” shows only what the lesson needs now — the step („Praegu”), the learner's live text, „Abiline” (one hint at a
// time) and the talk share; Kiht 2 „⋯ Rohkem” holds every other tool; Kiht 3 „Lõpeta tund” is one screen. Pure helpers:
// nothing is read or written here.
import { TALK_LOW } from './talkMeter.js';
import { correctedSentence, lineTokens } from './liveSpeech.js';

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
    // 'monologue': a speaking step of a sheet plan (sheetLessonPlan.js) — Abiline's live hints wait for the monologue's end
    kind: own.kind || '',
    error: own.error || '',
    following,
    followingDo: (following && (details?.[following.id]?.do || defaultFlowFor(following)?.do)) || '',
    stepMs,
    plannedMs,
    progress: plannedMs ? Math.min(1, stepMs / plannedMs) : 0,
    over: Boolean(clock?.over),
  };
}

// ── „Abiline” from the learner's live speech (owner 2026-12-20: „Abiline пусть берёт ошибки из живой речи”) ──
// The Mac's live lines carry possible errors (speech recognition + a correction model, so never certain). They are
// grouped by error type — the same topics as „Tunni analüüs” (tools/lesson-transcriber errorTopics): a type the learner
// repeats is worth a hint, a single slip is not urgent. Nothing is saved here and nothing goes to homework by itself.
const CASE_END = /(sse|kku|st|lt|le|ks|ga|ni|na|ta|s|l)$/;
const VERB_END = /(ma|da|ta|n|b|d|me|te|vad|sin|sid|si|s)$/;
const INFINITIVE = /(ma|da|ta|a)$/;
const PLACE_END = /(sse|st|lt|le|s|l)$/;
const lowWord = (w) => String(w || '').toLowerCase().replace(/[^\p{L}-]/gu, '');
export const SPEECH_TOPICS = Object.freeze({
  order: { label: 'sõnajärg', move: 'Ära katkesta. Pärast küsi sama mõte uuesti: „Ütle see lause veel kord, verb teisele kohale.”' },
  cases: { label: 'kääne', move: 'Ära katkesta. Pärast küsi küsimus, mis vajab sama vormi (kuhu? kus? kust? kellega?), ja lase õpilasel ise parandada.' },
  verb: { label: 'verbi vorm', move: 'Ära katkesta. Pärast küsi küsimus samas ajas („Mida sa eile tegid?”) ja kuula, kas vorm tuleb õigesti.' },
  form: { label: 'sõna vorm', move: 'Ära katkesta. Pärast korda õiget vormi ühe lausega ja lase õpilasel see oma lauses ütelda.' },
  missing: { label: 'sõna puudu', move: 'Ära katkesta. Pärast küsi: „Mis sõna sellest lausest puudu jäi?”' },
  extra: { label: 'liigne sõna', move: 'Ära katkesta. Pärast loe lause ette ja küsi: „Mis sõna on siin liiast?”' },
  vocab: { label: 'sõnavalik', move: 'Ära katkesta. Pärast anna õige sõna ja küsi, et õpilane kasutaks seda oma lauses.' },
});

// During a monologue (a „Monoloog n” step of a speaking plan, sheetLessonPlan.js) the learner is not interrupted and the
// lesson has no „same tense” question to ask: the error is noted and comes back after the monologue (the counter-question
// and the 3 errors of „Tagasiside”).
export const MONOLOGUE_MOVES = Object.freeze({
  order: 'Ära katkesta monoloogi. Märgi lause üles; pärast palu see uuesti öelda, verb teisele kohale (Näiteks / Seega + verb).',
  cases: 'Ära katkesta monoloogi. Märgi vorm üles; vastuküsimuses kasuta sama sõna, et õpilane ütleks selle uuesti.',
  verb: 'Ära katkesta monoloogi. Märgi vorm üles; pärast vastuküsimust palu sama mõte uuesti öelda ja kuula, kas verb tuleb õigesti.',
  form: 'Ära katkesta monoloogi. Märgi vorm üles — tagasisides ütleb õpilane selle lause ise õigesti.',
  missing: 'Ära katkesta monoloogi. Märgi lause üles — tagasisides küsi: „Mis sõna sellest lausest puudu jäi?”',
  extra: 'Ära katkesta monoloogi. Märgi lause üles — tagasisides loe see ette ja küsi: „Mis sõna on siin liiast?”',
  vocab: 'Ära katkesta monoloogi. Märgi sõna üles — tagasisides anna õige sõna ja palu õpilasel see oma lauses öelda.',
});

/** The topic of one live error (kind from the Mac + the changed words) → a SPEECH_TOPICS key. */
export function speechTopic(error) {
  const kind = String(error?.kind || '');
  if (kind.includes('sõnajärg')) return 'order';
  if (kind.includes('sõna puudu') || (!error?.said && error?.fix)) return 'missing';
  if (kind.includes('liigne sõna') || (error?.said && !error?.fix)) return 'extra';
  if (kind.includes('sõnavara')) return 'vocab';
  const said = String(error?.said || '').split(' ').map(lowWord);
  const fix = String(error?.fix || '').split(' ').map(lowWord).filter(Boolean);
  const changed = fix.filter((x) => !said.includes(x) && said.some((w) => w && w.slice(0, 2) === x.slice(0, 2)));
  if (!changed.length) return 'form';
  const x = changed[0];
  const was = said.find((w) => w && w.slice(0, 2) === x.slice(0, 2)) || '';
  // ma- / da-infinitive (jooksma → joosta) before the case endings (-ta is both)
  if (INFINITIVE.test(x) && INFINITIVE.test(was)) return 'verb';
  // a place form said for another (poes → poodi, koolis → kooli): the short illative has no ending of its own
  if ((CASE_END.test(x) && x.length > 4) || (PLACE_END.test(was) && !VERB_END.test(x))) return 'cases';
  return VERB_END.test(x) ? 'verb' : 'form';
}

/**
 * The live lines' errors grouped by topic, most repeated first (then the newest). Lines still being checked are left
 * out; a topic heard only as „võib olla valesti kuuldud” (`unsure`) counts only when it came twice.
 * → [{ topic, label, move, count, unsure, line, error, examples: [{ said, fix, right }], lastSeq }]
 */
export function speechErrorGroups(lines = []) {
  const groups = new Map();
  (lines || []).forEach((line) => {
    if (!line || line.checking) return;
    lineTokens(line).forEach((token) => {
      const error = token.error;
      if (!error) return;
      const topic = speechTopic(error);
      const group = groups.get(topic) || { topic, ...SPEECH_TOPICS[topic], count: 0, sure: 0, examples: [], line: null, error: null, lastSeq: -1 };
      group.count += 1;
      if (!error.unsure) group.sure += 1;
      // the newest error is the one to show and act on
      if (line.seq >= group.lastSeq) { group.line = line; group.error = error; group.lastSeq = line.seq; }
      group.examples = [{ said: error.said, fix: error.fix || '', right: correctedSentence(line.text, error) }, ...group.examples].slice(0, 2);
      groups.set(topic, group);
    });
  });
  return [...groups.values()]
    .filter((group) => group.sure > 0 || group.count >= 2)
    .map(({ sure, ...group }) => ({ ...group, unsure: sure === 0 }))
    .sort((a, b) => b.count - a.count || b.lastSeq - a.lastSeq);
}

// a live hint the teacher moved past („Järgmine”) comes back only when the learner repeats the same type again and
// at least LIVE_AGAIN_MS have passed — the card never nags with what the teacher has already seen
export const LIVE_AGAIN_MS = 3 * 60_000;
// the words without the sentence's punctuation („poes,” → „poes”)
const bare = (words) => String(words || '').replace(/[.,!?;:…]+$/u, '').trim();
const liveHint = (group, monologue = false) => ({
  key: `live:${group.topic}:${group.count}`, pin: `live:${group.topic}`, kind: 'speech', source: 'speech', count: group.count,
  where: `võimalik viga${group.unsure ? ' · võib olla valesti kuuldud' : ''}`,
  title: `${group.count > 1 ? `${group.count}× ` : ''}${group.label}`,
  said: bare(group.error.said), fix: bare(group.error.fix), line: group.line, error: group.error, examples: group.examples,
  text: (monologue && MONOLOGUE_MOVES[group.topic]) || group.move,
});
function liveHidden(hint, dismissed, at) {
  return Object.entries(dismissed).some(([key, when]) => {
    if (!key.startsWith(`${hint.pin}:`)) return false;
    const count = Number(key.slice(hint.pin.length + 1)) || 0;
    return hint.count <= count || at - when < LIVE_AGAIN_MS;
  });
}

const TALK_AGAIN_MS = 10 * 60_000;

/**
 * „Abiline”: the hints of this moment, most concrete first — the teacher's own „Viga” marks on the sheet (newest
 * first, with the fix), error types the learner repeats in live speech (`live`: liveSpeech lines), tasks with wrong
 * answers, a single live-speech error, the learner talking little, the step's typical error, what to ask when the
 * learner is silent. `dismissed` { key: ms } hides a hint („Järgmine” / „Hiljem”); the talk hint comes back after
 * 10 min, a live one when the type repeats again (liveHidden).
 * → [{ key, pin?, kind: mark|speech|task|talk|step|silent, source?: sheet|speech, where, title?, said?, fix?, why?, text }]
 */
export function assistantHints({ today = { marks: [], tasks: [] }, now = {}, errors = [], talk = null, live = [], dismissed = {}, at = Date.now() } = {}) {
  const hints = [];
  [...(today.marks || [])].reverse().forEach((mark) => hints.push({
    key: `mark:${mark.key}`, kind: 'mark', source: 'sheet', where: `Lehel · ${mark.sheet}`, said: mark.said, fix: mark.corrected, why: mark.why,
    text: mark.corrected ? '' : 'Küsi õpilaselt, kuidas see õigesti on.',
  }));
  const monologue = now?.kind === 'monologue';
  const spoken = speechErrorGroups(live).map((group) => liveHint(group, monologue)).filter((hint) => !liveHidden(hint, dismissed, at));
  spoken.filter((hint) => hint.count > 1).forEach((hint) => hints.push(hint));
  (today.tasks || []).forEach((task) => hints.push({
    // a new wrong answer in the same task brings the hint back
    key: `task:${task.key}:${task.wrong}`, kind: 'task', source: 'sheet', where: `Lehel · ${task.num ? `ül. ${task.num}` : task.sheet}`,
    text: `${task.title || 'Ülesanne'}: ${task.wrong} ${task.wrong === 1 ? 'vale vastus' : 'valet vastust'}. Küsi, kuidas õpilane mõtles, ja lase tal ise parandada.`,
  }));
  spoken.filter((hint) => hint.count === 1).forEach((hint) => hints.push(hint));
  const share = talk?.recent?.share ?? null;
  if (share !== null && share < TALK_LOW) {
    hints.push({ key: 'talk', kind: 'talk', where: 'Kõneaeg', text: `Õpilane räägib vähe (${Math.round(share * 100)} % viimasel 10 minutil). Küsi avatud küsimus ja oota 5 sekundit.` });
  }
  if (now.error) hints.push({ key: `step-error:${now.step?.id || ''}`, kind: 'step', where: 'Sage viga sellel sammul', text: now.error });
  else if (errors.length && now.step) hints.push({ key: `lesson-errors:${now.step.id}`, kind: 'step', where: 'Tunni tüüpviga', text: errors[0] });
  if (now.silent?.length) hints.push({ key: `silent:${now.step?.id || ''}`, kind: 'silent', where: 'Kui õpilane vaikib', text: now.silent[0] });
  return hints.filter((hint) => {
    if (hint.kind === 'speech') return true;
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
