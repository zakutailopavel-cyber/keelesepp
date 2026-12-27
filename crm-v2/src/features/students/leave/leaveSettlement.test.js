import { describe, expect, it } from 'vitest';
import { accountsToDisable, familySummary, parseEuro, rowItems, samePayerCards, schedulePlan, settlementPlan, settlementRows, unmarkedLessons } from './leaveSettlement.js';

const card = (id, extra = {}) => ({ id, name: `Laps ${id}`, active: true, linkedParentId: 'parent-1', subject: 'Eesti keel', enrollments: [{ id: `${id}-e`, subject: 'Eesti keel', active: true }], ...extra });
const lastDay = '2026-12-24';

describe('samePayerCards', () => {
  it('offers the active cards of the same payer, the shown card first', () => {
    const list = [card('b'), card('a'), card('c', { linkedParentId: 'parent-2' }), card('d', { active: false })];
    expect(samePayerCards(list[0], list).map((item) => item.id)).toEqual(['b', 'a']);
  });
});

describe('schedulePlan', () => {
  it('ends a running weekly series, cancels a future one-off and a series that starts later, lists groups', () => {
    const entries = [
      { id: 's1', recurring: true, startDate: '2026-09-07', day: 'Mon', time: '15:00' },
      { id: 's2', recurring: true, startDate: '2026-09-07', endDate: '2026-12-01', day: 'Tue' },
      { id: 's3', recurring: false, date: '2027-01-03', time: '11:00' },
      { id: 's4', recurring: false, date: '2026-12-20' },
      { id: 's5', recurring: true, startDate: '2027-01-10', day: 'Sun' },
    ];
    const plan = schedulePlan({ entries, groupEvents: [{ id: 'group:g1:l1', groupId: 'g1', recurring: true, startDate: '2026-09-01', day: 'Sat' }], lastDay, horizonDays: 28 });
    expect(plan.actions.map((item) => [item.entry.id, item.kind])).toEqual([['s1', 'end'], ['s3', 'cancel'], ['s5', 'cancel']]);
    expect(plan.actions[0].futureCount).toBe(4);
    expect(plan.groups.map((item) => item.groupId)).toEqual(['g1']);
  });
});

describe('unmarkedLessons', () => {
  it('finds planned lessons up to the last day without a mark', () => {
    const student = card('a');
    const entries = [{ id: 's1', recurring: true, startDate: '2026-12-01', day: 'Mon', time: '15:00', subject: 'Eesti keel' }];
    const lessons = [{ studentId: 'a', scheduleId: 's1', date: '2026-12-07', status: 'Toimunud' }, { studentId: 'a', date: '2026-12-14', status: 'Puudus_p' }];
    const found = unmarkedLessons({ student, entries, lessons, from: '2026-12-01', lastDay });
    expect(found.map((item) => item.date)).toEqual(['2026-12-21']);
    expect(found[0].subject).toBe('Eesti keel');
  });
});

describe('settlementRows', () => {
  const packageOf = (extra) => ({ id: 'tokens_inv1_0', studentId: 'a', status: 'active', tokenSubject: 'Eesti keel', grantedCredits: 8, consumedCredits: 6, balanceCredits: 2, lessonPriceCents: 2500, priceCents: 20000, sourceInvoiceId: 'inv1', sourceInvoiceNum: 'KS-2026-310', issuedAt: '2026-12-01T10:00:00.000Z', ...extra });
  const lessons = [
    ...['2026-12-02', '2026-12-04', '2026-12-09', '2026-12-11', '2026-12-16'].map((date) => ({ studentId: 'a', date, status: 'Toimunud', subject: 'Eesti keel' })),
    { studentId: 'a', date: '2026-12-18', status: 'Puudus_eta', subject: 'Eesti keel' },
    { studentId: 'a', date: '2026-12-23', status: 'Puudus_p', subject: 'Eesti keel' },
  ];

  it('a package: paid, held, no-shows, notified, left × the package price', () => {
    const [row] = settlementRows({ student: card('a'), invoices: [{ id: 'inv1', num: 'KS-2026-310', amountCents: 40000 }], lessons, packages: [packageOf()], lastDay });
    expect(row).toMatchObject({ billing: 'package', paid: 8, held: 5, noShow: 1, notified: 1, unmarked: 0, left: 2, amountCents: 5000, sourceLabel: 'Pakett KS-2026-310' });
    expect(row.sources[0]).toMatchObject({ invoiceId: 'inv1', studentPackageId: 'tokens_inv1_0', credits: 2, shareCents: 5000, maxCents: 40000 });
  });

  it('owed lessons make a debt at the card price', () => {
    const [row] = settlementRows({ student: card('a'), plan: { lessonPriceCents: 2500 }, lessons, packages: [packageOf({ balanceCredits: 0, consumedCredits: 8 })], owed: [{ studentId: 'a', status: 'needs_attention', subject: 'Eesti keel', credits: 1 }], lastDay });
    expect(row.left).toBe(-1);
    expect(row.amountCents).toBe(-2500);
    expect(row.sources).toEqual([]);
  });

  it('a monthly card: the balance of the monthly invoices × the price, newest invoice first', () => {
    const plan = { billingMode: 'current', lessonPriceCents: 3000, lessonMinutes: 60 };
    const invoices = [
      { id: 'm11', num: 'KS-2026-200', planMonth: '2026-11', studentId: 'a', plannedUnits: 8, amountCents: 24000, date: '2026-11-01' },
      { id: 'm12', num: 'KS-2026-300', planMonth: '2026-12', studentId: 'a', plannedUnits: 8, amountCents: 24000, date: '2026-12-01' },
    ];
    const held = Array.from({ length: 14 }, (_, index) => ({ studentId: 'a', date: `2026-1${index < 8 ? '1' : '2'}-${String(3 + (index % 8) * 3).padStart(2, '0')}`, status: 'Toimunud' }));
    const [row] = settlementRows({ student: card('a'), plan, invoices, lessons: held, lastDay });
    expect(row).toMatchObject({ billing: 'monthly', paid: 16, left: 2, amountCents: 6000 });
    expect(row.sources.map((source) => source.invoiceId)).toEqual(['m12', 'm11']);
  });

  it('after „Lõpeta õpe” the lessons credited back are no longer paid (the card shows 0 left)', () => {
    const plan = { billingMode: 'current', lessonPriceCents: 3000, lessonMinutes: 60 };
    const invoices = [{ id: 'm12', planMonth: '2026-12', studentId: 'a', plannedUnits: 8, amountCents: 24000, leaveCredits: [{ studentId: 'a', subject: '', lessons: 2, amountCents: 6000 }, { studentId: 'other', lessons: 5 }] }];
    const held = Array.from({ length: 6 }, (_, index) => ({ studentId: 'a', date: `2026-12-0${index + 1}`, status: 'Toimunud' }));
    const [row] = settlementRows({ student: card('a'), plan, invoices, lessons: held, lastDay });
    expect(row).toMatchObject({ paid: 6, left: 0, amountCents: 0 });
  });
});

