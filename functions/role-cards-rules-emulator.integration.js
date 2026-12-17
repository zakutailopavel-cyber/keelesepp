"use strict";

// V7 pair tasks (crm-v2 engine/roleCards.js): a learner's own copy of a sheet. The full sheet with the other role's card
// (worksheetAssignmentKeys) is for staff only; the learner fills her copy, but only the server hands it in and scores it.
const test = require("node:test");
const assert = require("node:assert/strict");
const admin = require("firebase-admin");

const PROJECT_ID = "demo-keelesepp-finance";
const AUTH_EMULATOR = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const FIRESTORE_EMULATOR = process.env.FIRESTORE_EMULATOR_HOST;

function requireSafeEmulatorEnvironment() {
  const activeProject = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "";
  if (activeProject !== PROJECT_ID) throw new Error(`Refusing integration test for non-demo project: ${activeProject || "missing"}`);
  if (!/^(127\.0\.0\.1|localhost):\d+$/.test(AUTH_EMULATOR || "") || !/^(127\.0\.0\.1|localhost):\d+$/.test(FIRESTORE_EMULATOR || "")) {
    throw new Error("Auth and Firestore emulator hosts are required");
  }
}
function db() {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  return admin.firestore();
}
const tokenUid = (token) => JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).user_id;
async function auth(kind, email) {
  const response = await fetch(`http://${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:${kind}?key=demo-key`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "emulator-only-password", returnSecureToken: true }),
  });
  const body = await response.json();
  if (!response.ok || !body.idToken) throw new Error(`${kind} failed`);
  return body.idToken;
}
async function token(email, profile) {
  let t;
  try { t = await auth("signUp", email); } catch { t = await auth("signInWithPassword", email); }
  if (profile) await db().collection("users").doc(tokenUid(t)).set({ email, ...profile });
  return t;
}
async function read(t, path) {
  const response = await fetch(`http://${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`, { headers: { Authorization: `Bearer ${t}` } });
  return response.status;
}
async function list(t, path) {
  const response = await fetch(`http://${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`, { headers: { Authorization: `Bearer ${t}` } });
  return response.status;
}

function value(v) {
  if (v === null) return { nullValue: null };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(value) } };
  if (typeof v === "object") return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, value(x)])) } };
  if (typeof v === "number") return { integerValue: String(v) };
  return { stringValue: String(v) };
}
async function patch(t, path, data) {
  const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
  const response = await fetch(`http://${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}?${mask}`, {
    method: "PATCH", headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, x]) => [k, value(x)])) }),
  });
  return response.status;
}

test("the other role's card stays with staff; only the server hands in a learner's copy", async () => {
  requireSafeEmulatorEnvironment();
  const learner = await token("rc-learner@example.com", { role: "student", roles: ["student"], linkedStudentIds: ["rc-card"] });
  const other = await token("rc-other@example.com", { role: "student", roles: ["student"], linkedStudentIds: ["rc-other-card"] });
  const adminUser = await token("rc-admin@example.com", { role: "admin", roles: ["admin"] });
  await db().doc("students/rc-card").set({ name: "Role Learner", linkedUserId: tokenUid(learner), active: true });
  await db().doc("students/rc-other-card").set({ name: "Other", linkedUserId: tokenUid(other), active: true });
  await db().doc("worksheetAssignments/rc-a").set({ studentId: "rc-card", status: "new", learnerCopy: 1, answers: {}, worksheetDoc: { blocks: [] }, score: null, completedAt: "" });
  await db().doc("worksheetAssignmentKeys/rc-a").set({ studentId: "rc-card", seed: "s", roles: { gap: "A" }, worksheetDoc: { blocks: [] } });
  await db().doc("worksheetAssignments/rc-old").set({ studentId: "rc-card", status: "new", answers: {}, worksheetDoc: { blocks: [] }, score: null, completedAt: "" });

  assert.equal(await read(learner, "worksheetAssignmentKeys/rc-a"), 403, "the learner never reads the key");
  assert.equal(await read(other, "worksheetAssignmentKeys/rc-a"), 403, "nor anyone else");
  assert.equal(await read(adminUser, "worksheetAssignmentKeys/rc-a"), 200, "staff read it");
  assert.equal(await read(learner, "worksheetAssignments/rc-a"), 200, "she reads her copy");

  assert.equal(await patch(learner, "worksheetAssignments/rc-a", { answers: { "g:0.0": "elan" }, status: "in_progress", updatedAt: "x" }), 200, "she fills it");
  assert.equal(await patch(learner, "worksheetAssignments/rc-a", { status: "done" }), 403, "she does not hand it in herself");
  assert.equal(await patch(learner, "worksheetAssignments/rc-a", { score: { pct: 100 } }), 403, "nor score it");
  assert.equal(await patch(learner, "worksheetAssignments/rc-a", { roles: { gap: "both" } }), 403, "nor change her card");
  assert.equal(await patch(adminUser, "worksheetAssignments/rc-a", { roles: { gap: "B" } }), 200, "staff set the card");
  assert.equal(await patch(adminUser, "worksheetAssignmentKeys/rc-a", { roles: { gap: "B" } }), 200, "and keep it in the key");
  assert.equal(await patch(learner, "worksheetAssignmentKeys/rc-a", { roles: { gap: "both" } }), 403, "the learner cannot write the key");
  // an ordinary sheet works as before
  assert.equal(await patch(learner, "worksheetAssignments/rc-old", { status: "done", score: { pct: 50 }, completedAt: "y" }), 200, "an ordinary sheet is handed in as before");
});
