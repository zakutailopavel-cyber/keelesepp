import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CURRENT_TERMS_VERSION, TERMS_VERSIONS, estDate, termsVersionById } from './termsVersions.js';
import { TERMS_VERSION } from '../../services/firebase/auth.js';

const server = JSON.parse(readFileSync(resolve(globalThis.process.cwd(), '../functions/terms-versions.json'), 'utf8'));

describe('terms versions', () => {
  it('match the server list (functions/terms-versions.json)', () => {
    expect(TERMS_VERSIONS).toEqual(server.versions.map(({ id, effectiveFrom, summary }) => ({ id, effectiveFrom, summary })));
  });
  it('registration writes the newest version', () => {
    expect(TERMS_VERSION).toBe(CURRENT_TERMS_VERSION);
    expect(CURRENT_TERMS_VERSION).toBe(server.versions.at(-1).id);
  });
  it('helpers', () => {
    expect(estDate('2026-12-22')).toBe('22.12.2026');
    expect(estDate('')).toBe('');
    expect(termsVersionById('2025-08-10').summary).toMatch(/24 tunni/);
    expect(termsVersionById('x')).toBeNull();
  });
});
