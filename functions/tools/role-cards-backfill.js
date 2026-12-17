"use strict";

// V7 pair tasks (crm-v2 engine/roleCards.js, docs/V7_BLOCKS.md „Rollikaardid”): a learner gets her own role card only.
// New assignments are made that way by the CRM; this turns the OPEN assignments made before it (a sheet with an
// `infogap` task, not handed in, not „Õpi ise”) into the same shape:
//   - worksheetAssignmentKeys/{id} = { studentId, worksheetDoc (the full sheet), seed, roles, createdAt, createdBy }
//     (create only: an existing key is never overwritten);
//   - the assignment gets the learner's copy (card A), `learnerCopy: 1`, `roles`, and her answers in the copy's order.
// Handed-in and self-study assignments are not touched (their sheet is kept as it was).
//
// DRY RUN by default — it only reads and prints the plan:
//   cd functions && GOOGLE_APPLICATION_CREDENTIALS=<service-account.json> node tools/role-cards-backfill.js
// Apply (the owner's explicit permission only; AFTER the functions and the rules are deployed):
//   ... node tools/role-cards-backfill.js --apply --backup <file.json>
// The backup file gets every touched assignment as it was before. Running it again is harmless.

const crypto = require("crypto");
const fs = require("fs");

const ROLE_TYPES = new Set(["infogap"]);

function roleBlockIds(doc) {
  return (Array.isArray(doc?.blocks) ? doc.blocks : []).filter((block) => ROLE_TYPES.has(block?.type) && block.id).map((block) => block.id);
}

// which assignments change and how; `kit` = generated/sheet-kit.cjs (learnerSheet, learnerAnswers)
function backfillPlan(assignments, kit, { seedOf = () => crypto.randomBytes(12).toString("hex") } = {}) {
  const changes = [];
  for (const item of assignments) {
    if (item.learnerCopy || item.status === "done" || item.source === "self_study") continue;
    const ids = roleBlockIds(item.worksheetDoc);
    if (!ids.length || !item.studentId) continue;
    const seed = seedOf(item.id);
    const roles = Object.fromEntries(ids.map((id) => [id, "A"]));
    const copy = kit.learnerSheet(item.worksheetDoc, { seed, roles });
    const answers = item.answers && typeof item.answers === "object" ? kit.learnerAnswers(item.worksheetDoc, { seed }).toLearner(item.answers) : {};
    changes.push({ id: item.id, studentId: item.studentId, key: { studentId: item.studentId, worksheetDoc: item.worksheetDoc, seed, roles }, update: { worksheetDoc: copy, learnerCopy: 1, roles, answers } });
  }
  return changes;
}

async function main() {
  const admin = require("firebase-admin");
  const kit = require("../generated/sheet-kit.cjs");
  const apply = process.argv.includes("--apply");
  const backupAt = process.argv.indexOf("--backup");
  const backup = backupAt > 0 ? process.argv[backupAt + 1] : "";
  const project = process.env.GCLOUD_PROJECT || "keelesepp-5136b";
  admin.initializeApp({ projectId: project });
  const db = admin.firestore();
  const snap = await db.collection("worksheetAssignments").where("status", "in", ["new", "in_progress", "draft"]).get();
  const all = snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const plan = backfillPlan(all, kit);
  console.log(`${project}: ${all.length} open assignments, ${plan.length} with a pair task to turn into the learner's copy`);
  if (!apply) { console.log("Dry run: nothing written. Add --apply --backup <file> (owner's permission)."); return; }
  if (!backup) throw new Error("--backup <file.json> is required with --apply");
  fs.writeFileSync(backup, JSON.stringify(all.filter((item) => plan.some((change) => change.id === item.id)), null, 1), { flag: "wx" });
  for (const change of plan) {
    const ref = db.collection("worksheetAssignments").doc(change.id);
    const keyRef = db.collection("worksheetAssignmentKeys").doc(change.id);
    await db.runTransaction(async (tx) => {
      const [current, key] = await Promise.all([tx.get(ref), tx.get(keyRef)]);
      const data = current.data() || {};
      // changed meanwhile (handed in, already a copy) or a key exists: leave it
      if (!current.exists || data.learnerCopy || data.status === "done" || key.exists) return;
      tx.create(keyRef, { ...change.key, createdAt: new Date().toISOString(), createdBy: "role-cards-backfill" });
      tx.update(ref, { ...change.update, rolesUpdatedAt: new Date().toISOString() });
    });
    console.log(`  ${change.id}`);
  }
  console.log("Done.");
}

if (require.main === module) main().catch((error) => { console.error(error); process.exitCode = 1; });

module.exports = { backfillPlan, roleBlockIds };
