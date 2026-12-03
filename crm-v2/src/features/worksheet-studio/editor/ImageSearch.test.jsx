/* global Blob */
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import ImageSearch from './ImageSearch.jsx';

const item = { id: 'abc', title: 'Kass', creator: 'Mari', license: 'by', license_version: '2.0', thumbnail: 'https://api.openverse.org/v1/images/abc/thumb/', foreign_landing_url: 'https://example.org/kass', width: 1200, height: 800 };
const answer = (url) => {
  if (String(url).includes('iconify')) return { icons: [] };
  if (String(url).includes('openverse')) return { results: [item], page_count: 1 };
  return { query: { pages: {} } };
};

describe('ImageSearch (sheet builder)', () => {
  it('starts from the block word, searches, downloads the chosen photo and passes its credit and the search words', async () => {
    const fetcher = vi.fn(async (url) => (String(url).endsWith('full_size=true')
      ? { ok: true, blob: async () => new Blob(['x'], { type: 'image/jpeg' }) }
      : { ok: true, json: async () => answer(url) }));
    const onPick = vi.fn().mockResolvedValue(undefined);
    render(<ImageSearch onPick={onPick} fetcher={fetcher} bank={{ list: async () => [] }} scorer={null} context={{ word: 'kass', topic: 'Loomad' }} />);
    expect(screen.getByRole('searchbox', { name: 'Pildiotsing' })).toHaveValue('kass');
    fireEvent.click(screen.getByRole('button', { name: 'Otsi' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Vali pilt: Kass' }));
    await waitFor(() => expect(onPick).toHaveBeenCalledTimes(1));
    // „kass” is in our own word list: no translator call
    expect(fetcher.mock.calls.some(([url]) => String(url).includes('mymemory'))).toBe(false);
    expect(fetcher.mock.calls.some(([url]) => String(url).includes('q=cat'))).toBe(true);
    const [{ file, credit, tags }] = onPick.mock.calls[0];
    expect(file.name).toBe('openverse-abc.jpg');
    expect(credit.caption).toBe('Foto: Mari · CC BY 2.0');
    expect(credit.source).toBe('https://example.org/kass');
    expect(tags).toEqual(['kass', 'cat']);
  });

  it('a bank picture is used as it is; the teacher can fix the English words', async () => {
    const fetcher = vi.fn(async (url) => ({ ok: true, json: async () => answer(url) }));
    const onPick = vi.fn().mockResolvedValue(undefined);
    const assets = [{ id: 'b1', kind: 'image', src: 'https://firebasestorage.googleapis.com/kass.jpg', storagePath: 'media/kass.jpg', caption: 'Kass', tags: ['kass'], width: 600, height: 600 }];
    render(<ImageSearch onPick={onPick} fetcher={fetcher} bank={{ list: async () => assets }} scorer={null} context={{ word: 'kass' }} autoRun />);
    // the bank picture comes first (the Openverse photo has the same title)
    fireEvent.click((await screen.findAllByRole('button', { name: 'Vali pilt: Kass' }))[0]);
    await waitFor(() => expect(onPick).toHaveBeenCalledTimes(1));
    expect(onPick.mock.calls[0][0].img).toMatchObject({ src: 'https://firebasestorage.googleapis.com/kass.jpg', storagePath: 'media/kass.jpg' });
    expect(onPick.mock.calls[0][0].file).toBeUndefined();
    fireEvent.click(screen.getByRole('button', { name: 'Paranda' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Otsing inglise keeles' }), { target: { value: 'kitten' } });
    fireEvent.click(screen.getByRole('button', { name: 'Otsi inglise keeles' }));
    await waitFor(() => expect(fetcher.mock.calls.some(([url]) => String(url).includes('q=kitten'))).toBe(true));
    expect(await screen.findByText('„kitten”')).toBeInTheDocument();
  });

  it('says so when nothing is found or every source fails', async () => {
    const empty = vi.fn(async (url) => ({ ok: true, json: async () => (String(url).includes('openverse') ? { results: [] } : answer(url)) }));
    const { unmount } = render(<ImageSearch onPick={vi.fn()} fetcher={empty} bank={{ list: async () => [] }} scorer={null} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Pildiotsing' }), { target: { value: 'kass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Otsi' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Pilte ei leitud');
    unmount();
    const down = vi.fn(async () => ({ ok: false, status: 503 }));
    render(<ImageSearch onPick={vi.fn()} fetcher={down} bank={{ list: async () => [] }} scorer={null} />);
    fireEvent.change(screen.getByRole('searchbox', { name: 'Pildiotsing' }), { target: { value: 'kass' } });
    fireEvent.click(screen.getByRole('button', { name: 'Otsi' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('503');
  });
});
