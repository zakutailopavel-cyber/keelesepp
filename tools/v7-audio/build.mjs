import { createHash } from 'node:crypto';
// The voice messages of the V7 pilot lessons (docs/V7_PILOT.md): short one-voice clips (a friend's voice message) made
// once with the free Estonian TTS of TartuNLP (Neurokõne, owner's OK 2026-11-09) and stored in crm-v2/public/audio.
// Same sound format as tools/listening-audio (mono 22.05 kHz, 32 kbps, −16 LUFS).
//   node tools/v7-audio/build.mjs                         # every clip (cached sentences are not spoken again)
//   node tools/v7-audio/build.mjs --only kadri-6,b1v7-034  # only these clips: a clip id or a lesson id (its folder)
//   node tools/v7-audio/build.mjs --only b1v7-034 --list   # dry run: which clips, how many TTS requests — no network
//   CLIPS_ONLY=b2v7 node tools/v7-audio/build.mjs          # (older form) clips whose src starts with /audio/<prefix>
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const PUBLIC = join(ROOT, 'crm-v2', 'public');
const CACHE = join(ROOT, 'tools', 'v7-audio', '.cache');
const FFMPEG = process.env.FFMPEG || '/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg';
const FFPROBE = process.env.FFPROBE || '/opt/homebrew/opt/ffmpeg-full/bin/ffprobe';
const API = 'https://api.tartunlp.ai/text-to-speech/v2';

const { CLIPS } = await import(join(ROOT, 'tools', 'v7-audio', 'clips.mjs'));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function tts(text, speaker, speed, file) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const res = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, speaker, speed }) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1000) throw new Error('short answer');
      writeFileSync(file, buf);
      return;
    } catch (err) { console.warn(`  TTS viga (${err.message})`); await sleep(2000 * 2 ** attempt); }
  }
  throw new Error(`TTS ebaõnnestus: ${text.slice(0, 40)}`);
}

const args = process.argv.slice(2);
const LIST = args.includes('--list');
// --only a,b: a clip id („kadri-6”) or a lesson id („b1v7-034”, the clip's folder under /audio)
const ONLY_IDS = (args.includes('--only') ? args[args.indexOf('--only') + 1] || '' : '').split(',').map((x) => x.trim()).filter(Boolean);
// CLIPS_ONLY=<prefix> builds only the clips whose src starts with /audio/<prefix> (one course or lesson at a time)
const PREFIX = process.env.CLIPS_ONLY || '';
const wanted = (c) => (!PREFIX || c.src.startsWith(`/audio/${PREFIX}`))
  && (!ONLY_IDS.length || ONLY_IDS.some((x) => c.id === x || c.src.startsWith(`/audio/${x}/`)));
const chosen = CLIPS.filter(wanted);
const unknown = ONLY_IDS.filter((x) => !CLIPS.some((c) => c.id === x || c.src.startsWith(`/audio/${x}/`)));
if (unknown.length) { console.error(`Tundmatu --only: ${unknown.join(', ')} (klipi id või tunni id, vt clips.mjs)`); process.exit(2); }
if (!chosen.length) { console.error('Ühtegi klippi ei valitud.'); process.exit(2); }

// one request per sentence group (< 280 characters), joined with short pauses; keyed by the text: a changed sentence is
// spoken again, an unchanged one comes from the cache
const partsOf = (clip) => clip.text.match(/[^.!?]+[.!?]+/g).reduce((acc, s) => { const last = acc[acc.length - 1]; if (last && (last + s).length < 260) acc[acc.length - 1] = last + s; else acc.push(s.trim()); return acc; }, []);
const cacheFile = (clip, text) => join(CACHE, `${clip.id}_${createHash('sha1').update(`${clip.voice}|${clip.speed || 1}|${text.trim()}`).digest('hex').slice(0, 12)}.wav`);
const cached = (f) => existsSync(f) && statSync(f).size >= 1000;

if (LIST) {
  let requests = 0;
  for (const clip of chosen) {
    const parts = partsOf(clip);
    const missing = parts.filter((text) => !cached(cacheFile(clip, text))).length;
    requests += missing;
    console.log(`${clip.id}\t${clip.src}\t${clip.voice}\t${parts.length} osa, TTS päringuid: ${missing}`);
  }
  console.log(`Kokku ${chosen.length} klippi, ${requests} TTS päringut (kuivkäivitus, võrku ei kasutatud).`);
  process.exit(0);
}

mkdirSync(CACHE, { recursive: true });
const out = {};
for (const clip of chosen) {
  const files = [];
  for (const text of partsOf(clip)) {
    const f = cacheFile(clip, text);
    if (!cached(f)) { await tts(text.trim(), clip.voice, clip.speed || 1, f); await sleep(1100); }
    files.push(f);
  }
  const silence = join(CACHE, 'silence.wav');
  if (!existsSync(silence)) execFileSync(FFMPEG, ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=22050:cl=mono', '-t', '0.3', '-c:a', 'pcm_f32le', silence]);
  const list = join(CACHE, 'list.txt');
  writeFileSync(list, files.flatMap((f, i) => (i ? [silence, f] : [f])).map((f) => `file '${f}'`).join('\n'));
  const target = join(PUBLIC, clip.src);
  mkdirSync(dirname(target), { recursive: true });
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, '-af', 'aresample=22050,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=22050', '-ac', '1', '-ar', '22050', '-c:a', 'libmp3lame', '-b:a', '32k', target]);
  const seconds = Math.round(Number(execFileSync(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', target]).toString()));
  out[clip.src] = seconds;
  console.log(`${clip.src} ${seconds} s`);
}
console.log(JSON.stringify(out));
