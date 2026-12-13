import { collection, doc, getDoc, getDocs, runTransaction, writeBatch } from 'firebase/firestore';
import { lessonHasPackageMovement, removeMarkOnServer } from './lessons.js';
import { requireFirebaseClient } from './client.js';
import { canonicalTeacherName, isSameTeacher } from '../../utils/teachers.js';
import { localDate } from '../../utils/localDate.js';
import { cleanTeacherHistory, groupTeacherOn, taughtBy, withTeacherChange } from '../../utils/groupTeachers.js';

const DAYS = new Set(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);

function clean(value) {
  return String(value || '').trim();
}

function uniqueIds(values = []) {
  return [...new Set(values.filter((value) => typeof value === 'string' && value.trim()).map((value) => value.trim()))];
}

function lessonValue(lesson = {}) {
  return {
    ...lesson,
    id: clean(lesson.id),
    day: DAYS.has(lesson.day) ? lesson.day : 'Mon',
    time: /^\d{2}:\d{2}$/.test(lesson.time || '') ? lesson.time : '16:00',
    duration: Math.max(5, Number(lesson.duration) || 60),
    startDate: clean(lesson.startDate) || localDate(),
    recurring: lesson.recurring !== false,
    status: lesson.status || 'Planeeritud',
    attendance: lesson.attendance && typeof lesson.attendance === 'object' ? lesson.attendance : {},
  };
}

export function normalizeGroup(id, data = {}) {
  const lessons = Array.isArray(data.lessons) ? data.lessons.map(lessonValue).filter((lesson) => lesson.id) : [];
  const lessonIds = new Set(lessons.map((lesson) => lesson.id));
  const studentLessonMap = Object.fromEntries(Object.entries(data.studentLessonMap || {}).map(([studentId, ids]) => [
    studentId,
    uniqueIds(Array.isArray(ids) ? ids : []).filter((lessonId) => lessonIds.has(lessonId)),
  ]));
  return {
    id,
    ...data,
    name: clean(data.name),
    teacher: canonicalTeacherName(clean(data.teacher)),
    teacherUid: clean(data.teacherUid),
    teacherHistory: cleanTeacherHistory(data.teacherHistory),
    subject: clean(data.subject) || 'Eesti keel',
    level: clean(data.level) || 'A1',
    active: data.active !== false,
    students: uniqueIds(data.students),
    lessons,
    studentLessonMap,
  };
}

// „Täida grupp”: the age group, seats and ages of a group (owner 2026-10-26)
const AUDIENCE_VALUES = new Set(['', 'adult', 'school', 'preschool']);
export function groupSettings(data = {}) {
  const number = (value, min, max) => { const n = Math.round(Number(value)); return Number.isFinite(n) && n >= min && n <= max ? n : null; };
  const audience = AUDIENCE_VALUES.has(clean(data.audience)) ? clean(data.audience) : '';
  return {
    audience,
    capacity: number(data.capacity, 1, 30),
    ageFrom: audience && audience !== 'adult' ? number(data.ageFrom, 3, 18) : null,
    ageTo: audience && audience !== 'adult' ? number(data.ageTo, 3, 18) : null,
  };
}

function requireAdmin(user) {
  if (!user?.roles?.includes('admin')) throw new Error('Ainult administraator saab gruppe muuta.');
}

function requireStaff(user) {
  if (!user?.roles?.some((role) => role === 'admin' || role === 'teacher')) throw new Error('Kohalolu saab märkida ainult õpetaja või administraator.');
}

function activity(batch, db, type, label, group, user, meta = {}) {
  const createdAt = new Date().toISOString();
  batch.set(doc(collection(db, 'activityLog')), {
    type,
    label,
    byUid: user.uid,
    byName: user.displayName || user.email || 'Administraator',
    byRole: 'admin',
    createdAt,
    date: createdAt.slice(0, 10),
    meta: { groupId: group.id || '', groupName: group.name || '', ...meta },
  });
}

function nextLessonId() {
  return globalThis.crypto?.randomUUID?.() || `gl-${Date.now()}`;
}

