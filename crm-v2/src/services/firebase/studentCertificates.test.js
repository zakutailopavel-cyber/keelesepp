import { beforeEach, describe, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ set: [], update: [], upload: [], deleted: [] }));
vi.mock('./storageClient.js', () => ({}));
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: { name: 'db' }, storage: { name: 'storage' } }) }));
vi.mock('firebase/firestore', () => ({
  collection: (db, name) => ({ name }),
  doc: (...args) => (args.length === 1 ? { id: 'newid' } : { id: args[2] }),
  getDocs: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  setDoc: vi.fn(async (ref, value) => { calls.set.push([ref, value]); }),
  updateDoc: vi.fn(async (ref, value) => { calls.update.push([ref, value]); }),
}));
vi.mock('firebase/storage', () => ({
  ref: (storage, path) => ({ path }),
  uploadBytes: vi.fn(async (ref, file, meta) => { calls.upload.push([ref.path, meta]); }),
  deleteObject: vi.fn(async (ref) => { calls.deleted.push(ref.path); }),
  getBlob: vi.fn(),
}));

const { studentCertificatesService } = await import('./studentCertificates.js');
const admin = { uid: 'a1', roles: ['admin'], displayName: 'Admin' };
const values = { studentId: 's1', studentName: 'Õppija A', exam: 'harno', level: 'B1', examDate: '2026-11-14', scores: {}, consent: { given: false } };
const pdf = () => { const file = new globalThis.File(['%PDF-1.4 test'], 'b1.pdf', { type: 'application/pdf' }); return file; };

describe('studentCertificatesService', () => {
  beforeEach(() => { calls.set = []; calls.update = []; calls.upload = []; calls.deleted = []; });

  it('only an administrator saves', async () => {
    await expect(studentCertificatesService.save(values, pdf(), { uid: 't1', roles: ['teacher'] })).rejects.toThrow('ainult administraator');
    expect(calls.upload).toHaveLength(0);
  });

  it('uploads the PDF under the learner folder with the PDF type and writes the record without a personal code', async () => {
    const saved = await studentCertificatesService.save({ ...values, verified: true, personalCode: '39001010000' }, pdf(), admin);
    expect(calls.upload[0][0]).toMatch(/^student-certificates\/s1\/newid-\d+\.pdf$/);
    expect(calls.upload[0][1]).toEqual({ contentType: 'application/pdf' });
    const [, record] = calls.set[0];
    expect(record).not.toHaveProperty('personalCode');
    expect(record).toMatchObject({ studentId: 's1', verified: true, verifiedByName: 'Admin', createdByUid: 'a1', file: { name: 'b1.pdf' } });
    expect(saved.id).toBe('newid');
  });

  it('refuses a file that is not a PDF inside', async () => {
    const fake = new globalThis.File(['GIF89a'], 'x.pdf', { type: 'application/pdf' });
    await expect(studentCertificatesService.save(values, fake, admin)).rejects.toThrow('ei ole PDF');
  });

  it('a replaced file is deleted; „Eemalda” archives the record and deletes the PDF', async () => {
    const existing = { id: 'c1', ...values, file: { path: 'student-certificates/s1/c1-1.pdf', name: 'old.pdf', size: 3, uploadedAt: '' } };
    await studentCertificatesService.save(values, pdf(), admin, existing);
    expect(calls.update[0][0]).toEqual({ id: 'c1' });
    expect(calls.deleted).toEqual(['student-certificates/s1/c1-1.pdf']);
    const archived = await studentCertificatesService.archive(existing, admin);
    expect(calls.update[1][1]).toMatchObject({ archived: true, file: null });
    expect(archived.archived).toBe(true);
  });
});
