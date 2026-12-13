import { collection, doc, documentId, getDoc, getDocs, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { shareInFlight } from './shareInFlight.js';
import { nextPracticeToday, practiceDaysOf } from '../../features/practice/progress.js';
import { recordResults } from '../../features/practice/grammarStats.js';
import { recordOwn } from '../../features/practice/engine/ownSchedule.js';

// „Viimati sees” and the last „Minu vead” review on the account document (owner 2026-10-23: the teacher sees when the
// student was in and whether he practises). The rules (validPresence) allow only the server's time for lastSeenAt and a
// small practice map { errorsDate, errorsPct, days ≤ 60 } plus „Täna” (features/practice/progress.js: today, xp,
// learnDays); staff read the account of a student they teach.
export const SEEN_EVERY_MS = 6 * 3600000;
export const PRACTICE_DAYS = 60;
const SELF_ROLES = ['student', 'parent'];

const millis = (value) => (typeof value?.toMillis === 'function' ? value.toMillis() : Date.parse(value || '') || 0);

export function shouldMarkSeen(user, now = Date.now()) {
  if (!user?.uid || !user.profile || !Object.keys(user.profile).length) return false;
  if (user.approvalStatus && user.approvalStatus !== 'approved') return false;
  if (!user.roles?.some((role) => SELF_ROLES.includes(role))) return false;
  return now - millis(user.profile.lastSeenAt) >= SEEN_EVERY_MS;
}

// the practice map after one more „Minu vead” review: the last result and the days practised (newest last)
export function nextPractice(current = {}, { date, pct }) {
  const days = [...new Set([...(Array.isArray(current?.days) ? current.days : []), date])].filter((day) => /^\d{4}-\d{2}-\d{2}$/.test(day)).sort().slice(-PRACTICE_DAYS);
  // the „Täna” keys (today, xp, learnDays) stay as they are
  const rest = current && typeof current === 'object' ? current : {};
  return { ...rest, errorsDate: date, errorsPct: Math.max(0, Math.min(100, Math.round(Number(pct) || 0))), days };
}

// one write at a time from this browser, so a finished step and the XP of the same moment never overwrite each other
let queue = Promise.resolve();

// the student's own account on a card (or on any card of a person: StudentsPage groups cards)
export function accountUid(student) {
  const cards = Array.isArray(student?.records) && student.records.length ? [student, ...student.records] : [student];
  for (const card of cards) {
    const uid = card?.linkedUserId || card?.studentUid || (Array.isArray(card?.linkedUserIds) ? card.linkedUserIds[0] : '');
    if (uid) return uid;
  }
  return '';
}

// the newest of the visit, the last „Minu vead” day and the last Harjuta day (ms), 0 when unknown
export const lastSeenOf = (entry) => {
  const days = practiceDaysOf(entry?.practice);
  const lastDay = days.length ? Date.parse(`${days[days.length - 1]}T12:00:00`) || 0 : 0;
  return Math.max(entry?.lastSeenAt || 0, entry?.practice?.errorsDate ? Date.parse(`${entry.practice.errorsDate}T12:00:00`) || 0 : 0, lastDay);
};

export const presenceService = {
  // the student's app shows a lesson invitation: „on the site now” for the waiting teacher (inviteWait.js); the rules
  // (validPresence) take only the server's time
  async markSeenNow(uid) {
    if (!uid) return false;
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'users', uid), { lastSeenAt: serverTimestamp() }, { merge: true });
    return true;
  },
  // the teacher waits: the student's lastSeenAt as it changes (staff read accounts)
  watchSeen(uid, onChange, onError) {
    if (!uid) { onChange(null); return () => {}; }
    const { db } = requireFirebaseClient();
    return onSnapshot(doc(db, 'users', uid), (snapshot) => onChange(snapshot.exists() ? snapshot.data().lastSeenAt || null : null), onError);
  },
  async markSeen(user) {
    if (!shouldMarkSeen(user)) return false;
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'users', user.uid), { lastSeenAt: serverTimestamp() }, { merge: true });
    return true;
  },
  // „Minu vead”: only its own keys, in the same queue as „Täna”. Writing the whole map back from an older read undid
  // XP that „Täna” had just saved, and the rules refuse a total that shrinks (clientErrors „set users/{id}”, 11-26…30)
  savePractice(uid, entry) {
    if (!uid) return Promise.resolve(null);
    const run = queue.then(async () => {
      const { db } = requireFirebaseClient();
      const snapshot = await getDoc(doc(db, 'users', uid));
      const practice = nextPractice(snapshot.exists() ? snapshot.data().practice : {}, entry);
      const own = { errorsDate: practice.errorsDate, errorsPct: practice.errorsPct, days: practice.days };
      await setDoc(doc(db, 'users', uid), { practice: own }, { merge: true });
      return practice;
    });
    queue = run.catch(() => null);
    return run;
  },
  // „Täna”: steps done today and practice XP (progress.js); read, merged and written back in order
  saveToday(uid, update) {
    if (!uid) return Promise.resolve(null);
    const run = queue.then(async () => {
      const { db } = requireFirebaseClient();
      const snapshot = await getDoc(doc(db, 'users', uid));
      const practice = nextPracticeToday(snapshot.exists() ? snapshot.data().practice : {}, update);
      await setDoc(doc(db, 'users', uid), { practice }, { merge: true });
      return practice;
    });
    queue = run.catch(() => null);
    return run;
  },
  // Harjuta grammar (grammarStats.js): one finished practice's first answers, merged into the stored map in order
  saveGrammar(uid, results, options) {
    if (!uid) return Promise.resolve(null);
    const run = queue.then(async () => {
      const { db } = requireFirebaseClient();
      const snapshot = await getDoc(doc(db, 'users', uid));
      const current = snapshot.exists() ? snapshot.data().practice || {} : {};
      const practice = { ...current, grammar: recordResults(current.grammar, results, options) };
      await setDoc(doc(db, 'users', uid), { practice }, { merge: true });
      return practice;
    });
    queue = run.catch(() => null);
    return run;
  },
  // „Paranda oma lause” (engine/ownSchedule.js): the own lesson sentences' schedule, written whole (mergeFields) so a
  // sentence dropped from the map goes away; nothing else of `practice` changes
  saveOwn(uid, results, options) {
    if (!uid) return Promise.resolve(null);
    const run = queue.then(async () => {
      const { db } = requireFirebaseClient();
      const snapshot = await getDoc(doc(db, 'users', uid));
      const current = snapshot.exists() ? snapshot.data().practice || {} : {};
      const own = recordOwn(current.own, results, options);
      if (!own) return null;
      await setDoc(doc(db, 'users', uid), { practice: { own } }, { mergeFields: ['practice.own'] });
      return { ...current, own };
    });
    queue = run.catch(() => null);
    return run;
  },
  // many students at once (the students list, the dashboard): Map studentId → { lastSeenAt, practice }
  // two dashboard cards asking at once („Riskis õpilased”, „Täna”) share one read
  forStudents(students = []) {
    const key = students.map((student) => `${student?.id || ''}:${accountUid(student)}`).join(',');
    return shareInFlight(`presence:${key}`, () => presenceService.readForStudents(students));
  },
  async readForStudents(students = []) {
    const byUid = new Map();
    students.forEach((student) => { const uid = accountUid(student); if (uid && student?.id) byUid.set(uid, [...(byUid.get(uid) || []), student.id]); });
    const uids = [...byUid.keys()];
    if (!uids.length) return new Map();
    const { db } = requireFirebaseClient();
    const chunks = Array.from({ length: Math.ceil(uids.length / 30) }, (_, index) => uids.slice(index * 30, index * 30 + 30));
    const snapshots = await Promise.all(chunks.map((chunk) => getDocs(query(collection(db, 'users'), where(documentId(), 'in', chunk)))));
    const result = new Map();
    snapshots.forEach((snapshot) => snapshot.docs.forEach((account) => {
      const data = account.data();
      const entry = { lastSeenAt: millis(data.lastSeenAt), practice: data.practice || null };
      (byUid.get(account.id) || []).forEach((studentId) => result.set(studentId, entry));
    }));
    return result;
  },
  // what the teacher sees: the student's own account (linkedUserId / studentUid / the first linked account)
  async forStudent(studentId) {
    if (!studentId) return null;
    const { db } = requireFirebaseClient();
    const card = await getDoc(doc(db, 'students', studentId));
    const data = card.exists() ? card.data() : {};
    const uid = data.linkedUserId || data.studentUid || (Array.isArray(data.linkedUserIds) ? data.linkedUserIds[0] : '');
    if (!uid) return { hasAccount: false };
    const account = await getDoc(doc(db, 'users', uid));
    const profile = account.exists() ? account.data() : {};
    return { hasAccount: account.exists(), lastSeenAt: millis(profile.lastSeenAt), practice: profile.practice || null };
  },
};