function attendanceLessonId(groupId, lessonId, occurrenceDate, studentId) {
  return `group_${groupId}_${lessonId}_${occurrenceDate}_${studentId}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 240);
}

export const groupsService = {
  async list(filters = {}) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(collection(db, 'groups'));
    return snapshot.docs
      .map((item) => normalizeGroup(item.id, item.data()))
      .filter((group) => group.active)
      .filter((group) => !filters.teacherUid || group.teacherUid === filters.teacherUid || (!group.teacherUid && isSameTeacher(group.teacher, filters.teacherName))
        // the calendar also shows a former teacher the group lessons he gave before the teacher changed
        || (filters.includeFormer && taughtBy(group, filters.teacherUid)))
      .sort((left, right) => left.name.localeCompare(right.name, 'et', { sensitivity: 'base', numeric: true }));
  },

  async create(data, user) {
    requireAdmin(user);
    const name = clean(data.name);
    if (!name) throw new Error('Sisesta grupi nimi.');
    const { db } = requireFirebaseClient();
    const reference = doc(collection(db, 'groups'));
    const value = normalizeGroup(reference.id || '', {
      name,
      teacher: clean(data.teacher),
      teacherUid: clean(data.teacherUid),
      subject: clean(data.subject) || 'Eesti keel',
      level: clean(data.level) || 'A1',
      ...groupSettings(data),
      students: [],
      lessons: [],
      studentLessonMap: {},
      active: true,
      createdAt: new Date().toISOString().slice(0, 10),
      createdBy: user.displayName || user.email || '',
      createdByUid: user.uid,
    });
    const batch = writeBatch(db);
    batch.set(reference, value);
    activity(batch, db, 'group.created', `${name} loodud`, value, user);
    await batch.commit();
    return value;
  },

  async remove(group, students = [], user) {
    requireAdmin(user);
    if (!group?.id) throw new Error('Gruppi ei leitud.');
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    for (const studentId of group.students || []) {
      const student = students.find((item) => item.id === studentId);
      if (!student || student.group === group.name) batch.set(doc(db, 'students', studentId), { group: '', updatedAt: new Date().toISOString().slice(0, 10) }, { merge: true });
    }
    batch.delete(doc(db, 'groups', group.id));
    activity(batch, db, 'group.deleted', `${group.name || 'Grupp'} kustutatud`, group, user, { studentIds: group.students || [] });
    await batch.commit();
  },

  async updateSettings(group, data, user) {
    requireAdmin(user);
    if (!group?.id) throw new Error('Gruppi ei leitud.');
    const value = groupSettings(data);
    if (value.ageFrom && value.ageTo && value.ageFrom > value.ageTo) throw new Error('Vanus „alates” on suurem kui „kuni”.');
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    batch.set(doc(db, 'groups', group.id), { ...value, updatedAt: new Date().toISOString() }, { merge: true });
    activity(batch, db, 'group.settings', `${group.name || 'Grupp'}: sihtrühm ja kohad`, group, user, value);
    await batch.commit();
    return value;
  },

  // „Muuda gruppi” (admin bug 2026-11-03): name, teacher, subject, level, age group and seats of an existing group.
  // A new name is copied onto the members' cards that carry the old one. A new teacher takes the lessons from
  // `teacherFrom` (default today) on; the lessons before stay with the old teacher (teacherHistory). Marked lessons
  // (`lessons` documents) keep the teacher they were marked with.
  async update(group, data, user, { students = [], teacherFrom = localDate() } = {}) {
    requireAdmin(user);
    if (!group?.id) throw new Error('Gruppi ei leitud.');
    const name = clean(data.name);
    if (!name) throw new Error('Sisesta grupi nimi.');
    const settings = groupSettings(data);
    if (settings.ageFrom && settings.ageTo && settings.ageFrom > settings.ageTo) throw new Error('Vanus „alates” on suurem kui „kuni”.');
    const { db } = requireFirebaseClient();
    const groupRef = doc(db, 'groups', group.id);
    return runTransaction(db, async (batch) => {
      const snapshot = await batch.get(groupRef);
      if (!snapshot.exists()) throw new Error('Gruppi ei leitud.');
      const current = normalizeGroup(snapshot.id, snapshot.data());
      const teacher = withTeacherChange(current, { teacher: canonicalTeacherName(clean(data.teacher)), teacherUid: clean(data.teacherUid), from: teacherFrom });
      if (!teacher.teacher && !teacher.teacherUid) throw new Error('Vali õpetaja.');
      const updatedAt = new Date().toISOString();
      const value = {
        name,
        teacher: teacher.teacher,
        teacherUid: teacher.teacherUid,
        teacherHistory: teacher.teacherHistory,
        subject: clean(data.subject) || 'Eesti keel',
        level: clean(data.level) || 'A1',
        ...settings,
        updatedAt,
      };
      batch.set(groupRef, value, { merge: true });
      if (name !== current.name) {
        for (const studentId of current.students || []) {
          const student = students.find((item) => item.id === studentId);
          if (!student || !clean(student.group) || student.group === current.name) batch.set(doc(db, 'students', studentId), { group: name, updatedAt: updatedAt.slice(0, 10) }, { merge: true });
        }
      }
      const changes = Object.fromEntries(['name', 'teacher', 'subject', 'level', 'audience', 'capacity'].filter((key) => String(current[key] ?? '') !== String(value[key] ?? '')).map((key) => [key, { from: current[key] ?? '', to: value[key] ?? '' }]));
      activity(batch, db, 'group.updated', `${name}: grupi andmed muudetud`, { ...current, name }, user, { changes, ...(teacher.changed ? { teacherFrom } : {}) });
      return { ...current, ...value };
    });
  },

  async setStudent(group, student, shouldAdd, user) {
    requireAdmin(user);
    if (!group?.id || !student?.id) throw new Error('Gruppi või õpilast ei leitud.');
    const { db } = requireFirebaseClient();
    const groupRef = doc(db, 'groups', group.id);
    return runTransaction(db, async (batch) => {
      const snapshot = await batch.get(groupRef);
      if (!snapshot.exists()) throw new Error('Gruppi ei leitud.');
      const group = normalizeGroup(snapshot.id, snapshot.data());
      const students = new Set(group.students || []);
      const studentLessonMap = { ...(group.studentLessonMap || {}) };
      const lessonIds = (group.lessons || []).map((lesson) => lesson.id);
      if (shouldAdd) {
        students.add(student.id);
        if (!Array.isArray(studentLessonMap[student.id])) studentLessonMap[student.id] = lessonIds;
      } else {
        students.delete(student.id);
        delete studentLessonMap[student.id];
      }
      const updatedAt = new Date().toISOString();
      batch.set(doc(db, 'groups', group.id), { students: [...students], studentLessonMap, updatedAt }, { merge: true });
      batch.set(doc(db, 'students', student.id), { group: shouldAdd ? group.name : '', updatedAt: updatedAt.slice(0, 10) }, { merge: true });
      activity(batch, db, shouldAdd ? 'group.student_added' : 'group.student_removed', `${student.name || 'Õpilane'} ${shouldAdd ? 'lisatud gruppi' : 'eemaldatud grupist'}`, group, user, { studentId: student.id });

    });
  },

  async addLesson(group, draft, user) {
    requireAdmin(user);
    if (!group?.id) throw new Error('Gruppi ei leitud.');
    const { db } = requireFirebaseClient();
    const groupRef = doc(db, 'groups', group.id);
    return runTransaction(db, async (batch) => {
      const snapshot = await batch.get(groupRef);
      if (!snapshot.exists()) throw new Error('Gruppi ei leitud.');
      const group = normalizeGroup(snapshot.id, snapshot.data());
      const lesson = lessonValue({ ...draft, id: nextLessonId() });
      const existingLessonIds = (group.lessons || []).map((item) => item.id);
      const studentLessonMap = { ...(group.studentLessonMap || {}) };
      (group.students || []).forEach((studentId) => {
        const assigned = Array.isArray(studentLessonMap[studentId]) ? studentLessonMap[studentId] : existingLessonIds;
        studentLessonMap[studentId] = uniqueIds([...assigned, lesson.id]);
      });
      batch.set(doc(db, 'groups', group.id), { lessons: [...(group.lessons || []), lesson], studentLessonMap, updatedAt: new Date().toISOString() }, { merge: true });
      activity(batch, db, 'group.lesson_added', `${group.name || 'Grupi'} tunniaeg lisatud`, group, user, { lessonId: lesson.id, day: lesson.day, time: lesson.time });
      return lesson;
    });
  },

  // drag and drop: change fields of one lesson slot (time, day, dates, excludedDates)
  async patchLesson(group, lessonId, fields, user) {
    requireAdmin(user);
    if (!group?.id) throw new Error('Gruppi ei leitud.');
    const { db } = requireFirebaseClient();
    const groupRef = doc(db, 'groups', group.id);
    return runTransaction(db, async (batch) => {
      const snapshot = await batch.get(groupRef);
      if (!snapshot.exists()) throw new Error('Gruppi ei leitud.');
      const group = normalizeGroup(snapshot.id, snapshot.data());
      const lessons = (group.lessons || []).map((lesson) => (lesson.id === lessonId ? lessonValue({ ...lesson, ...fields }) : lesson));
      batch.set(doc(db, 'groups', group.id), { lessons, updatedAt: new Date().toISOString() }, { merge: true });
      activity(batch, db, 'group.lesson_moved', `${group.name || 'Grupi'} tunniaeg muudetud`, group, user, { lessonId, ...fields });
      return lessons.find((lesson) => lesson.id === lessonId);
    });
  },
  async removeLesson(group, lessonId, user) {
    requireAdmin(user);
    if (!group?.id || !lessonId) throw new Error('Grupi tunniaega ei leitud.');
    const { db } = requireFirebaseClient();
    const groupRef = doc(db, 'groups', group.id);
    return runTransaction(db, async (batch) => {
      const snapshot = await batch.get(groupRef);
      if (!snapshot.exists()) throw new Error('Gruppi ei leitud.');
      const group = normalizeGroup(snapshot.id, snapshot.data());
      const studentLessonMap = Object.fromEntries(Object.entries(group.studentLessonMap || {}).map(([studentId, ids]) => [studentId, (ids || []).filter((id) => id !== lessonId)]));
      batch.set(doc(db, 'groups', group.id), { lessons: (group.lessons || []).filter((lesson) => lesson.id !== lessonId), studentLessonMap, updatedAt: new Date().toISOString() }, { merge: true });
      activity(batch, db, 'group.lesson_removed', `${group.name || 'Grupi'} tunniaeg eemaldatud`, group, user, { lessonId });

    });
  },

  async setStudentLesson(group, studentId, lessonId, shouldAttend, user) {
    requireAdmin(user);
    if (!group?.id || !studentId || !lessonId) throw new Error('Grupi tunniseos on vigane.');
    const { db } = requireFirebaseClient();
    const groupRef = doc(db, 'groups', group.id);
    return runTransaction(db, async (batch) => {
      const snapshot = await batch.get(groupRef);
      if (!snapshot.exists()) throw new Error('Gruppi ei leitud.');
      const group = normalizeGroup(snapshot.id, snapshot.data());
      const lessonIds = (group.lessons || []).map((lesson) => lesson.id);
      const studentLessonMap = { ...(group.studentLessonMap || {}) };
      const selected = new Set(Array.isArray(studentLessonMap[studentId]) ? studentLessonMap[studentId] : lessonIds);
      if (shouldAttend) selected.add(lessonId);
      else selected.delete(lessonId);
      studentLessonMap[studentId] = [...selected].filter((id) => lessonIds.includes(id));
      batch.set(doc(db, 'groups', group.id), { studentLessonMap, updatedAt: new Date().toISOString() }, { merge: true });
      activity(batch, db, 'group.student_lesson_updated', `${group.name || 'Grupi'} tunniseos uuendatud`, group, user, { studentId, lessonId, shouldAttend: Boolean(shouldAttend) });

    });
  },

  // `notes` (owner 2026-12-13): the teacher's note on the group lesson, written on a „Kohal” (= „Toimunud”) record so the
  // learner and the parents see it under „Tunnid”; an absence keeps whatever note the record had
  async setAttendance(group, lessonId, occurrenceDate, studentId, status, user, studentName = '', { notes = '' } = {}) {
    requireStaff(user);
    if (!group?.id || !lessonId || !studentId || !/^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate || '')) throw new Error('Kohalolu seos on vigane.');
    const { db } = requireFirebaseClient();
    const groupRef = doc(db, 'groups', group.id);
    const accountingId = attendanceLessonId(group.id, lessonId, occurrenceDate, studentId);
    const accountingRef = doc(db, 'lessons', accountingId);
    // „Tühista märge” on a lesson that took a package credit (group children on a Tunnipakett, 2026-12): the rules keep
    // such a lesson from a direct delete — the server removes it and gives the credit back, then the mark is cleared here
    // (owner's task 2026-12-02: „нельзя вернуть отметку посещения в без статуса”)
    let removedOnServer = false;
    const removeOnServer = async () => { await removeMarkOnServer({ id: accountingId }); removedOnServer = true; };
    if (status === 'clear') {
      const before = await getDoc(accountingRef).catch(() => null);
      const record = before?.exists?.() ? before.data() : null;
      if (record && (record.invoiceId || record.billingStatus)) throw new Error('See tund on juba arvel: paranda see Finantsides.');
      if (record && lessonHasPackageMovement(record)) await removeOnServer();
    }
    const write = () => runTransaction(db, async (batch) => {
      const [snapshot, accounting] = await Promise.all([batch.get(groupRef), batch.get(accountingRef)]);
      if (!snapshot.exists()) throw new Error('Gruppi ei leitud.');
      // a lesson already on an invoice is corrected in Finantsid, not by changing the attendance
      const existing = accounting?.exists?.() ? accounting.data() : null;
      if (existing && (existing.invoiceId || existing.billingStatus)) throw new Error('See tund on juba arvel: paranda see Finantsides.');
      const group = normalizeGroup(snapshot.id, snapshot.data());
      if (!['coming', 'absent', 'warned', 'clear'].includes(status)) throw new Error('Kohalolu olek on vigane.');
      const attendanceKey = `${studentId}_${occurrenceDate}`;
      let updatedAttendance = {};
      let found = false;
      const lessons = (group.lessons || []).map((lesson) => {
        if (lesson.id !== lessonId) return lesson;
        found = true;
        updatedAttendance = { ...(lesson.attendance || {}) };
        if (status === 'clear') delete updatedAttendance[attendanceKey];
        else updatedAttendance[attendanceKey] = {
          status,
          by: user.uid,
          byName: user.displayName || user.email || 'Õpetaja',
          byRole: user.roles?.[0] || 'teacher',
          updatedAt: new Date().toISOString(),
        };
        return { ...lesson, attendance: updatedAttendance };
      });
      if (!found) throw new Error('Grupi tunniaega ei leitud.');
      const updatedAt = new Date().toISOString();
      batch.set(doc(db, 'groups', group.id), { lessons, updatedAt }, { merge: true });
      if (status === 'clear') {
        // the tokens trigger took a credit after the read above: the server removes it (see below)
        if (existing && lessonHasPackageMovement(existing)) throw Object.assign(new Error('package movement'), { code: 'package-movement' });
        if (existing) batch.delete(accountingRef);
      }
      else batch.set(accountingRef, {
        groupId: group.id,
        groupName: group.name || '',
        groupLessonId: lessonId,
        occurrenceDate,
        studentId,
        studentName: clean(studentName),
        // the teacher of that day: after a teacher change an earlier lesson stays with the teacher who gave it
        teacher: canonicalTeacherName(groupTeacherOn(group, occurrenceDate).teacher || user.displayName),
        teacherUid: groupTeacherOn(group, occurrenceDate).teacherUid || user.uid,
        subject: group.subject || 'Eesti keel',
        date: occurrenceDate,
        time: (group.lessons || []).find((lesson) => lesson.id === lessonId)?.time || '',
        duration: Math.max(5, Number((group.lessons || []).find((lesson) => lesson.id === lessonId)?.duration) || 60),
        status: status === 'coming' ? 'Toimunud' : status === 'warned' ? 'Puudus_p' : 'Puudus_eta',
        ...(status === 'coming' && clean(notes) ? { notes: String(notes).trim().slice(0, 1000) } : {}),
        accountingSource: 'crm_v2',
        // the first mark keeps its author and time
        ...(existing ? { updatedAt, updatedByUid: user.uid, updatedByName: user.displayName || user.email || '' } : { createdAt: updatedAt, createdByUid: user.uid, createdByName: user.displayName || user.email || '' }),
      }, { merge: true });
      activity(batch, db, 'group.attendance_updated', `${group.name || 'Grupi'} kohalolu uuendatud`, group, user, { lessonId, occurrenceDate, studentId, status, ...(removedOnServer ? { packageCreditReturned: true } : {}) });
      return updatedAttendance;
    });
    try {
      return await write();
    } catch (error) {
      const raced = error?.code === 'package-movement' || ['permission-denied', 'firestore/permission-denied'].includes(error?.code);
      if (status !== 'clear' || removedOnServer || !raced) throw error;
      await removeOnServer();
      return write();
    }
  },
};
