// „Teksti suurus” and the editor's zoom (owner 2026-12-21: „масштаба в редакторе нет … нужна возможность менять размер
// шрифта”): the sheet's text size is saved in meta.textSize and drawn by every view as a class on .ws-root; the zoom is
// the teacher's own view setting, kept in this browser.
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import Sheet from './engine/Sheet.jsx';
import WorksheetStudioPage from './WorksheetStudioPage.jsx';
import SheetViewMenu from './editor/SheetViewMenu.jsx';
import { sampleDocument } from './engine/sample.js';
import { TEXT_SIZES, textSizeClass, textSizeFactor, textSizeOf, textSizePatch, textSizeWorks } from './engine/textSize.js';
import { A4_SCALE, ZOOM_FIT, fitPercent, normalizeZoom, readEditorZoom, rememberEditorZoom, zoomPercent, zoomScale, zoomStep } from './editor/editorZoom.js';

vi.setConfig({ testTimeout: 20_000 });
globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
const store = new Map();
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), clear: () => store.clear() },
});
beforeEach(() => store.clear());

describe('textSize.js', () => {
  it('M is the default and the level’s own size; S and L scale it by ≈ .88 and 1.12', () => {
    expect(TEXT_SIZES.map((s) => s.key)).toEqual(['S', 'M', 'L']);
    expect(textSizeOf({})).toBe('M');
    expect(textSizeOf({ textSize: 'XL' })).toBe('M');
    expect(textSizeFactor({ textSize: 'S' })).toBe(0.88);
    expect(textSizeFactor({})).toBe(1);
    expect(textSizeFactor({ textSize: 'L' })).toBe(1.12);
  });

  it('only Rahulik (the house theme, also no theme) draws a size; the default is stored as no field', () => {
    expect(textSizeWorks(undefined)).toBe(true);
    expect(textSizeWorks('rahulik')).toBe(true);
    expect(textSizeWorks('moodne')).toBe(false);
    expect(textSizeClass({ textSize: 'L' })).toBe('ts-l');
    expect(textSizeClass({ textSize: 'S', theme: 'rahulik' })).toBe('ts-s');
    expect(textSizeClass({ textSize: 'M' })).toBe('');
    expect(textSizeClass({ textSize: 'L', theme: 'klassika' })).toBe('');
    expect(textSizePatch('L')).toEqual({ textSize: 'L' });
    expect(textSizePatch('M')).toEqual({ textSize: undefined });
    expect(textSizePatch('nonsense')).toEqual({ textSize: undefined });
  });
});

describe('editorZoom.js', () => {
  it('100 % is the real A4 size; fit fills the width; steps go from what is shown', () => {
    expect(normalizeZoom('fit')).toBe(ZOOM_FIT);
    expect(normalizeZoom('abc')).toBe(ZOOM_FIT);
    expect(normalizeZoom(500)).toBe(200);
    expect(normalizeZoom('10')).toBe(50);
    expect(zoomScale(100, 0.9)).toBeCloseTo(A4_SCALE);
    expect(zoomScale(ZOOM_FIT, 0.9)).toBe(0.9);
    expect(fitPercent(A4_SCALE)).toBe(100);
    expect(zoomPercent(ZOOM_FIT, A4_SCALE * 1.13)).toBe(113);
    expect(zoomStep(ZOOM_FIT, A4_SCALE * 1.13, 1)).toBe(125);
    expect(zoomStep(ZOOM_FIT, A4_SCALE * 1.13, -1)).toBe(110);
    expect(zoomStep(200, 1, 1)).toBe(200);
    expect(zoomStep(50, 1, -1)).toBe(50);
  });

  it('is remembered in this browser; fit is the default and stores nothing', () => {
    expect(readEditorZoom()).toBe(ZOOM_FIT);
    rememberEditorZoom(125);
    expect(store.get('ks-studio-zoom')).toBe('125');
    expect(readEditorZoom()).toBe(125);
    rememberEditorZoom(ZOOM_FIT);
    expect(store.has('ks-studio-zoom')).toBe(false);
  });
});

describe('Sheet draws the stored size in every view', () => {
  const docWith = (meta) => ({ ...sampleDocument(), meta: { ...sampleDocument().meta, ...meta } });
  it.each([['print'], ['interactive'], ['edit']])('%s: .ts-l / .ts-s on .ws-root, nothing for M', (mode) => {
    const { container, rerender } = render(<Sheet doc={docWith({ textSize: 'L' })} mode={mode} answers={{}} setAnswer={() => {}} />);
    expect(container.querySelector('.ws-root')).toHaveClass('theme-rahulik', 'ts-l');
    rerender(<Sheet doc={docWith({ textSize: 'S' })} mode={mode} answers={{}} setAnswer={() => {}} />);
    expect(container.querySelector('.ws-root')).toHaveClass('ts-s');
    rerender(<Sheet doc={docWith({})} mode={mode} answers={{}} setAnswer={() => {}} />);
    expect(container.querySelector('.ws-root').className).not.toMatch(/\bts-/);
  });

  it('the phone / tablet column (flow) gets it too; an older theme ignores it', () => {
    const { container, rerender } = render(<Sheet flow doc={docWith({ textSize: 'L' })} mode="interactive" answers={{}} setAnswer={() => {}} />);
    expect(container.querySelector('.ws-root.is-flow')).toHaveClass('ts-l');
    rerender(<Sheet flow doc={docWith({ textSize: 'L', theme: 'moodne' })} mode="interactive" answers={{}} setAnswer={() => {}} />);
    expect(container.querySelector('.ws-root.is-flow').className).not.toMatch(/\bts-/);
  });
});

