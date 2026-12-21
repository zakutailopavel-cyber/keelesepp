import { describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRef, useState } from 'react';
import WordLevelTools, { WordLevelPanel } from './WordLevelTools.jsx';
import { addLessonWords, allowWords, findWordRange, replaceWord, selectionSize } from './wordLevelEdit.js';

vi.mock('../didactics/levelVocabulary.js', async (orig) => {
  const real = await orig();
  return { ...real, loadLevelLexicon: () => Promise.resolve(LEX) };
});

// a tiny lexicon in the shape loadLevelLexicon gives
const LEX = {
  forms: {
    A1: new Set(['ma', 'saan', 'sellega', 'olen', 'rahulik', 'ja', 'elan', 'tartus']),
    A2: new Set(['hakkama']),
    B1: new Set(['üsna']),
    B2: new Set(['uudishimulik', 'kohusetundlik']),
    C1: new Set(['hajameelne']),
  },
  bases: { A1: new Map([['saan', 'saama'], ['olen', 'olema']]), A2: new Map(), B1: new Map(), B2: new Map(), C1: new Map() },
  phrasal: { columns: ['lemma', 'level', 'pos', 'src', 'et', 'ru', 'simpler'], units: [['hakkama saama', 'B1', 'V', 'etlex', 'toime tulema', 'справляться', 'toime tulema']], verbs: { saama: 'saan saab saama' } },
};
const doc = (extra = {}) => ({ meta: { level: 'B1', title: 'Martin' }, blocks: [{ id: 'r1', type: 'reading', data: { passage: 'Olen üsna rahulik, uudishimulik ja hajameelne.' } }], ...extra });

describe('sheet changes of the level checker', () => {
  it('adds words to the first „Tunni sõnad” box or opens a new one, never twice', () => {
    const a = addLessonWords(doc(), ['hajameelne', 'uudishimulik']);
    expect(a.blocks[0]).toMatchObject({ type: 'vocab', data: { title: 'Tunni sõnad', words: 'hajameelne, uudishimulik' } });
    const b = addLessonWords(a, ['hajameelne', 'kohusetundlik']);
    expect(b.blocks[0].data.words).toBe('hajameelne, uudishimulik, kohusetundlik');
    expect(addLessonWords(b, ['Hajameelne'])).toBe(b);
  });

  it('leaves words allowed on this sheet and replaces a word keeping the capital', () => {
    expect(allowWords(doc(), ['hajameelne']).meta.allowedWords).toEqual(['hajameelne']);
    const { doc: next, count } = replaceWord(doc(), 'r1', 'hajameelne', 'unustab tihti asju');
    expect(count).toBe(1);
    expect(next.blocks[0].data.passage).toBe('Olen üsna rahulik, uudishimulik ja unustab tihti asju.');
    expect(replaceWord(doc(), 'r1', 'Olen', 'oleme').doc.blocks[0].data.passage).toMatch(/^Oleme/);
    expect(replaceWord(doc(), 'r1', 'rahu', 'x').count).toBe(0);
    expect(selectionSize('Olen üsna rahulik. Elan Tartus.')).toEqual({ words: 5, sentences: 2 });
  });
});

