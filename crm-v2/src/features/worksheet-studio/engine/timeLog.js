// Ajaarvestus (owner's mockup approved 2026-12-10, docs/AJAARVESTUS.md): how long and how independently a learner wrote
// the written tasks of a homework sheet. Pure functions only — the player (useTimeTracking.js) feeds them browser
// events, the teacher's review (homework/TimeReport.jsx) reads the result.
//
// Where it lives: one bookkeeping value in the learner's answers under TIME_KEY („sheet:$time”). The item starts with
// `$`, so metaKeys.isMetaKey() keeps it out of scoring, progress and „answered” — and the learner may already write her
// answers (firestore.rules worksheetAssignments: 'answers'), so no rule or function changes.
//
// What is kept: counters and one compact string of 10-second windows, never every keystroke. A window is
// „i,a,b,f” — i = window number since „Alusta”, a = active seconds in it (0–10), b = index of the task in `t`
// (-1 none), f = flags: p = paste/drop blocked, j = a large text appeared at once, h = the page was left.

import { BLOCKS, numberTasks } from './registry.js';
import { isMetaKey } from './metaKeys.js';

export const TIME_KEY = 'sheet:$time';
export const WINDOW_MS = 10_000;
// no key, click, scroll or touch for 2 minutes = a pause (the clock stops until the next activity)
export const IDLE_MS = 120_000;
// a „large text at once”: more than 40 characters within 2 seconds, not typed key by key
export const JUMP_CHARS = 40;
export const JUMP_MS = 2_000;
// a gap longer than this between two windows starts a new sitting (the learner closed the sheet and came back later)
export const SESSION_GAP_MS = 30 * 60_000;
// a tick far behind the previous one (the laptop slept, the tab was frozen) adds nothing
export const MAX_TICK_MS = 5_000;
// ~4 h of work; later windows only count (the stored string stays under ~25 kB)
export const MAX_WINDOWS = 1500;
// faster than this, a text is not written by hand while thinking
export const FAST_WPM = 30;

export const WRITING_TYPES = new Set(['writing', 'guidedletter', 'examwriting', 'email']);

const num = (value) => (Number.isFinite(Number(value)) ? Number(value) : 0);
const minutesOf = (value) => (Number(value) > 0 ? Number(value) : 0);

// ---- the sheet ----

export const hasWritingTask = (doc) => (doc?.blocks || []).some((b) => WRITING_TYPES.has(b.type));

// the numbered tasks of the sheet: { id, num, title, writing, minutes } (minutes = the block's suggested time, 0 = none)
export function sheetTasks(doc) {
  const blocks = doc?.blocks || [];
  const nums = numberTasks(blocks);
  return blocks.filter((b) => BLOCKS[b.type]?.task).map((b) => ({
    id: b.id,
    num: nums[b.id],
    title: String(b.data?.title || BLOCKS[b.type]?.label || b.type).replace(/[.:]\s*$/, ''),
    writing: WRITING_TYPES.has(b.type),
    minutes: minutesOf(b.data?.minutes),
  }));
}

// the sheet's suggested time in minutes: the sheet's own, else the sum of the tasks' (0 = none)
export function suggestedMinutes(doc) {
  const own = minutesOf(doc?.meta?.minutes);
  if (own) return own;
  return sheetTasks(doc).reduce((sum, t) => sum + t.minutes, 0);
}

export const wordCount = (text) => {
  const clean = String(text || '').trim();
  return clean ? clean.split(/\s+/).length : 0;
};

// the learner's text in one task: every string answer of the block, bookkeeping keys left out
export function taskText(answers, blockId) {
  return Object.entries(answers || {})
    .filter(([key, value]) => key.startsWith(`${blockId}:`) && !isMetaKey(key) && !key.endsWith(':error') && typeof value === 'string' && !value.startsWith('blob:'))
    .map(([, value]) => value)
    .join(' ');
}

// ---- the stored log ----

// `before` = the text already in the written tasks when the clock starts (an older sheet she had begun): kept as
// `pre` so the report neither checks it nor counts it in the speed
export function startLog(now, before = null) {
  const log = { v: 1, startedAt: now, lastAt: now, t: [], w: '', leaves: 0, leaveSec: 0, pastes: 0, jumps: 0, typed: 0, jumped: 0 };
  const words = Math.max(0, Math.round(num(before?.words)));
  const chars = Math.max(0, Math.round(num(before?.chars)));
  return words || chars ? { ...log, pre: { words, chars } } : log;
}

