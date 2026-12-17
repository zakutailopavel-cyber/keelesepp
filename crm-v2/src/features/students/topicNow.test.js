import { describe, expect, it } from 'vitest';
import { latestTeacherNote, topicNow } from './topicNow.js';

const sheet = (lessonId, phase, extra = {}) => ({ id: `${lessonId}-${phase}`, lessonId, lessonTitle: lessonId, title: `${lessonId} · ${phase}`, phase, status: 'new', assignedAt: '2026-12-01T10:00:00Z', worksheetDoc: { meta: { canDo: `Oskan ${lessonId}` } }, ...extra });

describe('topicNow', () => {
  it('no sheets: no topic, no result', () => {
    expect(topicNow({})).toEqual({ current: null, proof: null, recall: null });
  });
  it('a result needs a done transfer sheet that the teacher reviewed well', () => {
    const sheets = [sheet('a', 'transfer', { status: 'done' }), sheet('b', 'discover', { assignedAt: '2026-12-10T10:00:00Z' })];
    expect(topicNow({ sheets, submissions: [] }).proof).toBe(null);
    expect(topicNow({ sheets, submissions: [{ id: 'a-transfer', reviewStatus: 'reviewed', teacherGrade: 3 }] }).proof).toBe(null);
    const { current, proof } = topicNow({ sheets, submissions: [{ id: 'a-transfer', reviewStatus: 'reviewed', teacherGrade: 5 }] });
    expect(current.lessonId).toBe('b');
    expect(proof.canDo).toBe('Oskan a');
  });
  it('never matches a submission by title; the grade beats the percentage', () => {
    const sheets = [sheet('a', 'transfer', { status: 'done', title: 'Sama' }), sheet('b', 'transfer', { status: 'done', title: 'Sama', assignedAt: '2026-12-10T10:00:00Z' })];
    expect(topicNow({ sheets, submissions: [{ id: 'other', title: 'Sama', reviewStatus: 'reviewed', teacherGrade: 5 }] }).proof).toBe(null);
    expect(topicNow({ sheets, submissions: [{ id: 'a-transfer', reviewStatus: 'reviewed', teacherGrade: 2, percentage: 80 }] }).proof).toBe(null);
    expect(topicNow({ sheets, submissions: [{ id: 'b-transfer', reviewStatus: 'reviewed', percentage: 85 }] }).proof.canDo).toBe('Oskan b');
  });
  it('a V7 lesson after the first asks to recall the previous decision', () => {
    expect(topicNow({ sheets: [sheet('b1v7-003', 'discover')] }).recall).toEqual({ lesson: 2 });
    expect(topicNow({ sheets: [sheet('b1v7-001', 'discover')] }).recall).toBe(null);
  });
});

describe('latestTeacherNote', () => {
  it('shows the newest reviewed comment from the last two weeks only', () => {
    const subs = [
      { reviewStatus: 'reviewed', teacherFeedback: 'Vana', reviewedAt: '2026-11-01T10:00:00Z', title: 'A' },
      { reviewStatus: 'reviewed', teacherFeedback: 'Väga hea!', reviewedAt: '2026-12-15T10:00:00Z', title: 'B' },
      { reviewStatus: 'pending', teacherFeedback: 'Mustand', reviewedAt: '2026-12-16T10:00:00Z', title: 'C' },
    ];
    expect(latestTeacherNote(subs, '2026-12-17')).toEqual({ text: 'Väga hea!', title: 'B' });
    expect(latestTeacherNote(subs.slice(0, 1), '2026-12-17')).toBe(null);
    expect(latestTeacherNote([], '2026-12-17')).toBe(null);
  });
});
