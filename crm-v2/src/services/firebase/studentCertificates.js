import { collection, doc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { deleteObject, getBlob, ref, uploadBytes } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';
import { normalizeCertificate, recordOf, validateCertificate, validatePdf } from '../../features/certificates/certificateModel.js';

// „Tunnistused” (docs/STUDENT_CERTIFICATES.md): administrator only — firestore.rules `studentCertificates` and
// storage.rules `student-certificates/{studentId}/{fileName}` (PDF ≤ 10 MB) both say isAdmin. The PDF is read with the
// Storage SDK (getBlob: the admin's own sign-in, no download URL is made or kept) into an object URL the page revokes.
const adminOnly = (user) => { if (!user?.roles?.includes('admin')) throw new Error('Tunnistusi haldab ainult administraator.'); };
const now = () => new Date().toISOString();
const byName = (user) => String(user?.displayName || user?.email || '').slice(0, 120);

async function pdfHead(file) {
  try {
    const part = file.slice(0, 5);
    const buffer = typeof part.arrayBuffer === 'function' ? await part.arrayBuffer() : null;
    return buffer ? String.fromCharCode(...new Uint8Array(buffer)) : '';
  } catch { return ''; }
}

async function upload(storage, studentId, certificateId, file) {
  const problem = validatePdf(file, await pdfHead(file));
  if (problem) throw new Error(problem);
  const path = `student-certificates/${studentId}/${certificateId}-${Date.now()}.pdf`;
  await uploadBytes(ref(storage, path), file, { contentType: 'application/pdf' });
  return { path, name: String(file.name || 'tunnistus.pdf').slice(0, 160), size: file.size, uploadedAt: now() };
}

async function removeFile(storage, path) {
  if (!path) return;
  try { await deleteObject(ref(storage, path)); } catch { /* already gone: the record no longer points to it */ }
}

export const studentCertificatesService = {
  async list() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(collection(db, 'studentCertificates'));
    return snapshot.docs.map((item) => normalizeCertificate(item.id, item.data()));
  },
  async listForStudent(studentId) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'studentCertificates'), where('studentId', '==', studentId)));
    return snapshot.docs.map((item) => normalizeCertificate(item.id, item.data()));
  },
  // a new certificate, or the pending request record of that learner turned into one
  async save(values, file, user, existing = null) {
    adminOnly(user);
    const problem = validateCertificate(values, { hasFile: Boolean(file) || Boolean(existing?.file) });
    if (problem) throw new Error(problem);
    const { db, storage } = requireFirebaseClient();
    const reference = existing?.id ? doc(db, 'studentCertificates', existing.id) : doc(collection(db, 'studentCertificates'));
    const studentId = normalizeCertificate('', values).studentId;
    const stamp = now();
    const fileRecord = file ? await upload(storage, studentId, reference.id, file) : existing?.file || null;
    const verifiedNow = values.verified === true && !existing?.verified;
    const value = {
      ...recordOf({ ...values, file: fileRecord, requestedAt: existing?.requestedAt || '', ...(verifiedNow ? { verifiedAt: stamp, verifiedByName: byName(user) } : { verifiedAt: existing?.verifiedAt || '', verifiedByName: existing?.verifiedByName || '' }) }),
      updatedAt: stamp,
    };
    try {
      if (existing?.id) await updateDoc(reference, value);
      else await setDoc(reference, { ...value, createdAt: stamp, createdByUid: user.uid, createdByName: byName(user) });
    } catch (error) {
      if (file) await removeFile(storage, fileRecord.path);
      throw error;
    }
    // a replaced PDF is removed: one file per certificate
    if (file && existing?.file?.path && existing.file.path !== fileRecord.path) await removeFile(storage, existing.file.path);
    return normalizeCertificate(reference.id, { ...existing, ...value });
  },
  // „Märgi: palutud” — a request record (no file, no exam date) or the date on the existing one
  async markRequested(student, user, existing = null) {
    adminOnly(user);
    const { db } = requireFirebaseClient();
    const stamp = now();
    if (existing?.id) {
      await updateDoc(doc(db, 'studentCertificates', existing.id), { requestedAt: stamp, updatedAt: stamp });
      return normalizeCertificate(existing.id, { ...existing, requestedAt: stamp });
    }
    const reference = doc(collection(db, 'studentCertificates'));
    const value = { ...recordOf({ studentId: student.id, studentName: student.name, level: student.level || '' }), requestedAt: stamp, createdAt: stamp, createdByUid: user.uid, createdByName: byName(user), updatedAt: stamp };
    await setDoc(reference, value);
    return normalizeCertificate(reference.id, value);
  },
  // „Eemalda”: the record is archived (kept for the audit trail), the PDF itself is deleted
  async archive(certificate, user) {
    adminOnly(user);
    const { db, storage } = requireFirebaseClient();
    const stamp = now();
    await updateDoc(doc(db, 'studentCertificates', certificate.id), { archived: true, file: null, updatedAt: stamp });
    await removeFile(storage, certificate.file?.path);
    return normalizeCertificate(certificate.id, { ...certificate, archived: true, file: null, updatedAt: stamp });
  },
  async fileBlob(certificate) {
    if (!certificate?.file?.path) throw new Error('Faili pole.');
    const { storage } = requireFirebaseClient();
    return getBlob(ref(storage, certificate.file.path));
  },
  async fileBytes(certificate) {
    const blob = await this.fileBlob(certificate);
    return new Uint8Array(await blob.arrayBuffer());
  },
};