// the text of the sheet's written tasks as it is now: words and characters (spaces left out, as in the report)
export function writtenText(doc, answers) {
  return sheetTasks(doc).filter((t) => t.writing).reduce((sum, t) => {
    const text = taskText(answers, t.id);
    return { words: sum.words + wordCount(text), chars: sum.chars + text.replace(/\s+/g, '').length };
  }, { words: 0, chars: 0 });
}

export const isLog = (value) => Boolean(value && typeof value === 'object' && value.v === 1 && num(value.startedAt) > 0);

export function parseWindows(text) {
  return String(text || '').split(' ').filter(Boolean).map((part) => {
    const [i, a, b, f = ''] = part.split(',');
    return { i: num(i), a: Math.max(0, Math.min(10, num(a))), b: Number.isInteger(Number(b)) ? Number(b) : -1, f };
  }).filter((w) => w.i >= 0).sort((x, y) => x.i - y.i);
}

const encodeWindow = (w) => `${w.i},${Math.round(w.a)},${w.b},${w.f || ''}`;

// ---- the live tracker (the player keeps one in a ref) ----

// totals per task from the stored windows, so a reload goes on counting from where she was
function totalsOf(log) {
  const perTask = {};
  let total = 0;
  for (const w of parseWindows(log.w)) {
    total += w.a;
    const id = log.t?.[w.b];
    if (id) perTask[id] = (perTask[id] || 0) + w.a;
  }
  return { total: total * 1000, perTask: Object.fromEntries(Object.entries(perTask).map(([k, v]) => [k, v * 1000])) };
}

export function startTracker(log, now) {
  const totals = totalsOf(log);
  return {
    log: { ...log, t: [...(log.t || [])] },
    open: null,
    lastTick: now,
    lastActivity: now,
    visible: true,
    hiddenAt: 0,
    burst: { at: 0, chars: 0, flagged: false },
    lastBlockedAt: 0,
    blockId: '',
    total: totals.total,
    perTask: totals.perTask,
    dirty: false,
  };
}

const windowIndex = (state, now) => Math.max(0, Math.floor((now - state.log.startedAt) / WINDOW_MS));

// [log, index of the task in log.t] — a task seen for the first time is added (to a copy of the log)
function withTask(log, blockId) {
  if (!blockId) return [log, -1];
  const at = log.t.indexOf(blockId);
  if (at >= 0) return [log, at];
  return [{ ...log, t: [...log.t, blockId] }, log.t.length];
}

// closes the open window when `now` is in a later one; returns the state with an open window for `now`
function windowAt(state, now) {
  const i = windowIndex(state, now);
  let next = state;
  if (state.open && state.open.i !== i) next = closeWindow(state);
  if (next.open) return next;
  const [log, b] = withTask(next.log, next.blockId);
  return { ...next, log, open: { i, a: 0, b, f: '' } };
}

function closeWindow(state) {
  const w = state.open;
  if (!w) return state;
  const keep = w.a > 0 || w.f;
  const count = state.log.w ? state.log.w.split(' ').length : 0;
  const log = keep && count < MAX_WINDOWS
    ? { ...state.log, w: state.log.w ? `${state.log.w} ${encodeWindow(w)}` : encodeWindow(w), lastAt: state.log.startedAt + (w.i + 1) * WINDOW_MS }
    : state.log;
  return { ...state, log, open: null, dirty: state.dirty || Boolean(keep) };
}

const flag = (open, letter) => (open.f.includes(letter) ? open : { ...open, f: open.f + letter });

export const isActive = (state, now) => state.visible && now - state.lastActivity < IDLE_MS;

// once a second: the active time since the last tick goes to the current window and task
export function tick(state, now) {
  const dt = Math.max(0, Math.min(now - state.lastTick, MAX_TICK_MS));
  if (!isActive(state, now) || !dt) {
    // a window that ended while she was idle is closed (stored) as soon as its time is over
    const closed = state.open && state.open.i !== windowIndex(state, now) ? closeWindow(state) : state;
    return { ...closed, lastTick: now };
  }
  // the second that just ended belongs to the window it started in
  const next = windowAt(state, now - 1);
  // the window keeps the task she worked on last in it
  const [log, b] = next.blockId ? withTask(next.log, next.blockId) : [next.log, next.open.b];
  const open = { ...next.open, a: Math.min(10, next.open.a + dt / 1000), b };
  const perTask = next.blockId ? { ...next.perTask, [next.blockId]: (next.perTask[next.blockId] || 0) + dt } : next.perTask;
  return { ...next, log, open, lastTick: now, total: next.total + dt, perTask };
}

// a key, click, scroll or touch: she is here
export const activity = (state, now) => (now - state.lastActivity < 1000 ? state : { ...state, lastActivity: now });

