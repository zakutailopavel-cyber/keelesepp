import { describe, expect, it } from 'vitest';
import { birthDateFromIsikukood, isikukoodCheckDigit, isikukoodError, validIsikukood } from '../../utils/isikukood.js';
import { familyKind } from './familyKind.js';
import {
  contactEntry, contactStatus, ehisGap, familyRow, filterRows, groupByTeacher, homeSummary, kindCounts, latestContacts,
  messageParts, messageText, rowsOf, statusCounts, TERMS_LINKS, waDigits, waLink,
} from './familyContactsModel.js';

// made-up codes, checksum computed (no real person's code)
const code = (first10) => `${first10}${isikukoodCheckDigit(first10)}`;
const CHILD_CODE = code('6100229000'); // girl, 2010-02-29? → not a real date
const BOY_2000 = code('5000101000');

describe('isikukood', () => {
  it('accepts a code with the right check digit and gives the birth date', () => {
    expect(validIsikukood(BOY_2000)).toBe(true);
    expect(birthDateFromIsikukood(BOY_2000)).toBe('2000-01-01');
    expect(birthDateFromIsikukood(code('3900101000'))).toBe('1990-01-01');
    expect(birthDateFromIsikukood(code('4991231000'))).toBe('1999-12-31');
  });
  it('rejects a wrong check digit, a wrong date, a wrong length or century digit', () => {
    const wrong = `${BOY_2000.slice(0, 10)}${(Number(BOY_2000[10]) + 1) % 10}`;
    expect(validIsikukood(wrong)).toBe(false);
    expect(isikukoodError(wrong)).toMatch(/kontrollnumber/);
    expect(validIsikukood(CHILD_CODE)).toBe(false); // 2010-02-29 does not exist
    expect(isikukoodError(CHILD_CODE)).toMatch(/sünnikuupäev/);
    expect(isikukoodError('1234')).toMatch(/11 numbrit/);
    expect(isikukoodError(`9${BOY_2000.slice(1)}`)).toMatch(/sünnikuupäev/);
    expect(isikukoodError('')).toBe('');
  });
  it('uses the second weights when the first remainder is 10', () => {
    // find a prefix whose first-stage remainder is 10 and check the digit is still a single digit
    const W1 = [1, 2, 3, 4, 5, 6, 7, 8, 9, 1];
    let prefix = '';
    for (let serial = 0; serial < 1000 && !prefix; serial += 1) {
      const candidate = `50001010${String(serial).padStart(3, '0')}`.slice(0, 10);
      if (candidate.split('').reduce((sum, digit, index) => sum + Number(digit) * W1[index], 0) % 11 === 10) prefix = candidate;
    }
    for (let serial = 0; serial < 100 && !prefix; serial += 1) {
      const candidate = `500010${String(serial).padStart(4, '0')}`;
      if (candidate.split('').reduce((sum, digit, index) => sum + Number(digit) * W1[index], 0) % 11 === 10) prefix = candidate;
    }
    expect(prefix).not.toBe('');
    const digit = isikukoodCheckDigit(prefix);
    expect(digit).toBeGreaterThanOrEqual(0);
    expect(digit).toBeLessThan(10);
  });
});

describe('familyKind', () => {
  it('reads a school class, Eelkool and Täiskasvanu', () => {
    expect(familyKind({ grade: '7. klass' })).toBe('child');
    expect(familyKind({ grade: '9. kl' })).toBe('child');
    expect(familyKind({ grade: '1.–3. klass' })).toBe('child');
    expect(familyKind({ grade: 'Eelkool' })).toBe('child');
    expect(familyKind({ grade: 'Täiskasvanu' })).toBe('adult');
    expect(familyKind({ grade: '' })).toBe('unknown');
    expect(familyKind({ birthYear: 2015 }, 2026)).toBe('child');
    expect(familyKind({ birthYear: 1990 }, 2026)).toBe('adult');
  });
});

const child = (extra = {}) => ({ id: 'c1', name: 'Artjom Lepp', grade: '9. klass', teacher: 'Mari Tamm', parentName: 'Irina Lepp', parentPhone: '+372 5234 8811', parentEmail: 'irina@pere.ee', linkedParentId: 'p1', active: true, ...extra });
const goodEhis = { isikukood: BOY_2000 };

