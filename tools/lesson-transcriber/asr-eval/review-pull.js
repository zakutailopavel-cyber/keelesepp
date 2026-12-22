#!/usr/bin/env node
'use strict';
// The phone page's answers back to the Mac: Storage `asrReview/<set>/answers.json` → `<root>/sets/<set>/review.json`
// (the format asr_eval.py apply-review reads), then apply them. READ-ONLY towards Firebase.
//   node asr-eval/review-pull.js --set eval60 && python asr-eval/asr_eval.py apply-review --set eval60 --file ~/KeeleSeppTranscriber/asr-gold/sets/eval60/review.json
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const ADMIN = process.env.FIREBASE_ADMIN_MODULE || path.join(os.homedir(), 'KeeleSeppTranscriber/app/node_modules/firebase-admin');
const ROOT = process.env.ASR_GOLD_ROOT || path.join(os.homedir(), 'KeeleSeppTranscriber/asr-gold');

async function main() {
  const i = process.argv.indexOf('--set'); const set = i >= 0 ? process.argv[i + 1] : '';
  if (!/^[a-z0-9_-]+$/i.test(set)) throw new Error('--set <name>');
  const admin = require(ADMIN);
  if (!admin.apps.length) admin.initializeApp({ projectId: 'keelesepp-5136b', storageBucket: 'keelesepp-5136b.firebasestorage.app' });
  const file = admin.storage().bucket().file(`asrReview/${set}/answers.json`);
  const [exists] = await file.exists();
  if (!exists) { console.log('no answers yet'); return; }
  const data = JSON.parse((await file.download())[0].toString('utf8'));
  const out = path.join(ROOT, 'sets', set, 'review.json');
  fs.writeFileSync(out, JSON.stringify({ set, answers: data.answers || {} }));
  const n = Object.values(data.answers || {}).reduce((m, a) => ({ ...m, [a.verdict]: (m[a.verdict] || 0) + 1 }), {});
  console.log(`${Object.keys(data.answers || {}).length} answers ${JSON.stringify(n)} → ${out}`);
}
if (require.main === module) main().catch((e) => { console.error(e.message || e); process.exit(1); });
