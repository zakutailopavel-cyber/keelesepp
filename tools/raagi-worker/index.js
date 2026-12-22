'use strict';
// „KeeleSepp · Räägi” — the school Mac as the AI tutor Liis (docs/RAAGI_APP.md „Maci pakkuja”). A small launchd
// service next to the lesson transcriber: it listens to new `tutorTurns`, hears the learner's recording with the
// same whisper models as the live lesson text (own warm servers, own ports), judges it with the app's rules, asks the
// local Ollama model only for answers outside the rules, and writes Liis' answer back within seconds.
// Priorities: tutor turns run also during a recorded lesson (a learner is waiting), they are short; nothing heavy runs
// here. Everything stays on the Mac: no cloud speech, language or voice service is called.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile, spawn } = require('node:child_process');
const { promisify } = require('node:util');
const admin = require('firebase-admin');
const { processTurn } = require('./core');
const { loadEngine } = require('./engine');

const run = promisify(execFile);
const env = (k, d) => process.env[k] || d;
const HOME = os.homedir();
const TRANSCRIBER_APP = env('TRANSCRIBER_APP', fs.existsSync(path.join(HOME, 'KeeleSeppTranscriber', 'app', 'liveAsr.js')) ? path.join(HOME, 'KeeleSeppTranscriber', 'app') : path.join(__dirname, '..', 'lesson-transcriber'));
const { createWhisperServer } = require(path.join(TRANSCRIBER_APP, 'whisperServer.js'));
const { liveTranscribe } = require(path.join(TRANSCRIBER_APP, 'liveAsr.js'));
const BUCKET = env('FIREBASE_STORAGE_BUCKET', 'keelesepp-5136b.firebasestorage.app');
const MODELS = path.join(HOME, 'KeeleSeppTranscriber', 'models');
const WHISPER = env('WHISPER_BIN', '/opt/homebrew/bin/whisper-cli');
const SERVER_BIN = env('WHISPER_SERVER_BIN', path.join(path.dirname(WHISPER), 'whisper-server'));
const MODEL_LID = env('WHISPER_MODEL', path.join(MODELS, 'ggml-large-v3-turbo.bin'));
const MODEL_ET = env('WHISPER_MODEL_ET', path.join(MODELS, 'ggml-taltech-et-verbatim-2604.bin'));
const FFMPEG = env('FFMPEG_BIN', '/opt/homebrew/bin/ffmpeg');
const OLLAMA = env('OLLAMA_URL', 'http://127.0.0.1:11434');
// gemma3:12b (8 GB): answers in ~1 s warm and fits next to the whisper servers; gemma4:26b-a4b (16 GB) failed with
// „Insufficient Memory” (Metal) while the live-lesson whisper servers were up on the 24 GB Mac (measured 22.12.2026)
const LLM_MODEL = env('RAAGI_LLM_MODEL', 'gemma3:12b');
const LLM_TIMEOUT_MS = Number(env('RAAGI_LLM_TIMEOUT_MS', '6000'));
const THREADS = env('WHISPER_THREADS', String(Math.max(2, Math.min(6, os.cpus().length - 4))));
// greedy decoding by default: a wider beam „corrects” the learner's errors (beam 3 heard „Ma elan Tallinna.” as
// „Ma elan Tallinnas.” on 22.12.2026; greedy heard it right) — for a tutor the error must survive recognition
const BEAM = env('RAAGI_BEAM', '1');
const IDLE_MS = Number(env('RAAGI_IDLE_MIN', '10')) * 60000;
const KEEP_AUDIO_DAYS = Number(env('RAAGI_KEEP_AUDIO_DAYS', '14'));
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), 'raagi-'));
const log = (...a) => console.log(new Date().toISOString(), ...a);

const servers = {
  et: fs.existsSync(SERVER_BIN) ? createWhisperServer({ bin: SERVER_BIN, model: MODEL_ET, port: Number(env('RAAGI_ET_PORT', '18435')), spawn, log, args: ['-t', THREADS, '-l', 'et', '-mc', '0', '-nlp'] }) : null,
  lid: fs.existsSync(SERVER_BIN) ? createWhisperServer({ bin: SERVER_BIN, model: MODEL_LID, port: Number(env('RAAGI_LID_PORT', '18436')), spawn, log, args: ['-t', THREADS, '-mc', '0', '-sns'] }) : null,
};
const allServers = () => [servers.et, servers.lid].filter(Boolean);
for (const sig of ['exit', 'SIGTERM', 'SIGINT']) process.on(sig, () => { allServers().forEach((s) => s.stop()); fs.rmSync(WORK, { recursive: true, force: true }); if (sig !== 'exit') process.exit(0); });

