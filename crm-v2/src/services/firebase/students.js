import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { shareInFlight } from './shareInFlight.js';
import { canonicalTeacherName, isSameTeacher } from '../../utils/teachers.js';
import { visibleStudentValue } from '../../utils/studentPrivacy.js';

const PAGE_SIZE = 50;
const writableFields = [
  'name', 'parentName', 'parentEmail', 'parentPhone', 'email', 'phone', 'level', 'targetLevel',
  'subject', 'grade', 'group', 'teacher', 'active', 'contactStatus', 'contactOwner',
  'contactLastAt', 'contactNotes', 'enrollments', 'personId', 'teacherUids', 'facebook', 'instagram', 'planningPausedUntil',
];

function cleanText(value) { return String(value ?? '').trim(); }

function normalizedEnrollment(value = {}, fallback = {}) {
  const subject = cleanText(value.subject || fallback.subject) || 'Eesti keel';
  const teacher = canonicalTeacherName(cleanText(value.teacher || fallback.teacher));
  const teacherUid = cleanText(value.teacherUid || fallback.teacherUid);
  const level = cleanText(value.level || fallback.level);
  const targetLevel = cleanText(value.targetLevel || fallback.targetLevel);
  // „Individuaalne / Grupp” (2026-11-18, features/students/directionFormat.js): only a group track stores its format and
  // optionally its calendar group; a track without one is individual (every track before)
  const group = cleanText(value.format) === 'group';
  return {
    id: cleanText(value.id) || [subject, teacherUid || teacher, level, targetLevel, ...(group ? ['group'] : [])].join('|').toLocaleLowerCase('et'),
    subject,
    teacher,
    teacherUid,
    level,
    targetLevel,
    // „Paus” keeps the track (and the teacher's access); „Lõpetanud” closes it (owner 2026-10-24)
    active: value.active !== false && value.status !== 'ended',
    ...(['paused', 'ended'].includes(value.status) ? { status: value.status } : {}),
    // an explicit „Individuaalne” is kept too: the administrator's choice beats the „Grupp?” read from a calendar group
    ...(group ? { format: 'group', ...(cleanText(value.groupId) ? { groupId: cleanText(value.groupId) } : {}) } : cleanText(value.format) === 'individual' ? { format: 'individual' } : {}),
  };
}

// the stored study tracks with the main one moved to the new teacher (the only track, or the one matching the card's
// main subject and teacher); null when the card stores no tracks or none is the main one
// the card's main study track takes the patch (teacher, level, target level) — the only track, or the one that matches
// the card's main subject and teacher before the change (2026-10-26: „Muuda andmeid” set B1 → B2 on the card, the
// „Õppesuunad” block still showed A1 → B1)
export function withMainTrack(stored, current, patch) {
  if (!Array.isArray(stored) || !stored.length || !patch || !Object.keys(patch).length) return null;
  const mainKey = enrollmentKey(normalizedEnrollment(current, current));
  const index = stored.length === 1 ? 0 : stored.findIndex((item) => enrollmentKey(normalizedEnrollment(item, current)) === mainKey);
  if (index < 0) return null;
  return stored.map((item, at) => (at === index ? { ...item, ...patch } : item));
}

export function withMainTrackTeacher(stored, current, teacher, teacherUid) {
  return withMainTrack(stored, current, { teacher, teacherUid: teacherUid || '' });
}

export function enrollmentKey(value = {}) {
  const enrollment = normalizedEnrollment(value);
  // the group direction of a subject is another track than the individual one (an individual key is as before)
  return [enrollment.subject, enrollment.teacherUid || enrollment.teacher, ...(enrollment.format === 'group' ? ['group'] : [])].map((item) => cleanText(item).toLocaleLowerCase('et')).join('|');
}

export function studentPersonKey(student = {}) {
  const name = cleanText(student.name).toLocaleLowerCase('et');
  const explicitParentId = cleanText(student.linkedParentId || student.parentUid || student.guardianUid);
  const parentEmail = cleanText(student.parentEmail || student.guardianEmail).toLocaleLowerCase('et');
  const parentName = cleanText(student.parentName || student.guardianName).toLocaleLowerCase('et');
  if (cleanText(student.personId)) return `person:${cleanText(student.personId)}`;
  if (explicitParentId && name) return `parent:${explicitParentId}|name:${name}`;
  if (parentEmail && name) return `email:${parentEmail}|name:${name}`;
  if (parentName && name) return `parent-name:${parentName}|name:${name}`;
  return `record:${cleanText(student.id) || name}`;
}