// focus moved to a task
export const focusTask = (state, blockId) => (blockId && blockId !== state.blockId ? { ...state, blockId } : state);

// Text came into a field. `inserted` = characters added, `keyed` = a key was pressed for it. Text that comes without
// keys (dictation, an extension, a drop that slipped through) adds up within 2 seconds; over 40 characters is a „large
// text at once” — counted once per burst, its characters are `jumped`, not `typed`.
export function input(state, now, { inserted = 0, keyed = false, blockId = '' } = {}) {
  let next = activity(focusTask(state, blockId), now);
  next = { ...next, lastActivity: now };
  const chars = Math.max(0, Math.round(num(inserted)));
  if (!chars) return next;
  // every change of the counters is stored with the text (dirty), so closing the sheet never leaves the text without them
  next = { ...next, dirty: true };
  if (keyed) return { ...next, log: { ...next.log, typed: next.log.typed + chars }, burst: { at: 0, chars: 0, flagged: false } };
  const same = next.burst.at && now - next.burst.at < JUMP_MS;
  const burst = same ? { ...next.burst, chars: next.burst.chars + chars } : { at: now, chars, flagged: false };
  if (burst.chars > JUMP_CHARS && !burst.flagged) {
    const before = burst.chars - chars; // counted as typed while the burst was small
    next = windowAt(next, now);
    return {
      ...next,
      open: flag(next.open, 'j'),
      burst: { ...burst, flagged: true },
      log: { ...next.log, jumps: next.log.jumps + 1, jumped: next.log.jumped + burst.chars, typed: Math.max(0, next.log.typed - before) },
      dirty: true,
    };
  }
  if (burst.flagged) return { ...next, burst, log: { ...next.log, jumped: next.log.jumped + chars } };
  return { ...next, burst, log: { ...next.log, typed: next.log.typed + chars } };
}

// a paste or drop into a field was stopped (one gesture can fire paste + beforeinput: counted once)
export function blocked(state, now) {
  if (now - state.lastBlockedAt < 500) return state;
  const next = windowAt(activity(state, now), now);
  return { ...next, open: flag(next.open, 'p'), log: { ...next.log, pastes: next.log.pastes + 1 }, lastBlockedAt: now, dirty: true };
}

// the tab was hidden or shown again; time away counts as a leave (a very long one only up to a sitting gap)
export function visibility(state, now, visible) {
  if (visible === state.visible) return state;
  if (!visible) {
    const next = windowAt(state, now);
    return { ...next, open: flag(next.open, 'h'), visible: false, hiddenAt: now, log: { ...next.log, leaves: next.log.leaves + 1 }, dirty: true };
  }
  const away = state.hiddenAt ? Math.min(now - state.hiddenAt, SESSION_GAP_MS) : 0;
  return { ...state, visible: true, hiddenAt: 0, lastActivity: now, lastTick: now, log: { ...state.log, leaveSec: state.log.leaveSec + Math.round(away / 1000) } };
}

// the log as it is now (the open window included) — what is saved with the answers
export function snapshot(state) {
  const w = state.open;
  if (!w || !(w.a > 0 || w.f)) return state.log;
  const enc = encodeWindow(w);
  return { ...state.log, w: state.log.w ? `${state.log.w} ${enc}` : enc, lastAt: Math.max(state.log.lastAt, state.lastTick) };
}

// what the learner's clock shows: seconds in total and in the current task, and whether the clock stands
export function clock(state, now) {
  return {
    total: Math.floor(state.total / 1000),
    task: state.blockId ? Math.floor((state.perTask[state.blockId] || 0) / 1000) : 0,
    blockId: state.blockId,
    paused: !isActive(state, now),
  };
}

// ---- the teacher's report ----

const round1 = (n) => Math.round(n * 10) / 10;

// sittings: windows split where the gap is longer than SESSION_GAP_MS
function sittings(windows) {
  const gapSlots = SESSION_GAP_MS / WINDOW_MS;
  const out = [];
  for (const w of windows) {
    const last = out[out.length - 1];
    if (last && w.i - last[last.length - 1].i <= gapSlots) last.push(w);
    else out.push([w]);
  }
  return out;
}

