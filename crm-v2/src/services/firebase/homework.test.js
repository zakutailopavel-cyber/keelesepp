import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  addDoc: vi.fn(),
  collection: vi.fn((_db, name) => name),
  deleteDoc: vi.fn(),
  doc: vi.fn((...parts) => parts.join(':')),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  query: vi.fn((name, ...constraints) => ({ name, constraints })),
  updateDoc: vi.fn(),
  onSnapshot: vi.fn(),
  where: vi.fn((field, operator, value) => ({ field, operator, value })),
  batch: { set: vi.fn(), update: vi.fn(), commit: vi.fn().mockResolvedValue(undefined) },
  writeBatch: vi.fn(),
  runTransaction: vi.fn(),
}));

const storageApi = vi.hoisted(() => ({
  ref: vi.fn((_storage, path) => `storage-ref:${path}`),
  uploadBytesResumable: vi.fn(() => ({ on: vi.fn((_e, _p, _err, done) => done()) })),
  getDownloadURL: vi.fn().mockResolvedValue('https://files.example/rec.webm'),
}));

vi.mock('firebase/firestore', () => firestore);
vi.mock('firebase/storage', () => storageApi);
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'firebase-db', storage: 'firebase-storage' }) }));

import { homeworkService, normalizeSubmission, sanitizeSubmissionAnnotations } from './homework.js';

