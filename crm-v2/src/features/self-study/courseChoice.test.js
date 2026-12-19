import { describe, expect, it } from 'vitest';
import { courseChoice } from './selfStudyModel.js';

const level = (key, lessonId = `${key}-1`) => ({ key, label: key, modules: [{ key: 'm', label: 'm', lessons: [{ id: lessonId }] }] });
const levels = ['A2', 'B1', 'B2', 'C1', 'English A2', 'English B1', 'Eelkool 5–6 a', 'Kooliks valmis 6–7 a', '2.–3. klass 8–9 a', '9. klass emakeel'].map((key) => level(key));
const keys = ({ offered }) => offered.map((entry) => entry.key);

describe('courseChoice', () => {
  it('A2 towards B1 opens the B1 course, as „Minu areng” says, and offers no children\'s course to a 9th-grader', () => {
    const choice = courseChoice({ level: 'A2', targetLevel: 'B1', grade: '9. klass', subject: 'Eesti keel' }, levels);
    expect(choice.current.key).toBe('B1');
    expect(keys(choice)).toEqual(['B1']);
  });

  it('courses are transitions: a card opens the course AFTER its level, also when the target is reached or below', () => {
    expect(courseChoice({ level: 'B1' }, levels).current.key).toBe('B2');
    expect(courseChoice({ level: 'B1', targetLevel: 'B1' }, levels).current.key).toBe('B2');
    expect(courseChoice({ level: 'B2', targetLevel: 'B2' }, levels).current.key).toBe('C1');
    expect(courseChoice({ level: 'B2', targetLevel: 'B1' }, levels).current.key).toBe('C1');
    expect(keys(courseChoice({ level: 'B2', targetLevel: 'C1' }, levels))).toEqual(['C1']);
    // no C2 course: a C1 card keeps the C1 course
    expect(courseChoice({ level: 'C1', targetLevel: 'C1' }, levels).current.key).toBe('C1');
  });

  it('the course of the level he already has is not offered, nor a „B1 …” special course to a B1 card', () => {
    const withSpecial = [...levels, level('B1 noorkeele õppija'), level('B1 eksperimentaalkursus')];
    expect(keys(courseChoice({ level: 'B1', targetLevel: 'B2' }, withSpecial))).toEqual(['B2']);
  });

  it('English goes by the English course, a second subject of the card is offered too', () => {
    expect(courseChoice({ level: 'A2', targetLevel: 'B1', subject: 'Inglise keel' }, levels).current.key).toBe('English B1');
    const both = courseChoice({ level: 'A2', targetLevel: 'B1', subject: 'Eesti keel', enrollments: [{ subject: 'Eesti keel', level: 'A2' }, { subject: 'Inglise keel', level: 'A2' }] }, levels);
    expect(both.current.key).toBe('B1');
    expect(keys(both)).toEqual(['B1', 'English B1']);
  });

  it('a course named by the card\'s own level opens: a child, a school grade', () => {
    expect(courseChoice({ level: 'Eelkool', grade: '' }, levels).current.key).toBe('Eelkool 5–6 a');
    expect(courseChoice({ level: '9. klass', subject: 'Emakeel' }, levels).current.key).toBe('9. klass emakeel');
  });

  it('a course below his level stays reachable only when he has work in it, and never opens first', () => {
    const choice = courseChoice({ level: 'B1', targetLevel: 'B2' }, levels, new Set(['A2-1']));
    expect(keys(choice)).toEqual(['A2', 'B2']);
    expect(choice.current.key).toBe('B2');
  });

  it('no matching course: everything except the children\'s courses for a pupil above grade 3', () => {
    const unknown = { level: '', targetLevel: '', grade: '9' };
    const only = [level('B2'), level('Eelkool 5–6 a'), level('2.–3. klass 8–9 a')];
    expect(keys(courseChoice(unknown, only))).toEqual(['B2']);
    expect(keys(courseChoice({ level: '', grade: '2' }, only))).toEqual(['B2', 'Eelkool 5–6 a', '2.–3. klass 8–9 a']);
    expect(courseChoice(null, only).current.key).toBe('B2');
  });
});

// „Õpetaja pedagoogika” (owner 2026-12-20): a private course — only a card that names it in `extraCourses` sees it
describe('courseChoice: private courses (extraCourses)', () => {
  const ped = { key: 'Õpetaja pedagoogika', label: 'Õpetaja pedagoogika', modules: [{ key: 'm1', lessons: [{ id: 'ped-001' }, { id: 'ped-002' }] }] };
  const c1 = { key: 'C1', label: 'C1', modules: [{ key: 'c', lessons: [{ id: 'b2c1-001' }] }] };
  const b2 = { key: 'B2', label: 'B2', modules: [{ key: 'b', lessons: [{ id: 'b1b2-001' }] }] };
  const levels = [b2, c1, ped];

  it('is not offered to a card that does not name it — not even to a card with no matching course or with work in it', () => {
    expect(courseChoice({ level: 'B2', targetLevel: 'C1' }, levels).offered.map((l) => l.key)).toEqual(['C1']);
    expect(courseChoice({ level: '' }, levels).offered.map((l) => l.key)).not.toContain(ped.key);
    expect(courseChoice({ level: 'B2' }, levels, new Set(['ped-001'])).offered.map((l) => l.key)).not.toContain(ped.key);
    expect(courseChoice(null, levels).offered.map((l) => l.key)).not.toContain(ped.key);
  });

  it('is offered next to the card’s own course when the card names it; the own course still opens first', () => {
    const card = { level: 'B2', targetLevel: 'C1', isSelfStudent: true, extraCourses: ['Õpetaja pedagoogika'] };
    const { offered, current } = courseChoice(card, levels);
    expect(offered.map((l) => l.key)).toEqual(['C1', 'Õpetaja pedagoogika']);
    expect(current.key).toBe('C1');
  });

  it('opens by itself on a card with no other course', () => {
    const { offered, current } = courseChoice({ level: 'B2', extraCourses: ['Õpetaja pedagoogika'] }, [ped]);
    expect(offered.map((l) => l.key)).toEqual(['Õpetaja pedagoogika']);
    expect(current.key).toBe('Õpetaja pedagoogika');
  });
});
