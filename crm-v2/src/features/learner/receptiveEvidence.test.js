import { describe, expect, it } from 'vitest';
import { BLOCKS } from '../worksheet-studio/engine/registry.js';
import { receptiveObservations, receptiveSkillOf, sheetObservations } from './receptiveEvidence.js';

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