describe('homeworkService submissions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    firestore.writeBatch.mockReturnValue(firestore.batch);
  });

  it('normalizes legacy automatic scores', () => {
    expect(normalizeSubmission('result-1', {
      exerciseTitle: 'Tegusõnad',
      score: { correct: 8, total: 10 },
      completedAt: '2026-08-04T08:00:00.000Z',
    }, 'exercise')).toMatchObject({
      id: 'result-1',
      title: 'Tegusõnad',
      percentage: 80,
      reviewStatus: 'pending',
    });
    expect(normalizeSubmission('worksheet-1', { score: null }, 'worksheet').percentage).toBeNull();
    expect(normalizeSubmission('worksheet-1', { annotations: [{ id: 'note-1' }] }, 'worksheet').annotations).toEqual([{ id: 'note-1' }]);
  });

  it('sanitizes bounded legacy-compatible annotations', () => {
    expect(sanitizeSubmissionAnnotations([{ id: 'note-1', blockId: 'writing', start: 5, end: 9, selectedText: 'pere', parandus: ' perekond ', selgitus: '', createdAt: '2026-08-04T10:00:00.000Z' }])).toEqual([
      { id: 'note-1', blockId: 'writing', start: 5, end: 9, selectedText: 'pere', parandus: 'perekond', selgitus: '', createdAt: '2026-08-04T10:00:00.000Z', dismissed: false },
    ]);
    expect(() => sanitizeSubmissionAnnotations([{ blockId: '', start: 2, end: 1, selectedText: '' }])).toThrow('vigane');
  });

  it('keeps sheet marks: text quotes and answer boxes (empty answer allowed)', () => {
    const [text, field] = sanitizeSubmissionAnnotations([
      { id: 't', kind: 'text', color: 'note', blockId: 'b1', start: 3, end: 7, selectedText: 'koer', selgitus: 'Vaata lõppu', createdAt: '2026-09-29T10:00:00.000Z' },
      { id: 'f', kind: 'field', color: 'weird', blockId: 'b2', fieldIndex: 1, start: 0, end: 0, selectedText: '', parandus: 'koera', createdAt: '2026-09-29T10:00:00.000Z' },
    ]);
    expect(text).toMatchObject({ kind: 'text', color: 'note', blockId: 'b1', selectedText: 'koer' });
    expect(text.fieldIndex).toBeUndefined();
    expect(field).toMatchObject({ kind: 'field', color: 'error', fieldIndex: 1, selectedText: '', parandus: 'koera' });
    expect(() => sanitizeSubmissionAnnotations([{ kind: 'field', blockId: 'b2', start: 0, end: 0, parandus: 'x' }])).toThrow('vigane');
    expect(() => sanitizeSubmissionAnnotations([{ kind: 'text', blockId: 'b2', start: 0, end: 0, selectedText: '', parandus: 'x' }])).toThrow('vigane');
  });

  it('loads completed worksheets and exercise results in five-student query chunks (rules get() limit)', async () => {
    firestore.getDocs.mockImplementation(async ({ name, constraints }) => {
      const ids = constraints[0].value;
      if (name === 'worksheetAssignments' && ids.includes('student-1')) return {
        docs: [
          { id: 'worksheet-done', data: () => ({ studentId: 'student-1', lessonTitle: 'Pere tööleht', status: 'done', completedAt: '2026-08-04T09:00:00.000Z' }) },
          { id: 'worksheet-open', data: () => ({ studentId: 'student-1', lessonTitle: 'Pooleli', status: 'new' }) },
        ],
      };
      if (name === 'exerciseResults' && ids.includes('student-11')) return {
        docs: [{ id: 'exercise-1', data: () => ({ studentId: 'student-11', exerciseTitle: 'Sõnavara', pct: 90, completedAt: '2026-08-04T10:00:00.000Z' }) }],
      };
      return { docs: [] };
    });

    const result = await homeworkService.listSubmissionsByStudentIds(Array.from({ length: 11 }, (_, index) => `student-${index + 1}`));

    expect(firestore.getDocs).toHaveBeenCalledTimes(6);
    expect(result.map((item) => item.id)).toEqual(['exercise-1', 'worksheet-done']);
    expect(result).not.toEqual(expect.arrayContaining([expect.objectContaining({ id: 'worksheet-open' })]));
  });

  it('saves the review on the original record and writes one audit event', async () => {
    const submission = { id: 'worksheet-1', submissionKind: 'worksheet', studentId: 'student-1', title: 'Pere tööleht' };
    const user = { uid: 'teacher-1', displayName: 'Õpetaja' };

    await expect(homeworkService.reviewSubmission({
      submission,
      teacherGrade: '5',
      teacherFeedback: 'Väga hea töö!',
      user,
    })).resolves.toMatchObject({ reviewStatus: 'reviewed', teacherGrade: 5, teacherFeedback: 'Väga hea töö!' });

    expect(firestore.batch.set).toHaveBeenCalledTimes(2);
    expect(firestore.batch.set.mock.calls[0]).toEqual([
      'firebase-db:worksheetAssignments:worksheet-1',
      expect.objectContaining({ reviewStatus: 'reviewed', teacherGrade: 5, reviewedBy: 'teacher-1', seenByTeacher: true }),
      { merge: true },
    ]);
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({
      type: 'homework.reviewed',
      byUid: 'teacher-1',
      meta: { submissionId: 'worksheet-1', submissionKind: 'worksheet', studentId: 'student-1', teacherGrade: 5 },
    });
    expect(firestore.batch.commit).toHaveBeenCalledOnce();
  });

  it('saves the exam rubric points (staff only, clamped) with their total and one audit event', async () => {
    const sheet = { blocks: [{ id: 'r1', type: 'examrubric', data: { criteria: [{ name: 'Sisu', max: 5 }, { name: 'Keel', max: 5 }] } }] };
    const submission = { id: 'worksheet-1', submissionKind: 'worksheet', studentId: 'student-1', title: 'Kirjutamine', source: { worksheetDoc: sheet } };
    await expect(homeworkService.saveRubricScores({ submission, rubricScores: { r1: [4, 9] }, user: { uid: 'teacher-1', displayName: 'Õpetaja' } }))
      .resolves.toMatchObject({ rubricScores: { r1: [4, null] }, rubricPoints: { points: 4, max: 10, complete: false } });
    expect(firestore.batch.set.mock.calls[0]).toEqual([
      'firebase-db:worksheetAssignments:worksheet-1',
      expect.objectContaining({ rubricScores: { r1: [4, null] }, rubricPoints: { points: 4, max: 10, complete: false }, rubricScoredBy: 'teacher-1' }),
      { merge: true },
    ]);
    expect(firestore.batch.set.mock.calls[0][1]).not.toHaveProperty('reviewStatus');
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({ type: 'homework.rubric_scored', byUid: 'teacher-1', meta: { submissionId: 'worksheet-1', studentId: 'student-1', points: 4, max: 10 } });
    await expect(homeworkService.saveRubricScores({ submission: { ...submission, source: { worksheetDoc: { blocks: [] } } }, rubricScores: {}, user: { uid: 't' } })).rejects.toThrow('hindamisjuhendit');
  });

  it('atomically saves text annotations and an audit event', async () => {
    const annotations = [{ id: 'note-1', blockId: 'writing', start: 5, end: 9, selectedText: 'pere', parandus: 'perekond', selgitus: 'Täpsusta sõna.', createdAt: '2026-08-04T10:00:00.000Z', dismissed: false }];
    await expect(homeworkService.saveSubmissionAnnotations({
      submission: { id: 'worksheet-1', submissionKind: 'worksheet', studentId: 'student-1', title: 'Pere tööleht' },
      annotations,
      user: { uid: 'teacher-1', displayName: 'Õpetaja' },
    })).resolves.toEqual(annotations);
    expect(firestore.batch.set).toHaveBeenCalledTimes(2);
    expect(firestore.batch.set.mock.calls[0]).toEqual([
      'firebase-db:worksheetAssignments:worksheet-1',
      expect.objectContaining({ annotations, seenByTeacher: true }),
      { merge: true },
    ]);
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({
      type: 'homework.annotations_updated', byUid: 'teacher-1', meta: { submissionId: 'worksheet-1', submissionKind: 'worksheet', studentId: 'student-1', count: 1 },
    });
    expect(firestore.batch.commit).toHaveBeenCalledOnce();
  });

  it('requires a valid grade or written feedback', async () => {
    const submission = { id: 'result-1', submissionKind: 'exercise' };
    await expect(homeworkService.reviewSubmission({ submission, teacherGrade: '6', teacherFeedback: '', user: { uid: 'teacher-1' } })).rejects.toThrow('1–5');
    await expect(homeworkService.reviewSubmission({ submission, teacherGrade: '', teacherFeedback: ' ', user: { uid: 'teacher-1' } })).rejects.toThrow('Lisa hinne või tagasiside');
    expect(firestore.batch.commit).not.toHaveBeenCalled();
  });

  it('loads open worksheet assignments and preserves their worksheet data', async () => {
    firestore.getDocs.mockResolvedValue({ docs: [{ id: 'assignment-1', data: () => ({ studentId: 'student-1', lessonTitle: 'Pere tööleht', status: 'new', worksheetData: { blocks: [{ id: 'fill-1', type: 'fill' }] } }) }] });
    await expect(homeworkService.listWorksheetAssignmentsByStudentIds(['student-1'])).resolves.toEqual([
      expect.objectContaining({ id: 'assignment-1', title: 'Pere tööleht', status: 'new', worksheetData: { blocks: [{ id: 'fill-1', type: 'fill' }] } }),
    ]);
  });

  const stored = (data) => ({ exists: () => Boolean(data), data: () => data });
  const inTransaction = (data) => {
    const transaction = { get: vi.fn().mockResolvedValue(stored(data)), update: vi.fn() };
    firestore.runTransaction.mockImplementation((_db, fn) => fn(transaction));
    return transaction;
  };

  it('submits answers on the original assignment, flags them for teacher review and closes the linked task', async () => {
    const transaction = inTransaction({ studentId: 'student-1', status: 'in_progress' });
    const linkedRef = { id: 'hw-1' };
    firestore.getDocs.mockResolvedValue({ docs: [{ ref: linkedRef, data: () => ({ status: 'Ootel' }) }] });
    const result = await homeworkService.submitWorksheet({ assignmentId: 'assignment-1', answers: { 'fill-1_0': 'ema' }, score: { correct: 1, total: 1, pct: 100 }, errorLog: [] });
    expect(transaction.update).toHaveBeenCalledWith('firebase-db:worksheetAssignments:assignment-1', expect.objectContaining({
      status: 'done', answers: { 'fill-1_0': 'ema' }, score: { correct: 1, total: 1, pct: 100 }, seenByTeacher: false,
    }));
    expect(result).toMatchObject({ status: 'done' });
    expect(result.studentId).toBeUndefined();
    expect(firestore.updateDoc).toHaveBeenCalledWith(linkedRef, expect.objectContaining({ status: 'Tehtud' }));
  });

  it('a sheet already submitted is not submitted again: the stored result comes back (U4 retry, U5 second device)', async () => {
    const transaction = inTransaction({ studentId: 'student-1', status: 'done', answers: { a: '1' }, score: { pct: 100 }, completedAt: '2026-11-12T10:00:00Z' });
    const result = await homeworkService.submitWorksheet({ assignmentId: 'assignment-1', answers: { a: '2' }, score: { pct: 0 }, errorLog: [] });
    expect(transaction.update).not.toHaveBeenCalled();
    expect(result).toMatchObject({ status: 'done', answers: { a: '1' }, score: { pct: 100 }, alreadyDone: true });
  });

  it('an autosave never turns a submitted sheet back to in progress (U5)', async () => {
    const transaction = inTransaction({ studentId: 'student-1', status: 'done', answers: { a: '1' }, score: { pct: 100 } });
    const result = await homeworkService.saveWorksheetDraft({ assignmentId: 'assignment-1', answers: { a: 'old' } });
    expect(transaction.update).not.toHaveBeenCalled();
    expect(result).toMatchObject({ status: 'done', answers: { a: '1' }, skipped: true });
    const open = inTransaction({ studentId: 'student-1', status: 'new' });
    await expect(homeworkService.saveWorksheetDraft({ assignmentId: 'assignment-1', answers: { a: 'new' } })).resolves.toMatchObject({ status: 'in_progress', answers: { a: 'new' } });
    expect(open.update).toHaveBeenCalledWith('firebase-db:worksheetAssignments:assignment-1', expect.objectContaining({ status: 'in_progress', answers: { a: 'new' } }));
  });

  it('without network the submit gives up after 8 seconds with a clear message; the write may still land (U4)', async () => {
    vi.useFakeTimers();
    try {
      let land;
      firestore.runTransaction.mockImplementation(() => new Promise((resolve) => { land = resolve; }));
      const submitting = homeworkService.submitWorksheet({ assignmentId: 'assignment-1', answers: {}, score: null, errorLog: [] });
      const outcome = submitting.then(() => null, (error) => error);
      await vi.advanceTimersByTimeAsync(7900);
      expect(await Promise.race([outcome, Promise.resolve('waiting')])).toBe('waiting');
      await vi.advanceTimersByTimeAsync(200);
      const error = await outcome;
      expect(error.code).toBe('keelesepp/offline');
      expect(error.message).toMatch(/^Võrku pole – tööleht jäi esitamata/);
      land({ status: 'done' });
      await expect(error.pending).resolves.toMatchObject({ status: 'done' });
      // the draft fails the same way instead of spinning
      const drafting = homeworkService.saveWorksheetDraft({ assignmentId: 'assignment-1', answers: {} }).catch((e) => e);
      await vi.advanceTimersByTimeAsync(8000);
      expect((await drafting).message).toMatch(/^Võrku pole – ei salvestunud/);
    } finally { vi.useRealTimers(); }
  });

  it('a Firebase network error is told as no network, other errors stay as they are', async () => {
    firestore.runTransaction.mockRejectedValueOnce(Object.assign(new Error('Failed to get document because the client is offline.'), { code: 'unavailable' }));
    await expect(homeworkService.submitWorksheet({ assignmentId: 'assignment-1', answers: {} })).rejects.toMatchObject({ code: 'keelesepp/offline' });
    firestore.runTransaction.mockRejectedValueOnce(Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' }));
    await expect(homeworkService.submitWorksheet({ assignmentId: 'assignment-1', answers: {} })).rejects.toMatchObject({ code: 'permission-denied' });
  });

  it('stores a bounded student self-assessment on the same assignment', async () => {
    await expect(homeworkService.saveSelfAssessment({ assignmentId: 'assignment-1', difficulty: '4', comment: 'Lugemine oli raske.' })).resolves.toMatchObject({ difficulty: 4, comment: 'Lugemine oli raske.' });
    expect(firestore.updateDoc).toHaveBeenCalledWith('firebase-db:worksheetAssignments:assignment-1', expect.objectContaining({ selfAssessment: expect.objectContaining({ difficulty: 4 }) }));
    await expect(homeworkService.saveSelfAssessment({ assignmentId: 'assignment-1', difficulty: '7', comment: '' })).rejects.toThrow('raskusaste');
  });

  it('loads an assigned exercise and atomically stores its result', async () => {
    firestore.getDoc.mockResolvedValue({ exists: () => true, id: 'exercise-1', data: () => ({ title: 'Tegusõnad', type: 'fill', text: 'Ma [lähen].' }) });
    await expect(homeworkService.getExercise('exercise-1')).resolves.toMatchObject({ id: 'exercise-1', title: 'Tegusõnad' });

    firestore.batch.set.mockClear();
    await homeworkService.submitExerciseResult({
      exercise: { id: 'exercise-1', title: 'Tegusõnad', type: 'fill' },
      homework: { id: 'homework-1', studentId: 'student-1', studentName: 'Mari' },
      result: { answers: { 0: 'lähen' }, correct: 1, total: 1 },
      user: { uid: 'student-user-1' },
    });
    expect(firestore.batch.set).toHaveBeenCalledTimes(2);
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ studentId: 'student-1', exerciseId: 'exercise-1', homeworkId: 'homework-1', score: { correct: 1, total: 1 }, pct: 100, reviewStatus: 'pending' });
    expect(firestore.batch.set.mock.calls[1]).toEqual(['firebase-db:homework:homework-1', expect.objectContaining({ status: 'Tehtud' }), { merge: true }]);
    expect(firestore.batch.commit).toHaveBeenCalledOnce();
  });

  it('loads an assigned library material and keeps its assignment file snapshot', async () => {
    firestore.getDoc.mockResolvedValue({
      exists: () => true,
      id: 'material-1',
      data: () => ({ title: 'Perekonna materjal', type: 'material', files: [{ name: 'Pilt', url: 'https://files.example/pere.png' }] }),
    });
    const homework = {
      id: 'homework-material',
      sourceType: 'curriculum',
      sourceId: 'material-1',
      task: 'Perekonna materjal',
      attachments: [{ name: 'PDF', url: 'https://files.example/pere.pdf' }],
    };

    await expect(homeworkService.getAssignedMaterial(homework)).resolves.toMatchObject({
      id: 'material-1',
      title: 'Perekonna materjal',
      files: [
        { name: 'Pilt', url: 'https://files.example/pere.png' },
        { name: 'PDF', url: 'https://files.example/pere.pdf' },
      ],
    });
    expect(firestore.getDoc).toHaveBeenCalledWith('firebase-db:curriculumLessons:material-1');
  });

  it('uses the assigned file snapshot when the original material is unavailable', async () => {
    firestore.getDoc.mockRejectedValue(new Error('offline'));
    const homework = { id: 'homework-material', sourceId: 'deleted-material', sourceType: 'curriculum', task: 'Perekonna materjal', fileName: 'pere.pdf', fileUrl: 'https://files.example/pere.pdf' };

    await expect(homeworkService.getAssignedMaterial(homework)).resolves.toMatchObject({
      title: 'Perekonna materjal',
      type: 'material',
      files: [{ name: 'pere.pdf', url: 'https://files.example/pere.pdf' }],
    });
    expect(firestore.getDoc).toHaveBeenCalledWith('firebase-db:curriculumLessons:deleted-material');
  });

  it('uploads a worksheet voice answer under the learner homework prefix', async () => {
    const blob = new globalThis.Blob(['x'], { type: 'audio/webm;codecs=opus' });
    const res = await homeworkService.uploadRecording({ studentId: 'st-1', assignmentId: 'as-1', blockId: 'sp 1', blob });
    expect(storageApi.ref).toHaveBeenCalledWith('firebase-storage', expect.stringMatching(/^homework\/st-1\/ws_rec_as-1_sp-1_\d+\.webm$/));
    expect(storageApi.uploadBytesResumable).toHaveBeenCalledWith(expect.any(String), blob, { contentType: 'audio/webm' });
    expect(res.url).toBe('https://files.example/rec.webm');
    await expect(homeworkService.uploadRecording({ studentId: 'st-1', assignmentId: 'as-1', blockId: 'x', blob: new globalThis.Blob(['x'], { type: 'text/plain' }) })).rejects.toThrow(/helifail/);
  });

  it('streams one worksheet assignment and stores the live task focus', async () => {
    const onData = vi.fn();
    firestore.onSnapshot.mockImplementation((_ref, next) => { next({ exists: () => true, id: 'as-1', data: () => ({ studentId: 'st-1', answers: { 'b:0': 'x' }, liveFocus: { blockId: 'b' } }) }); return 'unsubscribe'; });
    expect(homeworkService.subscribeWorksheetAssignment('as-1', onData)).toBe('unsubscribe');
    expect(onData.mock.calls[0][0]).toMatchObject({ id: 'as-1', answers: { 'b:0': 'x' }, liveFocus: { blockId: 'b' } });
    await homeworkService.setWorksheetLiveFocus({ assignmentId: 'as-1', blockId: 'b' });
    expect(firestore.updateDoc).toHaveBeenLastCalledWith(expect.anything(), { liveFocus: { blockId: 'b', at: expect.any(String) } });
  });

  it('lists all learners\' copies of one sheet for its results', async () => {
    firestore.getDocs.mockResolvedValueOnce({ docs: [{ id: 'a', data: () => ({ lessonId: 'l1', status: 'done' }) }] });
    expect(await homeworkService.listWorksheetResults('l1')).toEqual([{ id: 'a', lessonId: 'l1', status: 'done' }]);
    expect(firestore.where).toHaveBeenCalledWith('lessonId', '==', 'l1');
    expect(await homeworkService.listWorksheetResults('')).toEqual([]);
  });

  it('saves the live step mode and the shown tasks on the assignment', async () => {
    await homeworkService.setWorksheetLiveStep({ assignmentId: 'as-1', on: true, open: ['a', 'a', 'b'] });
    expect(firestore.updateDoc).toHaveBeenLastCalledWith(expect.anything(), { liveStep: { on: true, open: ['a', 'b'], at: expect.any(String) } });
    await homeworkService.setWorksheetShown({ assignmentId: 'as-1', shown: ['b'] });
    expect(firestore.updateDoc).toHaveBeenLastCalledWith(expect.anything(), { liveShown: ['b'] });
    await expect(homeworkService.setWorksheetShown({ shown: [] })).rejects.toThrow();
  });

  it('records who showed / hid the answers of a task, from the stored list, without touching answers or score', async () => {
    const stored = { liveShown: ['a'], liveShownLog: [{ on: true, blockIds: ['a'], byUid: 't0', byName: 'X', at: '2026-10-26T09:00:00Z' }], answers: { 'b:0': 'x' }, score: { pct: 50 } };
    const transaction = { get: vi.fn().mockResolvedValue({ data: () => stored }), update: vi.fn() };
    firestore.runTransaction.mockImplementation((_db, fn) => fn(transaction));
    const user = { uid: 't1', displayName: 'Andrus Mägi' };
    // the caller's copy is stale (no 'a'): the stored list is kept
    const shown = await homeworkService.setWorksheetShown({ assignmentId: 'as-1', shown: ['b'], change: { blockIds: ['b'], on: true }, user });
    expect(shown).toEqual(['a', 'b']);
    const [, written] = transaction.update.mock.calls[0];
    expect(Object.keys(written).sort()).toEqual(['liveShown', 'liveShownBy', 'liveShownLog']);
    expect(written.liveShownBy.b).toEqual({ on: true, byUid: 't1', byName: 'Andrus Mägi', at: expect.any(String) });
    expect(written.liveShownLog).toHaveLength(2);
    expect(written.liveShownLog[1]).toMatchObject({ on: true, blockIds: ['b'], byUid: 't1' });
    stored.liveShown = ['a', 'b'];
    await homeworkService.setWorksheetShown({ assignmentId: 'as-1', shown: [], change: { blockIds: ['a', 'b'], on: false }, user });
    expect(transaction.update.mock.calls[1][1].liveShown).toEqual([]);
    expect(transaction.update.mock.calls[1][1].liveShownBy.a.on).toBe(false);
  });

  it('shows / hides the text of a listening task from the stored list, recording who, without touching answers or score', async () => {
    const stored = { liveTranscripts: ['a'], answers: { 'b:0': 'x' }, score: { pct: 50 } };
    const transaction = { get: vi.fn().mockResolvedValue({ data: () => stored }), update: vi.fn() };
    firestore.runTransaction.mockImplementation((_db, fn) => fn(transaction));
    const user = { uid: 't1', displayName: 'Andrus Mägi' };
    expect(await homeworkService.setWorksheetTranscript({ assignmentId: 'as-1', blockId: 'b', on: true, user })).toEqual(['a', 'b']);
    const [, written] = transaction.update.mock.calls[0];
    expect(Object.keys(written).sort()).toEqual(['liveTranscripts', 'liveTranscriptsBy']);
    expect(written.liveTranscriptsBy.b).toEqual({ on: true, byUid: 't1', byName: 'Andrus Mägi', at: expect.any(String) });
    stored.liveTranscripts = ['a', 'b'];
    expect(await homeworkService.setWorksheetTranscript({ assignmentId: 'as-1', blockId: 'a', on: false, user })).toEqual(['b']);
    expect(transaction.update.mock.calls[1][1].liveTranscriptsBy.a.on).toBe(false);
    await expect(homeworkService.setWorksheetTranscript({ assignmentId: 'as-1', on: true })).rejects.toThrow();
  });

  it('the block menu\'s lock / note / repeat: staff-only fields from the stored value, never answers or score', async () => {
    const stored = { liveLocked: ['a'], liveNotes: { a: { text: 'Vana' } }, answers: { 'b:0': 'x' }, score: { pct: 50 } };
    const transaction = { get: vi.fn().mockResolvedValue({ data: () => stored }), update: vi.fn() };
    firestore.runTransaction.mockImplementation((_db, fn) => fn(transaction));
    const user = { uid: 't1', displayName: 'Mari Tamm' };
    expect(await homeworkService.setWorksheetBlockFlag({ assignmentId: 'as-1', blockId: 'b', flag: 'lock', on: true, user })).toEqual(['a', 'b']);
    expect(transaction.update.mock.calls[0][1]).toEqual({ liveLocked: ['a', 'b'] });
    await homeworkService.setWorksheetBlockFlag({ assignmentId: 'as-1', blockId: 'b', flag: 'note', on: true, text: '  Loe lause uuesti.  ', user });
    expect(transaction.update.mock.calls[1][1]).toEqual({ liveNotes: { a: { text: 'Vana' }, b: { text: 'Loe lause uuesti.', at: expect.any(String), byUid: 't1', byName: 'Mari Tamm' } } });
    await homeworkService.setWorksheetBlockFlag({ assignmentId: 'as-1', blockId: 'a', flag: 'note', on: false, user });
    expect(transaction.update.mock.calls[2][1]).toEqual({ liveNotes: {} });
    await homeworkService.setWorksheetBlockFlag({ assignmentId: 'as-1', blockId: 'b', flag: 'repeat', on: true, user });
    expect(Object.keys(transaction.update.mock.calls[3][1])).toEqual(['liveRepeat']);
    await expect(homeworkService.setWorksheetBlockFlag({ assignmentId: 'as-1', blockId: 'b', flag: 'answers' })).rejects.toThrow();
    await homeworkService.readWorksheetBlockAloud({ assignmentId: 'as-1', blockId: 'b' });
    expect(firestore.updateDoc).toHaveBeenLastCalledWith(expect.anything(), { liveRead: { blockId: 'b', at: expect.any(String) } });
    await homeworkService.setWorksheetLiveFocus({ assignmentId: 'as-1', blockId: 'b', spot: true });
    expect(firestore.updateDoc).toHaveBeenLastCalledWith(expect.anything(), { liveFocus: { blockId: 'b', at: expect.any(String), spot: true } });
  });

  it('moves and duplicates a task on the student\'s copy only, never on a handed-in sheet', async () => {
    const worksheetDoc = { meta: {}, blocks: [{ id: 'a', type: 'text' }, { id: 'b', type: 'gaps', joined: true }] };
    let stored = { status: 'in_progress', worksheetDoc, answers: { 'b:0': 'x' } };
    const transaction = { get: vi.fn(async () => ({ exists: () => true, data: () => stored })), update: vi.fn() };
    firestore.runTransaction.mockImplementation((_db, fn) => fn(transaction));
    await homeworkService.moveWorksheetBlock({ assignmentId: 'as-1', blockId: 'b', dir: 'up' });
    expect(transaction.update.mock.calls[0][1].worksheetDoc.blocks.map((b) => b.id)).toEqual(['b', 'a']);
    expect(Object.keys(transaction.update.mock.calls[0][1]).sort()).toEqual(['worksheetDoc', 'worksheetEditedAt']);
    await expect(homeworkService.moveWorksheetBlock({ assignmentId: 'as-1', blockId: 'a', dir: 'up' })).rejects.toThrow('alguses');
    const copy = await homeworkService.duplicateWorksheetBlock({ assignmentId: 'as-1', blockId: 'b' });
    expect(copy.worksheetDoc.blocks.map((b) => b.id)).toEqual(['a', 'b', copy.id]);
    expect(copy.worksheetDoc.blocks[2].joined).toBeUndefined();
    stored = { ...stored, status: 'done' };
    await expect(homeworkService.duplicateWorksheetBlock({ assignmentId: 'as-1', blockId: 'b' })).rejects.toThrow('esitatud');
  });

  it('opens a worksheet in a live room and streams the room worksheets for one student', async () => {
    await homeworkService.openWorksheetInRoom({ assignmentId: 'as-1', roomKey: 'inv-1' });
    expect(firestore.updateDoc).toHaveBeenLastCalledWith(expect.anything(), { liveRoomKey: 'inv-1', liveOpenedAt: expect.any(String) });
    const onData = vi.fn();
    firestore.onSnapshot.mockImplementation((_q, next) => { next({ docs: [
      { id: 'a', data: () => ({ studentId: 'st-1', liveOpenedAt: '2026-09-29T10:00:00Z' }) },
      { id: 'b', data: () => ({ studentId: 'st-1', liveOpenedAt: '2026-09-29T11:00:00Z' }) },
    ] }); return 'unsubscribe'; });
    expect(homeworkService.subscribeRoomWorksheets({ studentId: 'st-1', roomKey: 'inv-1' }, onData)).toBe('unsubscribe');
    expect(firestore.where).toHaveBeenCalledWith('studentId', '==', 'st-1');
    expect(firestore.where).toHaveBeenCalledWith('liveRoomKey', '==', 'inv-1');
    expect(onData.mock.calls[0][0].map((x) => x.id)).toEqual(['b', 'a']);
  });
});

