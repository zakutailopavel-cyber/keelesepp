import { describe, expect, it } from 'vitest';
import { correctionEntry, correctionId, lineClip, lineCorrection, lineSource, sourceRecording } from './transcriptCorrection.js';

const recording = { id: 'inv_1', teacherUid: 't1', transcript: [{ speaker: 'student', lang: 'et', startMs: 1234.6, text: 'Ma lähen  pood.' }] };
const user = { uid: 'u1', displayName: 'Õpetaja' };

describe('transcriptCorrection', () => {
  it('builds the document the rules accept', () => {
    expect(correctionId('inv_1', 0)).toBe('inv_1_0');
    expect(correctionEntry({ recording, lineIdx: 0, text: 'Ma lähen poodi.', user, level: 'A2', at: '2026-12-18T10:00:00Z' })).toEqual({
      recordingId: 'inv_1', lineIdx: 0, startMs: 1235, speaker: 'student', lang: 'et', original: 'Ma lähen pood.', corrected: 'Ma lähen poodi.',
      level: 'A2', teacherUid: 't1', byUid: 'u1', byName: 'Õpetaja', at: '2026-12-18T10:00:00Z',
    });
  });
  it('no correction when the text is the same, the line is missing or the index is not the array index', () => {
    expect(correctionEntry({ recording, lineIdx: 0, text: ' Ma lähen pood. ', user })).toBeNull();
    expect(correctionEntry({ recording, lineIdx: 3, text: 'x', user })).toBeNull();
    expect(correctionEntry({ recording, lineIdx: 0.5, text: 'x', user })).toBeNull();
  });
  it('an empty text marks the line as noise', () => {
    expect(correctionEntry({ recording, lineIdx: 0, text: '', user }).corrected).toBe('');
  });
  it('keepSame writes a correction back to the recogniser text (an earlier correction taken back)', () => {
    expect(correctionEntry({ recording, lineIdx: 0, text: 'Ma lähen pood.', user, keepSame: true }).corrected).toBe('Ma lähen pood.');
  });
});

describe('transcript view helpers', () => {
  const lines = [{ startMs: 4000, endMs: 6000, text: 'a' }, { startMs: 9000, text: 'b' }, { startMs: 17000, text: 'c' }];
  it('lineClip: −1 s … +1 s, a line without endMs ends at the next one, the last one after 5 s', () => {
    expect(lineClip(lines, 0)).toEqual({ ms: 4000, lead: 1000, length: 4000 });
    expect(lineClip(lines, 1)).toEqual({ ms: 9000, lead: 1000, length: 10000 });
    expect(lineClip(lines, 2)).toEqual({ ms: 17000, lead: 1000, length: 7000 });
    expect(lineClip(lines, 9)).toBeNull();
  });
  it('lineSource / sourceRecording: a joined line points to its part, a single one to its own index', () => {
    const joinedLine = { text: 'b', startMs: 600500, src: 'p2', srcIdx: 3, srcStartMs: 500 };
    expect(lineSource({ id: 'p1' }, joinedLine, 7)).toEqual({ id: 'p2', idx: 3, startMs: 500 });
    expect(lineSource({ id: 'p1' }, lines[1], 1)).toEqual({ id: 'p1', idx: 1, startMs: 9000 });
    const src = sourceRecording({ id: 'p1', teacherUid: 't1' }, joinedLine, 7);
    expect(src.id).toBe('p2');
    expect(correctionEntry({ recording: src, lineIdx: 3, text: 'bb', user }).startMs).toBe(500);
  });
  it('lineCorrection applies only while the line still has the corrected text', () => {
    const fixes = { r_1: { original: 'b', corrected: 'bee' } };
    expect(lineCorrection(fixes, { id: 'r' }, lines[1], 1)).toMatchObject({ corrected: 'bee' });
    expect(lineCorrection(fixes, { id: 'r' }, { ...lines[1], text: 'changed' }, 1)).toBeNull();
  });
});
