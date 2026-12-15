// „Salvesta tund klassis” (owner 2026-12-11): the state of the one classroom recording of this browser tab. Tiny and
// without dependencies, so the app shell can show the „Salvestan klassis” pill on every page without loading the
// recorder (classroomRecorder.js writes here; the lesson card and the pill read it).
/* global setInterval, clearInterval */
import { useEffect, useState, useSyncExternalStore } from 'react';

export const clock = (ms) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

export const IDLE = Object.freeze({
  status: 'idle', // idle | starting | recording | stopping
  mode: 'classroom', // classroom (one room microphone) | meet (own microphone + the Meet tab's sound, owner 2026-12-15)
  levels: null, // meet: { teacher, student } loudness 0–1 while recording
  studentQuiet: false, // meet: no sound from the Meet tab for a while
  recordingId: '',
  studentId: '',
  studentName: '',
  occurrenceId: '',
  t0: 0,
  pending: 0,
  awake: null, // true: the screen is kept on (Wake Lock); false: not supported or refused → „hoia ekraan sees”
  error: '',
  doneOccurrenceId: '', // the lesson whose recording was just finished („Salvestatud”)
});

export function createRecordingState(initial = IDLE) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    set(patch) {
      state = { ...state, ...patch };
      listeners.forEach((listener) => listener(state));
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export const classroomRecordingState = createRecordingState();

export function useClassroomRecording(store = classroomRecordingState) {
  return useSyncExternalStore(store.subscribe, store.get, store.get);
}

// the running time of the recording, ticking once a second while it records
export function useElapsed(t0, running) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!running) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [running, t0]);
  return running && t0 ? Math.max(0, now - t0) : 0;
}
