// Microphone (push-to-talk) and Liis' voice for the „Räägi” screens. Nothing here sends audio anywhere: the recording
// stays in the browser unless the Mac provider uploads it for its own turn (engine/macProvider.js).
import { useCallback, useEffect, useRef, useState } from 'react';
import { voiceKey } from '../content/voiceLines.js';
import { speakWithDevice } from '../engine/scriptedProvider.js';

// hold to talk: start() on press, stop() on release → { blob, seconds, url } (null when too short or no microphone)
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [denied, setDenied] = useState(false);
  const rec = useRef(null);
  const start = useCallback(async () => {
    if (rec.current) return;
    const Recorder = globalThis.MediaRecorder;
    if (!Recorder || !navigator.mediaDevices?.getUserMedia) { setDenied(true); return; }
    const slot = { chunks: [], at: Date.now(), stream: null, mr: null, done: null };
    rec.current = slot;
    setRecording(true);
    try {
      slot.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find((t) => Recorder.isTypeSupported?.(t)) || '';
      slot.mr = new Recorder(slot.stream, type ? { mimeType: type, audioBitsPerSecond: 48000 } : undefined);
      slot.mr.ondataavailable = (e) => { if (e.data?.size) slot.chunks.push(e.data); };
      slot.done = new Promise((resolve) => { slot.mr.onstop = resolve; });
      slot.mr.start();
      if (slot.cancelled) slot.mr.stop();
    } catch {
      setDenied(true);
      setRecording(false);
      rec.current = null;
    }
  }, []);
  const stop = useCallback(async () => {
    const slot = rec.current;
    rec.current = null;
    setRecording(false);
    if (!slot) return null;
    if (!slot.mr) { slot.cancelled = true; return null; }
    if (slot.mr.state !== 'inactive') slot.mr.stop();
    await slot.done;
    slot.stream?.getTracks().forEach((t) => t.stop());
    const seconds = (Date.now() - slot.at) / 1000;
    if (seconds < 0.4 || !slot.chunks.length) return null;
    const blob = new globalThis.Blob(slot.chunks, { type: slot.mr.mimeType || 'audio/webm' });
    return { blob, seconds: Math.round(seconds * 10) / 10, url: URL.createObjectURL(blob) };
  }, []);
  useEffect(() => () => { rec.current?.stream?.getTracks().forEach((t) => t.stop()); }, []);
  return { recording, denied, start, stop };
}

// the voice bank index (public/raagi/voice/index.json): which lines have a recording
let bankPromise = null;
export function loadVoiceBank(fetchJson = () => globalThis.fetch('/raagi/voice/index.json').then((r) => (r.ok ? r.json() : {}))) {
  bankPromise ||= fetchJson().catch(() => ({}));
  return bankPromise;
}

let current = null;
// say the lines one after another: the bank's recording, else the device's own Estonian voice, else nothing (the
// caption is always on screen). `rate` < 1 = „Aeglasemalt”. Resolves when done; a new call stops the old one.
export async function sayLines(lines = [], { rate = 1, onStart, onEnd } = {}) {
  const token = {};
  current?.audio?.pause();
  current = token;
  const bank = await loadVoiceBank();
  onStart?.();
  for (const line of lines.filter(Boolean)) {
    if (current !== token) break;
    const key = voiceKey(line);
    if (bank[key]) {
      await new Promise((resolve) => {
        const audio = new globalThis.Audio(`/raagi/voice/${key}.m4a`);
        token.audio = audio;
        audio.playbackRate = rate;
        audio.onended = resolve; audio.onerror = resolve;
        audio.play().catch(resolve);
      });
    } else {
      await speakWithDevice(line, { rate: rate * 0.95 });
    }
  }
  if (current === token) { current = null; onEnd?.(); }
}
export function stopSaying() { current?.audio?.pause(); current = null; globalThis.speechSynthesis?.cancel?.(); }

// a play button for a recorded blob URL or a remote URL
export function playUrl(url) {
  if (!url) return Promise.resolve();
  return new Promise((resolve) => {
    const audio = new globalThis.Audio(url);
    audio.onended = resolve; audio.onerror = resolve;
    audio.play().catch(resolve);
  });
}
