import { describe, expect, it } from 'vitest';
import { adminLearnerId, loadProfile } from './profile.js';

const api = (over = {}) => ({
  students: { listSelf: async () => [] },
  pilot: { isOn: async () => false },
  sessions: { listForStudent: async (id) => (id === 'staff-u-admin' ? [{ id: 'staff-u-admin_1766390000000', studentId: id, format: 'kone', startedAt: '2026-12-21T08:00:00.000Z', score: 9, ok: 6, total: 7, summary: 'Nimi ja töö', errors: [] }] : []) },
  errors: { listForStudent: async () => [] },
  turns: { macAlive: async () => true },
  ...over,
});

describe('who opens „Räägi”', () => {
  it('owner 22.12.2026: an admin without a student card learns for real under staff-<uid> — saved, listed, Mac on', async () => {
    const p = await loadProfile({ uid: 'u-admin', roles: ['admin'], displayName: 'Admin' }, api());
    expect(p.allowed).toBe(true);
    expect(p.demo).toBe(false);
    expect(p.studentId).toBe(adminLearnerId('u-admin'));
    expect(p.studentId).toBe('staff-u-admin');
    expect(p.recent).toHaveLength(1);
    expect(p.mac).toBe(true);
  });
  it('a pilot card wins over the staff id; others stay out', async () => {
    const withCard = await loadProfile({ uid: 'u-s', roles: ['student'] }, api({ students: { listSelf: async () => [{ id: 'card-1', name: 'Õpilane', level: 'a2' }] }, pilot: { isOn: async (id) => id === 'card-1' } }));
    expect(withCard.studentId).toBe('card-1');
    const teacher = await loadProfile({ uid: 'u-t', roles: ['teacher'] }, api());
    expect(teacher.allowed).toBe(false);
    const student = await loadProfile({ uid: 'u-x', roles: ['student'] }, api());
    expect(student.allowed).toBe(false);
  });
  it('topics: a pilot learner sees the topics his held A2 lessons reached; an admin sees all', async () => {
    const card = { students: { listSelf: async () => [{ id: 'card-1', name: 'Õpilane', level: 'a2' }] }, pilot: { isOn: async () => true } };
    const lessons = (list) => ({ lessons: { listByStudent: async () => list } });
    const early = await loadProfile({ uid: 'u-s', roles: ['student'] }, api({ ...card, ...lessons([{ topicLessonId: 'a2-008', status: 'Toimunud' }, { topicLessonId: 'a2-020', status: 'Planeeritud' }]) }));
    expect(early.open).toEqual(['tutvumine', 'pere']);
    const unknown = await loadProfile({ uid: 'u-s', roles: ['student'] }, api({ ...card, ...lessons([]) }));
    expect(unknown.open).toHaveLength(5);
    const failing = await loadProfile({ uid: 'u-s', roles: ['student'] }, api({ ...card, lessons: { listByStudent: async () => { throw new Error('denied'); } } }));
    expect(failing.open).toHaveLength(5);
    const admin = await loadProfile({ uid: 'u-admin', roles: ['admin'] }, api(lessons([{ topicLessonId: 'a2-001', status: 'Toimunud' }])));
    expect(admin.open).toHaveLength(5);
  });
});
