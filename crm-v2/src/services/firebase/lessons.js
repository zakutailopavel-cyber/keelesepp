import { collection, doc, getDocs, query, runTransaction, updateDoc, where, writeBatch } from 'firebase/firestore';
import { financeApi } from './financeApi.js';
import { requireFirebaseClient } from './client.js';
import { shareInFlight } from './shareInFlight.js';
import { canonicalTeacherName } from '../../utils/teachers.js';
import { lessonStaffMarksService } from './lessonStaffMarks.js';

export function normalizeLesson(id, data = {}) {
  return {
    id,
    ...data,
    studentId: String(data.studentId || '').trim(),
    studentName: String(data.studentName || '').trim(),
    teacher: canonicalTeacherName(data.teacher),
    date: String(data.date || '').trim(),
    status: data.status || '',
    billingStatus: data.billingStatus || '',
  };
}

function newestFirst(left, right) {
  return `${right.date || ''}:${right.id || ''}`.localeCompare(`${left.date || ''}:${left.id || ''}`);
}

// „Makstud sularahas” (owner 2026-11-10): the mark of a cash-paid lesson stays until the cash mark is taken back
// (the rules refuse it too)
const CASH_PAID_LOCKED = 'Tund on makstud sularahas: võta enne sularaha märge tagasi (või palu adminil see Kassas tühistada).';

// a lesson that took (or owes) a package credit: the rules keep it from a direct delete, the server removes it and gives
// the credit back through the package ledger (financeApi.deleteLessonJournal, Fable review T2 2026-11-12)
export function lessonHasPackageMovement(record = {}) {
  return ['consumed', 'needs_attention'].includes(record.packageConsumptionStatus || '');
}

const isPermissionDenied = (error) => ['permission-denied', 'firestore/permission-denied'].includes(error?.code);

// the server's refusals of /lessons/journal/delete in the teacher's words
export function removeMarkServerError(error) {
  const text = String(error?.message || '');
  if (/financial status/i.test(text)) return Object.assign(new Error('Tund on juba arvel: paranda see Finantsides.'), { cause: error });
  if (/paid in cash/i.test(text)) return Object.assign(new Error(CASH_PAID_LOCKED), { cause: error });
  if (/period .* is closed/i.test(text)) return Object.assign(new Error('Selle kuu finantsperiood on suletud: märget saab muuta ainult admin Finantsides.'), { cause: error });
  if (/another teacher/i.test(text)) return Object.assign(new Error('See tund kuulub teisele õpetajale: märget saab eemaldada tema või admin.'), { cause: error });
  if (/package movement must be resolved/i.test(text)) return Object.assign(new Error('Tund on tunnipaketist maha arvatud ja server ei saanud märget veel eemaldada. Palu adminil märge eemaldada.'), { cause: error });
  if (/not found/i.test(text)) return Object.assign(new Error('Tunni märget enam ei ole (keegi eemaldas selle juba).'), { cause: error });
  return error;
}

export async function removeMarkOnServer(record) {
  try { return await financeApi.deleteLessonJournal(record.id); } catch (error) { throw removeMarkServerError(error); }
}