describe('familyRow — missing kinds', () => {
  it('a complete child card misses nothing', () => {
    expect(familyRow(child(), { ehis: goodEhis }).missing).toEqual([]);
  });
  it('a child card lists the parent fields and EHIS', () => {
    const row = familyRow(child({ parentEmail: '', parentName: '', linkedParentId: '' }));
    expect(row.missing.map((item) => item.key)).toEqual(['email', 'parentName', 'account', 'ehis']);
    expect(row.missing[0].label).toBe('vanema e-post');
    expect(row.missing.at(-1).label).toBe('EHIS: isikukood');
    expect(row.child).toBe(true);
  });
  it('a child whose number is only in the student phone field: a warning, WhatsApp uses that number', () => {
    const row = familyRow(child({ parentPhone: '', phone: '5123 4567' }), { ehis: goodEhis });
    expect(row.missing.map((item) => item.key)).not.toContain('phone');
    expect(row.warn).toContain('telefon õpilase väljal');
    expect(row.phone).toBe('5123 4567');
  });
  it('no phone and no e-mail at all: „vanema e-post” turns black', () => {
    const row = familyRow(child({ parentPhone: '', parentEmail: '' }), { ehis: goodEhis });
    expect(row.noContact).toBe(true);
    expect(row.missing.find((item) => item.key === 'email').black).toBe(true);
    expect(row.missing.map((item) => item.key)).toEqual(['email', 'phone']);
  });
  it('a placeholder e-mail does not count', () => {
    expect(familyRow(child({ parentEmail: '123@123.com' }), { ehis: goodEhis }).missing.map((item) => item.key)).toEqual(['email']);
  });
  it('an adult needs no parent: own phone / e-mail / account count', () => {
    const adult = { id: 'a1', name: 'Mark Ilves', grade: 'Täiskasvanu', phone: '+372 5567 1144', linkedUserId: 'u1' };
    const row = familyRow(adult, { ehis: goodEhis });
    expect(row.child).toBe(false);
    expect(row.missing.map((item) => item.label)).toEqual(['e-post']);
    expect(row.warn).toContain('täiskasvanu — vanemat pole vaja');
  });
  it('an empty class with a parent on the card is read as a child, with a warning', () => {
    const row = familyRow({ id: 'u', name: 'X Y', parentName: 'Z Y', parentPhone: '5111 2222' });
    expect(row.child).toBe(true);
    expect(row.warn).toContain('klass puudub kaardil');
  });
  it('EHIS: a learner without an Estonian code needs the birth date', () => {
    expect(ehisGap(null)).toBe('isikukood');
    expect(ehisGap({ isikukood: BOY_2000 })).toBe('');
    expect(ehisGap({ noIsikukood: true })).toBe('birthDate');
    expect(ehisGap({ noIsikukood: true, birthDate: '2012-05-04' })).toBe('');
    expect(familyRow(child(), { ehis: { noIsikukood: true } }).missing.map((item) => item.label)).toEqual(['EHIS: sünniaeg']);
  });
});

