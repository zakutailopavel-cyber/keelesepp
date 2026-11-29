import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react';
import { PrintLanguageDialog } from './PrintLanguageDialog.jsx';
import { usePrintLanguage } from './usePrintLanguage.js';
import { needsShownLanguage, useLearnerSheetLanguage } from './useLearnerSheetLanguage.js';

const doc = {
  meta: { title: 'Tutvume' },
  blocks: [
    { id: 'v1', type: 'vocab', data: { words: 'nimi — имя, keel — язык' } },
    { id: 't1', type: 'translation', data: { instruction: 'Tõlgi.', rows: [{ source: 'Я живу в Таллине.' }] } },
  ],
};
const plain = { meta: {}, blocks: [{ id: 'x', type: 'text', data: { text: 'Loe.' } }] };

describe('print window (Õppevara)', () => {
  it('asks the language, Russian first; „Prindi” gives the choice', () => {
    const onPrint = vi.fn();
    render(<PrintLanguageDialog onPrint={onPrint} onClose={() => {}} />);
    expect(screen.getByRole('dialog', { name: 'Prindi' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'vene' })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: 'ilma tõlketa' }));
    fireEvent.click(screen.getByRole('button', { name: 'Prindi' }));
    expect(onPrint).toHaveBeenCalledWith('none');
  });

  it('a sheet with translations asks first; the print view shows the chosen copy; other sheets print at once', async () => {
    const print = vi.fn();
    const { result, rerender } = renderHook(({ sheet }) => usePrintLanguage(sheet), { initialProps: { sheet: doc } });
    act(() => result.current.start(print));
    expect(result.current.asking).toBe(true);
    expect(print).not.toHaveBeenCalled();
    await act(() => result.current.choose('none', print));
    expect(print).toHaveBeenCalledTimes(1);
    expect(result.current.asking).toBe(false);
    expect(result.current.shown('print').blocks.map((block) => block.id)).toEqual(['v1']);
    // the editor never shows the printed copy
    expect(result.current.shown('edit')).toBe(doc);
    act(() => result.current.reset());
    expect(result.current.shown('print')).toBe(doc);
    rerender({ sheet: plain });
    act(() => result.current.start(print));
    expect(result.current.asking).toBe(false);
    expect(print).toHaveBeenCalledTimes(2);
  });
});

describe('„Õpi ise”: the learner\'s language when the sheet is shown', () => {
  it('only a self-study sheet with translations, not yet in a language', () => {
    expect(needsShownLanguage({ source: 'self_study' }, doc)).toBe(true);
    expect(needsShownLanguage({ source: 'self_study', translationLanguage: 'uk' }, doc)).toBe(false);
    expect(needsShownLanguage({ source: 'learning_library' }, doc)).toBe(false);
    expect(needsShownLanguage({ source: 'self_study' }, plain)).toBe(false);
  });

  it('reads the card and shows the sheet in its language; other assignments as stored', async () => {
    const service = { get: vi.fn().mockResolvedValue('none') };
    const { result } = renderHook(() => useLearnerSheetLanguage(doc, { source: 'self_study', studentId: 's1' }, service));
    expect(result.current).toBe(doc);
    await waitFor(() => expect(result.current.blocks.map((block) => block.id)).toEqual(['v1']));
    expect(service.get).toHaveBeenCalledWith('s1');
    const other = renderHook(() => useLearnerSheetLanguage(doc, { source: 'learning_library', studentId: 's1' }, service));
    expect(other.result.current).toBe(doc);
    expect(service.get).toHaveBeenCalledTimes(1);
  });
});