export function groupStudentPeople(items = []) {
  const groups = new Map();
  items.forEach((source) => {
    const student = Array.isArray(source?.enrollments) && source.enrollments.length
      ? source
      : normalizeStudent(source?.id || '', source || {});
    const key = studentPersonKey(student);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(student);
  });
  return [...groups.entries()].map(([personKey, records]) => {
    const primary = records.find((item) => item.active !== false) || records[0];
    const enrollmentMap = new Map();
    records.forEach((record) => (record.enrollments || []).forEach((enrollment) => {
      const key = enrollmentKey(enrollment);
      const current = enrollmentMap.get(key);
      if (!current) enrollmentMap.set(key, { ...enrollment, sourceRecordIds: [record.id] });
      else if (!current.sourceRecordIds.includes(record.id)) current.sourceRecordIds.push(record.id);
    }));
    const enrollments = [...enrollmentMap.values()];
    const teachers = [...new Set(enrollments.map((item) => item.teacher).filter(Boolean))];
    const levels = [...new Set(enrollments.map((item) => item.level).filter(Boolean))];
    const subjects = [...new Set(enrollments.map((item) => item.subject).filter(Boolean))];
    return {
      ...primary,
      personKey,
      recordIds: records.map((item) => item.id),
      records,
      enrollments,
      teacher: teachers.join(', '),
      level: levels.length === 1 ? levels[0] : (levels.length ? levels.join(', ') : primary.level),
      subject: subjects.join(', '),
    };
  }).sort((a, b) => a.name.localeCompare(b.name, 'et', { sensitivity: 'base' }));
}

// who can open the student's work in the CRM: the learner's own account, only a parent's account, or nobody (a card
// without a linked account — assigned work is saved but no one sees it)
export function studentAccess(student = {}) {
  if (student.linkedUserId || student.studentUid || (student.linkedUserIds || []).length) return 'student';
  if (student.linkedParentId || student.parentUid || student.guardianUid || (student.linkedParentIds || []).length) return 'parent';
  return 'none';
}

export function normalizeStudent(id, data = {}) {
  const legacyEnrollment = normalizedEnrollment(data, data);
  const sourceEnrollments = Array.isArray(data.enrollments) && data.enrollments.length ? data.enrollments : [legacyEnrollment];
  const enrollmentMap = new Map(sourceEnrollments.map((item) => { const normalized = normalizedEnrollment(item, data); return [enrollmentKey(normalized), normalized]; }));
  return {
    id,
    ...data,
    name: cleanText(data.name),
    parentName: cleanText(data.parentName),
    parentEmail: cleanText(data.parentEmail),
    parentPhone: cleanText(data.parentPhone),
    email: cleanText(data.email),
    phone: cleanText(data.phone),
    level: cleanText(data.level),
    targetLevel: cleanText(data.targetLevel),
    subject: cleanText(data.subject) || 'Eesti keel',
    teacher: canonicalTeacherName(cleanText(data.teacher)),
    enrollments: [...enrollmentMap.values()],
    active: data.active !== false,
    skillMap: data.skillMap && typeof data.skillMap === 'object' ? data.skillMap : {},
  };
}

export function studentProfileKey(student = {}) {
  return [
    cleanText(student.name).toLocaleLowerCase('et'),
    cleanText(student.parentEmail || student.email).toLocaleLowerCase('et'),
    cleanText(student.parentName).toLocaleLowerCase('et'),
    cleanText(student.subject || 'Eesti keel').toLocaleLowerCase('et'),
    canonicalTeacherName(student.teacher).toLocaleLowerCase('et'),
  ].join('|');
}

export class StudentDuplicateError extends Error {
  constructor() {
    super('Sama nime, kontakti, õppeaine ja õpetajaga aktiivne õpilane on juba olemas.');
    this.name = 'StudentDuplicateError';
    this.code = 'students/duplicate';
  }
}

