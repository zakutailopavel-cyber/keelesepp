import { describe, expect, it } from 'vitest';
import { lessonWordsOf } from './wordsModel.js';

// Live Classroom „Sõnad” (owner 2026-12-12): a word added in the lesson shows in the lesson's words at once, marked „uus”
describe('lessonWordsOf', () => {
  const words = [
    { id: 'a', invitationId: 'inv-1', word: 'kass', createdAt: '2026-12-12T10:05:00.000Z' },
    { id: 'b', invitationId: '', source: 'student', word: 'koer', createdAt: '2026-12-12T10:20:00.000Z' },
    { id: 'c', invitationId: '', word: 'vana', createdAt: '2026-12-01T09:00:00.000Z' },
    { id: 'd', invitationId: 'inv-0', word: 'eile', createdAt: '2026-12-12T10:30:00.000Z' },
  ];
  it('takes the words linked to the lesson and the unlinked ones added since it began, newest first', () => {
    expect(lessonWordsOf(words, { invitationId: 'inv-1', since: '2026-12-12T10:00:00.000Z' }).map((w) => w.id)).toEqual(['b', 'a']);
  });
  it('without a start time only the linked words count (as before)', () => {
    expect(lessonWordsOf(words, { invitationId: 'inv-1' }).map((w) => w.id)).toEqual(['a']);
  });
  it('marks „uus” the words added after the teacher last looked', () => {
    const list = lessonWordsOf(words, { invitationId: 'inv-1', since: '2026-12-12T10:00:00.000Z', seenAt: '2026-12-12T10:10:00.000Z' });
    expect(list.filter((w) => w.isNew).map((w) => w.id)).toEqual(['b']);
  });
});
