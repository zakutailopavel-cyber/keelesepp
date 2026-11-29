import { describe, expect, it } from 'vitest';
import { classifySheet, courseIndex, driftReport, formatDriftMarkdown, OWNER_UIDS, v6PassingLessons } from './publishedDrift.js';

const OWNER = OWNER_UIDS[0];
const doc = (text, extra = {}) => ({ schema: 'worksheet-doc-v1', meta: { title: 'T', level: 'A2' }, blocks: [{ id: 'b1', type: 'text', data: { text } }], ...extra });
const published = (d, { by = OWNER, version = 2, status = 'published', draftBy = by, draftVersion = version } = {}) => ({
  worksheetDoc: { ...d, updatedBy: draftBy, version: draftVersion },
  worksheetDocStatus: status,
  worksheetDocVersion: draftVersion,
  publishedWorksheetDoc: { ...d, updatedAt: '2026-11-01', updatedBy: by, version, status: 'published' },
  publishedWorksheetDocVersion: version,
});

describe('classifySheet', () => {
  it('same: only the save fields differ', () => {
    expect(classifySheet(doc('a'), published(doc('a')))).toEqual({ cls: 'same', reason: '' });
  });
  it('code newer: the owner (or a script) published an older text', () => {
    expect(classifySheet(doc('new'), published(doc('old'))).cls).toBe('codeNewer');
    expect(classifySheet(doc('new'), published(doc('old'), { by: '' }))).toEqual({ cls: 'codeNewer', reason: 'задания' });
    expect(classifySheet(doc('a', { meta: { title: 'New title' } }), published(doc('a'))).reason).toBe('только шапка');
  });
  it('manual: a teacher published a different text', () => {
    const r = classifySheet(doc('new'), published(doc('teacher'), { by: 'teacherUid123' }));
    expect(r.cls).toBe('manual');
    expect(r.reason).toContain('teache');
  });
  it('manual: a newer draft waits, even when the published sheet equals the code', () => {
    const r = classifySheet(doc('a'), published(doc('a'), { status: 'draft', draftVersion: 3, draftBy: 'teacherUid123' }));
    expect(r).toEqual({ cls: 'manual', reason: 'черновик v3 > опубликован v2' });
  });
  it('a teacher who republished the code text unchanged is not a manual edit', () => {
    expect(classifySheet(doc('a'), published(doc('a'), { by: 'teacherUid123' })).cls).toBe('same');
  });
  it('missing: no record, or only a draft', () => {
    expect(classifySheet(doc('a'), null)).toEqual({ cls: 'missing', reason: '' });
    expect(classifySheet(doc('a'), { worksheetDoc: doc('a'), worksheetDocStatus: 'draft', worksheetDocVersion: 1 })).toEqual({ cls: 'missing', reason: 'только черновик' });
  });
  it('extra: published, but the code has no such sheet; nothing on either side → null', () => {
    expect(classifySheet(null, published(doc('a')))).toEqual({ cls: 'extra', reason: '' });
    expect(classifySheet(null, null)).toBeNull();
  });
  it('an old record without publishedWorksheetDoc but status published counts as published', () => {
    expect(classifySheet(doc('a'), { worksheetDoc: { ...doc('a'), updatedBy: OWNER }, worksheetDocStatus: 'published', worksheetDocVersion: 1 }).cls).toBe('same');
  });
  it('extra owners from the caller', () => {
    expect(classifySheet(doc('new'), published(doc('old'), { by: 'adminUid' }), { owners: ['adminUid'] }).cls).toBe('codeNewer');
  });
});

describe('driftReport', () => {
  const courses = [
    { key: 'a2', label: 'A2', modules: [{ id: 'a2-module-01', lessons: {
      'a2-001': { discover: doc('1d'), practice: doc('1p') },
      'a2-002': { discover: doc('2d'), practice: doc('2p') },
      'a2-003': { discover: doc('3d') },
      'a2-004': { practice: doc('4p') },
    } }] },
    { key: 'b2', label: 'B2', modules: [{ id: 'b1b2-module-01', lessons: { 'b1b2-001': { discover: doc('x') } } }] },
  ];
  const records = new Map([
    ['a2-001/discover', published(doc('1d'))],
    ['a2-001/practice', published(doc('1p'))],
    ['a2-002/discover', published(doc('2d'))],
    ['a2-002/practice', published(doc('old'))],
    ['a2-003/discover', published(doc('teacher'), { by: 'teacherUid123' })],
    ['a2-003/transfer', published(doc('only in Õppevara'))],
    ['a2-099/discover', published(doc('old lesson'))],
    ['a2-099/practice', published(doc('old lesson'))],
    ['custom-lesson/discover', published(doc('a teacher material'))],
    ['b1b2-001/discover', published(doc('x'))],
  ]);
  const v6 = { a2: { code: new Set(['a2-001', 'a2-002']), codeIds: new Set(['a2-001', 'a2-002', 'a2-003', 'a2-004']), published: new Set(['a2-001']), publishedIds: new Set(['a2-001', 'a2-002', 'a2-003']) } };
  const report = driftReport({ courses, records, v6 });
  const a2 = report.courses[0];

  it('a lesson takes its most urgent sheet', () => {
    expect(Object.fromEntries(a2.lessons.map((l) => [l.lessonId, l.cls]))).toEqual({ 'a2-001': 'same', 'a2-002': 'codeNewer', 'a2-003': 'manual', 'a2-004': 'missing' });
    expect(a2.counts).toEqual({ lessons: 4, same: 1, codeNewer: 1, manual: 1, missing: 1, extra: 2 });
  });
  it('extra: a lesson of the course series or a phase the code does not write; foreign lessons are ignored', () => {
    expect(a2.extra).toEqual([{ lessonId: 'a2-003', phases: ['transfer'] }, { lessonId: 'a2-099', phases: ['discover', 'practice'] }]);
    expect(report.courses[1].counts).toMatchObject({ same: 1, extra: 0 });
  });
  it('markdown: the table row, the lists and the v6 columns', () => {
    const md = formatDriftMarkdown(report, { date: '2026-11-29', commit: 'abc', read: 10 });
    expect(md).toContain('| A2 | 4 | 1 | 1 | 1 | 1 | 2 | 1/3 (33 %) | 2/4 (50 %) |');
    expect(md).toContain('| B2 | 1 | 1 | 0 | 0 | 0 | 0 | — | — |');
    expect(md).toContain('- a2-003: discover (опубликовал не владелец (teache…))');
    expect(md).toContain('- a2-002: practice (задания)');
    expect(md).toContain('**Опубликованные, не проходят v6** — 2: a2-002, a2-003');
    expect(md).not.toContain('## B2');
  });
});

describe('helpers', () => {
  it('courseIndex: exact ids and number series', () => {
    const of = courseIndex([{ key: 'a2', modules: [{ lessons: { 'a2-001': {}, 'a2-tm-algus': {} } }] }, { key: 'b1', modules: [{ lessons: { 'a2b1-001': {} } }] }]);
    expect([of('a2-001'), of('a2-777'), of('a2b1-050'), of('a2-tm-algus'), of('a2-tm-lopp'), of('x-1')]).toEqual(['a2', 'a2', 'b1', 'a2', null, null]);
  });
  it('v6PassingLessons: lessons without a problem of their own', () => {
    expect(v6PassingLessons({ lessons: [{ id: 'a', problems: [] }, { id: 'b', problems: [{ gate: 'G14' }] }] })).toEqual(['a']);
  });
});