describe('homeworkService.createFromLesson — „Koosta kodutöö vigadest”', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    firestore.writeBatch.mockReturnValue(firestore.batch);
  });

  it('keeps the lesson-errors source and the recording link, and gives the sheet its due date in the same batch', async () => {
    const item = await homeworkService.createFromLesson({
      invitation: { id: 'inv1', studentId: 's1', studentName: 'Anna' }, user: { uid: 't1', displayName: 'Kati' },
      task: 'Tee tööleht „Kodutöö tunnist 4.11”', due: '2026-11-11', worksheet: { id: 'draft1', title: 'Kodutöö tunnist 4.11' },
      source: 'lesson-errors', recordingId: 'inv1_1730700000000',
    });
    expect(item).toMatchObject({ source: 'lesson-errors', recordingId: 'inv1_1730700000000', worksheetAssignmentId: 'draft1', due: '2026-11-11', invitationId: 'inv1', status: 'Ootel' });
    expect(firestore.batch.update).toHaveBeenCalledWith('firebase-db:worksheetAssignments:draft1', expect.objectContaining({ dueDate: '2026-11-11' }));
    // any other source stays the room's
    const other = await homeworkService.createFromLesson({ invitation: { id: 'inv1', studentId: 's1' }, user: { uid: 't1' }, task: 'Loe', source: 'anything' });
    expect(other.source).toBe('live-classroom');
    expect(other).not.toHaveProperty('recordingId');
  });
});
