'use strict';
// End-to-end check of the Mac tutor against the LOCAL Firebase emulators (never production): what the app does
// (recording → Storage `homework/<card>/raagi_<turn>.m4a`, a `tutorTurns` document) → the worker (index.js, started
// here as a child process) → Liis' answer in the same document. Prints the time from „sent” to „answer seen”.
//   npx --yes firebase-tools@15.22.3 emulators:exec --project demo-keelesepp-e2e --only firestore,storage \
//     "node tools/raagi-worker/smoke-emulator.js <clips-dir>"
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const admin = require('firebase-admin');

const PROJECT = process.env.GCLOUD_PROJECT || 'demo-keelesepp-e2e';
const BUCKET = `${PROJECT}.appspot.com`;
const STEP_OF = [[/^(kust|kus) sa/i, 'kysi'], [/elan/i, 'elan'], [/pärit/i, 'parit'], [/last|lapsed|lapsi/i, 'pere'], [/räägin|keel/i, 'keeled'], [/tööt|õpin/i, 'too'], [/nimi/i, 'nimi']];

// never while a recorded lesson is running; optional RAAGI_HEAVY_FROM (e.g. 20) = only from that hour until 06:00
const FLAG = process.env.LESSON_GUARD_FLAG || path.join(require('node:os').homedir(), 'KeeleSeppTranscriber', 'lesson-active.json');
const lessonRunning = () => { try { return Date.now() - fs.statSync(FLAG).mtimeMs <= 120000; } catch { return false; } };
const tooEarly = () => { if (!process.env.RAAGI_HEAVY_FROM) return false; const h = Number(new Intl.DateTimeFormat('en-GB', { hour: '2-digit', hourCycle: 'h23', timeZone: 'Europe/Tallinn' }).format(new Date())); return h >= 6 && h < Number(process.env.RAAGI_HEAVY_FROM); };

async function main() {
  while (lessonRunning() || tooEarly()) { console.log('lesson hours or lesson running — waiting'); await new Promise((r) => setTimeout(r, 60000)); }
  if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_STORAGE_EMULATOR_HOST) throw new Error('run through emulators:exec (firestore + storage)');
  const dir = process.argv[2];
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  admin.initializeApp({ projectId: PROJECT, storageBucket: BUCKET });
  const db = admin.firestore();
  const bucket = admin.storage().bucket();
  const worker = spawn(process.execPath, [path.join(__dirname, 'index.js')], { env: { ...process.env, FIREBASE_STORAGE_BUCKET: BUCKET, GOOGLE_APPLICATION_CREDENTIALS: '' }, stdio: ['ignore', 'pipe', 'pipe'] });
  worker.stdout.on('data', (d) => process.stdout.write(`  [worker] ${d}`));
  worker.stderr.on('data', (d) => process.stderr.write(`  [worker] ${d}`));
  for (let i = 0; i < 60 && !(await db.doc('raagiWorker/mac').get()).exists; i += 1) await new Promise((r) => setTimeout(r, 500));
  const rows = [];
  let n = 0;
  for (const [key, v] of Object.entries(index)) {
    n += 1;
    const step = (STEP_OF.find(([re]) => re.test(v.text)) || [null, 'elan'])[1];
    const turnId = `smoke${String(n).padStart(3, '0')}${Date.now()}`;
    const audioPath = `homework/smoke-card/raagi_${turnId}.m4a`;
    const t0 = Date.now();
    await bucket.upload(path.join(dir, `${key}.m4a`), { destination: audioPath, contentType: 'audio/mp4' });
    const tUp = Date.now();
    const ref = db.doc(`tutorTurns/${turnId}`);
    await ref.set({ studentId: 'smoke-card', studentUid: 'smoke-uid', session: 's', format: 'kone', step, attempt: 0, audioPath, text: '', status: 'new', createdAt: new Date().toISOString() });
    const answer = await new Promise((resolve) => {
      const stop = ref.onSnapshot((s) => { const d = s.data(); if (d && (d.status === 'done' || d.status === 'failed')) { stop(); resolve(d); } });
    });
    const row = { said: v.text, heard: answer.heard, verdict: answer.judgement?.verdict || '—', fixed: answer.judgement?.corrected || '', status: answer.status, upload: tUp - t0, total: Date.now() - t0, worker: answer.ms };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
  const totals = rows.map((r) => r.total).sort((a, b) => a - b);
  console.log(JSON.stringify({ turns: rows.length, medianMs: totals[Math.floor(totals.length / 2)], maxMs: totals[totals.length - 1], firstMs: rows[0]?.total }));
  worker.kill('SIGTERM');
  setTimeout(() => process.exit(0), 1500);
}
main().catch((err) => { console.error(err); process.exit(1); });