describe('rowItems and settlementPlan', () => {
  const row = { key: 'a|Eesti keel|package', studentId: 'a', studentName: 'Laps a', subject: 'Eesti keel', billing: 'package', unitPriceCents: 2500, unmarked: 0, amountCents: 5000,
    sources: [{ invoiceId: 'inv1', invoiceNum: 'KS-1', studentPackageId: 'p1', credits: 2, unitCents: 2500, shareCents: 5000, maxCents: 8000 }] };

  it('a package keeps its lessons-left debit even when nothing comes back', () => {
    expect(rowItems(row, 0).items).toEqual([{ invoiceId: '', invoiceNum: 'KS-1', studentId: 'a', subject: 'Eesti keel', studentPackageId: 'p1', credits: 2, lessons: 0, amountCents: 0 }]);
    expect(rowItems(row, 5000).items[0]).toMatchObject({ invoiceId: 'inv1', amountCents: 5000, lessons: 2 });
    expect(rowItems(row, 9000)).toMatchObject({ unallocatedCents: 1000 });
  });

  it('a changed amount needs a reason; unmarked lessons stop the wizard', () => {
    expect(settlementPlan([row], { [row.key]: 4000 }, '').problems).toContain('Muudetud summa vajab põhjust (vähemalt 10 märki).');
    const ok = settlementPlan([row], { [row.key]: 4000 }, 'kokkulepe perega');
    expect(ok.problems).toEqual([]);
    expect(ok.refundCents).toBe(4000);
    expect(settlementPlan([{ ...row, unmarked: 1 }]).problems[0]).toMatch(/märkimata/);
    expect(settlementPlan([row, { ...row, key: 'b', amountCents: -2500, sources: [] }]).netCents).toBe(2500);
  });

  it('parseEuro reads Estonian amounts', () => {
    expect(parseEuro('50,00')).toBe(5000);
    expect(parseEuro('')).toBe(null);
    expect(Number.isNaN(parseEuro('x'))).toBe(true);
  });
});

describe('familySummary', () => {
  const rows = [
    { key: 'a', studentName: 'Mari Näide', subject: 'Eesti keel', billing: 'package', paid: 8, held: 5, noShow: 1, notified: 1, left: 2, amountCents: 5000 },
    { key: 'b', studentName: 'Liis Näide', subject: 'Inglise keel', billing: 'package', paid: 4, held: 4, noShow: 1, notified: 0, left: -1, amountCents: -2500 },
  ];
  it('Estonian and Russian, with an agreed change and the refund date', () => {
    const et = familySummary({ payerName: 'Kati Näide', lastDay, rows, overrides: { b: 0 }, refund: { mode: 'now', date: '2026-12-27', method: 'bank' } });
    expect(et).toContain('Mari · Eesti keel: makstud 8, toimunud 5, puudumine ette teatamata 1, teatatud puudumine 1 (ei arvestata), alles 2 → tagastame 50,00 €');
    expect(et).toContain('Liis · Inglise keel: makstud 4, toimunud 4, puudumine ette teatamata 1 → 0,00 € (kokkuleppel)');
    expect(et).toContain('Kokku tagastame: 50,00 €');
    expect(et).toContain('Tagastus: 27.12.2026 pangaülekandega.');
    const ru = familySummary({ payerName: 'Kati Näide', lastDay, rows, refund: { mode: 'later' }, lang: 'ru' });
    expect(ru).toContain('Mari · Эстонский язык');
    expect(ru).toContain('Liis · Английский язык: оплачено 4, проведено 4, пропуск без предупреждения 1 → к оплате 25,00 €');
    expect(ru).toContain('Итого возвращаем: 25,00 €');
    expect(ru).toContain('Возврат сделаем банковским переводом в ближайшие дни.');
  });
});

describe('accountsToDisable', () => {
  it('keeps a parent login that still has another active child', () => {
    const leaving = [card('a', { studentUid: 'kid-a' }), card('b')];
    const all = [...leaving, card('c', { linkedParentId: 'parent-2' })];
    expect(accountsToDisable(leaving, all)).toEqual({ students: ['kid-a'], parents: ['parent-1'], keptParents: [] });
    expect(accountsToDisable(leaving, [...all, card('d')]).keptParents).toEqual(['parent-1']);
  });
});
