import { beforeEach } from 'vitest';

const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db, name) => name),
  doc: vi.fn((name, ...path) => (path.length > 1 ? [name, ...path].join('/') : `${name}-new-document`)),
  getDocs: vi.fn(),
  getDoc: vi.fn(),
  query: vi.fn((name, ...filters) => ({ name, filters })),
  where: vi.fn((field, op, value) => ({ field, op, value })),
  batch: { set: vi.fn(), update: vi.fn(), commit: vi.fn().mockResolvedValue(undefined) },
  writeBatch: vi.fn(),
}));
const storageApi = vi.hoisted(() => ({
  ref: vi.fn((_storage, path) => `storage-ref:${path}`),
  uploadBytesResumable: vi.fn(),
  getDownloadURL: vi.fn().mockResolvedValue('https://files.example/uploaded.pdf'),
  deleteObject: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('firebase/firestore', () => firestore);
vi.mock('firebase/storage', () => storageApi);
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'firebase-db', storage: 'firebase-storage' }) }));

import { lessonSheetChoices, libraryService } from './library.js';

describe('libraryService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    firestore.writeBatch.mockReturnValue(firestore.batch);
    firestore.getDocs.mockResolvedValue({ docs: [] });
    storageApi.uploadBytesResumable.mockReturnValue({
      snapshot: { ref: 'uploaded-storage-ref' },
      on: vi.fn((_event, progress, _error, complete) => {
        progress({ bytesTransferred: 50, totalBytes: 100 });
        complete();
      }),
    });
  });

  it('loads the existing curriculum and exercise collections without changing their records', async () => {
    firestore.getDocs.mockImplementation(async (name) => ({
      docs: name === 'curriculumLessons'
        ? [{ id: 'lesson-1', data: () => ({ title: 'Tunnikava' }) }, { id: 'kursus-minu-abc123', data: () => ({ type: 'course', title: 'Minu kursus' }) }]
        : [{ id: 'exercise-1', data: () => ({ title: 'Harjutus' }) }],
    }));

    // a course made on the website (type 'course', docs/COURSE_BUILDER.md) comes apart from the lessons
    await expect(libraryService.list()).resolves.toEqual({
      curriculumLessons: [{ id: 'lesson-1', title: 'Tunnikava' }],
      courses: [{ id: 'kursus-minu-abc123', type: 'course', title: 'Minu kursus' }],
      exercises: [{ id: 'exercise-1', title: 'Harjutus' }],
    });
    expect(firestore.collection).toHaveBeenCalledWith('firebase-db', 'curriculumLessons');
    expect(firestore.collection).toHaveBeenCalledWith('firebase-db', 'exercises');
  });

  it('assigns a worksheet with the legacy payload and one activity event', async () => {
    const item = {
      kind: 'curriculum',
      type: 'worksheet',
      sourceId: 'worksheet-1',
      title: 'Pere tööleht',
      subject: 'Eesti keel',
      level: 'A1',
      topic: 'Pere',
      source: { worksheetData: { blocks: [{ type: 'fill' }] } },
    };
    const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };

    await expect(libraryService.assign({
      item,
      students: [{ id: 'student-1', name: 'Mari' }, { id: 'student-2', name: 'Jaan' }],
      dueDate: '2026-08-10',
      note: 'Tee lõpuni',
      user,
    })).resolves.toMatchObject({ count: 2, mode: 'worksheet', assignments: [{ studentId: 'student-1', studentName: 'Mari' }, { studentId: 'student-2', studentName: 'Jaan' }] });

    expect(firestore.batch.set).toHaveBeenCalledTimes(3);
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({
      lessonId: 'worksheet-1',
      studentId: 'student-1',
      dueDate: '2026-08-10',
      source: 'learning_library',
    });
    expect(firestore.batch.set.mock.calls[2][1]).toMatchObject({
      type: 'learning_material.assigned',
      byUid: 'teacher-1',
      meta: { studentIds: ['student-1', 'student-2'] },
    });
    expect(firestore.batch.commit).toHaveBeenCalledOnce();
  });

  it('a course lesson gives the student its published sheets, not an empty homework title', async () => {
    const sheet = (phase) => ({ schema: 'x', meta: { title: `Minu kodu ${phase}`, level: 'A2' }, blocks: [{ id: `${phase}-1`, type: 'gaps' }] });
    firestore.getDoc.mockImplementation(async (path) => {
      const phase = String(path).split('/').pop();
      return { exists: () => phase !== 'transfer', data: () => ({ publishedWorksheetDoc: sheet(phase) }) };
    });
    const item = { kind: 'curriculum', type: 'plan', sourceId: 'a2b1-011', title: 'Minu kodu', subject: 'Eesti keel', level: 'B1', topic: 'Kodu',
      source: { roadmapManaged: true, worksheetPhases: { practice: { status: 'published' }, discover: { status: 'published' }, transfer: { status: 'draft' } } } };
    const result = await libraryService.assign({ item, students: [{ id: 'student-1', name: 'Matvei' }], user: { uid: 'teacher-1', displayName: 'Õpetaja' } });

    expect(result).toMatchObject({ count: 1, mode: 'worksheet', sheets: ['Avasta', 'Harjuta'] });
    const assignments = firestore.batch.set.mock.calls.filter(([ref]) => ref === 'worksheetAssignments-new-document').map(([, data]) => data);
    expect(assignments.map((entry) => [entry.phase, entry.lessonTitle, entry.worksheetDoc.blocks[0].id, entry.level])).toEqual([
      ['discover', 'Minu kodu · Avasta', 'discover-1', 'A2'], ['practice', 'Minu kodu · Harjuta', 'practice-1', 'A2'],
    ]);
    expect(firestore.batch.set.mock.calls.some(([ref]) => ref === 'homework-new-document')).toBe(false);

    vi.clearAllMocks();
    firestore.writeBatch.mockReturnValue(firestore.batch);
    await libraryService.assign({ item, sheets: ['practice'], students: [{ id: 'student-1', name: 'Matvei' }], user: { uid: 'teacher-1' } });
    expect(firestore.getDoc).toHaveBeenCalledTimes(1);
    await expect(libraryService.assign({ item, sheets: [], students: [{ id: 'student-1' }], user: { uid: 't' } })).rejects.toThrow('Vali vähemalt üks tööleht.');
  });

  describe('a lesson sheet the student still has open (audit 2026-11-24, finding 05)', () => {
    const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };
    const worksheetDoc = { schema: 'keelesepp.worksheet/2', meta: { title: 'Tee küsimine' }, blocks: [{ id: 'b1', type: 'choice', data: {} }] };
    const item = { kind: 'curriculum', type: 'worksheet', sourceId: 'a2-07', phase: 'practice', title: 'Tee küsimine ja juhatamine · Harjuta', source: { worksheetDoc } };
    const students = [{ id: 'student-1', name: 'Mari' }, { id: 'student-2', name: 'Jaan' }];
    const stored = (id, data) => ({ id, data: () => ({ lessonId: 'a2-07', phase: 'practice', status: 'new', answers: {}, assignedAt: '2026-11-10T10:00:00Z', ...data }) });
    beforeEach(() => {
      firestore.getDocs.mockResolvedValue({ docs: [stored('open-1', { studentId: 'student-1', answers: { q: 'x' } }), stored('done-2', { studentId: 'student-2', status: 'done' })] });
    });
    const sheetWrites = () => firestore.batch.set.mock.calls.filter(([ref]) => ref === 'worksheetAssignments-new-document').map(([, data]) => data);

    it('reads the students\' assignments 5 cards a query', async () => {
      await libraryService.assign({ item, students, user });
      expect(firestore.where).toHaveBeenCalledWith('studentId', 'in', ['student-1', 'student-2']);
    });
    it('„ask” lists the open copy and writes nothing', async () => {
      const error = await libraryService.assign({ item, students, user, repeats: 'ask' }).catch((caught) => caught);
      expect(error.code).toBe('assignment/repeat');
      expect(error.repeats).toEqual([expect.objectContaining({ studentId: 'student-1', lessonId: 'a2-07', phase: 'practice', existing: expect.objectContaining({ id: 'open-1', answered: 1 }) })]);
      expect(firestore.batch.commit).not.toHaveBeenCalled();
    });
    it('„continue” (the default) keeps the open copy and gives only the others a sheet; a done copy makes the new one try 2', async () => {
      const result = await libraryService.assign({ item, students, user });
      expect(result).toMatchObject({ count: 2, created: 1, continued: 1 });
      expect(result.assignments).toEqual([{ id: 'open-1', studentId: 'student-1', studentName: 'Mari', existing: true }, expect.objectContaining({ studentId: 'student-2', attempt: 2 })]);
      expect(sheetWrites().map((data) => [data.studentId, data.attempt])).toEqual([['student-2', 2]]);
      const log = firestore.batch.set.mock.calls.find(([, data]) => data.type === 'learning_material.assigned')[1];
      expect(log.meta.studentIds).toEqual(['student-2']);
      // the open copy itself is never written
      expect(firestore.batch.set.mock.calls.some(([ref]) => String(ref).includes('open-1'))).toBe(false);
    });
    it('„new” writes a new try marked attempt 2 beside the open copy', async () => {
      await libraryService.assign({ item, students: [students[0]], user, repeats: 'new' });
      expect(sheetWrites()).toEqual([expect.objectContaining({ studentId: 'student-1', attempt: 2, status: 'new' })]);
    });
    it('when every student continues, nothing is committed', async () => {
      const result = await libraryService.assign({ item, students: [students[0]], user });
      expect(result).toMatchObject({ created: 0, continued: 1, assignments: [{ id: 'open-1', existing: true }] });
      expect(firestore.batch.commit).not.toHaveBeenCalled();
    });
    it('a test („Kontrolltöö / eksam”): the new sheet is open at once, and an open copy given again opens at once too (owner 2026-12-25)', async () => {
      const result = await libraryService.assign({ item, students, user, alwaysOpen: true });
      expect(result).toMatchObject({ created: 1, continued: 1 });
      expect(sheetWrites()).toEqual([expect.objectContaining({ studentId: 'student-2', alwaysOpen: true })]);
      expect(firestore.batch.update).toHaveBeenCalledWith('firebase-db/worksheetAssignments/open-1', expect.objectContaining({ alwaysOpen: true }));
      vi.clearAllMocks();
      firestore.writeBatch.mockReturnValue(firestore.batch);
      await libraryService.assign({ item, students: [students[0]], user, alwaysOpen: true });
      expect(firestore.batch.commit).toHaveBeenCalled();
    });
    it('an ordinary sheet carries no alwaysOpen', async () => {
      await libraryService.assign({ item, students, user });
      expect(sheetWrites()[0]).not.toHaveProperty('alwaysOpen');
      expect(firestore.batch.update).not.toHaveBeenCalled();
    });
    it('a failed read assigns as before', async () => {
      firestore.getDocs.mockRejectedValue(new Error('permission-denied'));
      await libraryService.assign({ item, students: [students[0]], user, repeats: 'ask' });
      expect(sheetWrites()).toEqual([expect.not.objectContaining({ attempt: expect.anything() })]);
    });
    it('a whole lesson asks once for all its sheets before reading any of them', async () => {
      const lesson = { kind: 'curriculum', type: 'plan', sourceId: 'a2-07', title: 'Tee küsimine ja juhatamine', source: { roadmapManaged: true, worksheetPhases: { discover: { status: 'published' }, practice: { status: 'published' } } } };
      const error = await libraryService.assign({ item: lesson, students, user, repeats: 'ask' }).catch((caught) => caught);
      expect(error.code).toBe('assignment/repeat');
      expect(error.repeats.map((entry) => entry.phase)).toEqual(['practice']);
      expect(firestore.getDoc).not.toHaveBeenCalled();
    });
  });

  it('snapshots a Worksheet Studio document into every assignment', async () => {
    const worksheetDoc = { schema: 'keelesepp.worksheet/2', meta: { title: 'Minu päev' }, blocks: [{ id: 'b1', type: 'truefalse', data: {} }] };
    const item = { kind: 'curriculum', type: 'worksheet', sourceId: 'lesson-9', title: 'Minu päev', source: { worksheetDoc } };
    const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };
    await libraryService.assign({ item, students: [{ id: 'student-1', name: 'Mari' }], user });
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ lessonId: 'lesson-9', worksheetDoc, studentId: 'student-1', status: 'new' });
  });

  it('gives each student the sheet in his translation language; Russian keeps the published sheet', async () => {
    const worksheetDoc = { schema: 'keelesepp.worksheet/2', meta: { title: 'Tutvume' }, blocks: [
      { id: 'v1', type: 'vocab', data: { title: 'Tunni sõnad.', words: 'nimi — имя, keel — язык' } },
      { id: 't1', type: 'translation', data: { title: 'Tõlgi eesti keelde.', instruction: 'Tõlgi laused vene keelest eesti keelde.', rows: [{ source: 'Я живу в Таллине.', hint: '' }] } },
    ] };
    const item = { kind: 'curriculum', type: 'worksheet', sourceId: 'a2-002', title: 'Tutvume', source: { worksheetDoc } };
    // a bare { id, name } (the lesson room): the card is read once
    firestore.getDoc.mockResolvedValue({ exists: () => true, data: () => ({ translationLanguage: 'none' }) });
    await libraryService.assign({ item, students: [
      { id: 'tl-ru', name: 'Mari', enrollments: [] },
      { id: 'tl-en', name: 'John', enrollments: [], translationLanguage: 'en' },
      { id: 'tl-bare', name: 'Olena' },
    ], user: { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] } });
    const written = Object.fromEntries(firestore.batch.set.mock.calls.filter(([ref]) => ref === 'worksheetAssignments-new-document').map(([, data]) => [data.studentId, data]));
    expect(written['tl-ru'].worksheetDoc).toBe(worksheetDoc);
    expect(written['tl-ru'].translationLanguage).toBe('ru');
    expect(written['tl-en'].translationLanguage).toBe('en');
    // no English in the dictionary yet: the Russian stays (never an empty line), one word a line
    expect(written['tl-en'].worksheetDoc.blocks[0].data.words).toBe('nimi — имя\nkeel — язык');
    expect(written['tl-bare'].translationLanguage).toBe('none');
    expect(written['tl-bare'].worksheetDoc.blocks.map((block) => block.id)).toEqual(['v1']);
    expect(written['tl-bare'].worksheetDoc.blocks[0].data.words).toBe('nimi\nkeel');
    expect(firestore.getDoc).toHaveBeenCalledTimes(1);
  });

  it('the explanations for Russian speakers: only on the Russian sheet; the published sheet keeps them', async () => {
    const worksheetDoc = { schema: 'keelesepp.worksheet/2', meta: { title: 'Linnas' }, blocks: [
      { id: '021_d_notice', type: 'notice', data: { title: 'Märka', lines: 'lähen poodi leiba ostma\nVene keeles „иду купить” — eesti keeles lähen ostma (-ma, mitte -da).' } },
    ] };
    const item = { kind: 'curriculum', type: 'worksheet', sourceId: 'a2-021', title: 'Linnas', source: { worksheetDoc } };
    await libraryService.assign({ item, students: ['ru', 'uk', 'en', 'none'].map((language) => ({ id: `ro-${language}`, name: language, enrollments: [], translationLanguage: language })),
      user: { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] } });
    const written = Object.fromEntries(firestore.batch.set.mock.calls.filter(([ref]) => ref === 'worksheetAssignments-new-document').map(([, data]) => [data.studentId, data]));
    expect(written['ro-ru'].worksheetDoc).toBe(worksheetDoc);
    ['uk', 'en', 'none'].forEach((language) => {
      expect(written[`ro-${language}`].translationLanguage).toBe(language);
      expect(written[`ro-${language}`].worksheetDoc.blocks[0]).toMatchObject({ id: '021_d_notice', data: { title: 'Märka', lines: 'lähen poodi leiba ostma' } });
    });
    // the published sheet itself keeps the line
    expect(worksheetDoc.blocks[0].data.lines).toContain('Vene keeles');
  });

  it('a sheet without word translations is assigned as before (no language read, no field)', async () => {
    const worksheetDoc = { schema: 'keelesepp.worksheet/2', meta: { title: 'B1' }, blocks: [{ id: 'v1', type: 'vocab', data: { words: 'kodu, töö' } }] };
    const item = { kind: 'curriculum', type: 'worksheet', sourceId: 'b1-001', title: 'B1', source: { worksheetDoc } };
    await libraryService.assign({ item, students: [{ id: 'tl-plain', name: 'Mari' }], user: { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] } });
    const data = firestore.batch.set.mock.calls[0][1];
    expect(data.worksheetDoc).toBe(worksheetDoc);
    expect('translationLanguage' in data).toBe(false);
    expect(firestore.getDoc).not.toHaveBeenCalled();
  });

  it('a Kontrolltöö with a constructor worksheet is still assigned as an interactive worksheet', async () => {
    const worksheetDoc = { schema: 'keelesepp.worksheet/2', meta: { title: 'Test' }, blocks: [{ id: 'b1', type: 'choice', data: {} }] };
    const item = { kind: 'curriculum', type: 'test', sourceId: 'test-1', title: 'Kontrolltöö', source: { type: 'test', worksheetDoc } };
    await libraryService.assign({ item, students: [{ id: 'student-1', name: 'Mari' }], user: { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] } });
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ lessonId: 'test-1', worksheetDoc, status: 'new' });
  });

  it('refuses a structured worksheet batch that would exceed the Firestore request limit', async () => {
    const worksheetDoc = { schema: 'keelesepp.worksheet/2', meta: { title: 'Suur' }, blocks: [{ id: 'b1', type: 'text', data: { text: 'x'.repeat(200 * 1024) } }] };
    const item = { kind: 'curriculum', type: 'worksheet', sourceId: 'lesson-9', title: 'Suur', source: { worksheetDoc } };
    const students = Array.from({ length: 60 }, (_, i) => ({ id: `s${i}`, name: `Õpilane ${i}` }));
    await expect(libraryService.assign({ item, students, user: { uid: 't' } })).rejects.toThrow(/kuni \d+ õpilasele/);
    expect(firestore.batch.commit).not.toHaveBeenCalled();
  });

  it('creates a legacy-compatible worksheet and an audit event', async () => {
    const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };
    await expect(libraryService.saveMaterial({
      values: {
        title: 'Pere tööleht',
        materialType: 'worksheet',
        subject: 'Eesti keel',
        level: 'A1',
        topic: 'Pere',
        description: 'Lünkharjutus',
        blocks: [{ id: 'block-1', type: 'fill', text: 'Minu [ema].' }],
        files: [{ name: 'Pere.pdf', url: 'https://files.example/Pere.pdf', size: 1200, type: 'application/pdf', storagePath: 'curriculum/Pere.pdf', _new: true }],
      },
      user,
    })).resolves.toMatchObject({ title: 'Pere tööleht', created: true });

    expect(firestore.batch.set).toHaveBeenCalledTimes(2);
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({
      title: 'Pere tööleht',
      type: 'material',
      authorUid: 'teacher-1',
      files: [{ name: 'Pere.pdf', url: 'https://files.example/Pere.pdf', size: 1200, type: 'application/pdf', storagePath: 'curriculum/Pere.pdf' }],
      worksheetData: { meta: { title: 'Pere tööleht', subject: 'Eesti keel', level: 'A1', topic: 'Pere' }, blocks: [{ id: 'block-1', type: 'fill', text: 'Minu [ema].' }] },
    });
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({ type: 'learning_material.created', byUid: 'teacher-1' });
  });

  it('updates an existing material with merge semantics', async () => {
    const item = { sourceId: 'lesson-1', type: 'lesson', source: { type: 'lesson' } };
    await libraryService.saveMaterial({
      item,
      values: { title: 'Muudetud tund', materialType: 'lesson', subject: 'Eesti keel', description: 'Uus kirjeldus' },
      user: { uid: 'admin-1', email: 'admin@example.com', roles: ['admin'] },
    });

    expect(firestore.doc).toHaveBeenCalledWith('firebase-db', 'curriculumLessons', 'lesson-1');
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ title: 'Muudetud tund', type: 'lesson', description: 'Uus kirjeldus' });
    expect(firestore.batch.set.mock.calls[0][2]).toEqual({ merge: true });
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({ type: 'learning_material.updated' });
  });

  it('uploads a safe material file to the staff curriculum folder', async () => {
    const progress = vi.fn();
    const file = new globalThis.File(['pdf'], 'Pere tööleht.pdf', { type: 'application/pdf' });
    await expect(libraryService.uploadFile({ file, user: { uid: 'teacher-1' }, onProgress: progress })).resolves.toMatchObject({
      name: 'Pere tööleht.pdf',
      url: 'https://files.example/uploaded.pdf',
      type: 'application/pdf',
    });

    expect(storageApi.ref).toHaveBeenCalledWith('firebase-storage', expect.stringMatching(/^curriculum\/\d+_teacher-1_/));
    expect(storageApi.uploadBytesResumable).toHaveBeenCalledWith(expect.stringMatching(/^storage-ref:curriculum\//), file, { contentType: 'application/pdf' });
    expect(progress).toHaveBeenCalledWith(50);
  });

  it('rejects unsafe or oversized material files before uploading', async () => {
    await expect(libraryService.uploadFile({ file: new globalThis.File(['x'], 'script.exe', { type: 'application/x-msdownload' }), user: { uid: 'teacher-1' } })).rejects.toThrow('failivormingut');
    await expect(libraryService.uploadFile({ file: { name: 'huge.pdf', type: 'application/pdf', size: 20 * 1024 * 1024 }, user: { uid: 'teacher-1' } })).rejects.toThrow('liiga suur');
    expect(storageApi.uploadBytesResumable).not.toHaveBeenCalled();
  });

  it('only deletes temporary files from the curriculum storage folder', async () => {
    await libraryService.deleteUploadedFile({ storagePath: 'curriculum/temporary.pdf' });
    await libraryService.deleteUploadedFile({ storagePath: 'financial/payment-orders/private.pdf' });
    expect(storageApi.deleteObject).toHaveBeenCalledOnce();
    expect(storageApi.ref).toHaveBeenCalledWith('firebase-storage', 'curriculum/temporary.pdf');
  });

  it('creates a choice exercise in the existing exercises collection', async () => {
    await expect(libraryService.saveExercise({
      values: {
        title: 'Vali tegusõna',
        exerciseType: 'choice',
        subject: 'Eesti keel',
        level: 'A2',
        topic: 'Igapäevaelu',
        tags: 'tegusõna, olevik',
        questions: [{ question: 'Ma ___ kooli.', options: ['lähen', 'läheb', '', ''], correct: 0 }],
      },
      user: { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] },
    })).resolves.toMatchObject({ title: 'Vali tegusõna', created: true });

    expect(firestore.batch.set).toHaveBeenCalledTimes(2);
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({
      title: 'Vali tegusõna',
      type: 'choice',
      subject: 'Eesti keel',
      tags: ['tegusõna', 'olevik'],
      questions: [{ question: 'Ma ___ kooli.', options: ['lähen', 'läheb'], correct: 0 }],
      authorUid: 'teacher-1',
      assignCount: 0,
    });
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({ type: 'learning_exercise.created' });
  });

  it('updates legacy pair exercises without replacing unrelated fields', async () => {
    const item = { sourceId: 'exercise-1', source: { type: 'match' } };
    await libraryService.saveExercise({
      item,
      values: { title: 'Pere sõnad', exerciseType: 'match', subject: 'Inglise keel', pairs: [{ left: 'ema', right: 'mother' }] },
      user: { uid: 'admin-1', email: 'admin@example.com', roles: ['admin'] },
    });
    expect(firestore.doc).toHaveBeenCalledWith('firebase-db', 'exercises', 'exercise-1');
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ type: 'match', pairs: [{ l: 'ema', r: 'mother' }] });
    expect(firestore.batch.set.mock.calls[0][2]).toEqual({ merge: true });
  });

  it('rejects incomplete interactive exercise content', async () => {
    await expect(libraryService.saveExercise({ values: { title: 'Lüngad', exerciseType: 'fill', subject: 'Eesti keel', text: 'Vastus puudub' }, user: { uid: 'teacher-1' } })).rejects.toThrow('nurksulgudega');
    await expect(libraryService.saveExercise({ values: { title: 'Valik', exerciseType: 'choice', subject: 'Eesti keel', questions: [] }, user: { uid: 'teacher-1' } })).rejects.toThrow('vähemalt üks');
    expect(firestore.batch.commit).not.toHaveBeenCalled();
  });

  it.each([
    ['fill', { text: 'Minu [nimi] on Mari.' }, { text: 'Minu [nimi] on Mari.' }],
    ['writing', { task: 'Kirjuta oma päevast.', lines: 8 }, { task: 'Kirjuta oma päevast.', lines: 8 }],
    ['order', { sentence: 'Ma õpin eesti keelt' }, { sentence: 'Ma õpin eesti keelt' }],
    ['reading', { passage: 'Mari elab Tallinnas.', questions: [{ question: 'Kus Mari elab?', options: ['Tallinnas', 'Tartus'], correct: 0 }] }, { passage: 'Mari elab Tallinnas.', questions: [{ question: 'Kus Mari elab?', options: ['Tallinnas', 'Tartus'], correct: 0 }] }],
    ['translate', { pairs: [{ left: 'tere', right: 'hello' }] }, { items: [{ from: 'tere', to: 'hello' }] }],
  ])('normalizes %s exercise content for the legacy player', async (exerciseType, content, expected) => {
    await libraryService.saveExercise({
      values: { title: `Harjutus ${exerciseType}`, exerciseType, subject: 'Eesti keel', ...content },
      user: { uid: 'teacher-1', roles: ['teacher'] },
    });
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ type: exerciseType, ...expected });
  });

  it('preserves every supported advanced worksheet block in the legacy schema', async () => {
    const blocks = [
      { id: 'text', type: 'text', content: 'Juhis' },
      { id: 'choice', type: 'choice', questions: [{ q: 'Pealinn?', opts: ['Tallinn', 'Tartu'], correct: 0 }] },
      { id: 'reading', type: 'reading', passage: 'Mari elab Tallinnas.', questions: [] },
      { id: 'match', type: 'match', pairs: [{ l: 'ema', r: 'mother' }] },
      { id: 'order', type: 'order', sentence: 'Ma õpin eesti keelt' },
      { id: 'table', type: 'table', headers: ['Sõna', 'Tõlge'], rows: 4 },
      { id: 'image', type: 'image', imageUrl: 'https://files.example/pilt.png', caption: 'Pilt' },
      { id: 'dialogue', type: 'dialogue', lines: [{ speaker: 'A', text: 'Tere!' }, { speaker: 'B', text: '[vastus]' }] },
      { id: 'error', type: 'error_correction', sentences: [{ wrong: 'Ma lähen eile.', correct: 'Ma läksin eile.' }] },
      { id: 'transform', type: 'transformation', example: { from: 'Ma lähen.', to: 'Ma ei lähe.' }, sentences: ['Ta töötab.'] },
    ];
    await libraryService.saveMaterial({
      values: { title: 'Täielik tööleht', materialType: 'worksheet', subject: 'Eesti keel', blocks },
      user: { uid: 'teacher-1', roles: ['teacher'] },
    });
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ worksheetData: { blocks } });
  });
});

describe('lessonSheetChoices', () => {
  it('offers a lesson\'s published sheets under the course\'s own names (phaseLabels) or the default ones', () => {
    const published = { status: 'published', publishedVersion: 1 };
    const item = (source) => ({ kind: 'curriculum', source });
    expect(lessonSheetChoices(item({ worksheetPhases: { practice: published, discover: published } })))
      .toEqual([{ id: 'discover', label: 'Avasta' }, { id: 'practice', label: 'Harjuta' }]);
    expect(lessonSheetChoices(item({ phaseLabels: { discover: 'Täiskasvanu', practice: 'Laps' }, worksheetPhases: { practice: published, discover: published } })))
      .toEqual([{ id: 'discover', label: 'Täiskasvanu' }, { id: 'practice', label: 'Laps' }]);
  });
});
