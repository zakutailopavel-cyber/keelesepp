import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import DocWorksheetPlayer from './DocWorksheetPlayer.jsx';
import { SCHEMA } from './engine/schema.js';
import { splitPrompt, wordGoal, wordsPart } from './engine/writtenStyle.jsx';

// „Ajakiri” (variant B, owner 2026-12-10): the look of written tasks on a learner's own sheet (engine/writtenStyle.jsx)
globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const doc = {
  schema: SCHEMA, id: 'doc-b', meta: { title: 'Kirjand', level: 'C1' },
  blocks: [
    { id: 'w1', type: 'guidedletter', width: 'full', tone: 'cream', data: { title: 'Ametlik kiri', instruction: 'Kirjuta kiri.', opening: 'Lugupeetud', closing: 'Lugupidamisega', minWords: 150, maxWords: 200, lines: 6, minutes: 40 } },
    { id: 'w2', type: 'writing', width: 'full', tone: 'cream', data: { title: 'Arutlev kirjand', instruction: '„Kas kaugtöö teeb ühiskonna tugevamaks?” Kirjuta 250–300 sõna.', lines: 6, minSent: 12, maxSent: 30, keywords: '', minKeywords: 0, minutes: 50 } },
    { id: 'g', type: 'truefalse', data: { title: 'Õige?', statements: [{ text: 'Jah.', answer: 'true' }] } },
  ],
};
const repo = () => ({ saveWorksheetDraft: vi.fn().mockResolvedValue({}), submitWorksheet: vi.fn().mockResolvedValue({}), saveSelfAssessment: vi.fn() });
const open = (roles, patch = {}) => render(<AuthContext.Provider value={{ user: { uid: 'u1', roles } }}><DocWorksheetPlayer assignment={{ id: 'a', studentId: 'st-1', title: 'Kirjand', status: 'new', answers: {}, worksheetDoc: doc, ...patch }} repository={repo()} onClose={() => {}} /></AuthContext.Provider>);

describe('splitPrompt', () => {
  it('takes the quoted question apart from the requirements', () => {
    expect(splitPrompt('„Kas kaugtöö teeb ühiskonna tugevamaks?” Kirjuta 250–300 sõna.')).toEqual({ question: 'Kas kaugtöö teeb ühiskonna tugevamaks?', rest: 'Kirjuta 250–300 sõna.' });
    expect(splitPrompt('Kirjuta teema „Minu linn” kohta 100 sõna.')).toEqual({ question: 'Minu linn', rest: 'Kirjuta teema kohta 100 sõna.' });
    expect(splitPrompt('Kirjuta kiri.')).toEqual({ question: 'Kirjuta kiri.', rest: '' });
    expect(splitPrompt('')).toEqual({ question: '', rest: '' });
  });
});

describe('the word target', () => {
  it('takes the block\'s own words, else the words named in the instruction', () => {
    expect(wordGoal({ minWords: 150, maxWords: 200 })).toEqual({ min: 150, max: 200 });
    expect(wordGoal({ instruction: '„Kas kaugtöö …?” Kirjuta 250–300 sõna.', minSent: 12, maxSent: 30 })).toEqual({ min: 250, max: 300 });
    expect(wordGoal({ instruction: 'Kirjuta vähemalt 120 sõna.' })).toEqual({ min: 120, max: 0 });
    expect(wordGoal({ instruction: 'Kirjuta 6–8 lauset.' })).toBeNull();
    expect(wordsPart(19, { min: 250, max: 300 })).toBe('19 / 250–300 sõna');
    expect(wordsPart(19, { min: 120, max: 0 })).toBe('19 / 120+ sõna');
    expect(wordsPart(19, null)).toBe('19 sõna');
  });
});

