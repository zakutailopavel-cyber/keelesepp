#!/usr/bin/env node
'use strict';
// Opt-out in the local ASR folders: a learner whose card has `asrTrainingOptOut: true` (or `recordingConsent: false`)
// is removed from every set in ~/KeeleSeppTranscriber/asr-gold/sets — clips, manifest rows, recogniser texts and
// references — and the runs whose train.jsonl used those clips are listed (such a candidate must not be installed;
// train again without them). READ-ONLY towards Firebase. Run before every training round (night-run.sh does).
//
//   GOOGLE_APPLICATION_CREDENTIALS=… node asr-eval/optout-sync.js [--dry-run]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const sel = require('./select');

const ADMIN = process.env.FIREBASE_ADMIN_MODULE || path.join(os.homedir(), 'KeeleSeppTranscriber/app/node_modules/firebase-admin');
const ROOT = process.env.ASR_GOLD_ROOT || path.join(os.homedir(), 'KeeleSeppTranscriber/asr-gold');

const readJsonl = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)) : []);
const writeJsonl = (f, rows) => { fs.writeFileSync(`${f}.tmp`, rows.map((r) => `${JSON.stringify(r)}\n`).join('')); fs.renameSync(`${f}.tmp`, f); };

// pure: which clip ids of a manifest belong to opted-out learners
function droppedIds(manifest, outPseudos) {
  return new Set(manifest.filter((r) => outPseudos.has(r.student)).map((r) => r.id));
}

async function main() {
  const dry = process.argv.includes('--dry-run');
  const admin = require(ADMIN);
  if (!admin.apps.length) admin.initializeApp({ projectId: 'keelesepp-5136b' });
  const db = admin.firestore();
  const out = new Set();
  for (const [field, value] of [[sel.OPT_OUT_FIELD, true], ['recordingConsent', false]]) {
    const snap = await db.collection('students').where(field, '==', value).select().get();
    snap.docs.forEach((d) => out.add(sel.pseudo('S', d.id)));
  }
  console.log(`opted-out learners: ${out.size}`);
  const setsDir = path.join(ROOT, 'sets');
  const gone = new Set();
  for (const set of fs.existsSync(setsDir) ? fs.readdirSync(setsDir) : []) {
    const dir = path.join(setsDir, set);
    const manifest = readJsonl(path.join(dir, 'manifest.jsonl'));
    const drop = droppedIds(manifest, out);
    if (!drop.size) continue;
    console.log(`${set}: ${drop.size} clips of opted-out learners${dry ? ' (dry run)' : ' removed'}`);
    drop.forEach((id) => gone.add(`${set}/${id}`));
    if (dry) continue;
    for (const r of manifest) if (drop.has(r.id)) fs.rmSync(path.join(dir, r.audio), { force: true });
    writeJsonl(path.join(dir, 'manifest.jsonl'), manifest.filter((r) => !drop.has(r.id)));
    for (const f of ['refs.jsonl', ...(fs.existsSync(path.join(dir, 'hyps')) ? fs.readdirSync(path.join(dir, 'hyps')).map((h) => `hyps/${h}`) : [])]) {
      const p = path.join(dir, f);
      if (fs.existsSync(p)) writeJsonl(p, readJsonl(p).filter((r) => !drop.has(r.id)));
    }
  }
  const runs = path.join(ROOT, 'runs');
  for (const run of fs.existsSync(runs) ? fs.readdirSync(runs) : []) {
    const rows = readJsonl(path.join(runs, run, 'train.jsonl'));
    const used = rows.filter((r) => [...gone].some((g) => r.audio.endsWith(`/sets/${g.split('/')[0]}/clips/${g.split('/')[1]}.flac`)
      || r.audio.endsWith(`/sets/${g.split('/')[0]}/clips/${g.split('/')[1]}.wav`)));
    if (used.length) console.log(`run ${run}: trained on ${used.length} clips of opted-out learners — do not install, train again`);
  }
}

if (require.main === module) main().catch((e) => { console.error(e.message || e); process.exit(1); });
module.exports = { droppedIds };