// the time line: slots of 10 s, „write” / „pause” / „jump”, merged; a new sitting is joined by a short pause
function timeline(groups) {
  const slots = [];
  groups.forEach((group, index) => {
    if (index) for (let n = 0; n < 6; n += 1) slots.push('pause');
    const byIndex = new Map(group.map((w) => [w.i, w]));
    for (let i = group[0].i; i <= group[group.length - 1].i; i += 1) {
      const w = byIndex.get(i);
      slots.push(w?.f.includes('j') ? 'jump' : w && w.a >= 3 ? 'write' : 'pause');
    }
  });
  const segments = [];
  for (const kind of slots) {
    const last = segments[segments.length - 1];
    if (last && last.kind === kind) last.slots += 1;
    else segments.push({ kind, slots: 1 });
  }
  const all = slots.length || 1;
  return segments.map((s) => ({ kind: s.kind, share: round1((s.slots / all) * 100) }));
}

// null when the sheet has no log. Minutes are rounded; `verdict.ok` = nothing to check.
export function timeReport(doc, answers = {}) {
  const log = answers?.[TIME_KEY];
  if (!isLog(log)) return null;
  const windows = parseWindows(log.w);
  const groups = sittings(windows);
  const activeSec = windows.reduce((sum, w) => sum + w.a, 0);
  const spanSec = groups.reduce((sum, g) => sum + (g[g.length - 1].i - g[0].i + 1) * 10, 0);
  const pauseSec = Math.max(0, spanSec - activeSec);
  const perTask = {};
  for (const w of windows) {
    const id = log.t?.[w.b];
    if (id) perTask[id] = (perTask[id] || 0) + w.a;
  }
  const tasks = sheetTasks(doc);
  const writing = tasks.filter((t) => t.writing).map((t) => {
    const text = taskText(answers, t.id);
    return { ...t, sec: perTask[t.id] || 0, min: Math.round((perTask[t.id] || 0) / 60), words: wordCount(text), chars: text.replace(/\s+/g, '').length };
  });
  const writingIds = new Set(writing.map((t) => t.id));
  const otherSec = Object.entries(perTask).filter(([id]) => !writingIds.has(id)).reduce((sum, [, s]) => sum + s, 0);
  const words = writing.reduce((sum, t) => sum + t.words, 0);
  // text written before the clock started (an older sheet): neither checked nor counted in the speed
  const preWords = Math.max(0, num(log.pre?.words));
  const preChars = Math.max(0, num(log.pre?.chars));
  const newWords = Math.max(0, words - preWords);
  const writingSec = writing.reduce((sum, t) => sum + t.sec, 0);
  const wpm = writingSec >= 60 && newWords ? round1(newWords / (writingSec / 60)) : null;
  const textChars = writing.reduce((sum, t) => sum + t.chars, 0);
  // characters of the final text that no tracked typing or jump explains (written elsewhere and brought in)
  const untracked = Math.max(0, textChars - preChars - (num(log.typed) + num(log.jumped)));

  const checks = [];
  if (num(log.jumps)) checks.push(`suur tekst ilmus korraga ${log.jumps} ${log.jumps === 1 ? 'kord' : 'korda'}`);
  if (num(log.pastes)) checks.push(`proovis kleepida ${log.pastes} ${log.pastes === 1 ? 'kord' : 'korda'} (kleepimine oli välja lülitatud)`);
  if (untracked > JUMP_CHARS) checks.push(`${untracked} märki teksti tekkis väljaspool ajaarvestust`);
  if (wpm && wpm > FAST_WPM) checks.push(`kiirus ${String(wpm).replace('.', ',')} sõna/min on käsitsi kirjutamiseks liiga suur`);
  const verdict = !words
    ? { ok: true, empty: true, text: 'Kirjalikku teksti ei ole.' }
    : checks.length
      ? { ok: false, text: `Kontrolli: ${checks.join('; ')}.` }
      : { ok: true, text: 'Tekst tekkis järk-järgult, kleepimist ei olnud — töö on tõenäoliselt iseseisev.' };

  return {
    activeMin: Math.round(activeSec / 60),
    pauseMin: Math.round(pauseSec / 60),
    sittings: groups.length,
    writing,
    otherMin: Math.round(otherSec / 60),
    words,
    preWords,
    wpm,
    pastes: num(log.pastes),
    jumps: num(log.jumps),
    leaves: num(log.leaves),
    leaveMin: Math.round(num(log.leaveSec) / 60),
    untracked,
    startedAt: num(log.startedAt),
    segments: windows.length ? timeline(groups) : [],
    verdict,
  };
}

// which written task the clock is on: { n: 2, of: 2 } — the clock and the thin top bar show the same number
export function clockPlace(clock, tasks) {
  const writing = tasks.filter((t) => t.writing);
  const n = clock ? writing.findIndex((t) => t.id === clock.blockId) : -1;
  return n >= 0 ? { n: n + 1, of: writing.length } : null;
}
