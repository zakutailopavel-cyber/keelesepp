import { describe, expect, it } from 'vitest';
import { correctionEntry, correctionId } from './transcriptCorrection.js';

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
});
