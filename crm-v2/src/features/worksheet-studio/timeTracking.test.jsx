import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
/* global Event */
import { beforeEach, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import DocWorksheetPlayer from './DocWorksheetPlayer.jsx';
import TimeReport from '../homework/TimeReport.jsx';
import { SCHEMA } from './engine/schema.js';
import { checkDocument } from './engine/registry.js';
import { TIME_KEY, input, snapshot, startLog, startTracker, tick } from './engine/timeLog.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const worksheetDoc = {
  schema: SCHEMA,
  id: 'doc-w',
  meta: { title: 'Kirjand', level: 'C1' },
  blocks: [
    { id: 'w1', type: 'writing', width: 'full', tone: 'cream', data: { title: 'Arutlev kirjand.', instruction: 'Kirjuta.', lines: 6, minSent: 1, maxSent: 20, keywords: '', minKeywords: 0, minutes: 50 } },
  ],
};
const gapsDoc = { schema: SCHEMA, id: 'doc-g', meta: { title: 'Lüngad', level: 'A2' }, blocks: [{ id: 'g', type: 'truefalse', data: { title: 'Õige?', statements: [{ text: 'Jah.', answer: 'true' }] } }] };
const assignment = (patch = {}) => ({ id: 'as-w', studentId: 'st-1', title: 'Kirjand', status: 'new', answers: {}, worksheetDoc, ...patch });
const repo = () => ({ saveWorksheetDraft: vi.fn().mockResolvedValue({}), submitWorksheet: vi.fn().mockResolvedValue({}), saveSelfAssessment: vi.fn() });
const asUser = (roles, ui) => render(<AuthContext.Provider value={{ user: { uid: 'u1', roles } }}>{ui}</AuthContext.Provider>);

describe('Ajaarvestus in the player', () => {
  beforeEach(() => { try { globalThis.localStorage?.clear(); } catch { /* none */ } });

  it('a learner starts the clock, paste is stopped and the log goes with the submitted answers', async () => {
    const repository = repo();
    const { container } = asUser(['student'], <DocWorksheetPlayer assignment={assignment()} repository={repository} onClose={() => {}} />);
    expect(screen.getByText(/soovituslik aeg 50 min/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Alusta/ }));
    expect(await screen.findByText('Kleepimine on välja lülitatud — kirjuta ise')).toBeInTheDocument();
    const field = container.querySelector('.ws-page textarea');
    const paste = new Event('paste', { bubbles: true, cancelable: true });
    act(() => { field.dispatchEvent(paste); });
    expect(paste.defaultPrevented).toBe(true);
    expect(await screen.findByRole('alert')).toHaveTextContent('Kleepida ei saa');
    fireEvent.focusIn(field);
    fireEvent.keyDown(field, { key: 'T' });
    fireEvent.change(field, { target: { value: 'Tere' } });
    window.confirm = vi.fn().mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: /Esita tööleht/ }));
    await waitFor(() => expect(repository.submitWorksheet).toHaveBeenCalledTimes(1));
    const { answers, score } = repository.submitWorksheet.mock.calls[0][0];
    expect(answers['w1:text']).toBe('Tere');
    expect(answers[TIME_KEY]).toMatchObject({ v: 1, pastes: 1 });
    // the log is no answer: the score is the same as without it
    expect(score).toEqual(checkDocument(worksheetDoc, { 'w1:text': 'Tere' }).score);
  });

  it('counts a word built by a phone keyboard once, not once per composition step', async () => {
    const repository = repo();
    const { container } = asUser(['student'], <DocWorksheetPlayer assignment={assignment()} repository={repository} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Alusta/ }));
    const field = container.querySelector('.ws-page textarea');
    fireEvent.focusIn(field);
    for (const value of ['T', 'Te', 'Ter', 'Tere']) {
      fireEvent.keyDown(field, { key: 'Unidentified' });
      fireEvent.input(field, { target: { value }, inputType: 'insertCompositionText', data: value });
    }
    window.confirm = vi.fn().mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: /Esita tööleht/ }));
    await waitFor(() => expect(repository.submitWorksheet).toHaveBeenCalledTimes(1));
    expect(repository.submitWorksheet.mock.calls[0][0].answers[TIME_KEY]).toMatchObject({ typed: 4, jumps: 0 });
  });

  it('is off for staff, on a sheet without writing and for a submitted sheet', () => {
    const { unmount } = asUser(['teacher'], <DocWorksheetPlayer assignment={assignment()} repository={repo()} onClose={() => {}} />);
    expect(screen.queryByRole('button', { name: /Alusta/ })).toBeNull();
    unmount();
    const second = asUser(['student'], <DocWorksheetPlayer assignment={assignment({ worksheetDoc: gapsDoc })} repository={repo()} onClose={() => {}} />);
    expect(screen.queryByRole('button', { name: /Alusta/ })).toBeNull();
    second.unmount();
    asUser(['student'], <DocWorksheetPlayer assignment={assignment({ status: 'done', answers: { 'w1:text': 'Tere' } })} repository={repo()} onClose={() => {}} />);
    expect(screen.queryByRole('button', { name: /Alusta/ })).toBeNull();
  });

  it('a sheet begun before Ajaarvestus remembers its text at „Alusta”', async () => {
    const repository = repo();
    const old = 'Vana tekst on siin juba olemas.';
    const { container } = asUser(['student'], <DocWorksheetPlayer assignment={assignment({ status: 'in_progress', answers: { 'w1:text': old } })} repository={repository} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Alusta/ }));
    const field = container.querySelector('.ws-page textarea');
    fireEvent.focusIn(field);
    fireEvent.keyDown(field, { key: 'U' });
    fireEvent.change(field, { target: { value: `${old} Uus` } });
    window.confirm = vi.fn().mockReturnValue(true);
    fireEvent.click(screen.getByRole('button', { name: /Esita tööleht/ }));
    await waitFor(() => expect(repository.submitWorksheet).toHaveBeenCalledTimes(1));
    const { answers } = repository.submitWorksheet.mock.calls[0][0];
    expect(answers['w1:text']).toBe(`${old} Uus`);
    expect(answers[TIME_KEY].pre).toEqual({ words: 6, chars: 26 });
  });

  it('a reloaded sheet with a log goes on with the clock, without „Alusta”', () => {
    asUser(['student'], <DocWorksheetPlayer assignment={assignment({ status: 'in_progress', answers: { [TIME_KEY]: startLog(Date.now() - 60_000) } })} repository={repo()} onClose={() => {}} />);
    expect(screen.queryByRole('button', { name: /Alusta/ })).toBeNull();
    expect(screen.getByRole('timer')).toHaveTextContent('Kokku');
  });
});