function accountingLessonId(source, occurrenceDate, studentId) {
  return `${source}_${occurrenceDate}_${studentId}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 240);
}

export const lessonsService = {
  // Finance v2: exception for one "Puudus, ei teatanud" lesson — not charged on the next monthly invoice (admin only)
  async setBillingWaived(lessonId, waived, user) {
    const { db } = requireFirebaseClient();
    const value = { billingWaived: Boolean(waived), billingWaivedBy: user?.displayName || user?.email || '', billingWaivedAt: new Date().toISOString() };
    await updateDoc(doc(db, 'lessons', lessonId), value);
    return value;
  },
  async listForBilling() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(collection(db, 'lessons'));
    return snapshot.docs.map((item) => normalizeLesson(item.id, item.data())).sort(newestFirst);
  },
  listForCalendar(filters = {}) {
    return shareInFlight(`lessons:${filters.teacherUid || ''}`, () => lessonsService.readForCalendar(filters));
  },
  async readForCalendar(filters = {}) {
    const { db } = requireFirebaseClient();
    const reference = collection(db, 'lessons');
    const snapshot = await getDocs(filters.teacherUid ? query(reference, where('teacherUid', '==', filters.teacherUid)) : reference);
    return snapshot.docs.map((item) => normalizeLesson(item.id, item.data())).sort(newestFirst);
  },
  // details: { topic, topicLevel, topicModule, topicLessonId, notes, status } from the calendar lesson panel
  async completeFromSchedule(event, user, details = {}) {
    const occurrenceDate = String(event?.occurrenceDate || event?.date || '').trim();
    if (!event?.id || !event?.studentId || !/^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate)) throw new Error('Tunni seos on vigane.');
    const { db } = requireFirebaseClient();
    const id = accountingLessonId(`schedule_${event.id}`, occurrenceDate, event.studentId);
    const lessonRef = doc(db, 'lessons', id);
    const lesson = await runTransaction(db, async (batch) => {
      const existing = await batch.get(lessonRef);
      // already marked (another tab, another person, the Live room): that mark is returned as it is, flagged, so a
      // caller never offers „Võta tagasi” for a mark this tap did not write (Fable review T6)
      if (existing.exists()) return { ...normalizeLesson(existing.id, existing.data()), alreadyMarked: true };
      const createdAt = new Date().toISOString();
      const status = ['Toimunud', 'Puudus_eta', 'Puudus_p'].includes(details.status) ? details.status : 'Toimunud';
      const value = {
        scheduleId: event.id,
        occurrenceDate,
        studentId: event.studentId,
        studentName: event.studentName || '',
        teacher: canonicalTeacherName(event.teacher || user?.displayName),
        teacherUid: event.teacherUid || user?.uid || '',
        subject: event.subject || 'Eesti keel',
        topic: details.topic || event.topic || '',
        topicLevel: details.topicLevel || '',
        topicModule: details.topicModule || '',
        topicLessonId: details.topicLessonId || '',
        // where the topic came from (features/calendar/lessonTopic.js TOPIC_SOURCE); only when a topic was written
        ...(details.topicSource && (details.topic || details.topicLessonId) ? { topicSource: String(details.topicSource).slice(0, 20) } : {}),
        notes: String(details.notes || '').slice(0, 1000),
        // an absence: who cancelled and how many hours before the lesson the notice came (24-hour rule,
        // calendar/lessonCancellation.js); only when known
        // a hand-marked absence („Puudus”) is the student's: 'student' unless the caller knows better
        ...(status !== 'Toimunud' ? { cancelledBy: ['student', 'teacher', 'school'].includes(details.cancelledBy) ? details.cancelledBy : 'student' } : {}),
        ...(status !== 'Toimunud' && Number.isFinite(details.noticeHours) ? { noticeHours: details.noticeHours } : {}),
        // a late notice the admin waived („Erand: ei arvesta tasu”): the same fields as setBillingWaived + the reason;
        // the rules let only an admin create a lesson with billingWaived
        ...(status === 'Puudus_eta' && details.billingWaived === true ? {
          billingWaived: true,
          billingWaivedReason: String(details.billingWaivedReason || '').slice(0, 300),
          billingWaivedBy: String(details.billingWaivedBy || user?.displayName || user?.email || ''),
          billingWaivedAt: details.billingWaivedAt || new Date().toISOString(),
        } : {}),
        date: occurrenceDate,
        time: event.time || '',
        duration: Math.max(5, Number(event.duration) || 60),
        status,
        accountingSource: 'crm_v2',
        createdAt,
        createdByUid: user?.uid || '',
        createdByName: user?.displayName || user?.email || '',
      };
      batch.set(lessonRef, value);
      if (!event.recurring) batch.set(doc(db, 'schedule', event.id), { status: value.status, updatedAtIso: createdAt }, { merge: true });
      batch.set(doc(collection(db, 'activityLog')), {
        type: 'lesson.completed',
        label: `${event.studentName || 'Õpilane'} tund märgitud toimunuks`,
        studentId: event.studentId,
        studentName: event.studentName || '',
        byUid: user?.uid || '',
        byName: user?.displayName || user?.email || '',
        byRole: user?.roles?.[0] || '',
        createdAt,
        date: occurrenceDate,
        meta: { lessonId: id, scheduleId: event.id },
    });
    return normalizeLesson(id, value);
    });
    // „Mis oli raske?” and „the note was the recording's draft” are for staff only: NOT on the lesson record (families
    // read it) but in its staff-only companion (lessonStaffMarks.js), written whenever the mark window showed the
    // chips — an empty list means „nothing was hard”, no mark means the window had no chips. A failure there never
    // undoes the lesson mark. The returned lesson carries them in memory for the staff screen that made the mark.
    if (lesson.alreadyMarked || lesson.status !== 'Toimunud' || !Array.isArray(details.difficulties)) return lesson;
    const mark = await lessonStaffMarksService.saveQuiet(lesson, { difficulties: details.difficulties, noteSource: details.noteSource }, user);
    return mark ? { ...lesson, difficulties: mark.difficulties, ...(mark.noteSource ? { noteSource: mark.noteSource } : {}) } : lesson;
  },
  // Fix a mark made by mistake from the calendar: another status (held / absent) or back to "planned".
  // A lesson already on an invoice or in a closed period is refused by the rules; that is corrected in Finantsid.
  async changeMark(record, status, user, { scheduleRecurring = true } = {}) {
    if (!record?.id) throw new Error('Tunni märget ei leitud.');
    if (!['Toimunud', 'Puudus_eta', 'Puudus_p'].includes(status)) throw new Error('Vigane staatus.');
    if (record.invoiceId || record.billingStatus) throw new Error('Tund on juba arvel: paranda see Finantsides.');
    if (record.cashPaid?.receiptId) throw new Error(CASH_PAID_LOCKED);
    // older marks (server lesson journal) carry counter / package bookkeeping that a plain status edit would skip:
    // the server reverses the old mark, then the lesson is marked again with the new status
    if (record.accountingSource !== 'crm_v2') {
      if (!record.scheduleId || !record.studentId || !record.date) throw new Error('Selle tunni märget saab muuta ainult tunnipäevikus.');
      await financeApi.deleteLessonJournal(record.id);
      return lessonsService.completeFromSchedule({
        id: record.scheduleId, occurrenceDate: record.date, studentId: record.studentId, studentName: record.studentName,
        teacher: record.teacher, teacherUid: record.teacherUid, subject: record.subject, time: record.time, duration: record.duration,
        recurring: scheduleRecurring,
      }, user, { status, topic: record.topic || '', topicLevel: record.topicLevel || '', topicModule: record.topicModule || '', topicLessonId: record.topicLessonId || '', notes: record.notes || '' });
    }
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    const batch = writeBatch(db);
    // a checked lesson whose mark changes has to be checked again
    const unverify = record.verified ? { verified: false, verifiedAt: now, verifiedByUid: user?.uid || '', verifiedByName: user?.displayName || user?.email || '' } : {};
    // an absence is the student's (24-hour rule, calendar/lessonCancellation.js); held again → no canceller
    const canceller = status === 'Toimunud' ? (record.cancelledBy ? { cancelledBy: null } : {}) : (record.cancelledBy ? {} : { cancelledBy: 'student' });
    batch.update(doc(db, 'lessons', record.id), { status, ...canceller, ...unverify, updatedAt: now, updatedByUid: user?.uid || '', updatedByName: user?.displayName || user?.email || '' });
    if (record.scheduleId && !scheduleRecurring) batch.set(doc(db, 'schedule', record.scheduleId), { status, updatedAtIso: now }, { merge: true });
    batch.set(doc(collection(db, 'activityLog')), {
      type: 'lesson.mark_changed', label: `${record.studentName || 'Õpilane'} tunni märge muudetud`, studentId: record.studentId || '', studentName: record.studentName || '',
      byUid: user?.uid || '', byName: user?.displayName || user?.email || '', byRole: user?.roles?.[0] || '', createdAt: now, date: record.date || '',
      meta: { lessonId: record.id, scheduleId: record.scheduleId || '', from: record.status || '', to: status },
    });
    await batch.commit();
    // no longer held: its staff-only „Mis oli raske?” goes too (lessonStaffMarks.js)
    if (status !== 'Toimunud') await lessonStaffMarksService.removeQuiet(record, user);
    return { ...record, status, ...(record.verified ? { verified: false } : {}) };
  },
  // The teacher changes the topic (level / module / lesson) or the note of a marked lesson; the student and the parent
  // see it. Billing is not affected (status, date and length stay).
  async updateDetails(record, details = {}, user) {
    if (!record?.id) throw new Error('Tunni märget ei leitud.');
    const { db } = requireFirebaseClient();
    const clean = (value, max) => String(value ?? '').trim().slice(0, max);
    const value = {
      topic: clean(details.topic, 300),
      topicLevel: clean(details.topicLevel, 40),
      topicModule: clean(details.topicModule, 300),
      topicLessonId: clean(details.topicLessonId, 160),
      ...(details.topicSource ? { topicSource: clean(details.topicSource, 20) } : {}),
      notes: clean(details.notes, 1000),
      updatedAt: new Date().toISOString(),
      updatedByUid: user?.uid || '',
      updatedByName: user?.displayName || user?.email || '',
    };
    await updateDoc(doc(db, 'lessons', record.id), value);
    // the chips, when the panel showed them: staff only, next to the record (lessonStaffMarks.js)
    const mark = Array.isArray(details.difficulties) ? await lessonStaffMarksService.saveQuiet(record, { difficulties: details.difficulties, noteSource: record.noteSource }, user) : null;
    return { ...record, ...value, ...(mark ? { difficulties: mark.difficulties } : {}) };
  },
  // Admin: a held lesson is marked "held and checked" (or the check is taken back). Billing is not affected.
  async setVerified(record, verified, user) {
    if (!record?.id) throw new Error('Tunni märget ei leitud.');
    if (verified && record.status && record.status !== 'Toimunud') throw new Error('Kontrollituks saab märkida ainult toimunud tunni.');
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    const value = { verified: Boolean(verified), verifiedAt: now, verifiedByUid: user?.uid || '', verifiedByName: user?.displayName || user?.email || '' };
    const batch = writeBatch(db);
    batch.update(doc(db, 'lessons', record.id), value);
    batch.set(doc(collection(db, 'activityLog')), {
      type: verified ? 'lesson.verified' : 'lesson.unverified', label: `${record.studentName || 'Õpilane'} tund ${verified ? 'märgitud kontrollituks' : 'pole enam kontrollitud'}`,
      studentId: record.studentId || '', studentName: record.studentName || '', byUid: user?.uid || '', byName: user?.displayName || user?.email || '',
      byRole: user?.roles?.[0] || '', createdAt: now, date: record.date || '', meta: { lessonId: record.id },
    });
    await batch.commit();
    return { ...record, ...value };
  },
  // Remove the mark: the lesson is planned again. Marks written by CRM v2 are removed here; older marks may carry
  // package/counter bookkeeping, so they go through the server journal, which reverses it.
  async removeMark(record, user, { scheduleRecurring = true } = {}) {
    if (!record?.id) throw new Error('Tunni märget ei leitud.');
    if (record.invoiceId || record.billingStatus) throw new Error('Tund on juba arvel: paranda see Finantsides.');
    if (record.cashPaid?.receiptId) throw new Error(CASH_PAID_LOCKED);
    // older marks, and a mark that took a package credit (the server ledger gives the credit back)
    if (record.accountingSource !== 'crm_v2' || lessonHasPackageMovement(record)) {
      await removeMarkOnServer(record);
      await lessonStaffMarksService.removeQuiet(record, user);
      return;
    }
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    const batch = writeBatch(db);
    batch.delete(doc(db, 'lessons', record.id));
    if (record.scheduleId && !scheduleRecurring) batch.set(doc(db, 'schedule', record.scheduleId), { status: 'Planeeritud', updatedAtIso: now }, { merge: true });
    batch.set(doc(collection(db, 'activityLog')), {
      type: 'lesson.mark_removed', label: `${record.studentName || 'Õpilane'} tunni märge eemaldatud`, studentId: record.studentId || '', studentName: record.studentName || '',
      byUid: user?.uid || '', byName: user?.displayName || user?.email || '', byRole: user?.roles?.[0] || '', createdAt: now, date: record.date || '',
      meta: { lessonId: record.id, scheduleId: record.scheduleId || '', from: record.status || '' },
    });
    try {
      await batch.commit();
    } catch (error) {
      // the record in hand is older than the lesson: the server took a package credit after the mark (lesson tokens),
      // and the rules keep such a lesson from a direct delete — the server removes it and gives the credit back
      if (!isPermissionDenied(error)) throw error;
      await removeMarkOnServer(record);
    }
    // the staff-only companion of the removed mark (lessonStaffMarks.js)
    await lessonStaffMarksService.removeQuiet(record, user);
  },
  // a teacher passes their uid: with teacher scope enforced the rules let a teacher read only their own entries
  async listByStudent(studentId, { teacherUid = '' } = {}) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'lessons'), where('studentId', '==', studentId), ...(teacherUid ? [where('teacherUid', '==', teacherUid)] : [])));
    return snapshot.docs.map((item) => normalizeLesson(item.id, item.data())).sort(newestFirst);
  },
};