describe('SheetViewMenu („Aa”)', () => {
  const props = (over = {}) => ({ meta: {}, onTextSize: vi.fn(), zoom: ZOOM_FIT, fitScale: A4_SCALE * 1.13, onZoom: vi.fn(), onColumn: vi.fn(), ...over });
  const open = () => fireEvent.click(screen.getByRole('button', { name: 'Teksti suurus ja suurendus' }));

  it('names its three parts: the sheet’s text size, the zoom of this screen, the view', () => {
    const p = props();
    render(<SheetViewMenu {...p} />);
    open();
    expect(screen.getByRole('radiogroup', { name: 'Teksti suurus' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Tavaline/ })).toHaveAttribute('aria-checked', 'true');
    expect(screen.getByText(/Salvestub lehega/)).toBeInTheDocument();
    expect(screen.getByLabelText('Suurendus')).toHaveTextContent('113 %');
    fireEvent.click(screen.getByRole('radio', { name: /Suur/ }));
    expect(p.onTextSize).toHaveBeenCalledWith('L');
    fireEvent.click(screen.getByRole('button', { name: 'Suurenda' }));
    expect(p.onZoom).toHaveBeenLastCalledWith(125);
    fireEvent.click(screen.getByRole('button', { name: 'Vähenda' }));
    expect(p.onZoom).toHaveBeenLastCalledWith(110);
    expect(screen.getByRole('button', { name: 'Mahuta laiusesse' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('radio', { name: 'Üks veerg (tahvel)' }));
    expect(p.onColumn).toHaveBeenCalledWith(true);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('radiogroup', { name: 'Teksti suurus' })).toBeNull();
  });

  it('an older theme explains where the size works; the column view disables the zoom', () => {
    render(<SheetViewMenu {...props({ textSizeOk: false, zoomOk: false })} />);
    open();
    expect(screen.queryByRole('radiogroup', { name: 'Teksti suurus' })).toBeNull();
    expect(screen.getByText(/kujundusega „Rahulik”/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Suurenda' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Mahuta laiusesse' })).toBeDisabled();
  });
});

describe('WorksheetStudioPage: „Aa”', () => {
  const repository = () => ({
    load: vi.fn().mockResolvedValue({ document: sampleDocument(), source: 'worksheetDoc', lesson: { id: 'lesson-1' } }),
    save: vi.fn().mockResolvedValue({ id: 'lesson-1', created: false, title: 'Leht' }),
    uploadImage: vi.fn(), uploadAudio: vi.fn(),
  });
  const renderStudio = (repo) => render(
    <MemoryRouter initialEntries={['/library/worksheets/lesson-1']}>
      <AuthContext.Provider value={{ user: { uid: 't', roles: ['teacher'] } }}>
        <Routes><Route path="/library/worksheets/:lessonId" element={<WorksheetStudioPage repository={repo} templates={{ list: vi.fn().mockResolvedValue([]) }} mediaBank={{ list: vi.fn().mockResolvedValue([]), save: vi.fn() }} />} /></Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );

  it('„Suur” is a change of the sheet: drawn at once, undoable, saved in meta.textSize', async () => {
    const repo = repository();
    const { container } = renderStudio(repo);
    fireEvent.click(await screen.findByRole('button', { name: 'Teksti suurus ja suurendus' }));
    fireEvent.click(screen.getByRole('radio', { name: /Suur/ }));
    expect(container.querySelector('.ws-page')?.closest('.ws-root')).toHaveClass('ts-l');
    expect(await screen.findByText('salvestamata')).toBeInTheDocument();
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(repo.save).toHaveBeenCalledTimes(1));
    expect(repo.save.mock.calls[0][0].document.meta.textSize).toBe('L');
    fireEvent.click(screen.getByRole('button', { name: 'Võta tagasi' }));
    expect(container.querySelector('.ws-page')?.closest('.ws-root').className).not.toMatch(/\bts-/);
  });

  it('the zoom changes only the canvas and is remembered, never the sheet', async () => {
    const repo = repository();
    const { container } = renderStudio(repo);
    fireEvent.click(await screen.findByRole('button', { name: 'Teksti suurus ja suurendus' }));
    fireEvent.click(screen.getByRole('button', { name: 'Suurenda' }));
    // jsdom has no width: the fitted page is the smallest scale, „+” goes to the first step above it
    const zoom = Number(store.get('ks-studio-zoom'));
    expect(zoom).toBeGreaterThanOrEqual(50);
    expect(Number(container.querySelector('.st-zoom').style.zoom)).toBeCloseTo((zoom / 100) * A4_SCALE, 3);
    expect(screen.queryByText('salvestamata')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Mahuta laiusesse' }));
    expect(store.has('ks-studio-zoom')).toBe(false);
  });
});
