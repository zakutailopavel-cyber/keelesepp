import { describe, expect, it } from 'vitest';
import { absenceAnswer, absenceDecision, cancelQuestion, cancellationFields, hoursBefore, moveFields, moveNeedsWho, noticeLabel, requestNotice } from './lessonCancellation.js';

// local times, like the calendar (the lesson at 16:00 on 2027-01-12)
const at = (date, time) => new Date(`${date}T${time}:00`).toISOString();
const request = (createdAt, extra = {}) => ({ id: 'r1', occurrenceDate: '2027-01-12', occurrenceTime: '16:00', proposals: [], other: '', createdAt, ...extra });
const admin = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };

describe('24-hour rule (tingimused p 5)', () => {
  it('a notice 24 h or more before the lesson → Puudus_p, not charged', () => {
    const decision = absenceDecision(request(at('2027-01-11', '15:00')));
    expect(decision).toEqual({ cancelledBy: 'student', noticeHours: 25, late: false, status: 'Puudus_p' });
    expect(absenceDecision(request(at('2027-01-11', '16:00'))).status).toBe('Puudus_p'); // exactly 24 h
    expect(absenceAnswer(decision)).toBe('Puudumine märgitud.');
  });

  it('a later notice → Puudus_eta, charged, by default', () => {
    const decision = absenceDecision(request(at('2027-01-12', '10:30')));
    expect(decision).toEqual({ cancelledBy: 'student', noticeHours: 5.5, late: true, status: 'Puudus_eta' });
    expect(decision).not.toHaveProperty('billingWaived');
    expect(absenceAnswer(decision)).toMatch(/vähem kui 24 h[\s\S]*tund arvestatakse/);
  });

  it('the notice time is the request createdAt, not the late flag the asker device wrote', () => {
    expect(absenceDecision(request(at('2027-01-12', '15:00'), { late: false })).status).toBe('Puudus_eta');
    expect(absenceDecision(request(at('2027-01-10', '09:00'), { late: true })).status).toBe('Puudus_p');
    // no createdAt (old request): the stored flag is the fallback
    expect(absenceDecision(request(undefined, { late: true }))).toEqual({ cancelledBy: 'student', late: true, status: 'Puudus_eta' });
    expect(absenceDecision(request(undefined)).status).toBe('Puudus_p');
  });

  it('waiver: only an admin, only with a reason; the lesson stays Puudus_eta with billingWaived', () => {
    const late = request(at('2027-01-12', '12:00'));
    expect(() => absenceDecision(late, { waive: true, reason: 'haige laps', isAdmin: false })).toThrow(/administraator/);
    expect(() => absenceDecision(late, { waive: true, reason: '   ', isAdmin: true, user: admin })).toThrow(/põhjus/);
    const now = new Date('2027-01-12T14:00:00Z');
    const decision = absenceDecision(late, { waive: true, reason: ' haiglas ', isAdmin: true, user: admin, now });
    expect(decision).toEqual({ cancelledBy: 'student', noticeHours: 4, late: true, status: 'Puudus_eta', billingWaived: true, billingWaivedReason: 'haiglas', billingWaivedBy: 'Admin', billingWaivedAt: now.toISOString() });
    expect(absenceAnswer(decision)).toMatch(/seekord tundi ei arvestata/);
    // a waiver on a notice that was in time changes nothing: Puudus_p is free anyway
    expect(absenceDecision(request(at('2027-01-10', '12:00')), { waive: true, reason: 'x', isAdmin: true }).status).toBe('Puudus_p');
  });

  it('hours and labels', () => {
    expect(hoursBefore('2027-01-12', '16:00', at('2027-01-12', '17:00'))).toBe(-1);
    expect(hoursBefore('', '16:00', new Date())).toBeNull();
    expect(requestNotice(request(at('2027-01-12', '17:00')))).toEqual({ hours: -1, late: true });
    expect(noticeLabel(5.5)).toBe('teatas 5,5 h enne');
    expect(noticeLabel(47.6)).toBe('teatas 48 h enne');
    expect(noticeLabel(-1)).toBe('teatas pärast tunni algust');
    expect(noticeLabel(null)).toBe('');
  });
});

describe('„Kes tühistas?”', () => {
  it('stores who cancelled and the hours before the lesson; nothing when unknown', () => {
    const now = new Date('2027-01-11T10:00:00Z');
    const fields = cancellationFields({ cancelledBy: 'teacher', date: '2027-01-12', time: '16:00', user: admin, now });
    expect(fields).toMatchObject({ cancelledBy: 'teacher', cancelledAt: now.toISOString(), cancelledByUid: 'admin-1' });
    expect(typeof fields.noticeHours).toBe('number');
    expect(cancellationFields({ cancelledBy: '', date: '2027-01-12', time: '16:00' })).toEqual({});
    expect(cancellationFields({ cancelledBy: 'parent', date: '2027-01-12', time: '16:00' })).toEqual({});
  });

  it('within 24 h the question reminds of the rule', () => {
    expect(cancelQuestion({ recurring: true, date: '2027-01-12', time: '16:00', now: new Date(at('2027-01-10', '10:00')) })).toBe('Tühistada ainult see tund? Järgmised jäävad alles.');
    expect(cancelQuestion({ date: '2027-01-12', time: '16:00', now: new Date(at('2027-01-12', '10:00')) })).toMatch(/^Kas tühistada see tund\? Tunnini on vähem kui 24 h/);
  });
});

describe('server time and moves', () => {
  it('createdAtServer (a Firestore Timestamp) wins over the device createdAt', () => {
    const server = { toDate: () => new Date(at('2027-01-12', '13:00')) };
    expect(requestNotice(request(at('2027-01-10', '09:00'), { createdAtServer: server }))).toEqual({ hours: 3, late: true });
    // the server time is not there yet (a pending local write): the device time counts
    expect(requestNotice(request(at('2027-01-10', '16:00'), { createdAtServer: null }))).toEqual({ hours: 48, late: false });
  });

  it('moveFields stores who asked; unknown asks nothing', () => {
    const now = new Date('2027-01-12T08:00:00Z');
    expect(moveFields({ movedBy: 'student', hours: 3, user: admin, now })).toEqual({ movedBy: 'student', movedNoticeHours: 3, movedAt: now.toISOString(), movedByUid: 'admin-1' });
    expect(moveFields({ movedBy: 'teacher', hours: null, now })).toEqual({ movedBy: 'teacher', movedAt: now.toISOString(), movedByUid: '' });
    expect(moveFields({ movedBy: '' })).toEqual({});
  });

  it('only a move within the last 24 h before the lesson asks who', () => {
    const lesson = { occurrenceDate: '2027-01-12', time: '16:00' };
    expect(moveNeedsWho(lesson, new Date(at('2027-01-12', '10:00')))).toBe(true);
    expect(moveNeedsWho(lesson, new Date(at('2027-01-10', '10:00')))).toBe(false);
    expect(moveNeedsWho(lesson, new Date(at('2027-01-12', '17:00')))).toBe(false);
  });
});
