import { describe, expect, it } from 'vitest';
import { recordingAllowed, recordingState } from './consentModel.js';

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
});
