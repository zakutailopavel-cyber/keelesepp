import { describe, expect, it } from 'vitest';
import { filterPackageRows, packageOverviewCounts, packageOverviewRows } from './packagesOverview.js';

const card = (id, extra = {}) => ({ id, name: `Laps ${id}`, subject: 'Eesti keel', parentName: `Vanem ${id}`, teacher: 'Õpetaja Üks', ...extra });
const plan = (studentId, extra = {}) => ({ studentId, billingMode: 'package', lessonPriceCents: 2500, lessonMinutes: 60, ...extra });
const pkg = (studentId, granted, left, extra = {}) => ({ id: `p-${studentId}`, studentId, status: left > 0 ? 'active' : 'depleted', grantedCredits: granted, consumedCredits: granted - left, balanceCredits: left, tokenSubject: 'Eesti keel', ...extra });

describe('packageOverviewRows', () => {
  const rows = packageOverviewRows({
    students: [card('a'), card('b'), card('c'), card('d'), card('m')],
    plans: [plan('a'), plan('b'), plan('c'), plan('d'), plan('m', { billingMode: 'advance' })],
    packages: [pkg('a', 10, 6), pkg('b', 8, 2), pkg('c', 10, 0), pkg('d', 4, 0)],
    owed: [{ studentId: 'c', status: 'needs_attention', credits: 1 }],
    invoices: [{ id: 'i', num: 'KS-1', billingMode: 'lesson_tokens_v1', tokenStatus: 'pending', status: 'Ootel', studentId: 'd', subject: 'Eesti keel', tokenCredits: 4 }],
  });

  it('only package cards; empty first, then low, unpaid, ok', () => {
    expect(rows.map((row) => [row.student.id, row.status])).toEqual([['c', 'empty'], ['b', 'low'], ['d', 'unpaid'], ['a', 'ok']]);
  });

  it('bought / used / left / owed and the unpaid invoice', () => {
    const c = rows.find((row) => row.student.id === 'c');
    expect(c).toMatchObject({ bought: 10, used: 10, left: 0, owed: 1, payer: 'Vanem c', teacher: 'Õpetaja Üks', label: 'Eesti keel' });
    expect(rows.find((row) => row.student.id === 'd').unpaid).toEqual([{ num: 'KS-1', credits: 4 }]);
  });

  it('counts and filters', () => {
    expect(packageOverviewCounts(rows)).toEqual({ all: 4, low: 1, empty: 1, unpaid: 1 });
    expect(filterPackageRows(rows, { status: 'low' }).map((row) => row.student.id)).toEqual(['b']);
    expect(filterPackageRows(rows, { query: 'vanem a' }).map((row) => row.student.id)).toEqual(['a']);
  });
});
