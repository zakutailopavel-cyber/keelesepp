import { describe, expect, it } from 'vitest';
import { countNew, isMeaningful, markSeen, readSeen } from './newAnswers.js';

const memory = () => { const m = {}; return { getItem: (k) => m[k] ?? null, setItem: (k, v) => { m[k] = v; } }; };

describe('Teated: new answers', () => {
  it('counts consent and question answers, not a bare „Loetud”', () => {
    expect(isMeaningful({ answer: { consent: 'agree' } })).toBe(true);
    expect(isMeaningful({ answer: { consent: 'question', text: 'Miks?' } })).toBe(true);
    expect(isMeaningful({ responseType: 'read', answer: {} })).toBe(false);
    expect(isMeaningful({ responseType: 'question', answer: { text: '' } })).toBe(false);
    expect(isMeaningful({ responseType: 'question', answer: { text: 'jah' } })).toBe(true);
    expect(isMeaningful({ responseType: 'availability', answer: {}, slots: ['mon-17'] })).toBe(true);
  });
  it('counts only answers newer than the last look at that announcement', () => {
    const rows = [
      { announcementId: 'a', updatedAt: 100, answer: { consent: 'agree' } },
      { announcementId: 'a', updatedAt: 300, answer: { consent: 'question' } },
      { announcementId: 'b', updatedAt: 50, answer: { consent: 'agree' } },
      { announcementId: 'b', updatedAt: 60, responseType: 'read', answer: {} },
    ];
    expect(countNew(rows, { a: 200 })).toEqual({ total: 2, byAnnouncement: { a: 1, b: 1 } });
    expect(countNew(rows, { a: 400, b: 400 }).total).toBe(0);
  });
  it('remembers what was seen', () => {
    const storage = memory();
    markSeen('a', 500, storage);
    expect(readSeen(storage)).toEqual({ _since: 500, a: 500 });
  });
  it('starts at 0 in a new browser: older answers count as seen', () => {
    const storage = memory();
    const seen = readSeen(storage, 1000);
    expect(countNew([{ announcementId: 'a', updatedAt: 900, answer: { consent: 'agree' } }, { announcementId: 'a', updatedAt: 1100, answer: { consent: 'agree' } }], seen).total).toBe(1);
  });
});
