import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { IMAGE_WORDS, lookupImageWords } from './imageWords.js';
import { CLIP_DISTRACTORS, clipPrompt, contextQuery, toEnglish } from './searchQuery.js';
import { iconItem, openverseUrl, resetStockForTests, searchIcons, searchStock, trackStockPick } from './sources.js';
import { MIN_SIDE, cleanResults, hideResult, readHidden } from './results.js';
import { FIT_THRESHOLD, createClipScorer, rankItems, resetClipScorerForTests } from './rank.js';
import { bankMatches, webPage } from './smartSearch.js';
import { creditOf, searchTags } from './pick.js';
import ImageSearch from '../worksheet-studio/editor/ImageSearch.jsx';

const memoryStorage = () => { const data = new Map(); return { getItem: (k) => (data.has(k) ? data.get(k) : null), setItem: (k, v) => data.set(k, String(v)), removeItem: (k) => data.delete(k) }; };
const photo = (id, extra = {}) => ({ id: `openverse:${id}`, source: 'openverse', thumb: `https://x.org/${id}.jpg`, full: `https://x.org/${id}.jpg?full_size=true`, width: 1200, height: 800, title: id, author: 'A', license: 'CC BY 4.0', credit: 'Autor: A · CC BY 4.0 · Openverse', sourceUrl: `https://x.org/${id}`, ...extra });

