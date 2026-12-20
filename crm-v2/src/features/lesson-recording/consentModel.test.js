import { describe, expect, it } from 'vitest';
import { RETENTION_ET, RETENTION_RU, recordingAllowed, recordingState } from './consentModel.js';

describe('recording by the service contract', () => {
  it('records a card without an answer; only an explicit false stops it', () => {
    expect(recordingAllowed({ id: 'a' })).toBe(true);
    expect(recordingAllowed({ id: 'b', recordingConsent: null })).toBe(true);
    expect(recordingAllowed({ id: 'c', recordingConsent: true })).toBe(true);
    expect(recordingAllowed({ id: 'd', recordingConsent: false })).toBe(false);
    expect(recordingAllowed(null)).toBe(false);
  });

  it('names the card state for staff', () => {
    expect(recordingState({})).toBe('contract');
    expect(recordingState({ recordingConsent: true })).toBe('on');
    expect(recordingState({ recordingConsent: false })).toBe('off');
  });

  it('says how long audio and the short clips are kept (ET + RU)', () => {
    expect(RETENTION_ET).toContain('Tunni heli kustutatakse 60 päeva pärast.');
    expect(RETENTION_ET).toContain('kuni 5 aastat');
    expect(RETENTION_RU).toContain('Звук урока удаляется через 60 дней.');
    expect(RETENTION_RU).toContain('до 5 лет');
  });
});
