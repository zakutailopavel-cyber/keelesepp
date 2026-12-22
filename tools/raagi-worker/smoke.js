'use strict';
// Local smoke test of the Mac tutor (no Firebase, no production): synthetic Estonian clips (made with the same local
// TTS as the voice bank) and one Russian clip → hear (warm whisper servers) → the app's rules → the local model for an
// answer outside the rules. Prints the time of every stage. Waits for the evening and while a lesson is running.
//   node smoke.js <clips-dir>     (clips-dir/index.json from tts/pregen.py: { key: { text } } + <key>.m4a)
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { processTurn } = require('./core');
const { loadEngine } = require('./engine');

const FLAG = process.env.LESSON_GUARD_FLAG || path.join(os.homedir(), 'KeeleSeppTranscriber', 'lesson-active.json');
const lessonRunning = () => { try { return Date.now() - fs.statSync(FLAG).mtimeMs <= 120000; } catch { return false; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// never during a recorded lesson; optional RAAGI_HEAVY_FROM (e.g. 20) = only from that hour until 06:00 (Tallinn)
const tooEarly = () => { if (!process.env.RAAGI_HEAVY_FROM) return false; const h = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Tallinn' }).format(new Date())); return h >= 6 && h < Number(process.env.RAAGI_HEAVY_FROM); };

// which step each test sentence answers (the sentence decides the expected verdict through the app's rules)
const STEP_OF = [[/^(kust|kus) sa/i, 'kysi'], [/elan/i, 'elan'], [/pärit/i, 'parit'], [/last|lapsed|lapsi/i, 'pere'], [/räägin|keel/i, 'keeled'], [/tööt|õpin/i, 'too'], [/nimi/i, 'nimi']];

async function main() {
  const dir = process.argv[2];
  if (!dir) throw new Error('usage: node smoke.js <clips-dir>');
  while (lessonRunning() || tooEarly()) { console.log('lesson hours or lesson running — waiting'); await sleep(60000); }
  const { hear, llm } = require('./index');
  const engine = await loadEngine();
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  // index.json: { key: { text, step? } } — `step` set by the topics smoke (clips of „Pere”, „Minu päev” …)
  const clips = Object.entries(index).map(([key, v]) => ({ file: path.join(dir, `${key}.m4a`), text: v.text, step: v.step || (STEP_OF.find(([re]) => re.test(v.text)) || [null, 'elan'])[1] }));
  const ru = path.join(os.tmpdir(), 'raagi-ru.aiff');
  try { execFileSync('say', ['-v', 'Milena', '-o', ru, 'Я не знаю, как это сказать.']); clips.push({ file: ru, text: '(vene keel)', step: 'keeled' }); } catch { /* no Russian voice */ }
  const toWav = async (f) => { const w = `${f}.16k.wav`; execFileSync(process.env.FFMPEG_BIN || '/opt/homebrew/bin/ffmpeg', ['-loglevel', 'error', '-y', '-i', f, '-ar', '16000', '-ac', '1', w]); return w; };
  const rows = [];
  for (const [i, c] of clips.entries()) {
    const t = Date.now();
    const out = await processTurn({ step: c.step, attempt: 0, audioPath: c.file }, { engine, hear, llm, llmModel: process.env.RAAGI_LLM_MODEL || 'gemma3:12b', download: async (p) => p, toWav, log: console.log });
    rows.push({ n: i + 1, said: c.text, heard: out.heard, lang: out.lang, verdict: out.judgement?.verdict || '—', fixed: out.judgement?.corrected || '', ms: { ...out.ms, wall: Date.now() - t } });
    console.log(JSON.stringify(rows[rows.length - 1]));
  }
  // an answer outside the rules → the local model (cold, then warm)
  for (const text of ['Praegu ma olen kodus lastega.', 'Ma olen kokk restoranis.', 'Mul on oma väike firma.', 'Mina arst töö.']) {
    const t = Date.now();
    const out = await processTurn({ step: 'too', attempt: 0, text }, { engine, hear, llm, llmModel: process.env.RAAGI_LLM_MODEL || 'gemma3:12b', download: async (p) => p, toWav });
    console.log(JSON.stringify({ typed: text, verdict: out.judgement?.verdict, via: out.judgement?.via || 'rules', fixed: out.judgement?.corrected || '', ms: { ...out.ms, wall: Date.now() - t } }));
  }
  process.exit(0);
}
main().catch((err) => { console.error(err); process.exit(1); });
