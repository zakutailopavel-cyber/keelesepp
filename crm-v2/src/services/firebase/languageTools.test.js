import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('./client.js', () => ({
  requireFirebaseClient: () => ({ auth: { currentUser: { getIdToken: async () => 'token' } } }),
}));

const { languageToolsService, OWN_WORD_CLIENT_TIMEOUT_MS, TIMEOUT_MESSAGE } = await import('./languageTools.js');

const ok = (body) => ({ ok: true, json: async () => body });
// a fetch that never answers until its signal aborts (a cold server)
const hanging = (_url, { signal }) => new Promise((_resolve, reject) => {
  signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
});

afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('checkOwnWord (word tap card)', () => {
  it('tries once more after a timeout (cold server) and returns the second answer', async () => {
    vi.useFakeTimers();
    const fetch = vi.fn().mockImplementationOnce(hanging).mockImplementationOnce(async () => ok({ status: 'ok', lemma: 'kass' }));
    vi.stubGlobal('fetch', fetch);
    const answer = languageToolsService.checkOwnWord({ text: 'kassi' });
    await vi.advanceTimersByTimeAsync(OWN_WORD_CLIENT_TIMEOUT_MS + 10);
    await expect(answer).resolves.toMatchObject({ lemma: 'kass' });
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('two timeouts still say so; other errors are not retried', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn(hanging));
    const answer = languageToolsService.checkOwnWord({ text: 'kassi' });
    const settled = expect(answer).rejects.toThrow(TIMEOUT_MESSAGE);
    await vi.advanceTimersByTimeAsync(30000);
    await settled;

    vi.useRealTimers();
    const fetch = vi.fn(async () => ({ ok: false, json: async () => ({ error: 'Keelatud' }) }));
    vi.stubGlobal('fetch', fetch);
    await expect(languageToolsService.checkOwnWord({ text: 'kassi' })).rejects.toThrow('Keelatud');
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
