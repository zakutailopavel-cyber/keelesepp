/* global File */
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { AssetContext } from '../engine/assets.jsx';

const rect = { x: 0, y: 0.125, w: 1, h: 0.78 };
vi.mock('../engine/image.js', async (importOriginal) => ({
  ...(await importOriginal()),
  findImageMargins: vi.fn(async (src) => (src.includes('bands') ? { margins: { top: 85, bottom: 65, left: 0, right: 0, found: true }, rect } : null)),
  editImage: vi.fn(async () => new File(['x'], 'aareta.jpg', { type: 'image/jpeg' })),
}));

const { ImagePick } = await import('./fields.jsx');
const { BLOCKS } = await import('../engine/registry.js');

describe('„Eemalda valged ääred”', () => {
  it('shows only when the file has bands', async () => {
    const { rerender } = render(<ImagePick value={{ src: 'https://x/plain.jpg' }} onChange={() => {}} />);
    await Promise.resolve();
    expect(screen.queryByRole('button', { name: 'Eemalda valged ääred' })).toBeNull();
    rerender(<ImagePick value={{ src: 'https://x/bands.jpg' }} onChange={() => {}} />);
    expect(await screen.findByRole('button', { name: 'Eemalda valged ääred' })).toBeTruthy();
  });

  it('uploads a trimmed copy and replaces the picture in one change', async () => {
    const image = vi.fn(async () => ({ src: 'https://x/new.jpg', storagePath: 'curriculum/ws_1_aareta.jpg', width: 1600, height: 531 }));
    const onChange = vi.fn();
    render(<AssetContext.Provider value={{ image }}><ImagePick value={{ src: 'https://x/bands.jpg', storagePath: 'curriculum/ws_0_old.jpg', width: 1600, height: 681 }} onChange={onChange} /></AssetContext.Provider>);
    fireEvent.click(await screen.findByRole('button', { name: 'Eemalda valged ääred' }));
    await waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
    expect(onChange).toHaveBeenCalledWith({ src: 'https://x/new.jpg', storagePath: 'curriculum/ws_1_aareta.jpg', width: 1600, height: 531, focus: { x: 50, y: 50 } }, { trim: rect });
    expect(image).toHaveBeenCalledTimes(1);
  });

  it('label pins follow a trimmed picture in its own shape', async () => {
    const image = vi.fn(async () => ({ src: 'https://x/new.jpg', width: 1600, height: 531 }));
    const set = vi.fn();
    const Editor = BLOCKS.scenelabel?.Editor;
    expect(Editor).toBeTruthy();
    const data = { ...BLOCKS.scenelabel.create(), img: { src: 'https://x/bands.jpg' }, aspect: 'orig', pins: [{ x: 40, y: 50, answer: 'a' }] };
    render(<AssetContext.Provider value={{ image }}><Editor data={data} set={set} /></AssetContext.Provider>);
    fireEvent.click(await screen.findByRole('button', { name: 'Eemalda valged ääred' }));
    await waitFor(() => expect(set).toHaveBeenCalled());
    const patch = set.mock.calls[0][0];
    expect(patch.img.src).toBe('https://x/new.jpg');
    expect(patch.pins[0].x).toBe(40);
    expect(patch.pins[0].y).toBeCloseTo((50 - 12.5) / 0.78, 0);
  });
});
