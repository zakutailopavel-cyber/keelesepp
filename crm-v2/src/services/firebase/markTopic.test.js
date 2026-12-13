import { beforeEach, describe, expect, it, vi } from 'vitest';

const lessons = vi.hoisted(() => ({ completeFromSchedule: vi.fn(async (_item, _user, fields) => ({ id: 'l1', ...fields })), listForCalendar: vi.fn(async () => []) }));
vi.mock('./lessons.js', () => ({ lessonsService: lessons }));
vi.mock('./library.js', () => ({ libraryService: { listCurriculum: vi.fn(async () => []) } }));
vi.mock('./students.js', () => ({ studentsService: { getById: vi.fn(async () => null) } }));

import { TOPIC_SOURCE, buildTopicCatalog, markHistory, markTopicFields, suggestTopic, topicFields } from '../../features/calendar/lessonTopic.js';
import { markHeldWithTopic, oneTapMarkFields } from './markTopic.js';

// docs/SYSTEM_MAP.md fix 4 (2026-12-10): every one-tap „Toimunud” writes the topic the same way. Made-up learner.
const CURRICULUM = [1, 2, 3].map((n) => ({ id: `a2b1-00${n}`, title: `Tund ${n}`, level: 'B1', roadmapModuleTitle: 'Kodu', roadmapModuleNumber: 1, roadmapLessonNumber: n }));
const catalog = buildTopicCatalog(CURRICULUM);
const student = { id: 's1', level: 'B1' };
const journal = [
  { studentId: 's1', status: 'Toimunud', date: '2026-11-20', topicLessonId: 'a2b1-001' },
  { studentId: 's2', status: 'Toimunud', date: '2026-11-25', topicLessonId: 'a2b1-003' },
  { studentId: 's1', status: 'Puudus_p', date: '2026-11-27', topicLessonId: '' },
];
const item = { id: 'week', occurrenceDate: '2026-12-01', studentId: 's1', teacherUid: 't1' };
const deps = { catalog: async () => catalog, student: async () => student };

describe('one topic rule for a one-tap mark', () => {
  beforeEach(() => vi.clearAllMocks());

  it('the calendar suggestion as record fields, with topicSource „suggested”', () => {
    const fields = markTopicFields(catalog, { student, history: markHistory(journal, 's1') });
    expect(fields).toEqual({ topic: 'Tund 2', topicLevel: 'B1', topicModule: 'Kodu', topicLessonId: 'a2b1-002', topicSource: TOPIC_SOURCE.SUGGESTED });
    // the same lesson as the calendar's suggestTopic → topicFields (what the lesson panel pre-selects)
    expect(fields.topicLessonId).toBe(topicFields(suggestTopic(catalog, { studentLevel: 'B1', history: markHistory(journal, 's1') })).topicLessonId);
  });

  it('no catalogue → no topic at all (never a made-up „Individuaalne tund”)', () => {
    expect(markTopicFields(null, { student, history: [] })).toEqual({});
  });

  it('history = this learner’s held lessons only, newest first', () => {
    expect(markHistory(journal, 's1').map((l) => l.date)).toEqual(['2026-11-20']);
  });

  it('the dashboard, the „Märkimata tunnid” page and „Täna” write the same fields as the calendar button', async () => {
    const calendar = { ...markTopicFields(catalog, { student, history: markHistory(journal, 's1') }), status: 'Toimunud' };
    expect(await oneTapMarkFields(item, { uid: 't1' }, { lessons: journal, deps })).toEqual(calendar);
    // without a journal at hand it is read (the teacher's own marks)
    lessons.listForCalendar.mockResolvedValueOnce(journal);
    expect(await oneTapMarkFields(item, { uid: 't1' }, { deps })).toEqual(calendar);
    expect(lessons.listForCalendar).toHaveBeenCalledWith({ teacherUid: 't1' });
  });

  it('an absence has no topic; a failed read never blocks the mark', async () => {
    expect(await oneTapMarkFields(item, { uid: 't1' }, { status: 'Puudus_eta', lessons: journal, deps })).toEqual({ status: 'Puudus_eta' });
    const broken = { catalog: async () => { throw new Error('offline'); }, student: async () => student };
    expect(await oneTapMarkFields(item, { uid: 't1' }, { lessons: journal, deps: broken })).toEqual({ status: 'Toimunud' });
    const record = await markHeldWithTopic(item, { uid: 't1' }, { lessons: journal, deps, notes: ' Tegime: partitiiv ja lugemine. ' });
    expect(lessons.completeFromSchedule).toHaveBeenCalledWith(item, { uid: 't1' }, expect.objectContaining({ topicLessonId: 'a2b1-002', topicSource: 'suggested', status: 'Toimunud', notes: 'Tegime: partitiiv ja lugemine.' }));
    expect(record.topicLessonId).toBe('a2b1-002');
  });

  // owner 2026-12-13: a new „Toimunud” carries the teacher's note; an absence needs none
  it('a held mark without the note writes nothing; an absence is written without one', async () => {
    lessons.completeFromSchedule.mockClear();
    await expect(markHeldWithTopic(item, { uid: 't1' }, { lessons: journal, deps })).rejects.toMatchObject({ code: 'lesson-note-missing' });
    await expect(markHeldWithTopic(item, { uid: 't1' }, { lessons: journal, deps, notes: 'Tegime: ' })).rejects.toMatchObject({ code: 'lesson-note-missing' });
    expect(lessons.completeFromSchedule).not.toHaveBeenCalled();
    await markHeldWithTopic(item, { uid: 't1' }, { status: 'Puudus_p', lessons: journal, deps });
    expect(lessons.completeFromSchedule).toHaveBeenCalledWith(item, { uid: 't1' }, { status: 'Puudus_p' });
  });

  // owner 2026-12-13: what the mark window added wins over the unseen suggestion; an absence never carries it
  it('writes the mark window\'s fields (course lesson changed by the teacher, „Mis oli raske?”) with the note', async () => {
    lessons.completeFromSchedule.mockClear();
    const fields = { topic: 'Tund 3', topicLevel: 'B1', topicModule: 'Kodu', topicLessonId: 'a2b1-003', topicSource: 'teacher', difficulties: ['cases'] };
    await markHeldWithTopic(item, { uid: 't1' }, { lessons: journal, deps, notes: 'Tegime: partitiiv ja lugemine.', fields });
    expect(lessons.completeFromSchedule).toHaveBeenCalledWith(item, { uid: 't1' }, expect.objectContaining({ topicLessonId: 'a2b1-003', topicSource: 'teacher', difficulties: ['cases'], notes: 'Tegime: partitiiv ja lugemine.', status: 'Toimunud' }));
    await markHeldWithTopic(item, { uid: 't1' }, { status: 'Puudus_eta', lessons: journal, deps, fields });
    expect(lessons.completeFromSchedule).toHaveBeenLastCalledWith(item, { uid: 't1' }, { status: 'Puudus_eta' });
  });
});
