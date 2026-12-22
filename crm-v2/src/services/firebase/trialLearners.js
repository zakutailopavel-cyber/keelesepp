import { createUserWithEmailAndPassword, deleteUser, updateProfile } from 'firebase/auth';
import { collection, doc, getDoc, getDocs, runTransaction, setDoc, updateDoc } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { TERMS_VERSION } from './auth.js';
import { ADMIN_STATES, isTrialLessonId, newTrialLearner, TRIAL_TALKS, trialSheetId, trialUserProfile } from '../../features/trial/trialModel.js';

// „Proovimoodul” (docs/PROOVIMOODUL.md). trialConfig/flag { open } (public read, the owner writes), trialConfig/testers
// { emails } (admins), trialLearners/{uid} (+ sheets/{lessonId_phase}, talks/1…3). The admin half is used by
// „Proovijad”; the learner half is the contract the separate trial app uses (same Firebase project and accounts).
const flagRef = (db) => doc(db, 'trialConfig', 'flag');
const testersRef = (db) => doc(db, 'trialConfig', 'testers');
const cleanEmails = (list) => [...new Set((list || []).map((e) => String(e || '').trim().toLowerCase()).filter((e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)))].slice(0, 100);

export const trialLearnersService = {
  // ---- admin („Proovijad”) ----
  async getFlag() {
    const { db } = requireFirebaseClient();
    const snap = await getDoc(flagRef(db));
    return { open: snap.exists() && snap.data().open === true };
  },
  // the owner's „выкатываем”: the rules let only the owner's account write it
  async setOpen(open) {
    const { db } = requireFirebaseClient();
    await setDoc(flagRef(db), { open: Boolean(open), updatedAt: new Date().toISOString() });
  },
  async getTesters() {
    const { db } = requireFirebaseClient();
    const snap = await getDoc(testersRef(db));
    return snap.exists() ? cleanEmails(snap.data().emails) : [];
  },
  async setTesters(emails) {
    const { db } = requireFirebaseClient();
    const clean = cleanEmails(emails);
    await setDoc(testersRef(db), { emails: clean, updatedAt: new Date().toISOString() });
    return clean;
  },
  async list() {
    const { db } = requireFirebaseClient();
    const snap = await getDocs(collection(db, 'trialLearners'));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  },
  async setAdminState(uid, state, note) {
    if (!ADMIN_STATES[state]) throw new Error('Tundmatu olek.');
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'trialLearners', uid), { adminState: state, ...(note === undefined ? {} : { adminNote: String(note).slice(0, 500) }) });
  },

  // ---- learner (the trial app) ----
  /** a new trial account: Auth user + users/{uid} (role 'trial') + trialLearners/{uid}; refused unless open or a tester */
  async register({ displayName, email, password, acceptedTerms, track, lang, goal }) {
    const { auth, db } = requireFirebaseClient();
    const profile = trialUserProfile({ displayName, email, acceptedTerms, termsVersion: TERMS_VERSION });
    const credential = await createUserWithEmailAndPassword(auth, profile.email, password);
    try {
      await updateProfile(credential.user, { displayName: profile.displayName });
      await setDoc(doc(db, 'users', credential.user.uid), profile);
      await setDoc(doc(db, 'trialLearners', credential.user.uid), newTrialLearner({ uid: credential.user.uid, name: profile.displayName, track, lang, goal }));
    } catch (error) {
      await deleteUser(credential.user).catch(() => null); // no half-made accounts
      throw error?.code === 'permission-denied' ? new Error('Proovimoodul ei ole veel avatud.') : error;
    }
    return credential.user.uid;
  },
  async get(uid) {
    const { db } = requireFirebaseClient();
    const snap = await getDoc(doc(db, 'trialLearners', uid));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  },
  async sheets(uid) {
    const { db } = requireFirebaseClient();
    const snap = await getDocs(collection(db, 'trialLearners', uid, 'sheets'));
    return Object.fromEntries(snap.docs.map((d) => [d.id, d.data()]));
  },
  async saveSheet(uid, { lessonId, phase, answers, score = null, errorLog = [], submit = false }) {
    if (!isTrialLessonId(lessonId)) throw new Error('See tund ei ole proovimoodulis.');
    const { db } = requireFirebaseClient();
    const at = new Date().toISOString();
    await setDoc(doc(db, 'trialLearners', uid, 'sheets', trialSheetId(lessonId, phase)), {
      lessonId, phase, status: submit ? 'done' : 'in_progress', answers: answers || {}, score, errorLog: (errorLog || []).slice(0, 20), updatedAt: at, completedAt: submit ? at : '',
    });
  },
  async markLessonDone(uid, lessonId, pct = null) {
    if (!isTrialLessonId(lessonId)) throw new Error('See tund ei ole proovimoodulis.');
    const { db } = requireFirebaseClient();
    const at = new Date().toISOString();
    await updateDoc(doc(db, 'trialLearners', uid), { [`done.${lessonId}`]: { at, pct }, lastActiveAt: at });
  },
  /** starts conversation n (1…3) and counts it; refused after TRIAL_TALKS (the rules hold the same cap) */
  async startTalk(uid, lessonId) {
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'trialLearners', uid);
    return runTransaction(db, async (tx) => {
      const snap = await tx.get(ref);
      const used = Number(snap.data()?.talksUsed) || 0;
      if (used >= TRIAL_TALKS) throw new Error('Proovimooduli vestlused on kasutatud.');
      const n = String(used + 1);
      const at = new Date().toISOString();
      tx.set(doc(db, 'trialLearners', uid, 'talks', n), { lessonId, turns: [], closed: false, startedAt: at });
      tx.update(ref, { talksUsed: used + 1, lastActiveAt: at });
      return n;
    });
  },
};
