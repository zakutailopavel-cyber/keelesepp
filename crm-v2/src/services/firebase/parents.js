import { arrayRemove, arrayUnion, collection, doc, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { readUserDocs } from './userDocs.js';
import { enrollmentKey, studentPersonKey } from './students.js';

function clean(value) {
  return String(value || '').trim();
}

const byParentName = (left, right) => (left.displayName || left.email).localeCompare(right.displayName || right.email, 'et', { sensitivity: 'base' });

const isPayerAccount = (parent) => parent.active && (parent.role === 'parent' || parent.parentRole === true || parent.roles?.includes('parent') || parent.selfPayer === true);

export function splitChildNames(value) {
  const unique = new Map();
  String(value || '').split(/[,\n;|]+/).map(clean).filter(Boolean).forEach((name) => {
    const key = name.toLocaleLowerCase('et');
    if (!unique.has(key)) unique.set(key, name);
  });
  return [...unique.values()];
}

export function parentReviewKey(value) {
  return splitChildNames(value).map((name) => name.toLocaleLowerCase('et')).join('|');
}

export function normalizedParentEmail(value) {
  return clean(value).toLocaleLowerCase('et');
}

const linkedParentIdsOf = (student = {}) => (Array.isArray(student.linkedParentIds) ? student.linkedParentIds : []).map(clean).filter(Boolean);
// every parent account of the card (the same list as parentModel.parentCardIds)
export function parentIdsOf(student = {}) {
  return [...new Set([student.linkedParentId, student.parentUid, student.guardianUid, ...linkedParentIdsOf(student)].map(clean).filter(Boolean))];
}

// parents without an account: the old single fields and the list parentContacts (functions/student-card-merge-core.js)
export function parentContactsOf(student = {}) {
  const list = Array.isArray(student.parentContacts) ? student.parentContacts : [];
  const legacy = clean(student.parentName) || clean(student.parentEmail) || clean(student.parentPhone)
    ? [{ name: student.parentName, email: student.parentEmail || student.guardianEmail, phone: student.parentPhone || student.guardianPhone }]
    : [];
  const seen = new Map();
  for (const item of [...legacy, ...list]) {
    const contact = { name: clean(item?.name), email: normalizedParentEmail(item?.email), phone: clean(item?.phone), ...(item?.relation ? { relation: clean(item.relation) } : {}) };
    if (!contact.name && !contact.email && !contact.phone) continue;
    const key = contact.email || contact.phone.replace(/\D/g, '').slice(-8) || contact.name.toLocaleLowerCase('et');
    const twin = seen.get(key);
    if (twin) { ['name', 'email', 'phone', 'relation'].forEach((field) => { if (!twin[field] && contact[field]) twin[field] = contact[field]; }); continue; }
    seen.set(key, contact);
  }
  return [...seen.values()];
}

export function normalizeParent(id, data = {}) {
  return {
    id,
    ...data,
    displayName: clean(data.displayName || data.name),
    email: clean(data.email),
    phone: clean(data.phone || data.parentPhone),
    childName: clean(data.childName),
    preferredTeacher: clean(data.preferredTeacher || data.teacher),
    parentContactStatus: clean(data.parentContactStatus) || 'new',
    parentContactChannel: clean(data.parentContactChannel) || 'phone',
    parentNextContactAt: clean(data.parentNextContactAt),
    parentContactOwner: clean(data.parentContactOwner),
    parentContactNotes: clean(data.parentContactNotes),
    active: data.active !== false,
  };
}

function requireAdmin(user) {
  if (!user?.roles?.includes('admin')) throw new Error('Ainult administraator saab lapsevanema andmeid muuta.');
}

function writeActivity(batch, db, type, label, parent, user, meta = {}) {
  const createdAt = new Date().toISOString();
  batch.set(doc(collection(db, 'activityLog')), {
    type,
    label,
    byUid: user.uid,
    byName: user.displayName || user.email || 'Administraator',
    byRole: 'admin',
    createdAt,
    date: createdAt.slice(0, 10),
    meta: { parentUid: parent.id || '', parentName: parent.displayName || '', ...meta },
  });
}

export const parentsService = {
  async list() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(collection(db, 'users'));
    return snapshot.docs
      .map((item) => normalizeParent(item.id, item.data()))
      // payers: parents, and learners who pay for themselves (a parent account turned into the learner's own)
      .filter(isPayerAccount)
      .sort(byParentName);
  },

  // „Arhiiv” on the parents page (2026-12-22): parent cards merged into another card, newest first
  async listMerged() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'users'), where('parentReviewStatus', '==', 'merged')));
    return snapshot.docs.map((item) => normalizeParent(item.id, item.data()))
      .filter((parent) => parent.mergedIntoParentId)
      .sort((left, right) => String(right.parentMergedAt || '').localeCompare(String(left.parentMergedAt || '')));
  },

  // the linked parents of one card, without reading every account
  async listByIds(ids = []) {
    const { db } = requireFirebaseClient();
    const docs = await readUserDocs(db, ids);
    return docs.map((item) => normalizeParent(item.id, item.data())).filter(isPayerAccount).sort(byParentName);
  },

  // „Lapsevanemad” for a teacher (2026-12-18): only the payer accounts linked to the given (own) cards — never the
  // whole users collection; the rules let a teacher read just these accounts (firestore.rules match /users)
  async listForStudents(students = []) {
    return this.listByIds(students.flatMap((student) => parentIdsOf(student)));
  },

  async updateCrm(parent, patch, user) {
    requireAdmin(user);
    if (!parent?.id) throw new Error('Lapsevanema kontot ei leitud.');
    const allowed = ['parentContactStatus', 'parentContactChannel', 'parentNextContactAt', 'parentContactOwner', 'parentContactNotes', 'phone'];
    const payload = Object.fromEntries(allowed.filter((key) => key in patch).map((key) => [key, clean(patch[key])]));
    payload.parentCrmUpdatedAt = new Date().toISOString();
    payload.parentCrmUpdatedBy = user.displayName || user.email || '';
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', parent.id), payload, { merge: true });
    writeActivity(batch, db, 'parent.crm_updated', `${parent.displayName || parent.email || 'Lapsevanema'} kontakt uuendatud`, parent, user, { fields: Object.keys(payload).filter((key) => !key.startsWith('parentCrm')) });
    await batch.commit();
    return normalizeParent(parent.id, { ...parent, ...payload });
  },

  // cash payers (owner 2026-10-18): the payer's way of paying, copied to the children's cards, where teachers see it
  async setPayerMethod(parent, method, children = [], user) {
    requireAdmin(user);
    if (!parent?.id) throw new Error('Lapsevanema kontot ei leitud.');
    const payerMethod = method === 'cash' ? 'cash' : 'bank';
    const now = new Date().toISOString();
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', parent.id), { payerMethod, parentCrmUpdatedAt: now, parentCrmUpdatedBy: user.displayName || user.email || '' }, { merge: true });
    children.filter((child) => child?.id).forEach((child) => batch.set(doc(db, 'students', child.id), { payerMethod, updatedAt: now }, { merge: true }));
    writeActivity(batch, db, 'parent.payer_method', `${parent.displayName || parent.email || 'Lapsevanem'} maksab ${payerMethod === 'cash' ? 'sularahas' : 'pangaülekandega'}`, parent, user, { payerMethod, studentIds: children.map((child) => child.id) });
    await batch.commit();
    return payerMethod;
  },

  async markReviewed(parent, user) {
    requireAdmin(user);
    if (!parent?.id) throw new Error('Lapsevanema kontot ei leitud.');
    const reviewedAt = new Date().toISOString();
    const payload = {
      parentReviewStatus: 'checked',
      parentReviewKey: parentReviewKey(parent.childName),
      parentReviewedAt: reviewedAt,
      parentReviewedBy: user.displayName || user.email || '',
    };
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', parent.id), payload, { merge: true });
    writeActivity(batch, db, 'parent.review_checked', `${parent.displayName || parent.email || 'Lapsevanem'} kontrollitud`, parent, user);
    await batch.commit();
    return payload;
  },

  // a child may have several parents and a parent several children (owner 2026-10-24): linking adds the parent to
  // the card's linkedParentIds (the rules give every listed account the parent's access). The first parent stays the
  // main one (linkedParentId / parentUid) unless `force` makes this parent the main one; nobody is unlinked here.
  async linkStudent(parent, student, user, options = {}) {
    requireAdmin(user);
    if (!parent?.id || !student?.id) throw new Error('Lapsevanemat või õpilast ei leitud.');
    // an archived card may be linked (Oleksiy 2026-11-06); a card in the „Prügikast” may not (#1124)
    if (student.deletedAt || student.purgedAt) throw new Error(`Õpilase kaart „${student.name || student.id}” on prügikastis. Taasta see enne sidumist.`);
    if (student.mergedInto || student.mergedIntoStudentId) throw new Error(`Õpilase kaart „${student.name || student.id}” on liidetud teise kaardiga. Seo alles jäänud kaart.`);
    const existingParentId = student.linkedParentId || student.parentUid || student.guardianUid || '';
    const force = Boolean(options.force);
    // „Taasta ja seo”: the chosen archived card becomes active in the same write (its other archived tracks stay)
    const restore = Boolean(options.restore);
    const relatedStudents = Array.isArray(options.relatedStudents) ? options.relatedStudents : [];
    const selectedKey = studentPersonKey(student);
    const samePerson = relatedStudents.filter((item) => item?.id && !item.deletedAt && !item.purgedAt && !item.mergedInto && !item.mergedIntoStudentId && studentPersonKey(item) === selectedKey);
    const targets = [...new Map([student, ...samePerson].map((item) => [item.id, item])).values()];
    const childNames = splitChildNames(parent.childName);
    if (!childNames.some((name) => name.toLocaleLowerCase('et') === clean(student.name).toLocaleLowerCase('et'))) childNames.push(clean(student.name));
    const childName = childNames.filter(Boolean).join(', ');
    const linkedAt = new Date().toISOString();
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    targets.forEach((target) => {
      const main = target.linkedParentId || target.parentUid || target.guardianUid || '';
      const makeMain = force || !main || main === parent.id;
      batch.set(doc(db, 'students', target.id), {
        linkedParentIds: [...new Set([...linkedParentIdsOf(target), parent.id])],
        ...(makeMain ? { linkedParentId: parent.id, parentUid: parent.id } : {}),
        ...(makeMain || !clean(target.parentName) ? { parentName: parent.displayName || '' } : {}),
        ...(makeMain || !clean(target.parentEmail) ? { parentEmail: parent.email || '' } : {}),
        ...(restore && target.id === student.id && target.active === false ? { active: true, restoredAt: linkedAt } : {}),
        updatedAt: linkedAt,
      }, { merge: true });
    });
    batch.set(doc(db, 'users', parent.id), {
      childName,
      linkedStudentIds: arrayUnion(...targets.map((target) => target.id)),
      parentReviewStatus: 'checked',
      parentReviewKey: parentReviewKey(childName),
      parentReviewedAt: linkedAt,
      parentReviewedBy: user.displayName || user.email || '',
    }, { merge: true });
    writeActivity(batch, db, force ? 'parent.student_force_assigned' : 'parent.student_assigned', `${student.name || 'Õpilane'} seoti lapsevanemaga`, parent, user, { studentId: student.id, studentName: student.name || '', linkedRecordCount: targets.length, previousParentId: existingParentId || '', ...(student.active === false ? { archivedCard: true, restored: restore } : {}) });
    await batch.commit();
    return { childName, linkedRecordCount: targets.length, ...(student.active === false ? { restored: restore } : {}) };
  },

  // removes one parent account from the child's card (the other parents stay); the parent loses access to the child
  async unlinkStudent(parentId, student, user) {
    requireAdmin(user);
    const id = clean(parentId);
    if (!id || !student?.id) throw new Error('Lapsevanemat või õpilast ei leitud.');
    const rest = parentIdsOf(student).filter((item) => item !== id);
    const now = new Date().toISOString();
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', student.id), {
      linkedParentIds: rest,
      ...(clean(student.linkedParentId) === id || !clean(student.linkedParentId) ? { linkedParentId: rest[0] || '' } : {}),
      ...(clean(student.parentUid) === id ? { parentUid: rest[0] || '' } : {}),
      ...(clean(student.guardianUid) === id ? { guardianUid: '' } : {}),
      updatedAt: now,
    }, { merge: true });
    batch.set(doc(db, 'users', id), { linkedStudentIds: arrayRemove(student.id) }, { merge: true });
    writeActivity(batch, db, 'parent.student_unlinked', `${student.name || 'Õpilane'}: lapsevanema seos eemaldati`, { id }, user, { studentId: student.id, studentName: student.name || '' });
    await batch.commit();
    return { linkedParentIds: rest };
  },

  // a parent without a KeeleSepp account (name / e-mail / phone): kept on the card in parentContacts; the first one
  // also fills parentName / parentEmail, so the parent's later registration with that e-mail links the child itself
  async addContact(student, contact, user) {
    requireAdmin(user);
    if (!student?.id) throw new Error('Õpilast ei leitud.');
    const next = { name: clean(contact?.name).slice(0, 120), email: normalizedParentEmail(contact?.email).slice(0, 200), phone: clean(contact?.phone).slice(0, 40), ...(clean(contact?.relation) ? { relation: clean(contact.relation).slice(0, 40) } : {}) };
    if (!next.name && !next.email && !next.phone) throw new Error('Sisesta lapsevanema nimi, e-post või telefon.');
    if (next.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.email)) throw new Error('E-posti aadress ei ole korrektne.');
    const contacts = parentContactsOf(student);
    if (contacts.some((item) => (next.email && item.email === next.email) || (next.phone && item.phone === next.phone))) throw new Error('See kontakt on kaardil juba olemas.');
    const parentContacts = [...contacts, next].slice(0, 10);
    const now = new Date().toISOString();
    const patch = {
      parentContacts,
      ...(!clean(student.parentName) && next.name ? { parentName: next.name } : {}),
      ...(!clean(student.parentEmail) && next.email ? { parentEmail: next.email } : {}),
      ...(!clean(student.parentPhone) && next.phone ? { parentPhone: next.phone } : {}),
      updatedAt: now,
    };
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', student.id), patch, { merge: true });
    writeActivity(batch, db, 'parent.contact_added', `${student.name || 'Õpilane'}: lisati lapsevanema kontakt`, { displayName: next.name }, user, { studentId: student.id });
    await batch.commit();
    return patch;
  },

  async removeContact(student, contact, user) {
    requireAdmin(user);
    if (!student?.id) throw new Error('Õpilast ei leitud.');
    const same = (item) => item.name === contact.name && item.email === contact.email && item.phone === contact.phone;
    const parentContacts = parentContactsOf(student).filter((item) => !same(item));
    const legacy = (clean(student.parentEmail).toLocaleLowerCase('et') || '') === (contact.email || '') && clean(student.parentName) === (contact.name || '');
    const patch = {
      parentContacts,
      ...(legacy ? { parentName: parentContacts[0]?.name || '', parentEmail: parentContacts[0]?.email || '', parentPhone: parentContacts[0]?.phone || '' } : {}),
      updatedAt: new Date().toISOString(),
    };
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    batch.set(doc(db, 'students', student.id), patch, { merge: true });
    writeActivity(batch, db, 'parent.contact_removed', `${student.name || 'Õpilane'}: lapsevanema kontakt eemaldati`, { displayName: contact.name }, user, { studentId: student.id });
    await batch.commit();
    return patch;
  },

  async createMissingStudent(parent, values, existingStudents, user) {
    requireAdmin(user);
    if (!parent?.id) throw new Error('Lapsevanema kontot ei leitud.');
    const name = clean(values?.name);
    const requestedNames = splitChildNames(parent.childName);
    if (!name || !requestedNames.some((item) => item.toLocaleLowerCase('et') === name.toLocaleLowerCase('et'))) {
      throw new Error('Vali laps registreeringul sisestatud nimede hulgast.');
    }
    const teacherUid = clean(values?.teacherUid);
    const teacher = clean(values?.teacher);
    if (!teacherUid || !teacher) throw new Error('Vali õpilasele õpetaja kasutajate kataloogist.');
    const normalizedName = name.toLocaleLowerCase('et');
    const sameChild = (existingStudents || []).find((student) => {
      if (student.active === false || student.convertedToParent || clean(student.name).toLocaleLowerCase('et') !== normalizedName) return false;
      const studentParentId = clean(student.linkedParentId || student.parentUid || student.guardianUid);
      const studentParentEmail = clean(student.parentEmail).toLocaleLowerCase('et');
      const studentParentName = clean(student.parentName).toLocaleLowerCase('et');
      return studentParentId === parent.id
        || (parent.email && studentParentEmail === clean(parent.email).toLocaleLowerCase('et'))
        || (parent.displayName && studentParentName === clean(parent.displayName).toLocaleLowerCase('et'));
    });

    const now = new Date().toISOString();
    if (sameChild) {
      const enrollment = {
        id: [clean(values.subject) || 'Eesti keel', teacherUid || teacher].join('|').toLocaleLowerCase('et'),
        subject: clean(values.subject) || 'Eesti keel',
        teacher,
        teacherUid,
        level: clean(values.level) || 'A1',
        targetLevel: clean(values.targetLevel) || 'B1',
        active: true,
      };
      const enrollmentMap = new Map((sameChild.enrollments || []).map((item) => [enrollmentKey(item), item]));
      enrollmentMap.set(enrollmentKey(enrollment), { ...enrollmentMap.get(enrollmentKey(enrollment)), ...enrollment });
      const { db } = requireFirebaseClient();
      const batch = writeBatch(db);
      batch.set(doc(db, 'students', sameChild.id), {
        linkedParentId: parent.id,
        parentUid: parent.id,
        parentName: clean(parent.displayName),
        parentEmail: clean(parent.email),
        enrollments: [...enrollmentMap.values()],
        updatedAt: now,
      }, { merge: true });
      batch.set(doc(db, 'users', parent.id), {
        parentReviewStatus: 'checked',
        parentReviewKey: parentReviewKey(parent.childName),
        parentReviewedAt: now,
        parentReviewedBy: user.displayName || user.email || '',
      }, { merge: true });
      writeActivity(batch, db, 'parent.student_enrollment_added', `${name} õppesuunale lisati ${enrollment.subject}`, parent, user, { studentId: sameChild.id, studentName: name, teacherUid, subject: enrollment.subject });
      await batch.commit();
      return { id: sameChild.id, ...sameChild, enrollments: [...enrollmentMap.values()], reusedExistingStudent: true };
    }
    const payload = {
      name,
      parentName: clean(parent.displayName),
      parentEmail: clean(parent.email),
      linkedParentId: parent.id,
      parentUid: parent.id,
      teacher,
      teacherUid,
      level: clean(values.level) || 'A1',
      targetLevel: clean(values.targetLevel) || 'B1',
      subject: clean(values.subject) || 'Eesti keel',
      grade: clean(values.grade),
      group: '',
      phone: '',
      email: '',
      active: true,
      packageTotal: 0,
      packageUsed: 0,
      contactStatus: 'new',
      contactOwner: user.displayName || user.email || '',
      contactLastAt: '',
      contactNotes: 'Loodud lapsevanema registreeringust CRM v2-s',
      registrationSource: 'parent-registration',
      profileStatus: 'new',
      createdAt: now.slice(0, 10),
    };
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    const studentRef = doc(collection(db, 'students'));
    batch.set(studentRef, payload);
    batch.set(doc(db, 'users', parent.id), {
      parentReviewStatus: 'checked',
      parentReviewKey: parentReviewKey(parent.childName),
      parentReviewedAt: now,
      parentReviewedBy: user.displayName || user.email || '',
    }, { merge: true });
    writeActivity(batch, db, 'parent.student_created', `${name} õpilase kaart loodi`, parent, user, { studentId: studentRef.id, studentName: name, teacherUid });
    await batch.commit();
    return { id: studentRef.id, ...payload };
  },

  async mergeDuplicates(primary, duplicates, students, user) {
    requireAdmin(user);
    if (!primary?.id) throw new Error('Põhikontot ei leitud.');
    const secondary = (duplicates || []).filter((parent) => parent?.id && parent.id !== primary.id);
    if (!secondary.length) throw new Error('Ühendatavaid duplikaate ei leitud.');
    if (secondary.length > 20) throw new Error('Korraga saab ühendada kuni 20 duplikaati.');
    const email = normalizedParentEmail(primary.email);
    if (!email || secondary.some((parent) => normalizedParentEmail(parent.email) !== email)) {
      throw new Error('Ühendada saab ainult täpselt sama e-posti aadressiga lapsevanema kontosid.');
    }

    const duplicateIds = new Set(secondary.map((parent) => parent.id));
    const explicitlyLinkedStudents = (students || []).filter((student) => {
      const linkedParentId = student.linkedParentId || student.parentUid || student.guardianUid || '';
      return student?.id && duplicateIds.has(linkedParentId);
    });
    if (secondary.length + explicitlyLinkedStudents.length + 2 > 450) {
      throw new Error('Ühendamine puudutab liiga palju kirjeid. Jaga toiming väiksemateks osadeks.');
    }

    const allParents = [primary, ...secondary];
    const firstValue = (fields) => {
      for (const parent of allParents) {
        for (const field of fields) {
          const value = clean(parent[field]);
          if (value) return value;
        }
      }
      return '';
    };
    const childName = splitChildNames(allParents.flatMap((parent) => splitChildNames(parent.childName)).join(', ')).join(', ');
    const now = new Date().toISOString();
    const primaryPayload = {
      displayName: firstValue(['displayName', 'name']),
      email: clean(primary.email),
      phone: firstValue(['phone', 'parentPhone']),
      childName,
      parentReviewStatus: 'checked',
      parentReviewKey: parentReviewKey(childName),
      parentReviewedAt: now,
      parentReviewedBy: user.displayName || user.email || '',
      mergedDuplicateParentIds: [...new Set([...(primary.mergedDuplicateParentIds || []), ...secondary.map((parent) => parent.id)])],
      parentMergedAt: now,
      parentMergedBy: user.displayName || user.email || '',
    };
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    batch.set(doc(db, 'users', primary.id), primaryPayload, { merge: true });
    secondary.forEach((parent) => batch.set(doc(db, 'users', parent.id), {
      active: false,
      mergedIntoParentId: primary.id,
      mergedIntoParentName: primaryPayload.displayName,
      parentReviewStatus: 'merged',
      parentMergedAt: now,
      parentMergedBy: user.displayName || user.email || '',
    }, { merge: true }));
    explicitlyLinkedStudents.forEach((student) => batch.set(doc(db, 'students', student.id), {
      linkedParentId: primary.id,
      parentUid: primary.id,
      parentName: primaryPayload.displayName,
      parentEmail: primaryPayload.email,
      updatedAt: now,
    }, { merge: true }));
    writeActivity(batch, db, 'parent.duplicates_merged', `${secondary.length} lapsevanema duplikaati arhiveeriti`, primary, user, {
      duplicateParentIds: secondary.map((parent) => parent.id),
      duplicateCount: secondary.length,
      reassignedStudentCount: explicitlyLinkedStudents.length,
    });
    await batch.commit();
    return { duplicateCount: secondary.length, reassignedStudentCount: explicitlyLinkedStudents.length };
  },
};