describe('„Täpsemalt: sõnade tase” panel', () => {
  it('lists the words above the course level with base form, the unit with its meaning, and the text difficulty', async () => {
    const onChange = vi.fn();
    render(<WordLevelPanel panel={{ text: 'Ma saan sellega hakkama. Olen üsna rahulik, uudishimulik ja hajameelne.', blockId: 'r1', scope: 'selection' }} lex={LEX} doc={doc()} onChange={onChange} notify={() => {}} onAddWords={() => {}} onClose={() => {}} />);
    expect(screen.getByText('Üle kursuse taseme · 2')).toBeTruthy();
    expect(screen.getByText('hajameelne')).toBeTruthy();
    expect(screen.getByText('C1')).toBeTruthy();
    // B1 sheet: „saan … hakkama” is the course's target level, one word with its own level
    expect(screen.getByText('B1 — kursuse sihttase · 2')).toBeTruthy();
    expect(screen.getByText('saan … hakkama')).toBeTruthy();
    expect(screen.getByText('LIX')).toBeTruthy();
    // synonyms (Eesti Wordnet) load in the background: „uudishimulik” has none simpler, „hajameelne” C1 gets up to three ≤ B1
    expect(await screen.findByRole('button', { name: 'Asenda: segane (B1, lähedane tähendus)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Asenda lihtsamaga' }).disabled).toBe(true);
    expect(screen.getAllByText('sünonüüme pole').length).toBe(1);
    expect(screen.getByText(/Eesti Wordnet 2\.7, Tartu Ülikool \(CC BY-SA 4\.0\)/)).toBeTruthy();
    fireEvent.click(screen.getAllByRole('button', { name: 'Jäta lubatuks' })[0]);
    expect(onChange.mock.calls[0][0].meta.allowedWords).toHaveLength(1);
  });

  it('„Asenda lihtsamaga” replaces only on a click, in the form of the word, and says when the form is not known', async () => {
    const onChange = vi.fn();
    const notify = vi.fn();
    const onSelectWord = vi.fn();
    const d = { ...doc(), blocks: [{ id: 'r1', type: 'reading', data: { passage: 'Ta on hajameelne. Hajameelne poiss unustab asju.' } }] };
    const { unmount } = render(<WordLevelPanel panel={{ text: 'Ta on hajameelne.', blockId: 'r1', scope: 'selection' }} lex={LEX} doc={d} onChange={onChange} notify={notify} onAddWords={() => {}} onSelectWord={onSelectWord} onClose={() => {}} />);
    const button = await screen.findByRole('button', { name: 'Asenda: unine (B1, lähedane tähendus)' });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.click(button);
    expect(onChange.mock.calls[0][0].blocks[0].data.passage).toBe('Ta on unine. Unine poiss unustab asju.');
    expect(notify.mock.calls[0][0]).toBe('„hajameelne” → „unine” (2×).');
    expect(onSelectWord).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toMatch(/Asendatud: unine/);
    unmount();
    // a form the lists do not know („hajameelsem”, a comparative): the base form goes in, is selected, the teacher is told
    const LEX2 = { ...LEX, forms: { ...LEX.forms, C1: new Set(['hajameelne', 'hajameelsem']) }, bases: { ...LEX.bases, C1: new Map([['hajameelsem', 'hajameelne']]) } };
    const d2 = { ...doc(), blocks: [{ id: 'r1', type: 'reading', data: { passage: 'Ta on hajameelsem.' } }] };
    render(<WordLevelPanel panel={{ text: 'Ta on hajameelsem.', blockId: 'r1', scope: 'selection' }} lex={LEX2} doc={d2} onChange={onChange} notify={notify} onAddWords={() => {}} onSelectWord={onSelectWord} onClose={() => {}} />);
    expect(await screen.findByText(/Vormi ei leitud: sõna läheb teksti algvormis/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Asenda: segane (B1, lähedane tähendus)' }));
    expect(onChange.mock.calls[1][0].blocks[0].data.passage).toBe('Ta on segane.');
    expect(onSelectWord).toHaveBeenCalledWith('r1', 'segane');
    expect(notify.mock.calls[1][0]).toMatch(/Vormi ei leitud/);
  });

  it('finds a whole word on the sheet to select it', () => {
    const el = globalThis.document.createElement('div');
    el.innerHTML = '<p>Ta on <b>unine</b> ja uninelik.</p>';
    const range = findWordRange(el, 'Unine');
    expect(range.toString()).toBe('unine');
    expect(findWordRange(el, 'segane')).toBeNull();
  });

  it('does not count lesson words and words left allowed', () => {
    const d = allowWords(addLessonWords(doc(), ['uudishimulik']), ['hajameelne']);
    render(<WordLevelPanel panel={{ text: 'Olen üsna rahulik, uudishimulik ja hajameelne.', blockId: 'r1', scope: 'selection' }} lex={LEX} doc={d} onChange={() => {}} notify={() => {}} onAddWords={() => {}} onClose={() => {}} />);
    expect(screen.getByText('Üle kursuse taseme · 0')).toBeTruthy();
    expect(screen.getByText('Tunni sõnad / lubatud · 2')).toBeTruthy();
  });
});

function Host({ initial, speech = null }) {
  const canvasRef = useRef(null);
  const [panel, setPanel] = useState(null);
  const [d, setD] = useState(initial);
  return (
    <>
      <main ref={canvasRef}><div data-block="r1"><p data-testid="text">{d.blocks.find((b) => b.type === 'reading').data.passage}</p></div></main>
      <WordLevelTools canvasRef={canvasRef} active doc={d} onChange={setD} speech={speech} notify={() => {}} panel={panel} setPanel={setPanel} />
      <output data-testid="words">{d.blocks.find((b) => b.type === 'vocab')?.data.words || ''}</output>
    </>
  );
}
const selectText = (node) => { const range = globalThis.document.createRange(); range.selectNodeContents(node); const sel = globalThis.getSelection(); sel.removeAllRanges(); sel.addRange(range); };

describe('right-click menu on selected text', () => {
  it('opens the constructor menu only on a selection and opens the panel', async () => {
    render(<Host initial={doc()} speech={{ translate: vi.fn(async () => 'Я довольно спокойный'), speak: vi.fn() }} />);
    const text = screen.getByTestId('text');
    fireEvent.contextMenu(text);
    expect(screen.queryByRole('menu')).toBeNull();
    selectText(text);
    fireEvent.contextMenu(text, { clientX: 100, clientY: 100 });
    expect(screen.getByRole('menu')).toBeTruthy();
    expect(screen.getByText('Valitud: 6 sõna, 1 lause')).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Tõlgi/ })).toBeTruthy();
    expect(screen.getByRole('menuitem', { name: /Loe ette/ })).toBeTruthy();
    fireEvent.click(screen.getByRole('menuitem', { name: /Täpsemalt/ }));
    expect(await screen.findByRole('complementary', { name: 'Täpsemalt: sõnade tase' })).toBeTruthy();
    expect(await screen.findByText('Üle kursuse taseme · 2')).toBeTruthy();
  });

  it('„Lisa Tunni sõnadesse” adds the selection’s words above the level', async () => {
    render(<Host initial={doc()} />);
    const text = screen.getByTestId('text');
    selectText(text);
    fireEvent.contextMenu(text, { clientX: 10, clientY: 10 });
    expect(screen.queryByRole('menuitem', { name: /Tõlgi/ })).toBeNull();
    // the lexicon loads when the menu opens
    await act(async () => { await Promise.resolve(); });
    fireEvent.click(screen.getByRole('menuitem', { name: /Tunni sõnadesse/ }));
    expect(screen.getByTestId('words').textContent).toBe('uudishimulik, hajameelne');
  });
});
