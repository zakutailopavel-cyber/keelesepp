// Microphone (push-to-talk) and Liis' voice for the „Räägi” screens. Nothing here sends audio anywhere: the recording
// stays in the browser unless the Mac provider uploads it for its own turn (engine/macProvider.js).
import { useCallback, useEffect, useRef, useState } from 'react';
import { voiceKey } from '../content/voiceLines.js';
import { speakWithDevice } from '../engine/scriptedProvider.js';
import { byteLevel, envelope, levelAt } from './liis/liisState.js';

// ---- Liis' live signals (docs/RAAGI_APP.md „Elav Liis”) ----
// One small bus: { speaking } when her voice starts/stops, { voice } = 0..1 mouth level while it plays (null = no
// meter: the device voice or a clip that could not be decoded → the drawing uses a gentle generic mouth), { mic } =
// 0..1 while the learner records. Listeners get every message; Liis writes them into CSS variables, no re-render.
const signalListeners = new Set();
export function onLiisSignal(fn) { signalListeners.add(fn); return () => signalListeners.delete(fn); }
function signal(msg) { signalListeners.forEach((fn) => { try { fn(msg); } catch { /* a drawing must never break the call */ } }); }
let speakingNow = false;
export function isSpeaking() { return speakingNow; }
function setSpeaking(on) { if (speakingNow !== on) { speakingNow = on; signal({ speaking: on }); } }

// one shared AudioContext, made lazily. Only used to DECODE clips (works while suspended) and to read the microphone
// level; her voice itself plays through a plain <audio>, never through Web Audio.
let audioCtx = null;
function ctx() {
  if (audioCtx) return audioCtx;
  const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Ctx) return null;
  try { audioCtx = new Ctx(); } catch { audioCtx = null; }
  return audioCtx;
}
const envelopes = new Map();
// the clip's loudness curve (30 values per second), fetched + decoded once per URL; null when it cannot be read
export function voiceEnvelope(url) {
  if (!envelopes.has(url)) {
    const c = ctx();
    envelopes.set(url, !c ? Promise.resolve(null) : globalThis.fetch(url)
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .then((buf) => (buf ? new Promise((resolve, reject) => { const p = c.decodeAudioData(buf, resolve, reject); if (p?.then) p.then(resolve, reject); }) : null))
      .then((audio) => (audio ? envelope(audio.getChannelData(0), audio.sampleRate) : null))
      .catch(() => null));
  }
  return envelopes.get(url);
}
// play an <audio> and, while it plays, send the mouth level from its envelope: one rAF loop, only during playback.
// The sound starts at once; until the envelope is decoded (first time a clip plays) the mouth uses the generic rhythm.
function playMetered(audio, url) {
  let env = null;
  let raf = 0;
  let last;
  let over = false;
  voiceEnvelope(url).then((e) => { env = e; });
  const tick = () => {
    const v = env ? levelAt(env, audio.currentTime) : null;
    if (v !== last) { last = v; signal({ voice: v }); }
    raf = globalThis.requestAnimationFrame(tick);
  };
  return new Promise((resolve) => {
    const done = () => {
      if (over) return;
      over = true;
      globalThis.cancelAnimationFrame?.(raf);
      signal({ voice: 0 });
      resolve();
    };
    audio.onended = done; audio.onerror = done; audio.onpause = done;
    audio.play().then(() => { if (!over) { if (globalThis.requestAnimationFrame) tick(); else signal({ voice: null }); } }).catch(done);
  });
}

// the microphone level for Liis' listening ring: an AnalyserNode on the stream (never connected to the speakers),
// read in one rAF loop while recording. Returns stop(). When the context cannot run, the ring pulses on its own.
function micMeter(stream) {
  const c = ctx();
  if (!c || !stream) { signal({ mic: null }); return () => {}; }
  try {
    if (c.state !== 'running') c.resume?.();
    const src = c.createMediaStreamSource(stream);
    const an = c.createAnalyser();
    an.fftSize = 256;
    src.connect(an);
    const bytes = new Uint8Array(an.fftSize);
    let raf = 0;
    let frame = 0;
    let last = -1;
    const tick = () => {
      frame += 1;
      if (frame % 2 === 0) { // 30 per second is plenty for a ring
        an.getByteTimeDomainData(bytes);
        const v = Math.round(byteLevel(bytes) * 20) / 20;
        if (v !== last) { last = v; signal({ mic: v }); }
      }
      raf = globalThis.requestAnimationFrame(tick);
    };
    tick();
    // stop: let go of the stream and put the context back to sleep (decoding clips works while it sleeps)
    return () => { globalThis.cancelAnimationFrame(raf); try { src.disconnect(); c.suspend?.(); } catch { /* already gone */ } signal({ mic: 0 }); };
  } catch {
    signal({ mic: null });
    return () => {};
  }
}

// hold to talk: start() on press, stop() on release → { blob, seconds, url } (null when too short or no microphone)
export function useRecorder() {
  const [recording, setRecording] = useState(false);
  const [denied, setDenied] = useState(false);
  const rec = useRef(null);
  const start = useCallback(async () => {
    if (rec.current) return;
    const Recorder = globalThis.MediaRecorder;
    if (!Recorder || !navigator.mediaDevices?.getUserMedia) { setDenied(true); return; }
    // wake the shared audio context inside the press itself (iPhone allows it only in a gesture): the mic ring needs it
    try { ctx()?.resume?.(); } catch { /* the ring then pulses on its own */ }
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
      slot.meter = micMeter(slot.stream);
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
    slot.meter?.();
    if (slot.mr.state !== 'inactive') slot.mr.stop();
    await slot.done;
    slot.stream?.getTracks().forEach((t) => t.stop());
    const seconds = (Date.now() - slot.at) / 1000;
    if (seconds < 0.4 || !slot.chunks.length) return null;
    const blob = new globalThis.Blob(slot.chunks, { type: slot.mr.mimeType || 'audio/webm' });
    return { blob, seconds: Math.round(seconds * 10) / 10, url: URL.createObjectURL(blob) };
  }, []);
  useEffect(() => () => { rec.current?.meter?.(); rec.current?.stream?.getTracks().forEach((t) => t.stop()); }, []);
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
  lines.filter(Boolean).forEach((l) => { if (bank[voiceKey(l)]) voiceEnvelope(`/raagi/voice/${voiceKey(l)}.m4a`); });
  onStart?.();
  setSpeaking(true);
  for (const line of lines.filter(Boolean)) {
    if (current !== token) break;
    const key = voiceKey(line);
    if (bank[key]) {
      const url = `/raagi/voice/${key}.m4a`;
      const audio = new globalThis.Audio(url);
      token.audio = audio;
      audio.playbackRate = rate;
      await playMetered(audio, url);
    } else {
      signal({ voice: null });
      await speakWithDevice(line, { rate: rate * 0.95 });
    }
  }
  if (current === token) { current = null; setSpeaking(false); onEnd?.(); }
}
export function stopSaying() { current?.audio?.pause(); current = null; globalThis.speechSynthesis?.cancel?.(); setSpeaking(false); }

// a play button for a recorded blob URL or a remote URL. `voice: true` = it is Liis talking (the Mac's spoken reply):
// her mouth moves with it; the learner's own recording does not move her mouth.
export async function playUrl(url, { voice = false } = {}) {
  if (!url) return;
  const audio = new globalThis.Audio(url);
  if (!voice) {
    await new Promise((resolve) => { audio.onended = resolve; audio.onerror = resolve; audio.play().catch(resolve); });
    return;
  }
  setSpeaking(true);
  await playMetered(audio, url);
  setSpeaking(false);
}