describe('what is searched', () => {
  it('starts from the block word, else its caption (not a credit line), else the sheet topic', () => {
    expect(contextQuery({ word: 'rattaga sõitma', caption: 'x', topic: 'Hobid' })).toBe('rattaga sõitma');
    expect(contextQuery({ caption: 'Foto: Mari · CC BY 2.0', topic: 'Minu kodu' })).toBe('Minu kodu');
    expect(contextQuery({ caption: '„Kass magab diivanil” ja veel palju muid sõnu siin', topic: 'x' })).toBe('Kass magab diivanil ja veel palju');
    expect(contextQuery({})).toBe('');
  });

  it('our picture word list knows whole phrases and single words; an unknown word gives nothing', () => {
    expect(lookupImageWords('Rattaga sõitma!')).toBe('riding a bicycle');
    expect(lookupImageWords('kool')).toBe('school');
    expect(lookupImageWords('kool ja xyzzy')).toBe('');
    expect(Object.keys(IMAGE_WORDS).length).toBeGreaterThan(300);
    expect(Object.values(IMAGE_WORDS).every((value) => /^[a-z][a-z '-]*$/.test(value))).toBe(true);
  });

  it('translates: the list first, English as it is, then MyMemory once (cached), the words as they are on failure', async () => {
    const storage = memoryStorage();
    const fetcher = vi.fn(async () => ({ ok: true, json: async () => ({ responseData: { translatedText: 'Lighthouse.' } }) }));
    expect(await toEnglish('kass', { fetcher, storage })).toEqual({ english: 'cat', via: 'list' });
    expect(await toEnglish('riding a horse', { fetcher, storage })).toEqual({ english: 'riding a horse', via: 'as-is' });
    expect(await toEnglish('majakas', { fetcher, storage })).toEqual({ english: 'lighthouse', via: 'translator' });
    expect(fetcher.mock.calls[0][0]).toContain('langpair=et|en');
    expect(await toEnglish('majakas', { fetcher, storage })).toEqual({ english: 'lighthouse', via: 'translator' });
    expect(fetcher).toHaveBeenCalledTimes(1);
    await toEnglish('маяк', { fetcher, storage });
    expect(fetcher.mock.calls[1][0]).toContain('langpair=ru|en');
    expect(await toEnglish('tuletorn', { fetcher: vi.fn().mockRejectedValue(new Error('offline')), storage })).toEqual({ english: 'tuletorn', via: 'as-is' });
    expect(clipPrompt('cat')).toBe('a photo of cat');
    expect(CLIP_DISTRACTORS.length).toBeGreaterThan(2);
  });
});

describe('sources', () => {
  it('Openverse: only licences that allow commercial use, no mature results, the chosen kind', () => {
    const url = openverseUrl('cat', 2, 'illustration');
    expect(new URL(url).searchParams.get('license_type')).toBe('commercial,modification');
    expect(url).toContain('mature=false');
    expect(url).toContain('category=illustration');
    expect(url).toContain('page=2');
    expect(openverseUrl('cat')).not.toContain('category');
  });

  it('Iconify: colour sets only, with their licence and credit; unknown sets are dropped', async () => {
    expect(iconItem('noto:bicycle')).toMatchObject({ id: 'icon:noto:bicycle', source: 'icons', vector: true, license: 'Apache 2.0', thumb: 'https://api.iconify.design/noto/bicycle.svg' });
    expect(iconItem('openmoji:cat')).toBeNull();
    expect(iconItem('mdi:cat')).toBeNull();
    const fetcher = vi.fn(async () => ({ ok: true, json: async () => ({ icons: ['noto:hot-dog', 'openmoji:dog', 'mdi:dog', 'noto:dog', 'noto:no-dogs', 'fluent-emoji-flat:dog-face', 'fluent-emoji-flat:dog'] }) }));
    const icons = await searchIcons('dog', { fetcher });
    expect(icons.map((icon) => icon.id)).toEqual(['icon:fluent-emoji-flat:dog', 'icon:noto:dog', 'icon:fluent-emoji-flat:dog-face', 'icon:noto:hot-dog']);
    expect(fetcher.mock.calls[0][0]).toContain('prefixes=fluent-emoji-flat%2Cnoto');
    // a phrase finds no icon: its last word is tried
    const phrase = vi.fn(async (url) => ({ ok: true, json: async () => ({ icons: String(url).includes('query=bicycle') ? ['noto:bicycle'] : [] }) }));
    expect((await searchIcons('riding a bicycle', { fetcher: phrase })).map((icon) => icon.id)).toEqual(['icon:noto:bicycle']);
    expect(phrase).toHaveBeenCalledTimes(2);
  });

  it('Pexels / Unsplash: on by default, no request without a signed-in teacher; bad items out', async () => {
    resetStockForTests();
    const fetcher = vi.fn();
    expect(await searchStock('cat', 1, { fetcher, enabled: false, idToken: async () => 'token' })).toEqual({ items: [], next: null });
    expect(await searchStock('cat', 1, { fetcher })).toEqual({ items: [], next: null });
    expect(await searchStock('cat', 1, { fetcher, idToken: async () => null })).toEqual({ items: [], next: null });
    expect(fetcher).not.toHaveBeenCalled();
    const on = vi.fn(async () => ({ ok: true, json: async () => ({ items: [{ id: 'stock:1', thumb: 'https://a/1.jpg', full: 'https://a/1b.jpg', credit: 'Photo by Bo on Unsplash' }, { id: 'stock:2', thumb: 'http://bad', credit: 'x' }, { id: 'stock:3', thumb: 'https://a/3.jpg', full: 'https://a/3b.jpg' }], next: 2 }) }));
    const page = await searchStock('cat', 1, { fetcher: on, enabled: true, idToken: async () => 'token' });
    expect(page.items.map((item) => item.id)).toEqual(['stock:1']);
    expect(on.mock.calls[0][1].headers.Authorization).toBe('Bearer token');
  });

  it('the function not answering (not deployed, error, network) = no stock photos and no more requests in this tab', async () => {
    resetStockForTests();
    const down = vi.fn(async () => { throw new TypeError('Failed to fetch'); });
    expect(await searchStock('cat', 1, { fetcher: down, idToken: async () => 'token' })).toEqual({ items: [], next: null });
    expect(await searchStock('dog', 1, { fetcher: down, idToken: async () => 'token' })).toEqual({ items: [], next: null });
    expect(down).toHaveBeenCalledTimes(1);
    resetStockForTests();
    const missing = vi.fn(async () => ({ ok: false, status: 404 }));
    expect(await searchStock('cat', 1, { fetcher: missing, idToken: async () => 'token' })).toEqual({ items: [], next: null });
    await searchStock('cat', 2, { fetcher: missing, idToken: async () => 'token' });
    expect(missing).toHaveBeenCalledTimes(1);
    resetStockForTests();
  });

  it('a picked Unsplash photo is reported through our function; others are not', async () => {
    resetStockForTests();
    const fetcher = vi.fn(async () => ({ ok: true, json: async () => ({ tracked: true }) }));
    const location = 'https://api.unsplash.com/photos/ab/download?ixid=M3abc';
    expect(await trackStockPick({ id: 'unsplash:ab', downloadLocation: location }, { fetcher, idToken: async () => 'token' })).toBe(true);
    expect(new URL(fetcher.mock.calls[0][0]).searchParams.get('track')).toBe(location);
    expect(await trackStockPick({ id: 'openverse:a' }, { fetcher, idToken: async () => 'token' })).toBe(false);
    expect(await trackStockPick({ id: 'x', downloadLocation: 'https://evil.example.com/x' }, { fetcher, idToken: async () => 'token' })).toBe(false);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });

  it('Unsplash keeps its own credit wording on the sheet', () => {
    expect(creditOf({ source: 'unsplash', author: 'Bo', license: 'Unsplash License', credit: 'Photo by Bo on Unsplash', sourceUrl: 'https://unsplash.com/photos/ab?utm_source=keelesepp&utm_medium=referral' }))
      .toEqual({ caption: 'Photo by Bo on Unsplash', credit: 'Photo by Bo on Unsplash', source: 'https://unsplash.com/photos/ab?utm_source=keelesepp&utm_medium=referral' });
  });

  it('one page: icons only first and not for photos only; one source failing still shows the others', async () => {
    const fetcher = vi.fn(async (url) => {
      if (String(url).includes('commons')) return { ok: false, status: 500 };
      return { ok: true, json: async () => (String(url).includes('iconify') ? { icons: ['noto:cat'] } : { page_count: 2, results: [{ id: 'a', thumbnail: 'https://t/a', width: 900, height: 600, creator: 'A', license: 'by', license_version: '4.0' }, { id: 'nobody', thumbnail: 'https://t/n', width: 900, height: 600, license: 'by' }] }) };
    });
    const first = await webPage('cat', null, { fetcher });
    expect(first.icons).toHaveLength(1);
    expect(first.photos.map((item) => item.id)).toEqual(['openverse:a']);
    expect(first.next).toEqual({ openverse: 2 });
    expect(first.errors).toHaveLength(1);
    expect(first.allFailed).toBe(false);
    const photos = await webPage('cat', null, { fetcher, kind: 'photograph' });
    expect(photos.icons).toEqual([]);
    const later = await webPage('cat', { openverse: 2 }, { fetcher });
    expect(later.icons).toEqual([]);
  });

  it('the school bank: pictures saved with the Estonian or the English words, once each', () => {
    const assets = [
      { id: '1', kind: 'image', src: 'https://s/1.jpg', tags: ['kass', 'cat'] },
      { id: '2', kind: 'image', src: 'https://s/2.jpg', caption: 'Must cat' },
      { id: '3', kind: 'image', src: 'https://s/3.jpg', tags: ['koer'] },
    ];
    expect(bankMatches(assets, 'kass', 'cat').map((item) => item.id)).toEqual(['bank:1', 'bank:2']);
    expect(bankMatches(assets, '', '')).toEqual([]);
    expect(searchTags(' Kass ', 'cat')).toEqual(['kass', 'cat']);
  });
});

describe('cleaning and „Ei sobi”', () => {
  it('drops duplicates, hidden and too small pictures; landscape and square before portrait; own and icons first', () => {
    const items = [
      photo('tall', { width: 800, height: 1400 }),
      photo('wide'),
      photo('wide', { id: 'commons:dup', full: 'https://x.org/wide.jpg' }),
      photo('tiny', { width: 300, height: 200 }),
      photo('unknown', { width: 0, height: 0 }),
      { id: 'icon:noto:cat', source: 'icons', vector: true, thumb: 'https://i/cat.svg', full: 'https://i/cat.svg?height=512', width: 512, height: 512 },
      photo('hidden'),
      photo('beach', { title: 'Girls in bikini' }),
    ];
    const out = cleanResults(items, { hidden: new Set(['openverse:hidden']) });
    expect(out.map((item) => item.id)).toEqual(['icon:noto:cat', 'openverse:wide', 'openverse:unknown', 'openverse:tall']);
    expect(MIN_SIDE).toBe(400);
  });

  it('remembers hidden pictures in this browser', () => {
    const storage = memoryStorage();
    hideResult('openverse:a', storage);
    hideResult('openverse:b', storage);
    expect([...readHidden(storage)]).toEqual(['openverse:a', 'openverse:b']);
    expect(readHidden({ getItem: () => '{broken' }).size).toBe(0);
  });
});

describe('ranking (made-up scores, the model is never loaded in tests)', () => {
  it('fitting photos first, best first; distractor winners and weak ones to „Vähem sobivad”; own and icons untouched', () => {
    const own = { id: 'bank:1', source: 'bank', own: true };
    const icon = { id: 'icon:noto:cat', source: 'icons', vector: true };
    const items = [own, icon, photo('ok'), photo('best'), photo('text'), photo('low'), photo('broken')];
    const scores = {
      'openverse:ok': [0.27, 0.2, 0.18],
      'openverse:best': [0.31, 0.2, 0.18],
      'openverse:text': [0.28, 0.3, 0.1],
      'openverse:low': [FIT_THRESHOLD - 0.02, 0.1, 0.1],
    };
    const { good, weak } = rankItems(items, scores);
    expect(good.map((item) => item.id)).toEqual(['bank:1', 'icon:noto:cat', 'openverse:best', 'openverse:ok']);
    expect(weak.map((item) => item.id)).toEqual(['openverse:text', 'openverse:low', 'openverse:broken']);
  });

  it('the worker: one per page, progress passed on, null (= unranked) when it fails or workers do not exist', async () => {
    resetClipScorerForTests();
    expect(createClipScorer({ makeWorker: null })).toBeNull();
    const posted = [];
    class FakeWorker {
      constructor() { FakeWorker.last = this; }
      postMessage(message) {
        posted.push(message);
        globalThis.setTimeout(() => {
          this.onmessage({ data: { type: 'progress', loaded: 5, total: 10 } });
          this.onmessage({ data: { type: 'ready', ms: 1234 } });
          this.onmessage({ data: { type: 'scores', id: message.id, scores: { a: [0.3, 0.1] }, ms: 50 } });
        });
      }
    }
    const scorer = createClipScorer({ makeWorker: () => new FakeWorker() });
    expect(createClipScorer({ makeWorker: () => new FakeWorker() })).toBe(scorer);
    const events = [];
    scorer.subscribe((event) => events.push(event.type));
    expect(await scorer.score(['a photo of cat', 'a logo'], [{ id: 'a', url: 'https://x/a.jpg' }])).toEqual({ scores: { a: [0.3, 0.1] }, ms: 50 });
    expect(posted[0]).toMatchObject({ type: 'score', prompts: ['a photo of cat', 'a logo'] });
    expect(events).toEqual(['progress', 'ready']);
    expect(scorer.loadMs).toBe(1234);
    const pending = scorer.score(['x'], [{ id: 'b', url: 'https://x/b.jpg' }]);
    FakeWorker.last.postMessage = () => {};
    FakeWorker.last.onerror();
    expect(await pending).toBeNull();
    resetClipScorerForTests();
  });

  it('in the search: results show at once, then fitting ones first and the rest under „Vähem sobivad”; „Ei sobi” hides', async () => {
    globalThis.localStorage.removeItem('ks.imageSearch.hidden');
    const results = [
      { id: 'good', thumbnail: 'https://t/good', title: 'Good cat', width: 1200, height: 800, creator: 'A', license: 'cc0' },
      { id: 'bad', thumbnail: 'https://t/bad', title: 'Cat logo', width: 1200, height: 800, creator: 'B', license: 'by-sa', license_version: '2.0' },
    ];
    const fetcher = vi.fn(async (url) => ({ ok: true, json: async () => (String(url).includes('openverse') ? { results, page_count: 1 } : String(url).includes('iconify') ? { icons: [] } : { query: { pages: {} } }) }));
    let release;
    const scorer = {
      ready: false, loadMs: null,
      subscribe: (listener) => { scorer.listener = listener; return () => {}; },
      score: vi.fn(() => new Promise((resolve) => { release = resolve; })),
    };
    render(<ImageSearch onPick={vi.fn()} fetcher={fetcher} bank={{ list: async () => [] }} scorer={scorer} context={{ word: 'kass' }} autoRun />);
    expect(await screen.findByRole('button', { name: 'Vali pilt: Cat logo' })).toBeInTheDocument();
    expect(scorer.score.mock.calls[0][0][0]).toBe('a photo of cat');
    scorer.listener({ type: 'progress', loaded: 45e6, total: 90e6 });
    expect(await screen.findByText(/45\/90 MB/)).toBeInTheDocument();
    release({ scores: { 'openverse:good': [0.3, 0.1], 'openverse:bad': [0.26, 0.29] }, ms: 120 });
    expect(await screen.findByText('Vähem sobivad')).toBeInTheDocument();
    const tiles = screen.getAllByRole('button', { name: /^Vali pilt/ }).map((tile) => tile.getAttribute('aria-label'));
    expect(tiles).toEqual(['Vali pilt: Good cat', 'Vali pilt: Cat logo']);
    expect(screen.getByRole('button', { name: 'Vali pilt: Cat logo' }).closest('.msr-tile')).toHaveClass('is-weak');
    fireEvent.click(screen.getByRole('button', { name: 'Ei sobi: Cat logo' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Vali pilt: Cat logo' })).toBeNull());
    expect(readHidden(globalThis.localStorage).has('openverse:bad')).toBe(true);
    globalThis.localStorage.removeItem('ks.imageSearch.hidden');
  });

  it('the credit under the picture: photo or icon, author and licence; own pictures keep theirs', () => {
    expect(creditOf(photo('a')).caption).toBe('Foto: A · CC BY 4.0');
    expect(creditOf({ id: 'icon:noto:cat', vector: true, author: 'Noto Emoji (Google)', license: 'Apache 2.0' }).caption).toBe('Ikoon: Noto Emoji (Google) · Apache 2.0');
    expect(creditOf({ own: true, credit: '' }).caption).toBe('');
  });
});
