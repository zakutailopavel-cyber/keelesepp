import { describe, expect, it } from 'vitest';
import { BLOCKS } from '../worksheet-studio/engine/registry.js';
import { COURSE_MODULES, buildCourseSheet } from '../worksheet-generator/admin/course/registry.js';
import { receptiveBlocks, receptiveObservations, receptiveSkillOf, sheetObservations } from './receptiveEvidence.js';

const reading = { id: 'r1', type: 'reading', goal: 'g_read', data: { passage: 'Mari ärkab kell seitse.', questions: 'Mis kell Mari ärkab? [seitse]\nMida Mari joob? [kohvi]\nKuhu ta läheb? [tööle]\nMiks? (vaba vastus)' } };
const listening = { id: 'l1', type: 'listening', goal: 'g_listen', data: { sentences: 'Mari ärkab kell [seitse].\nTa joob [kohvi].\nTa läheb [tööle].' } };
const grammar = { id: 'g1', type: 'gaps', goal: 'g_notice', data: { sentences: 'Ma [olen] kodus.' } };
const listenKeys = BLOCKS.listening.answers(listening.data).map((k) => k.key ?? k);

const sheet = (over = {}) => ({
  id: 'a1', status: 'done', completedAt: '2026-12-01T10:00:00Z', level: 'B1',
  worksheetDoc: { id: 'ws_x', meta: { level: 'A2+' }, blocks: [reading, listening, grammar] },
  answers: { 'r1:0': 'seitse', 'r1:1': 'teed', 'r1:2': 'tööle', [`l1:${listenKeys[1]}`]: 'kohvi', [`l1:${listenKeys[2]}`]: 'kooli', 'g1:0.0': 'olen' },
  ...over,
});

describe('receptiveSkillOf', () => {
  it('maps comprehension tasks only', () => {
    expect(receptiveSkillOf({ type: 'reading' })).toBe('lugemine');
    expect(receptiveSkillOf({ type: 'listening', goal: 'g_vocab' })).toBe('kuulamine');
    expect(receptiveSkillOf({ type: 'choice', goal: 'g_read' })).toBe('lugemine');
    expect(receptiveSkillOf({ type: 'truefalse', goal: 'g_listen' })).toBe('kuulamine');
    expect(receptiveSkillOf({ type: 'cloze', goal: 'g_read' })).toBe('lugemine');
    expect(receptiveSkillOf({ type: 'cloze', goal: 'g_vocab' })).toBe('');
    expect(receptiveSkillOf({ type: 'choice', goal: 'g_notice' })).toBe('');
    expect(receptiveSkillOf({ type: 'dictation' })).toBe('');
    expect(receptiveSkillOf({ type: 'gaps' })).toBe('');
  });

  it('exam listening counts as listening whatever its goal', () => {
    expect(receptiveSkillOf({ type: 'examlisten', goal: 'g_listen' })).toBe('kuulamine');
    expect(receptiveSkillOf({ type: 'examlisten', goal: 'g_read' })).toBe('kuulamine');
    expect(receptiveSkillOf({ type: 'examlisten' })).toBe('kuulamine');
  });

  it('exam reading (ads ↔ situations, sentences into a text) counts as reading whatever its goal', () => {
    for (const type of ['adsmatch', 'insertion']) {
      for (const goal of ['g_read', 'g_notice', 'g_use', '']) expect(receptiveSkillOf({ type, goal })).toBe('lugemine');
    }
  });

  it('a match counts as reading only with g_read', () => {
    expect(receptiveSkillOf({ type: 'match', goal: 'g_read' })).toBe('lugemine');
    expect(receptiveSkillOf({ type: 'match', goal: 'g_vocab' })).toBe('');
    expect(receptiveSkillOf({ type: 'match', goal: 'g_notice' })).toBe('');
  });

  it('a g_read choice / true-false right after a recording, or titled „Kuula…”, is listening', () => {
    expect(receptiveSkillOf({ type: 'truefalse', goal: 'g_read' }, { afterRecording: true })).toBe('kuulamine');
    expect(receptiveSkillOf({ type: 'choice', goal: 'g_read', data: { title: 'Kuulamine 3: õige või vale?' } })).toBe('kuulamine');
    expect(receptiveSkillOf({ type: 'choice', goal: 'g_read', data: { title: 'Lugemine 1. Mida sa ütled?' } })).toBe('lugemine');
    expect(receptiveSkillOf({ type: 'choice', goal: 'g_notice' }, { afterRecording: true })).toBe('');
  });
});

