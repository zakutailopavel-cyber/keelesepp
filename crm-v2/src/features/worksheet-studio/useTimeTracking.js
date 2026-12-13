/* global setInterval, clearInterval, setTimeout, clearTimeout */
// Ajaarvestus in the learner's player (docs/AJAARVESTUS.md): the browser side of engine/timeLog.js.
//   - „Alusta” (or the first text she types) starts the clock; the log is kept with the answers (TIME_KEY);
//   - the clock runs only while the tab is visible and she was active in the last 2 minutes;
//   - paste and drop into a field of the sheet are stopped and counted („Kleepimine on välja lülitatud”);
//   - text that comes without keys is measured (a large text at once);
//   - every closed 10-second window is written into the answers, so the autosave stores it with them.
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  TIME_KEY, activity, blocked, clock, focusTask, input, isLog, snapshot, startLog, startTracker, tick, visibility, writtenText,
} from './engine/timeLog.js';

const FIELD = 'textarea, input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]), [contenteditable="true"]';
const isField = (target) => Boolean(target?.closest?.(FIELD));
const blockOf = (target) => target?.closest?.('[data-block]')?.dataset?.block || '';
const lengthOf = (el) => String(el?.value ?? el?.textContent ?? '').length;
const NOTE_MS = 4000;

// enabled: a learner's own sheet with a written task, not submitted. setMeta(key, value) stores a bookkeeping value with
// the answers (no exam clock start, no „answered”). canvasRef: the sheet's element. doc: the sheet (the text already
// written in its written tasks when the clock starts is remembered as „written before”, docs/AJAARVESTUS.md).
export function useTimeTracking({ enabled, answers, setMeta, canvasRef, doc }) {
  const stored = isLog(answers?.[TIME_KEY]) ? answers[TIME_KEY] : null;
  const started = Boolean(stored);
  const state = useRef(null);
  const [view, setView] = useState(null);
  const [pasteNote, setPasteNote] = useState(false);
  const noteTimer = useRef(null);
  const setMetaRef = useRef(setMeta);
  useEffect(() => { setMetaRef.current = setMeta; }, [setMeta]);
  // the answers as React has them: inside the input listener this is the text before the keystroke being handled
  const answersRef = useRef(answers);
  const docRef = useRef(doc);
  useEffect(() => { answersRef.current = answers; docRef.current = doc; }, [answers, doc]);

  // keep the stored log in step with the tracker (only when something new was closed)
  const flush = useCallback(() => {
    const s = state.current;
    if (!s || !s.dirty) return;
    state.current = { ...s, dirty: false };
    const log = snapshot(s);
    // never set state inside a DOM listener: it would run before React's onChange and reset the field
    setTimeout(() => setMetaRef.current(TIME_KEY, log), 0);
  }, []);

  const start = useCallback(() => {
    if (state.current) return;
    const now = Date.now();
    const log = startLog(now, writtenText(docRef.current, answersRef.current));
    state.current = startTracker(log, now);
    setTimeout(() => { setMetaRef.current(TIME_KEY, log); setView(clock(state.current, now)); }, 0);
  }, []);

  // a log stored earlier (a reload, another day): go on counting from it
  useEffect(() => {
    if (!enabled || !stored || state.current) return;
    const now = Date.now();
    state.current = startTracker(stored, now);
    setView(clock(state.current, now));
  }, [enabled, stored]);

  // paste / drop / typing in the sheet — listened to from the moment the sheet opens (the first text starts the clock)
  useEffect(() => {
    const root = canvasRef.current;
    if (!enabled || !root) return undefined;
    const lengths = new WeakMap();
    let keyed = false;
    const stop = (event) => {
      if (!isField(event.target)) return;
      event.preventDefault();
      if (!state.current) start();
      state.current = blocked(state.current, Date.now());
      flush();
      setTimeout(() => setPasteNote(true), 0);
      clearTimeout(noteTimer.current);
      noteTimer.current = setTimeout(() => setPasteNote(false), NOTE_MS);
    };
    const beforeInput = (event) => {
      if (/^insertFrom(Paste|Drop|Yank)/.test(event.inputType || '')) stop(event);
    };
    const onKey = () => { keyed = true; };
    const onFocus = (event) => {
      if (isField(event.target)) lengths.set(event.target, lengthOf(event.target));
      if (state.current) state.current = focusTask(state.current, blockOf(event.target));
    };
    const onInput = (event) => {
      const el = event.target;
      if (!isField(el)) return;
      const now = Date.now();
      const length = lengthOf(el);
      const known = lengths.has(el);
      const before = known ? lengths.get(el) : length;
      lengths.set(el, length);
      const type = event.inputType || '';
      // how much the field grew: a phone keyboard reports the whole word in `data` on every composition step
      const inserted = type && !type.startsWith('insert') ? 0
        : known ? Math.max(0, length - before) : String(event.data || '').length;
      if (!state.current) start();
      state.current = input(state.current, now, { inserted, keyed, blockId: blockOf(el) });
      keyed = false;
      flush();
    };
    root.addEventListener('paste', stop, true);
    root.addEventListener('drop', stop, true);
    root.addEventListener('beforeinput', beforeInput, true);
    root.addEventListener('keydown', onKey, true);
    root.addEventListener('focusin', onFocus, true);
    root.addEventListener('input', onInput, true);
    return () => {
      root.removeEventListener('paste', stop, true);
      root.removeEventListener('drop', stop, true);
      root.removeEventListener('beforeinput', beforeInput, true);
      root.removeEventListener('keydown', onKey, true);
      root.removeEventListener('focusin', onFocus, true);
      root.removeEventListener('input', onInput, true);
      clearTimeout(noteTimer.current);
    };
  }, [enabled, canvasRef, start, flush]);

  // the clock: activity anywhere on the page, the tab's visibility, one tick a second
  useEffect(() => {
    if (!enabled || !started) return undefined;
    let lastMove = 0;
    const active = () => { if (state.current) state.current = activity(state.current, Date.now()); };
    const move = () => { const now = Date.now(); if (now - lastMove > 1000) { lastMove = now; active(); } };
    const seen = () => {
      if (!state.current) return;
      state.current = visibility(state.current, Date.now(), document.visibilityState !== 'hidden');
      flush();
    };
    const events = ['keydown', 'pointerdown', 'wheel', 'touchstart', 'scroll'];
    events.forEach((name) => window.addEventListener(name, active, { capture: true, passive: true }));
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('visibilitychange', seen);
    window.addEventListener('pagehide', flush);
    const timer = setInterval(() => {
      if (!state.current) return;
      const now = Date.now();
      state.current = tick(state.current, now);
      flush();
      setView(clock(state.current, now));
    }, 1000);
    return () => {
      events.forEach((name) => window.removeEventListener(name, active, { capture: true }));
      window.removeEventListener('pointermove', move);
      document.removeEventListener('visibilitychange', seen);
      window.removeEventListener('pagehide', flush);
      clearInterval(timer);
    };
  }, [enabled, started, flush]);

  // the answers with the log as it is this second (Salvesta, Esita)
  const withLog = useCallback((current) => (enabled && state.current ? { ...current, [TIME_KEY]: snapshot(state.current) } : current), [enabled]);

  return { started, start, clock: view, pasteNote, withLog };
}
