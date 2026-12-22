// Liis' state machine (docs/RAAGI_APP.md „Elav Liis”): which pose / face / sign the drawn tutor shows for what the app
// is doing. Pure functions only — the component (Liis.jsx) renders the result as data-attributes and CSS does the
// motion (transforms + opacity). Nothing here touches the DOM, audio or timers.

// what the app can tell Liis
//   speaking  — her voice is playing (media.js voice bus)
//   listening — the learner holds the microphone
//   thinking  — the answer is being judged (the Mac or the script)
//   reaction  — 'correct' | 'error' for REACTION_MS after a verdict (null otherwise)
//   done      — the session is over (she waves goodbye)
//   hello     — first seconds on the home screen (a small wave)
export const STATES = ['idle', 'speaking', 'listening', 'thinking', 'correct', 'error', 'goodbye', 'hello'];
export const REACTION_MS = 1600;
// how long the friendly „hmm” face is shown before she says the fix
export const ERROR_BEAT_MS = 650;

// verdict of a judged answer → reaction ('unclear' = she did not catch it: the same puzzled face as an error)
export function reactionFor(verdict) {
  if (verdict === 'ok') return 'correct';
  if (verdict === 'error' || verdict === 'unclear') return 'error';
  return null;
}

// priority: what the learner is doing right now wins; a reaction shows over her talking (she smiles while praising,
// frowns kindly while starting the fix); goodbye/hello over plain talk; idle when nothing happens.
export function liisState({ speaking = false, listening = false, thinking = false, reaction = null, done = false, hello = false } = {}) {
  if (listening) return 'listening';
  if (thinking) return 'thinking';
  if (reaction === 'correct' || reaction === 'error') return reaction;
  if (done) return 'goodbye';
  if (speaking) return 'speaking';
  if (hello) return 'hello';
  return 'idle';
}

const FACE = { idle: 'rest', speaking: 'talk', listening: 'listen', thinking: 'think', correct: 'smile', error: 'hmm', goodbye: 'smile', hello: 'smile' };
const SIGN = { thinking: 'dots', correct: 'check' };
const GESTURE = { correct: 'nod', listening: 'nod-slow', goodbye: 'wave', hello: 'wave', error: 'tilt' };

// the whole picture for one moment. `reduced` = prefers-reduced-motion: the same faces and signs (they carry meaning),
// but no breathing, tilt, nod, wave, blink or mouth flapping — a still drawing that changes expression.
export function liisView(input = {}, { reduced = false } = {}) {
  const state = liisState(input);
  const talking = Boolean(input.speaking) && state !== 'listening' && state !== 'thinking';
  return {
    state,
    face: talking && state !== 'correct' && state !== 'error' ? 'talk' : FACE[state],
    sign: SIGN[state] || null,
    gesture: reduced ? null : GESTURE[state] || null,
    motion: reduced ? 'still' : 'live',
    // the mouth follows the voice level only when moving is allowed; reduced → a still, half-open mouth while she talks
    liveMouth: talking && !reduced,
    blink: !reduced,
    ring: state === 'listening',
  };
}

// the voice / microphone level (0..1, or null = no meter: device voice, blocked audio) → mouth opening in 4 steps.
// Steps look like real mouth shapes and stop the mouth from trembling on every tiny change; a noise gate keeps it
// shut in the pauses between words.
export const MOUTH_STEPS = [0, 0.4, 0.7, 1];
export function mouthOpen(level) {
  if (level === null || level === undefined || Number.isNaN(level)) return null;
  if (level < 0.08) return 0;
  if (level < 0.3) return MOUTH_STEPS[1];
  if (level < 0.6) return MOUTH_STEPS[2];
  return MOUTH_STEPS[3];
}

// RMS envelope of decoded voice samples, `fps` values per second, normalised so the loud part of the clip ≈ 1.
// Built once per clip (decodeAudioData of the same small .m4a) and read by the playing audio's currentTime, so the
// real playback is never routed through Web Audio (no risk of muting her voice on iPhone).
export function envelope(samples, sampleRate, fps = 30) {
  const n = samples?.length || 0;
  if (!n || !sampleRate) return [];
  const win = Math.max(1, Math.round(sampleRate / fps));
  const out = [];
  for (let i = 0; i < n; i += win) {
    let sum = 0;
    const end = Math.min(n, i + win);
    for (let j = i; j < end; j += 1) sum += samples[j] * samples[j];
    out.push(Math.sqrt(sum / (end - i)));
  }
  const sorted = [...out].sort((a, b) => a - b);
  const top = sorted[Math.floor(sorted.length * 0.95)] || sorted[sorted.length - 1] || 0;
  if (!top) return out.map(() => 0);
  return out.map((v) => Math.min(1, Math.round((v / top) * 100) / 100));
}
export function levelAt(env, seconds, fps = 30) {
  if (!env?.length) return null;
  const i = Math.floor(Math.max(0, seconds) * fps);
  return i < env.length ? env[i] : 0;
}

// the time-domain bytes of an AnalyserNode (128 = silence) → 0..1 (microphone ring)
export function byteLevel(bytes) {
  const n = bytes?.length || 0;
  if (!n) return 0;
  let sum = 0;
  for (let i = 0; i < n; i += 1) { const v = (bytes[i] - 128) / 128; sum += v * v; }
  return Math.min(1, Math.round(Math.sqrt(sum / n) * 4 * 100) / 100);
}

// natural blinking: every 2.5–6 s, sometimes twice in a row. `rand` is injected for tests.
export function nextBlink(rand = Math.random) {
  return { delay: Math.round(2500 + rand() * 3500), double: rand() < 0.18 };
}
