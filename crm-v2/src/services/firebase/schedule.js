import { addDoc, arrayRemove, arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { shareInFlight } from './shareInFlight.js';
import { canonicalTeacherName } from '../../utils/teachers.js';

export function normalizeScheduleEvent(id, data = {}) {
  return { id, status: 'Planeeritud', duration: 60, ...data, teacher: canonicalTeacherName(data.teacher) };
}

function sort(items) {
  return items.sort((a, b) => `${a.date || a.startDate || '9999'} ${a.time || ''}`.localeCompare(`${b.date || b.startDate || '9999'} ${b.time || ''}`, 'et'));
}

const DAY_IDS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
// 'YYYY-MM-DD' → 'Mon'…, parsed at local noon so the weekday cannot shift with the time zone
const dayOfDate = (date) => (/^\d{4}-\d{2}-\d{2}$/.test(date) ? DAY_IDS[new Date(`${date}T12:00:00`).getDay()] : '');

export function payload(data, current = {}) {
  const now = new Date().toISOString();
  const date = String(data.date || current.date || '').trim();
  const recurring = Boolean(data.recurring ?? current.recurring);
  return {
    ...current,
    ...data,
    teacher: canonicalTeacherName(data.teacher || current.teacher),
    date,
    // a new date moves the weekday too (a weekly series follows its new start date); an explicit day still wins
    day: data.day || dayOfDate(String(data.date || '').trim()) || current.day || dayOfDate(date),
    time: String(data.time || current.time || '09:00'),
    duration: Math.max(5, Number(data.duration || current.duration || 60)),
    recurring,
    status: data.status || current.status || 'Planeeritud',
    // an existing entry keeps its source; a new one may name it (the planner: 'planner'), else the CRM
    source: current.source || data.source || 'keelesepp-crm-v2',
    scheduleVersion: 2,
    updatedAtIso: now,
    ...(recurring ? { startDate: date } : {}),
  };
}

function minutes(value) {
  const [hours, mins] = String(value || '').split(':').map(Number);
  return Number.isFinite(hours) && Number.isFinite(mins) ? hours * 60 + mins : 0;
}

// Lessons of the same teacher that overlap the candidate (parallel lessons are allowed; this is for showing them).
export function scheduleOverlaps(items, candidate, excludeId = '') {
  const start = minutes(candidate.time);
  const end = start + Number(candidate.duration || 60);
  return items.filter((item) => {
    if (item.id === excludeId || item.status === 'Tühistatud') return false;
    if ((item.date || item.startDate) !== candidate.date) return false;
    if (candidate.teacherUid && item.teacherUid ? item.teacherUid !== candidate.teacherUid : item.teacher !== candidate.teacher) return false;
    const itemStart = minutes(item.time);
    return start < itemStart + Number(item.duration || 60) && end > itemStart;
  });
}

export function hasScheduleConflict(items, candidate, excludeId = '') {
  const start = minutes(candidate.time);
  const end = start + Number(candidate.duration || 60);
  return items.some((item) => {
    if (item.id === excludeId || item.status === 'Tühistatud') return false;
    if ((item.date || item.startDate) !== candidate.date) return false;
    if (candidate.teacherUid && item.teacherUid ? item.teacherUid !== candidate.teacherUid : item.teacher !== candidate.teacher) return false;
    const itemStart = minutes(item.time);
    return start < itemStart + Number(item.duration || 60) && end > itemStart;
  });
}

// Substitutes are assigned by the administrator (owner 2026-12-01, firestore.rules mayTeach): a teacher creating a
// calendar entry for a card they do not teach is refused — said in the teacher's words, not as a generic error
export const SUBSTITUTE_BY_ADMIN = 'Asendust määrab administraator.';
export function substituteRefusal(error) {
  if (error?.code !== 'permission-denied') return error;
  const refusal = new Error(SUBSTITUTE_BY_ADMIN);
  // no `code`: firebaseErrorMessage would show its generic text for permission-denied
  refusal.cause = error;
  return refusal;
}

export const scheduleService = {
  async list(filters = {}) {
    const { db } = requireFirebaseClient();
    const reference = collection(db, 'schedule');
    const snapshot = await getDocs(filters.teacherUid ? query(reference, where('teacherUid', '==', filters.teacherUid)) : reference);
    return sort(snapshot.docs.map((item) => normalizeScheduleEvent(item.id, item.data())));
  },
  // a teacher passes their uid: with teacher scope enforced the rules let a teacher read only their own entries
  // the student's home page and its pet companion ask at the same moment: one read (shareInFlight.js)
  listByStudent(studentId, { teacherUid = '' } = {}) {
    return shareInFlight(`schedule:${studentId}:${teacherUid}`, () => scheduleService.readByStudent(studentId, { teacherUid }));
  },
  async readByStudent(studentId, { teacherUid = '' } = {}) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'schedule'), where('studentId', '==', studentId), ...(teacherUid ? [where('teacherUid', '==', teacherUid)] : [])));
    return sort(snapshot.docs.map((item) => normalizeScheduleEvent(item.id, item.data())));
  },
  // one entry (the side drawer's lesson panel, owner 2026-11-09); the rules decide as for the list (a teacher: own)
  async get(id) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'schedule', id));
    return snapshot.exists() ? normalizeScheduleEvent(snapshot.id, snapshot.data()) : null;
  },
  async create(data) {
    const { db } = requireFirebaseClient();
    const value = { ...payload(data), createdAt: data.date, createdAtIso: new Date().toISOString() };
    let reference;
    try { reference = await addDoc(collection(db, 'schedule'), value); } catch (error) { throw substituteRefusal(error); }
    return normalizeScheduleEvent(reference.id, value);
  },
  async update(id, data, current = {}) {
    const { db } = requireFirebaseClient();
    const value = payload(data, current);
    delete value.id;
    delete value.occurrenceDate;
    delete value.occurrenceId;
    await updateDoc(doc(db, 'schedule', id), value);
    return normalizeScheduleEvent(id, value);
  },
  // exact field changes for drag and drop (no recalculation of other fields)
  // `delta` = { excludeAdd: [dates] } or { excludeRemove: [dates] }: one date goes into or out of a weekly series'
  // `excludedDates` without rewriting the whole list, so a tab that was opened hours ago cannot wipe a date another
  // device excluded in the meantime (audit 2026-11-28). `fields.excludedDates` is then only the caller's local view.
  async patch(id, fields, delta) {
    const { db } = requireFirebaseClient();
    const value = { ...fields, updatedAtIso: new Date().toISOString() };
    if (delta?.excludeAdd?.length) value.excludedDates = arrayUnion(...delta.excludeAdd);
    else if (delta?.excludeRemove?.length) value.excludedDates = arrayRemove(...delta.excludeRemove);
    await updateDoc(doc(db, 'schedule', id), value);
    return { id, ...fields };
  },
  // Undo of a delete: the same record comes back under the same id (Google Calendar gets it again too).
  async restore(id, data) {
    const { db } = requireFirebaseClient();
    const value = { ...data, updatedAtIso: new Date().toISOString() };
    delete value.id;
    // a lesson imported from Google had its Google event deleted with it: KeeleSepp puts it back as its own event
    if (value.source === 'gcal') {
      value.gcalImportSuppressed = true;
      delete value.gcalEventId;
      delete value.gcalEtag;
      delete value.gcalSyncHash;
    }
    await setDoc(doc(db, 'schedule', id), value);
    return normalizeScheduleEvent(id, value);
  },
  async remove(id) {
    const { db } = requireFirebaseClient();
    await deleteDoc(doc(db, 'schedule', id));
  },
  // `cancellation` = { cancelledBy, noticeHours, cancelledAt, cancelledByUid } („Kes tühistas?”, calendar/lessonCancellation.js)
  async cancel(id, current = {}, cancellation = {}) {
    return this.update(id, { ...cancellation, status: 'Tühistatud' }, current);
  },
};