describe('the teacher report', () => {
  it('shows active time, words, paste attempts, the time line and the verdict', () => {
    const t0 = Date.UTC(2026, 11, 10, 9);
    let s = startTracker(startLog(t0), t0);
    const text = Array.from({ length: 120 }, () => 'sõna').join(' ');
    for (let t = 0; t < 1200; t += 1) { s = input(s, t0 + t * 1000, { inserted: 1, keyed: true, blockId: 'w1' }); s = tick(s, t0 + (t + 1) * 1000); }
    render(<TimeReport worksheetDoc={worksheetDoc} answers={{ 'w1:text': text, [TIME_KEY]: snapshot(s) }} />);
    expect(screen.getByText('20 min')).toBeInTheDocument();
    expect(screen.getByText('20 min · 120 sõna')).toBeInTheDocument();
    expect(screen.getByText('Ülesanne 1 · Arutlev kirjand (50 min)')).toBeInTheDocument();
    expect(screen.getByText('6 sõna/min')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('iseseisev');
  });

  it('names the text written before the clock started, neutrally', () => {
    const t0 = Date.UTC(2026, 11, 10, 9);
    const old = Array.from({ length: 100 }, () => 'vana').join(' ');
    let s = startTracker(startLog(t0, { words: 100, chars: 400 }), t0);
    for (let t = 0; t < 30; t += 1) { s = input(s, t0 + t * 1000, { inserted: 1, keyed: true, blockId: 'w1' }); s = tick(s, t0 + (t + 1) * 1000); }
    render(<TimeReport worksheetDoc={worksheetDoc} answers={{ 'w1:text': `${old} uus lause`, [TIME_KEY]: snapshot(s) }} />);
    expect(screen.getByText('Kirjutatud enne ajaarvestuse algust')).toBeInTheDocument();
    expect(screen.getByText('100 sõna')).toBeInTheDocument();
    expect(screen.getByRole('status')).not.toHaveTextContent('Kontrolli');
  });

  it('shows nothing for a sheet written before Ajaarvestus', () => {
    const { container } = render(<TimeReport worksheetDoc={worksheetDoc} answers={{ 'w1:text': 'Tere' }} />);
    expect(container.innerHTML).toBe('');
  });
});
