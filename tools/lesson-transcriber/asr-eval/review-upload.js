#!/usr/bin/env node
'use strict';
// Put an evaluation set into Storage for the admin-only phone page /margistus/asr („Kõnetuvastuse kuldkogum”):
// every clip as a small AAC file (plays on iPhone / iPad Safari) at `asrReview/<set>/clips/<id>.m4a` and the list
// `asrReview/<set>/items.json` = [{ id, audio, level, durMs, status, text, alts }] — `text` is the production model's
// reading of the clip (with capitals and punctuation, the best reader), `status` the draft's agreed / disputed / unclear.
// No names: ids are pseudonyms, the learner is not in the file. storage.rules: admins read, nobody writes from a
// browser except answers.json. Run again after a new draft: clips already there are skipped, items.json is replaced,
// the answers are never touched. docs/LESSON_RECORDING.md „Kõnetuvastuse kohandamine”.
//
//   GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json node asr-eval/review-upload.js --set eval60
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { flagActive } = require('../lessonGuard');

const ADMIN = process.env.FIREBASE_ADMIN_MODULE || path.join(os.homedir(), 'KeeleSeppTranscriber/app/node_modules/firebase-admin');
const ROOT = process.env.ASR_GOLD_ROOT || path.join(os.homedir(), 'KeeleSeppTranscriber/asr-gold');
const FLAG = process.env.LESSON_GUARD_FLAG || path.join(os.homedir(), 'KeeleSeppTranscriber/lesson-active.json');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const readJsonl = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const byId = (rows, key = 'text') => Object.fromEntries(rows.map((r) => [r.id, key ? r[key] : r]));

// pure: the items of the page from the set's files
function reviewItems({ manifest, refs = [], hyps = {} }) {
  const ref = byId(refs, null);
  return manifest.map((m) => {
    const alts = {};
    for (const k of ['night', 'xlsr', 'turbo']) if (hyps[k]?.[m.id]) alts[k] = hyps[k][m.id];
    return { id: m.id, audio: `clips/${m.id}.m4a`, level: m.level || '?', durMs: m.durMs,
      status: ref[m.id]?.status === 'unclear' ? 'unclear' : ref[m.id]?.status === 'agreed' ? 'agreed' : 'disputed',
      text: hyps.taltech?.[m.id] ?? m.night ?? '', alts };
  });
}

async function main() {
  const get = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
  const set = get('--set');
  if (!set || !/^[a-z0-9_-]+$/i.test(set)) throw new Error('--set <name>');
  const dir = path.join(ROOT, 'sets', set);
  const manifest = readJsonl(path.join(dir, 'manifest.jsonl'));
  if (!manifest.length) throw new Error(`no ${dir}/manifest.jsonl`);
  const hyps = Object.fromEntries(['taltech', 'night', 'xlsr', 'turbo'].map((k) => [k, byId(readJsonl(path.join(dir, 'hyps', `${k}.jsonl`)))]));
  const items = reviewItems({ manifest, refs: readJsonl(path.join(dir, 'refs.jsonl')), hyps });
  while (flagActive(FLAG)) { console.log(new Date().toISOString(), 'lesson guard: waiting'); await new Promise((r) => setTimeout(r, 30000)); }

  const admin = require(ADMIN);
  if (!admin.apps.length) admin.initializeApp({ projectId: 'keelesepp-5136b', storageBucket: 'keelesepp-5136b.firebasestorage.app' });
  const bucket = admin.storage().bucket();
  const prefix = `asrReview/${set}/`;
  const [files] = await bucket.getFiles({ prefix: `${prefix}clips/` });
  const have = new Set(files.map((f) => f.name));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'asr-review-'));
  let up = 0; let bytes = 0;
  try {
    for (const m of manifest) {
      const name = `${prefix}clips/${m.id}.m4a`;
      if (have.has(name)) continue;
      const out = path.join(tmp, `${m.id}.m4a`);
      execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', path.join(dir, m.audio), '-ac', '1', '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart', out]);
      await bucket.upload(out, { destination: name, contentType: 'audio/mp4', metadata: { cacheControl: 'private, max-age=86400' } });
      bytes += fs.statSync(out).size; up += 1;
      fs.rmSync(out, { force: true });
      if (up % 100 === 0) console.log(`  ${up} clips up`);
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  await bucket.file(`${prefix}items.json`).save(JSON.stringify({ v: 1, set, createdAt: new Date().toISOString(), items }),
    { contentType: 'application/json', metadata: { cacheControl: 'no-cache' } });
  const st = items.reduce((m, x) => ({ ...m, [x.status]: (m[x.status] || 0) + 1 }), {});
  console.log(`${set}: ${up} new clips (${(bytes / 1e6).toFixed(1)} MB), ${items.length} items ${JSON.stringify(st)} → gs://…/${prefix}`);
}

if (require.main === module) main().catch((e) => { console.error(e.message || e); process.exit(1); });
module.exports = { reviewItems };