describe('variant B in the player', () => {
  it('a task without a word target keeps its sentence target, named as sentences', () => {
    const sentences = { ...doc, blocks: [{ ...doc.blocks[1], data: { ...doc.blocks[1].data, instruction: 'Kirjuta oma päevast.', minSent: 6, maxSent: 8 } }] };
    const { container } = open(['student'], { worksheetDoc: sentences });
    fireEvent.change(container.querySelector('.ws-page .ws-card[data-type="writing"] textarea'), { target: { value: 'Ärkan vara. Söön hommikust.' } });
    expect(container.querySelector('.ws-page .ws-card[data-type="writing"] .ws-wmeta')).toHaveTextContent('4 sõna · 2 / 6–8 lauset');
  });

  it('a learner: written cards are paper with the question apart and one line of counts; other blocks stay as they were', () => {
    const { container } = open(['student']);
    expect(container.querySelector('.ws-doc-player.ws-written-b')).not.toBeNull();
    const essay = container.querySelector('.ws-page .ws-card[data-type="writing"]');
    expect(essay.classList.contains('is-written')).toBe(true);
    expect(essay.querySelector('.ws-wq')).toHaveTextContent('Kas kaugtöö teeb ühiskonna tugevamaks?');
    expect(essay.querySelector('.ws-wq-sub')).toHaveTextContent('Kirjuta 250–300 sõna.');
    expect(essay.querySelector('.ws-pill')).toBeNull();
    fireEvent.change(essay.querySelector('textarea'), { target: { value: 'Kaugtöö on mugav. Aga see on ka raske.' } });
    expect(container.querySelector('.ws-page .ws-card[data-type="writing"] .ws-wmeta')).toHaveTextContent('8 / 250–300 sõna · 2 lauset');
    expect(container.querySelector('.ws-page .ws-card[data-type="guidedletter"] .ws-wmeta')).toHaveTextContent('0 / 150–200 sõna');
    const other = container.querySelector('.ws-page .ws-card[data-type="truefalse"]');
    expect(other.classList.contains('is-written')).toBe(false);
    expect(other.querySelector('.ws-wq')).toBeNull();
  });

  it('the clock bar has a segment per written task and the grey lock line under the sheet', async () => {
    const { container } = open(['student']);
    fireEvent.click(screen.getByRole('button', { name: /Alusta/ }));
    // the clock appears a moment after the click (state is set outside the DOM listener, useTimeTracking.js)
    await waitFor(() => expect(container.querySelectorAll('.tt-seg > i')).toHaveLength(2));
    expect(screen.getByText('Kleepimine on välja lülitatud — kirjuta ise')).toBeInTheDocument();
  });

  it('is off for the teacher and on an e-exam sheet', () => {
    const { container, unmount } = open(['teacher']);
    expect(container.querySelector('.ws-written-b')).toBeNull();
    expect(container.querySelector('.is-written, .ws-wq, .ws-wmeta')).toBeNull();
    expect(container.querySelector('.ws-card[data-type="writing"] .ws-pill')).not.toBeNull();
    unmount();
    const exam = open(['student'], { worksheetDoc: { ...doc, meta: { ...doc.meta, exam: true } } });
    expect(exam.container.querySelector('.ws-written-b, .is-written')).toBeNull();
  });
});

describe('the thin top bar and the clock name the same task', () => {
  it('FlowBar shows the current task while the clock runs, the answered count otherwise', async () => {
    const { FlowBar } = await import('./DocWorksheetPlayer.jsx');
    const { clockPlace } = await import('./engine/timeLog.js');
    const tasks = [{ id: 'w1', writing: true }, { id: 'g', writing: false }, { id: 'w2', writing: true }];
    expect(clockPlace({ blockId: 'w2' }, tasks)).toEqual({ n: 2, of: 2 });
    expect(clockPlace({ blockId: 'g' }, tasks)).toBeNull();
    const { container, rerender } = render(<FlowBar answered={1} total={3} current={{ n: 2, of: 2 }} />);
    expect(container.querySelector('.ws-flow-bar b')).toHaveTextContent('2/2');
    rerender(<FlowBar answered={1} total={3} />);
    expect(container.querySelector('.ws-flow-bar b')).toHaveTextContent('1/3');
  });
});
