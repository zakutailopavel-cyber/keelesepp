import { collection, doc, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// „Tasememõõt” (owner 2026-11-29, docs/LEVEL_MEASUREMENT.md): the same short task three times in a course — algus,
// keskel, lõpp: a letter of ~120 words and one minute of speech. The teacher gives four points 0–5 (kiri · sisu,
// kiri · keel, kõne · sisu, kõne · keel) = 20.
//   levelMeasurements/{studentId}__{subjectKey}__{point}  { studentId, subject, level, point, date, scores[4], by, byName, at }
//   levelSignals/{studentId}__{subjectKey}                 { studentId, subject, lights 'yg-', months '2026-10,2026-11,', at }
// Only the card's staff read the points (firestore.rules); the student reads only the colours of levelSignals, the
// parents nothing. Saving writes both in one batch, so the colours never lag behind the points. Nothing is deleted.
export const MEASURE_POINTS = Object.freeze([
  { id: 'algus', label: 'Algus' },
  { id: 'keskel', label: 'Keskel' },
  { id: 'lopp', label: 'Lõpp' },
]);
export const MEASURE_CRITERIA = Object.freeze([
  { id: 'ws', label: 'Kiri · sisu' },
  { id: 'wl', label: 'Kiri · keel' },
  { id: 'ss', label: 'Kõne · sisu' },
  { id: 'sl', label: 'Kõne · keel' },
]);
export const MEASURE_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const MEASURE_MAX = 20;
// the Harno line on the curve: 60 % of the points (12 / 20)
export const HARNO_SHARE = 0.6;

const POINT_IDS = MEASURE_POINTS.map((point) => point.id);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// "Eesti keel" → "eesti-keel" (the document id part; the subject itself is kept as written)
export function subjectKey(subject) {
  return String(subject || '').trim().toLocaleLowerCase('et').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'aine';
}
export const measurementId = (studentId, subject, point) => `${studentId}__${subjectKey(subject)}__${point}`;
export const signalId = (studentId, subject) => `${studentId}__${subjectKey(subject)}`;

const score = (value) => (Number.isInteger(value) && value >= 0 && value <= 5 ? value : null);

export function normalizeMeasurement(id, data = {}) {
  const scores = Array.isArray(data.scores) && data.scores.length === 4 ? data.scores.map(score) : [null, null, null, null];
  const complete = scores.every((value) => value !== null);
  return {
    id,
    studentId: String(data.studentId || ''),
    subject: String(data.subject || ''),
    level: MEASURE_LEVELS.includes(data.level) ? data.level : '',
    point: POINT_IDS.includes(data.point) ? data.point : '',
    date: DATE.test(String(data.date || '')) ? data.date : '',
    scores,
    total: complete ? scores.reduce((sum, value) => sum + value, 0) : null,
    kiri: complete ? scores[0] + scores[1] : null,
    kone: complete ? scores[2] + scores[3] : null,
    by: String(data.by || ''),
    byName: String(data.byName || ''),
    at: String(data.at || ''),
  };
}

// what „Hinda” sends; throws a plain Estonian message when something is missing
export function measurementRecord({ studentId, subject, level, point, date, scores }, user = {}, now = new Date().toISOString()) {
  if (!studentId) throw new Error('Õpilane puudub.');
  if (!String(subject || '').trim()) throw new Error('Vali õppeaine.');
  if (!POINT_IDS.includes(point)) throw new Error('Vali mõõt: algus, keskel või lõpp.');
  if (!DATE.test(String(date || ''))) throw new Error('Vali kuupäev.');
  if (!MEASURE_LEVELS.includes(level)) throw new Error('Vali kursuse tase.');
  if (!Array.isArray(scores) || scores.length !== 4 || scores.some((value) => score(value) === null)) throw new Error('Pane kõik neli hinnet (0–5).');
  return {
    studentId, subject: String(subject).trim().slice(0, 80), level, point, date, scores: scores.map(Number),
    by: user.uid || '', byName: String(user.displayName || user.email || '').slice(0, 160), at: now,
  };
}

// the colour of one measurement from its share of 20 points: < 50 % red, 50–69 % yellow, ≥ 70 % green
export function lightOf(total) {
  if (!Number.isFinite(total)) return '';
  const share = total / MEASURE_MAX;
  if (share >= 0.7) return 'g';
  if (share >= 0.5) return 'y';
  return 'r';
}

// the learner's copy of one subject's measurements: colours and months only, no numbers
export function signalOf(measurements = [], studentId, subject) {
  const of = (point) => measurements.find((item) => item.studentId === studentId && item.subject === subject && item.point === point && item.total !== null);
  return {
    studentId,
    subject,
    lights: POINT_IDS.map((point) => lightOf(of(point)?.total) || '-').join(''),
    months: POINT_IDS.map((point) => (of(point)?.date || '').slice(0, 7)).join(','),
  };
}

export function normalizeSignal(id, data = {}) {
  const lights = /^[-ryg]{3}$/.test(String(data.lights || '')) ? data.lights : '---';
  const months = String(data.months || ',,').split(',');
  return {
    id,
    studentId: String(data.studentId || ''),
    subject: String(data.subject || ''),
    points: POINT_IDS.map((point, index) => ({ point, light: lights[index] === '-' ? '' : lights[index], month: /^\d{4}-\d{2}$/.test(months[index] || '') ? months[index] : '' })),
  };
}

const byDate = (a, b) => a.date.localeCompare(b.date) || POINT_IDS.indexOf(a.point) - POINT_IDS.indexOf(b.point);

export const levelMeasurementsService = {
  async listForStudent(studentId) {
    if (!studentId) return [];
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'levelMeasurements'), where('studentId', '==', studentId)));
    return snapshot.docs.map((item) => normalizeMeasurement(item.id, item.data())).sort(byDate);
  },
  // the admin's „Kas kursus õpetab?” (the rules let only the admin read every card's points)
  async listAll() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(collection(db, 'levelMeasurements'));
    return snapshot.docs.map((item) => normalizeMeasurement(item.id, item.data())).sort(byDate);
  },
  // one measurement (new or corrected) and the learner's colours of that subject, in one batch
  async save(input, user, known = []) {
    const { db } = requireFirebaseClient();
    const record = measurementRecord(input, user);
    const id = measurementId(record.studentId, record.subject, record.point);
    const saved = normalizeMeasurement(id, record);
    const all = [...known.filter((item) => item.id !== id), saved];
    const batch = writeBatch(db);
    batch.set(doc(db, 'levelMeasurements', id), record);
    batch.set(doc(db, 'levelSignals', signalId(record.studentId, record.subject)), { ...signalOf(all, record.studentId, record.subject), at: record.at });
    await batch.commit();
    return saved;
  },
  // the learner's own colours („Sinu areng”)
  async listSignals(studentIds = []) {
    const ids = [...new Set(studentIds.filter(Boolean))];
    if (!ids.length) return [];
    const { db } = requireFirebaseClient();
    const lists = await Promise.all(ids.map((studentId) => getDocs(query(collection(db, 'levelSignals'), where('studentId', '==', studentId)))));
    return lists.flatMap((snapshot) => snapshot.docs.map((item) => normalizeSignal(item.id, item.data())));
  },
};