describe('receptiveBlocks', () => {
  it('reads „after a recording” past frame blocks, and a text in between breaks it', () => {
    const b = (id, type, goal = 'g_read') => ({ id, type, goal, data: {} });
    const out = receptiveBlocks([b('l', 'listening', 'g_listen'), b('p', 'exampart'), b('i', 'image'), b('t1', 'truefalse'), b('t2', 'choice'), b('r', 'reading'), b('t3', 'truefalse')]);
    expect(out.map((x) => `${x.block.id}:${x.skill}`)).toEqual(['l:kuulamine', 't1:kuulamine', 't2:lugemine', 'r:lugemine', 't3:lugemine']);
    const exam = receptiveBlocks([b('e', 'examlisten'), b('c', 'choice')]);
    expect(exam.map((x) => x.skill)).toEqual(['kuulamine', 'kuulamine']);
  });
});

describe('sheetObservations', () => {
  it('re-scores reading and listening of a submitted sheet at the sheet level', () => {
    const list = sheetObservations(sheet());
    const read = list.find((o) => o.skill === 'lugemine');
    const listen = list.find((o) => o.skill === 'kuulamine');
    expect(read).toMatchObject({ sheet: 'a1', ok: 2, total: 3, day: '2026-12-01' }); // the open question is not scored
    expect(read.stage).toBeCloseTo(2.333, 3); // the sheet's own level, not the assignment's
    expect(listen).toMatchObject({ ok: 1, total: 3 }); // an unanswered gap of an answered task is wrong
    expect(list).toHaveLength(2);
  });

  it('falls back to the assignment level when the sheet has none', () => {
    const item = sheet({ worksheetDoc: { ...sheet().worksheetDoc, meta: {} } });
    expect(sheetObservations(item)[0].stage).toBe(3);
  });

  it('skips sheets that are not submitted, have no L2 level or no answers in these tasks', () => {
    expect(sheetObservations(sheet({ status: 'in_progress', completedAt: null }))).toEqual([]);
    expect(sheetObservations(sheet({ level: 'English B1', worksheetDoc: { ...sheet().worksheetDoc, meta: { level: 'English B1' } } }))).toEqual([]);
    expect(sheetObservations(sheet({ answers: { 'g1:0.0': 'olen' } }))).toEqual([]);
    const ungraded = sheet({ worksheetDoc: { ...sheet().worksheetDoc, blocks: [{ ...reading, ungraded: true }] } });
    expect(sheetObservations(ungraded)).toEqual([]);
  });

  it('collects all assignments', () => {
    expect(receptiveObservations([sheet(), sheet({ id: 'a2' }), {}])).toHaveLength(4);
  });
});

// a real exam-format course sheet (Harno B1: reading, insertion, adsmatch, examlisten) answered with the key
describe('sheetObservations on an exam sheet', () => {
  const mod = COURSE_MODULES.find((m) => m.LESSONS['a2b1-050']);
  const doc = buildCourseSheet(mod, 'a2b1-050', 'discover');
  const keyed = (types, wrong = false) => Object.fromEntries(doc.blocks.filter((b) => types.includes(b.type)).flatMap((b) =>
    (BLOCKS[b.type].answers?.(b.data) || []).map((k) => [`${b.id}:${k.key}`, wrong ? 'x' : k.accept?.[0]])));

  it('counts insertion and adsmatch as reading and examlisten as listening', () => {
    const types = (skill) => receptiveBlocks(doc.blocks).filter((t) => t.skill === skill).map((t) => t.block.type);
    expect(types('lugemine')).toEqual(expect.arrayContaining(['reading', 'insertion', 'adsmatch']));
    expect(types('kuulamine')).toContain('examlisten');
    const item = { id: 'ex1', status: 'done', completedAt: '2026-12-01T10:00:00Z', worksheetDoc: doc, answers: { ...keyed(['insertion', 'adsmatch'], false), ...keyed(['examlisten'], true) } };
    const list = sheetObservations(item);
    const read = list.find((o) => o.skill === 'lugemine');
    const listen = list.find((o) => o.skill === 'kuulamine');
    const count = (type) => doc.blocks.filter((b) => b.type === type).reduce((n, b) => n + BLOCKS[type].answers(b.data).length, 0);
    // the unanswered reading block is left out; every insertion and adsmatch item is counted (adsmatch answered right)
    expect(read.total).toBe(count('insertion') + count('adsmatch'));
    expect(read.ok).toBeGreaterThanOrEqual(count('adsmatch'));
    expect(listen.total).toBeGreaterThan(0);
    expect(listen.ok).toBe(0);
  });
});