export function hasDuplicateStudent(items, candidate, excludeId = '') {
  const candidateKey = studentProfileKey(candidate);
  return items.some((student) => (
    student.id !== excludeId
    && student.active
    && studentProfileKey(student) === candidateKey
  ));
}

function pickStudentFields(data) {
  return Object.fromEntries(writableFields.filter((key) => key in data).map((key) => [key, typeof data[key] === 'string' ? cleanText(data[key]) : data[key]]));
}

export class TeacherResolutionError extends Error {
  constructor() {
    super('Valitud õpetaja kontot ei leitud või nimi ei ole üheselt seostatav. Kontrolli kasutajate kataloogi.');
    this.name = 'TeacherResolutionError';
    this.code = 'students/teacher-not-resolved';
  }
}

async function resolveTeacherUid(db, teacherName) {
  const canonicalName = canonicalTeacherName(teacherName);
  if (!canonicalName) return '';
  const snapshot = await getDocs(query(
    collection(db, 'users'),
    where('role', 'in', ['admin', 'teacher']),
  ));
  const matches = snapshot.docs.filter((item) => {
    const profile = item.data();
    return profile.disabled !== true && isSameTeacher(profile.displayName || profile.name, canonicalName);
  });
  if (matches.length !== 1) throw new TeacherResolutionError();
  return matches[0].id;
}

export function matchesStudentFilters(student, filters = {}) {
  // a card in the „Prügikast” (or purged after it) is in no list, picker or search (ARCHITECTURE.md „Card trash”)
  if (!filters.includeDeleted && (student.deletedAt || student.purgedAt)) return false;
  const search = cleanText(filters.search).toLocaleLowerCase('et');
  if (search && ![
    visibleStudentValue(student, 'name'),
    visibleStudentValue(student, 'phone'),
    visibleStudentValue(student, 'email'),
    visibleStudentValue(student, 'parentEmail'),
    visibleStudentValue(student, 'parentName'),
  ].some((value) => cleanText(value).toLocaleLowerCase('et').includes(search))) return false;
  if (filters.status === 'active' && !student.active) return false;
  if (filters.status === 'archived' && student.active) return false;
  if (filters.level && student.level !== filters.level) return false;
  const enrollmentTeachers = (student.enrollments || []).map((item) => item.teacher).filter(Boolean);
  if (filters.teacher && ![student.teacher, ...enrollmentTeachers].some((teacher) => isSameTeacher(teacher, filters.teacher))) return false;
  if (filters.scopeTeacher && ![student.teacher, ...enrollmentTeachers].some((teacher) => isSameTeacher(teacher, filters.scopeTeacher))) return false;
  return true;
}

export function sortStudents(items, sort = 'name-asc') {
  const collator = new Intl.Collator('et', { sensitivity: 'base', numeric: true });
  const sorted = [...items];
  if (sort === 'name-desc') sorted.sort((a, b) => collator.compare(b.name, a.name));
  else if (sort === 'level') sorted.sort((a, b) => collator.compare(a.level, b.level) || collator.compare(a.name, b.name));
  else if (sort === 'teacher') sorted.sort((a, b) => collator.compare(a.teacher, b.teacher) || collator.compare(a.name, b.name));
  else sorted.sort((a, b) => collator.compare(a.name, b.name));
  return sorted;
}

