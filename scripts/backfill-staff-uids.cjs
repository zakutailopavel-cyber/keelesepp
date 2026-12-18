#!/usr/bin/env node
"use strict";

// One-time backfill of users/{uid}.staffUids (2026-12-18, functions/staff-uids-core.js; afterwards the
// syncStaffUids* triggers keep it in sync). DRY RUN by default: reads students + users, prints counts and writes a plan
// (ids and the new lists only) — writes nothing to Firestore.
//
//   node scripts/backfill-staff-uids.cjs                 # dry run
//   APPLY=1 node scripts/backfill-staff-uids.cjs         # backup of the touched docs to JSON, then update staffUids only
//
// Run from a fresh origin/main worktree (the core is required from the repo). Admin credentials: Application Default
// Credentials of the operator. PROJECT overrides the project id. OUT_DIR overrides ~/.keelesepp-helpers/backups.
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const admin = require(path.join(__dirname, "..", "functions", "node_modules", "firebase-admin"));
const core = require(path.join(__dirname, "..", "functions", "staff-uids-core.js"));

const PROJECT = process.env.PROJECT || "keelesepp-5136b";
const APPLY = process.env.APPLY === "1";
const OUT_DIR = process.env.OUT_DIR || path.join(os.homedir(), ".keelesepp-helpers", "backups");

async function main() {
  admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const [studentsSnap, usersSnap] = await Promise.all([db.collection("students").get(), db.collection("users").get()]);
  const cards = studentsSnap.docs.map((doc) => ({ id: doc.id, data: doc.data() }));
  const cardsById = new Map(cards.map((card) => [card.id, card.data]));
  const byAccount = core.indexCardsByAccount(cards);

  const plan = [];
  const byRole = {};
  let alreadyRight = 0;
  let withoutCards = 0;
  for (const doc of usersSnap.docs) {
    const account = doc.data() || {};
    const staffUids = core.staffUidsForAccount(doc.id, account, byAccount, cardsById);
    if (!staffUids.length) { withoutCards += 1; if (!("staffUids" in account)) continue; }
    if ("staffUids" in account && core.sameList(account.staffUids, staffUids)) { alreadyRight += 1; continue; }
    plan.push({ id: doc.id, role: account.role || "", before: account.staffUids ?? null, staffUids, updateTime: doc.updateTime });
    const role = account.role || "(none)";
    byRole[role] = (byRole[role] || 0) + 1;
  }
  const userIds = new Set(usersSnap.docs.map((doc) => doc.id));
  const linkedAccounts = new Set([...byAccount.keys()].filter((uid) => userIds.has(uid)));

  console.log(`project ${PROJECT} — ${APPLY ? "APPLY" : "dry run"}`);
  console.log(`cards ${cards.length}, users ${usersSnap.size}, accounts linked from a card ${linkedAccounts.size}`);
  console.log(`to update ${plan.length} (by role ${JSON.stringify(byRole)}), already right ${alreadyRight}, accounts with no card ${withoutCards}`);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const planFile = path.join(OUT_DIR, `staff-uids-plan-${stamp}.json`);
  fs.writeFileSync(planFile, JSON.stringify(plan.map(({ id, role, before, staffUids }) => ({ id, role, before, staffUids })), null, 2));
  console.log(`plan: ${planFile}`);
  if (!APPLY) { console.log("dry run: nothing written to Firestore (APPLY=1 to write)"); return; }

  // backup of every touched document, whole, before any write
  const backupFile = path.join(OUT_DIR, `staff-uids-backup-${stamp}.json`);
  const touched = new Map(usersSnap.docs.map((doc) => [doc.id, doc]));
  fs.writeFileSync(backupFile, JSON.stringify(plan.map(({ id }) => ({ id, data: touched.get(id).data() })), null, 2));
  console.log(`backup: ${backupFile}`);

  let written = 0;
  let skipped = 0;
  for (let index = 0; index < plan.length; index += 1) {
    const item = plan[index];
    try {
      // only the staffUids field; refused when the document changed after the read (the trigger may already have set it)
      await db.collection("users").doc(item.id).update({ staffUids: item.staffUids }, { lastUpdateTime: item.updateTime });
      written += 1;
    } catch (error) {
      skipped += 1;
      console.warn(`skipped ${item.id}: ${error.code || error.message}`);
    }
  }
  console.log(`written ${written}, skipped ${skipped} (re-run the dry run to see what is left)`);
}

main().then(() => process.exit(0)).catch((error) => { console.error(error); process.exit(1); });