describe('lists, counters, groups and status', () => {
  const students = [
    child(),
    child({ id: 'c2', name: 'Sofia Kask', parentEmail: '', parentPhone: '', phone: '5123 4567', parentName: '', linkedParentId: '' }),
    child({ id: 'c3', name: 'Eva Saar', teacher: 'Jaan Sepp', parentEmail: '', parentPhone: '', linkedParentId: '' }),
    child({ id: 'gone', active: false, parentEmail: '' }),
    child({ id: 'trash', deletedAt: '2026-12-01', parentEmail: '' }),
  ];
  const ehisById = { c1: goodEhis };

  it('lists only active cards with something missing; counts by kind', () => {
    const rows = rowsOf(students, { ehisById });
    expect(rows.map((row) => row.id)).toEqual(['c2', 'c3']);
    expect(kindCounts(rows)).toEqual({ email: 2, phone: 1, parentName: 1, account: 2, ehis: 2 });
    expect(filterRows(rows, { kind: 'phone' }).map((row) => row.id)).toEqual(['c3']);
    expect(filterRows(rows, { teacher: 'Mari Tamm' }).map((row) => row.id)).toEqual(['c2']);
    expect(filterRows(rows, { search: 'irina' }).map((row) => row.id)).toEqual(['c3']);
  });
  it('the latest log entry decides the status', () => {
    const rows = rowsOf(students, { ehisById });
    const latest = latestContacts([
      { studentId: 'c2', kind: 'sent', language: 'ru', at: '2026-12-18T10:00:00.000Z' },
      { studentId: 'c2', kind: 'sent', language: 'et', at: '2026-12-21T10:00:00.000Z' },
      { studentId: 'c3', kind: 'answered', at: '2026-12-20T10:00:00.000Z' },
    ]);
    const now = Date.parse('2026-12-22T12:00:00.000Z');
    const status = Object.fromEntries(rows.map((row) => [row.id, contactStatus(row, latest[row.id], now)]));
    expect(status.c2).toEqual({ code: 'sent', title: 'Saadetud 21.12 · EE', note: 'ootab vastust' });
    expect(contactStatus(rows[0], { kind: 'sent', language: 'ru', at: '2026-12-19T10:00:00.000Z' }, now).note).toBe('vastust pole 3 p');
    expect(status.c3).toEqual({ code: 'answered', title: 'Vastatud 20.12', note: 'konto kutse saatmata' });
    expect(contactStatus(rows[0], undefined, now).code).toBe('no');
    expect(statusCounts(rows, status)).toEqual({ no: 0, sent: 1, answered: 1, all: 2 });
    const groups = groupByTeacher(rows, status);
    expect(groups.map((group) => [group.teacher, group.initials, group.unsent])).toEqual([['Jaan Sepp', 'JS', 0], ['Mari Tamm', 'MT', 0]]);
  });
  it('the home summary counts the families without any contact', () => {
    const summary = homeSummary(students, [{ studentId: 'c2', kind: 'sent', at: '2026-12-21T10:00:00.000Z' }]);
    expect(summary.active).toBe(3);
    expect(summary.noContact.map((row) => row.id)).toEqual(['c3']);
    expect(summary.waiting).toBe(1);
  });
});

describe('WhatsApp link and templates', () => {
  it('builds wa.me with the country code and the encoded text', () => {
    expect(waDigits('5123 4567')).toBe('37251234567');
    expect(waDigits('+372 5234 8811')).toBe('37252348811');
    expect(waDigits('+358 40 123 4567')).toBe('358401234567');
    expect(waDigits('12')).toBe('');
    expect(waLink('5123 4567', 'Tere! Kas 2+2=4?')).toBe('https://wa.me/37251234567?text=Tere!%20Kas%202%2B2%3D4%3F');
    expect(waLink('', 'x')).toBe('');
  });
  it('fills the parent, the child and the admin; adult texts have no child', () => {
    const row = familyRow(child());
    const parts = messageParts('email', 'ru', row, 'Aleksei Admin');
    expect(parts.filter((part) => part.value).map((part) => part.value)).toEqual(['Irina', 'Artjom', 'Aleksei']);
    expect(messageText('email', 'ru', row, 'Aleksei')).toMatch(/^Здравствуйте, Irina! Это школа KeeleSepp/);
    expect(messageText('email', 'et', row, 'Aleksei')).toMatch(/^Tere, Irina! .*õpilane: Artjom/);
    const adult = familyRow({ id: 'a', name: 'Mark Ilves', grade: 'Täiskasvanu' });
    expect(messageText('ehis', 'et', adult, 'A')).toMatch(/^Tere, Mark! .*Teie isikukoodi/);
    expect(messageText('account', 'ru', familyRow(child({ parentName: '' })), 'A')).toMatch(/^Здравствуйте! /);
  });
  it('the 2027 terms link is per language', () => {
    expect(messageText('terms2027', 'ru', familyRow(child()), 'A')).toContain(TERMS_LINKS.ru);
    expect(messageText('terms2027', 'et', familyRow(child()), 'A')).toContain('https://www.epkoolitus.ee/info/2027-r8t4.html');
  });
  it('a log entry has a fixed shape', () => {
    const entry = contactEntry({ studentId: 'c1', template: 'ehis', language: 'et', user: { uid: 'u1', displayName: 'Admin' }, at: '2026-12-22T10:00:00.000Z' });
    expect(entry).toEqual({ studentId: 'c1', kind: 'sent', template: 'ehis', language: 'et', at: '2026-12-22T10:00:00.000Z', byUid: 'u1', byName: 'Admin' });
    expect(() => contactEntry({ studentId: 'c1', template: 'nope' })).toThrow();
    expect(contactEntry({ studentId: 'c1', kind: 'answered', user: {} }).template).toBe('');
  });
});