export const studentsService = {
  async listSelf(uid) {
    if (!uid) return [];
    const { db } = requireFirebaseClient();
    const constraints = [
      where('linkedUserId', '==', uid),
      where('studentUid', '==', uid),
      where('linkedUserIds', 'array-contains', uid),
    ];
    const snapshots = await Promise.all(constraints.map((constraint) => getDocs(query(collection(db, 'students'), constraint))));
    const unique = new Map();
    snapshots.forEach((snapshot) => snapshot.docs.forEach((item) => unique.set(item.id, normalizeStudent(item.id, item.data()))));
    return sortStudents([...unique.values()].filter((student) => student.active && !student.convertedToParent && !student.deletedAt && !student.purgedAt));
  },
  async listOwned(uid) {
    const { db } = requireFirebaseClient();
    const constraints = [
      where('linkedUserId', '==', uid),
      where('studentUid', '==', uid),
      where('linkedUserIds', 'array-contains', uid),
      where('linkedParentId', '==', uid),
      where('parentUid', '==', uid),
      where('guardianUid', '==', uid),
      where('linkedParentIds', 'array-contains', uid),
    ];
    const snapshots = await Promise.all(constraints.map((constraint) => getDocs(query(collection(db, 'students'), constraint))));
    const unique = new Map();
    snapshots.forEach((snapshot) => snapshot.docs.forEach((item) => unique.set(item.id, normalizeStudent(item.id, item.data()))));
    return sortStudents([...unique.values()].filter((student) => student.active && !student.convertedToParent && !student.deletedAt && !student.purgedAt));
  },
  list(filters = {}) {
    return filters.exhaustive ? shareInFlight(`students:${JSON.stringify(filters)}`, () => studentsService.readList(filters)) : studentsService.readList(filters);
  },
  async readList(filters = {}) {
    const { db } = requireFirebaseClient();
    const pageSize = Math.max(1, Number(filters.pageSize) || PAGE_SIZE);
    if (filters.scopeTeacherUid && filters.exhaustive) {
      const reference = collection(db, 'students');
      const [legacySnapshot, multiSnapshot] = await Promise.all([
        getDocs(query(reference, where('teacherUid', '==', filters.scopeTeacherUid))),
        getDocs(query(reference, where('teacherUids', 'array-contains', filters.scopeTeacherUid))),
      ]);
      const unique = new Map();
      [...legacySnapshot.docs, ...multiSnapshot.docs].forEach((item) => unique.set(item.id, normalizeStudent(item.id, item.data())));
      const scopedItems = [...unique.values()].filter((student) => matchesStudentFilters(student, filters));
      return { items: sortStudents(scopedItems, filters.sort), cursor: null, hasMore: false };
    }
    const exhaustive = filters.exhaustive || filters.sort === 'level' || filters.sort === 'teacher';
    const direction = filters.sort === 'name-desc' ? 'desc' : 'asc';
    let cursor = filters.cursor || null;
    let hasMore = true;
    const items = [];

    while (hasMore && (exhaustive || items.length < pageSize)) {
      const constraints = filters.scopeTeacherUid
        ? [where('teacherUid', '==', filters.scopeTeacherUid)]
        : [orderBy('name', direction)];
      if (cursor) constraints.push(startAfter(cursor));
      constraints.push(limit(pageSize));
      const snapshot = await getDocs(query(collection(db, 'students'), ...constraints));
      hasMore = snapshot.size === pageSize;
      if (!snapshot.size) hasMore = false;

      for (const [index, item] of snapshot.docs.entries()) {
        cursor = item;
        const student = normalizeStudent(item.id, item.data());
        if (matchesStudentFilters(student, filters)) items.push(student);
        if (!exhaustive && items.length === pageSize) {
          hasMore = index < snapshot.docs.length - 1 || snapshot.size === pageSize;
          break;
        }
      }
    }

    return {
      items: sortStudents(items, filters.sort),
      cursor,
      hasMore,
    };
  },
  async getById(id) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'students', id));
    return snapshot.exists() ? normalizeStudent(snapshot.id, snapshot.data()) : null;
  },
  async create(data) {
    const { db } = requireFirebaseClient();
    const teacherUid = await resolveTeacherUid(db, data.teacher);
    const candidate = normalizeStudent('', { ...data, teacherUid, active: true });
    const duplicateSnapshot = await getDocs(query(collection(db, 'students'), where('teacherUid', '==', teacherUid)));
    const possibleDuplicates = duplicateSnapshot.docs.map((item) => normalizeStudent(item.id, item.data()));
    if (hasDuplicateStudent(possibleDuplicates, candidate)) throw new StudentDuplicateError();
    const payload = {
      ...pickStudentFields(data),
      active: true,
      contactStatus: data.contactStatus || 'new',
      contactOwner: data.contactOwner || '',
      contactLastAt: data.contactLastAt || '',
      contactNotes: data.contactNotes || '',
      createdAt: new Date().toISOString().slice(0, 10),
    };
    payload.teacher = canonicalTeacherName(payload.teacher);
    payload.teacherUid = teacherUid;
    payload.teacherUids = teacherUid ? [teacherUid] : [];
    const reference = await addDoc(collection(db, 'students'), payload);
    return normalizeStudent(reference.id, payload);
  },
  async update(id, data) {
    const { db } = requireFirebaseClient();
    const payload = { ...pickStudentFields(data), updatedAt: new Date().toISOString().slice(0, 10) };
    if ('teacher' in payload) payload.teacher = canonicalTeacherName(payload.teacher);
    const current = await this.getById(id);
    if ('teacher' in payload) {
      payload.teacherUid = current?.teacherUid && isSameTeacher(current.teacher, payload.teacher)
        ? current.teacherUid
        : await resolveTeacherUid(db, payload.teacher);
      // the card's main study track follows the new teacher (owner 2026-10-15: the student list shows the tracks, the
      // teacher pages the main teacher — changing only one made them disagree): the only track, or the track that was
      // the main one
    }
    // the main track follows the card's teacher, level and target level (the student list and „Õppesuunad” read the
    // tracks, the teacher pages and the course the card)
    const trackPatch = {
      ...('teacher' in payload ? { teacher: payload.teacher, teacherUid: payload.teacherUid || '' } : {}),
      ...('level' in payload ? { level: payload.level } : {}),
      ...('targetLevel' in payload ? { targetLevel: payload.targetLevel } : {}),
    };
    if (Object.keys(trackPatch).length) {
      const raw = await getDoc(doc(db, 'students', id));
      const stored = raw.exists() && Array.isArray(raw.data().enrollments) ? raw.data().enrollments : null;
      const synced = withMainTrack(stored, current, trackPatch);
      if (synced) payload.enrollments = synced;
    }
    if ('teacher' in payload) {
      // the previous teacher loses access: only the new teacher and the teachers of active enrollments stay
      const tracks = payload.enrollments || current?.enrollments || [];
      const enrollmentUids = tracks.filter((item) => item?.active !== false).map((item) => item.teacherUid).filter(Boolean);
      payload.teacherUids = [...new Set([payload.teacherUid, ...enrollmentUids].filter(Boolean))];
    }
    const candidate = current ? normalizeStudent(id, { ...current, ...payload }) : null;
    if (
      candidate?.active
      && studentProfileKey(candidate) !== studentProfileKey(current)
    ) {
      const possibleDuplicates = await this.list({
        search: candidate.name,
        status: 'active',
        scopeTeacherUid: candidate.teacherUid,
        pageSize: PAGE_SIZE,
        exhaustive: true,
      });
      if (hasDuplicateStudent(possibleDuplicates.items, candidate, id)) throw new StudentDuplicateError();
    }
    await updateDoc(doc(db, 'students', id), payload);
    return this.getById(id);
  },
  // Cards that name the teacher but miss the teacher's account id (older cards): the id goes into teacherUids (and
  // into teacherUid / the matching enrollments when they are empty), so the teacher can read the card — firestore.rules
  // teacherCanRead → Live Classroom, Õpilased. Admin action from the teacher's page; nothing else on the card changes.
  // „Õppeplaan” (owner 2026-10-27): the course, goal and ordered lessons chosen for this student; staff only
  async saveStudyPlan(studentId, plan = {}, user = {}) {
    if (!studentId) throw new Error('Õpilast ei leitud.');
    const clean = (value, max) => String(value || '').trim().slice(0, max);
    const lessons = (Array.isArray(plan.lessons) ? plan.lessons : []).slice(0, 80)
      .filter((item) => item?.id).map((item) => ({ id: clean(item.id, 120), status: item.status === 'skipped' ? 'skipped' : 'planned' }));
    const value = {
      level: clean(plan.level, 40), goal: clean(plan.goal, 300), targetDate: /^\d{4}-\d{2}-\d{2}$/.test(plan.targetDate || '') ? plan.targetDate : '',
      lessons, updatedAt: new Date().toISOString(), updatedByName: clean(user.displayName || user.email, 120),
    };
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'students', studentId), { studyPlan: value });
    return value;
  },
  // „Kellele pakkuda grupitunde” (owner 2026-10-27): whether the family was offered a group lesson and the answer
  async saveGroupInterest(studentId, { status = '', note = '' } = {}, user = {}) {
    if (!studentId) throw new Error('Õpilast ei leitud.');
    const value = { status: ['contact', 'offered', 'interested', 'declined'].includes(status) ? status : '', note: String(note || '').trim().slice(0, 300), at: new Date().toISOString(), by: String(user.displayName || user.email || '').slice(0, 120) };
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'students', studentId), { groupInterest: value });
    return value;
  },
  // „Nimeta ümber” (the student menu, owner 2026-10-27): the card and the name copied onto the student's lessons,
  // homework and sheets, so the new name shows everywhere. A collection the user may not change is skipped.
  async rename(studentId, name) {
    const clean = cleanText(name).slice(0, 160);
    if (!studentId || clean.length < 2) throw new Error('Sisesta nimi.');
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'students', studentId), { name: clean, updatedAt: new Date().toISOString().slice(0, 10) });
    const copies = { schedule: 0, homework: 0, worksheetAssignments: 0 };
    for (const name of Object.keys(copies)) {
      try {
        const snapshot = await getDocs(query(collection(db, name), where('studentId', '==', studentId)));
        const stale = snapshot.docs.filter((item) => item.data().studentName !== clean);
        for (let i = 0; i < stale.length; i += 400) {
          const batch = writeBatch(db);
          stale.slice(i, i + 400).forEach((item) => batch.update(item.ref, { studentName: clean }));
          await batch.commit();
        }
        copies[name] = stale.length;
      } catch { copies[name] = null; }
    }
    return { name: clean, copies };
  },
  async linkTeacher(recordIds = [], { teacherUid, teacherName } = {}) {
    if (!teacherUid || !canonicalTeacherName(teacherName)) throw new Error('Õpetaja konto puudub.');
    const { db } = requireFirebaseClient();
    let linked = 0;
    for (const id of recordIds) {
      const reference = doc(db, 'students', id);
      const snapshot = await getDoc(reference);
      if (!snapshot.exists()) continue;
      const data = snapshot.data();
      const enrollments = Array.isArray(data.enrollments) ? data.enrollments : [];
      const named = isSameTeacher(data.teacher, teacherName) || enrollments.some((item) => item?.active !== false && isSameTeacher(item?.teacher, teacherName));
      const uids = Array.isArray(data.teacherUids) ? data.teacherUids : [];
      if (!named || (uids.includes(teacherUid) && data.teacherUid)) continue;
      const payload = { teacherUids: [...new Set([...uids, teacherUid])] };
      if (!data.teacherUid && isSameTeacher(data.teacher, teacherName)) payload.teacherUid = teacherUid;
      if (enrollments.some((item) => item && !item.teacherUid && isSameTeacher(item.teacher, teacherName))) {
        payload.enrollments = enrollments.map((item) => (item && !item.teacherUid && isSameTeacher(item.teacher, teacherName) ? { ...item, teacherUid } : item));
      }
      await updateDoc(reference, payload);
      linked += 1;
    }
    return { linked };
  },
  async addEnrollment(id, enrollment) {
    const current = await this.getById(id);
    if (!current) throw new Error('Õpilast ei leitud.');
    const { db } = requireFirebaseClient();
    const teacherUid = await resolveTeacherUid(db, enrollment.teacher);
    const nextEnrollment = normalizedEnrollment({ ...enrollment, teacherUid }, current);
    const existing = new Map((current.enrollments || []).map((item) => [enrollmentKey(item), item]));
    existing.set(enrollmentKey(nextEnrollment), { ...existing.get(enrollmentKey(nextEnrollment)), ...nextEnrollment });
    const enrollments = [...existing.values()];
    const teacherUids = [...new Set(enrollments.map((item) => item.teacherUid).filter(Boolean))];
    const payload = { enrollments, teacherUids, updatedAt: new Date().toISOString().slice(0, 10) };
    await updateDoc(doc(db, 'students', id), payload);
    return this.getById(id);
  },
  async updateEnrollment(recordId, enrollmentId, patch) {
    const current = await this.getById(recordId);
    if (!current) throw new Error('Õpilast ei leitud.');
    const index = (current.enrollments || []).findIndex((item) => item.id === enrollmentId || enrollmentKey(item) === enrollmentId);
    if (index < 0) throw new Error('Õppesuunda ei leitud.');
    const { db } = requireFirebaseClient();
    // the same teacher keeps the stored account id (a pause or a level change must not fail on a name lookup)
    const before = current.enrollments[index];
    const teacherUid = before.teacherUid && (patch.teacher === undefined || isSameTeacher(patch.teacher, before.teacher))
      ? before.teacherUid
      : await resolveTeacherUid(db, patch.teacher ?? before.teacher);
    const updated = normalizedEnrollment({ ...current.enrollments[index], ...patch, teacherUid }, current);
    const enrollments = [...current.enrollments];
    enrollments[index] = updated;
    const teacherUids = [...new Set(enrollments.filter((item) => item.active !== false).map((item) => item.teacherUid).filter(Boolean))];
    const payload = { enrollments, teacherUids, updatedAt: new Date().toISOString().slice(0, 10) };
    if (current.enrollments.length === 1 || enrollmentKey(current.enrollments[index]) === enrollmentKey(normalizedEnrollment(current, current))) {
      Object.assign(payload, {
        subject: updated.subject,
        teacher: updated.teacher,
        teacherUid: updated.teacherUid,
        level: updated.level,
        targetLevel: updated.targetLevel,
      });
    }
    await updateDoc(doc(db, 'students', recordId), payload);
    return this.getById(recordId);
  },
  // „Võimalikud topeltkaardid”: how much history a card has (count queries only — no documents are read). Admins only.
  async recordCounts(studentId) {
    const id = cleanText(studentId);
    if (!id) return { lessons: 0, invoices: 0 };
    const { db } = requireFirebaseClient();
    const count = (q) => getCountFromServer(q).then((snap) => Number(snap.data().count) || 0).catch(() => null);
    const [lessons, invoices, sharedInvoices] = await Promise.all([
      count(query(collection(db, 'lessons'), where('studentId', '==', id))),
      count(query(collection(db, 'invoices'), where('studentId', '==', id))),
      count(query(collection(db, 'invoices'), where('studentIds', 'array-contains', id))),
    ]);
    // a combined invoice may carry both fields: the larger number, never their sum
    const invoiceCount = invoices === null && sharedInvoices === null ? null : Math.max(invoices || 0, sharedInvoices || 0);
    return { lessons, invoices: invoiceCount };
  },
  // „Pole sama inimene” (owner 2026-10-24, was „Ei ole duplikaat”): the pair is not proposed again (two children with the same name)
  async markNotDuplicate(leftId, rightId) {
    const left = cleanText(leftId);
    const right = cleanText(rightId);
    if (!left || !right || left === right) throw new Error('Vali kaks erinevat kaarti.');
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    const now = new Date().toISOString();
    batch.update(doc(db, 'students', left), { notDuplicateOf: arrayUnion(right), updatedAt: now.slice(0, 10) });
    batch.update(doc(db, 'students', right), { notDuplicateOf: arrayUnion(left), updatedAt: now.slice(0, 10) });
    await batch.commit();
    return { leftId: left, rightId: right };
  },
  async setPersonActive(recordIds, active) {
    const ids = [...new Set((Array.isArray(recordIds) ? recordIds : [recordIds]).map(cleanText).filter(Boolean))];
    if (!ids.length) throw new Error('Õpilase kirjeid ei leitud.');
    if (ids.length > 450) throw new Error('Õpilasega on seotud liiga palju kirjeid.');
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    const changedAt = new Date().toISOString();
    ids.forEach((id) => batch.update(doc(db, 'students', id), {
      active: Boolean(active),
      updatedAt: changedAt.slice(0, 10),
      ...(active ? { restoredAt: changedAt } : { archivedAt: changedAt }),
    }));
    await batch.commit();
    return { recordIds: ids, active: Boolean(active) };
  },
  async archive(recordIds) {
    return this.setPersonActive(recordIds, false);
  },
  async restore(recordIds) {
    return this.setPersonActive(recordIds, true);
  },
};
