#!/usr/bin/env node
// One-time migration for „Puuduvad andmed” (owner 2026-12-22): on ACTIVE CHILD cards the phone number in `phone` is the
// parent's (it was typed there before the card had a parent phone field). Copy it to the new field `parentPhone`
// when `parentPhone` is empty. `phone` is kept as it is. Adult and unknown-age cards are not touched.
// Child = crm-v2/src/features/family-contacts/familyKind.js (a school class / Eelkool, not „Täiskasvanu”).
//
// Dry run by default (read-only, prints counts only, no names):
//   GOOGLE_APPLICATION_CREDENTIALS=… node tools/parent-phone-migration/migrate.mjs
// Write (production — only with the owner's yes, from a fresh origin/main worktree):
//   GOOGLE_APPLICATION_CREDENTIALS=… node tools/parent-phone-migration/migrate.mjs --apply
// --apply first saves a backup JSON of every card it will change ({id, phone, parentPhone}) to
// ~/.keelesepp-helpers/backups/parent-phone-<ms>.json, then writes each card in its own transaction that sets
// parentPhone only if it is still empty (a value typed meanwhile wins). Undo: for each id in the backup, delete
// parentPhone where it equals the backed-up phone.
// firebase-admin: FIREBASE_ADMIN=<path to firebase-admin> or the school Mac's transcriber copy.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const { familyKind } = await import(path.resolve(HERE, '../../crm-v2/src/features/family-contacts/familyKind.js'));
const require = createRequire(import.meta.url);
const admin = require(process.env.FIREBASE_ADMIN || '/Users/pavel/KeeleSeppTranscriber/app/node_modules/firebase-admin');

const APPLY = process.argv.includes('--apply');
const PROJECT = 'keelesepp-5136b';
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) throw new Error('GOOGLE_APPLICATION_CREDENTIALS is not set');

const clean = (value) => String(value ?? '').trim();
export const isActiveCard = (data) => data.active !== false && !data.deletedAt && !data.convertedToParent && !data.testStudent && !data.anonymised;

admin.initializeApp({ projectId: PROJECT });
const db = admin.firestore();
const snapshot = await db.collection('students').get();

const counts = { cards: snapshot.size, active: 0, child: 0, adult: 0, unknown: 0, childHasParentPhone: 0, childNoPhoneAtAll: 0, toCopy: 0 };
const unknownGrades = new Map();
const plan = [];
snapshot.docs.forEach((item) => {
  const data = item.data();
  if (!isActiveCard(data)) return;
  counts.active += 1;
  const kind = familyKind(data);
  counts[kind] += 1;
  if (kind === 'unknown') unknownGrades.set(clean(data.grade) || '(tühi)', (unknownGrades.get(clean(data.grade) || '(tühi)') || 0) + 1);
  if (kind !== 'child') return;
  if (clean(data.parentPhone)) { counts.childHasParentPhone += 1; return; }
  if (!clean(data.phone)) { counts.childNoPhoneAtAll += 1; return; }
  counts.toCopy += 1;
  plan.push({ id: item.id, phone: clean(data.phone), parentPhone: clean(data.parentPhone) });
});

console.log(JSON.stringify({ mode: APPLY ? 'apply' : 'dry-run', ...counts, unknownGrades: Object.fromEntries([...unknownGrades].sort((a, b) => b[1] - a[1])) }, null, 2));

if (!APPLY) {
  console.log('Dry run: nothing written. Add --apply to copy phone → parentPhone on the cards counted in toCopy.');
  process.exit(0);
}

const dir = path.join(os.homedir(), '.keelesepp-helpers', 'backups');
fs.mkdirSync(dir, { recursive: true });
const backup = path.join(dir, `parent-phone-${Date.now()}.json`);
fs.writeFileSync(backup, JSON.stringify({ project: PROJECT, at: new Date().toISOString(), cards: plan }, null, 2));
console.log(`Backup: ${backup}`);

let written = 0; let skipped = 0;
for (const card of plan) {
  const reference = db.collection('students').doc(card.id);
  const done = await db.runTransaction(async (transaction) => {
    const fresh = await transaction.get(reference);
    if (!fresh.exists || clean(fresh.data().parentPhone)) return false;
    transaction.update(reference, { parentPhone: card.phone, parentPhoneFrom: 'phone-migration-2026-12' });
    return true;
  });
  if (done) written += 1; else skipped += 1;
}
console.log(JSON.stringify({ written, skipped }));