async function cli(wav) {
  const { stdout } = await run(WHISPER, ['-m', MODEL_ET, '-l', 'et', '-nt', '-np', '-t', THREADS, '-f', wav], { maxBuffer: 1 << 20 });
  return [{ speaker: 'student', startMs: 0, endMs: 0, text: stdout.replace(/\s+/g, ' ').trim() }];
}

async function hear(wav) {
  await Promise.all(allServers().map((s) => s.ensure().catch((err) => log('whisper-server', err.message))));
  const out = await liveTranscribe(wav, { lid: servers.lid?.running ? servers.lid : null, et: servers.et?.running ? servers.et : null, cli, beam: BEAM, log });
  return { text: out.lines.map((l) => l.text).join(' '), lang: out.lang, ms: out.ms };
}

async function llm(prompt) {
  const res = await fetch(`${OLLAMA}/api/generate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(LLM_TIMEOUT_MS),
    body: JSON.stringify({ model: LLM_MODEL, prompt, stream: false, think: false, keep_alive: '15m', options: { temperature: 0, num_predict: 80 } }),
  });
  if (!res.ok) throw new Error(`Ollama ${res.status}`);
  return (await res.json()).response || '';
}

async function main() {
  admin.initializeApp({ storageBucket: BUCKET }); // credentials: GOOGLE_APPLICATION_CREDENTIALS (the transcriber's key)
  const db = admin.firestore();
  const bucket = admin.storage().bucket();
  const engine = await loadEngine();
  let lastTurn = 0;
  const deps = {
    engine, hear, llm, llmModel: LLM_MODEL, log,
    download: async (p) => { const dest = path.join(WORK, path.basename(p)); await bucket.file(p).download({ destination: dest }); return dest; },
    toWav: async (file) => { const wav = `${file}.16k.wav`; await run(FFMPEG, ['-loglevel', 'error', '-y', '-i', file, '-ar', '16000', '-ac', '1', wav]); return wav; },
  };

  const beat = () => db.doc('raagiWorker/mac').set({ at: new Date().toISOString(), models: { asr: path.basename(MODEL_ET), lid: path.basename(MODEL_LID), llm: LLM_MODEL }, host: 'kool-mac' }).catch((err) => log('heartbeat', err.message));
  await beat();
  setInterval(beat, 60000);
  setInterval(() => { if (Date.now() - lastTurn > IDLE_MS) allServers().forEach((s) => s.running && s.stop()); }, 60000);

  async function handle(ref) {
    const claimed = await db.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      if (snap.data()?.status !== 'new') return null;
      tx.update(ref, { status: 'working', startedAt: new Date().toISOString() });
      return snap.data();
    });
    if (!claimed) return;
    lastTurn = Date.now();
    const waitedMs = Date.now() - Date.parse(claimed.createdAt || '');
    try {
      const answer = await processTurn(claimed, deps);
      await ref.update({ ...answer, ms: { ...answer.ms, queue: Number.isFinite(waitedMs) ? waitedMs : null }, doneAt: new Date().toISOString() });
      log('turn', ref.id, claimed.step, answer.judgement?.verdict || 'no-speech', JSON.stringify(answer.ms));
    } catch (err) {
      log('turn failed', ref.id, err.message);
      await ref.update({ status: 'failed', error: String(err.message).slice(0, 200), doneAt: new Date().toISOString() }).catch(() => {});
    } finally {
      fs.readdirSync(WORK).forEach((f) => fs.rmSync(path.join(WORK, f), { force: true }));
    }
  }

  db.collection('tutorTurns').where('status', '==', 'new').onSnapshot((snap) => {
    snap.docChanges().filter((c) => c.type === 'added').forEach((c) => { handle(c.doc.ref).catch((err) => log('handle', err.message)); });
  }, (err) => { log('listen error', err.message); process.exit(1); }); // launchd starts it again

  // retention: the learner's turn recordings after RAAGI_KEEP_AUDIO_DAYS, the turn documents after 30 days
  const sweep = async () => {
    const old = new Date(Date.now() - KEEP_AUDIO_DAYS * 86400000).toISOString();
    const snap = await db.collection('tutorTurns').where('createdAt', '<', old).limit(200).get();
    for (const d of snap.docs) {
      const p = d.data().audioPath;
      if (p) await bucket.file(p).delete({ ignoreNotFound: true }).catch(() => {});
      if (d.data().createdAt < new Date(Date.now() - 30 * 86400000).toISOString()) await d.ref.delete();
      else if (p) await d.ref.update({ audioPath: '', audioDeletedAt: new Date().toISOString() });
    }
  };
  setInterval(() => sweep().catch((err) => log('sweep', err.message)), 6 * 3600000);
  log('raagi worker started', { et: path.basename(MODEL_ET), llm: LLM_MODEL, transcriberApp: TRANSCRIBER_APP });
}

if (require.main === module) main().catch((err) => { log('fatal', err.stack || err.message); process.exit(1); });
module.exports = { hear, llm, cli };
