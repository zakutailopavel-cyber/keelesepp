import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import { SCHEMA } from '../worksheet-studio/engine/schema.js';
import { learnerSheet } from '../worksheet-studio/engine/learnerSheet.js';
import WorksheetLinkPage from './WorksheetLinkPage.jsx';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const TOKEN = 'abcdefghijklmnopqrstuvwxyz12';
const worksheetDoc = {
  schema: SCHEMA,
  id: 'doc-1',
  meta: { title: 'Linnas', level: 'A2' },
  blocks: [
    { id: 'tf', type: 'truefalse', width: 'half', tone: 'green', data: { title: 'Õige või vale?', statements: [{ text: 'Päeval on pime.', answer: 'false' }, { text: 'Hommikul ma ärkan.', answer: 'true' }] } },
  ],
};
const sheet = { title: 'Linnas', subject: 'Eesti keel', level: 'A2', note: 'Tee enne tundi', worksheetDoc, expiresAt: Date.now() + 86_400_000, studentFirstName: '' };

function memoryStore(initial = null) {
  let kept = initial;
  return { read: vi.fn(() => kept), write: vi.fn((token, value) => { kept = { token, ...value }; }), clear: vi.fn(() => { kept = null; }) };
}

function setup({ attempt = { id: 'a1', secret: 's3cret', childName: '', status: 'in_progress', answers: {} }, store = memoryStore(), sheetOverride = {}, openError = null } = {}) {
  const repository = {
    saveWorksheetDraft: vi.fn().mockResolvedValue({ status: 'in_progress' }),
    submitWorksheet: vi.fn(async ({ answers, score, childName }) => ({ status: 'done', answers, score, childName })),
    saveSelfAssessment: vi.fn().mockResolvedValue({}),
    uploadRecording: vi.fn(),
  };
  const service = {
    open: openError ? vi.fn().mockRejectedValue(new Error(openError)) : vi.fn().mockResolvedValue({ sheet: { ...sheet, ...sheetOverride }, attempt }),
    repository: vi.fn(() => repository),
  };
  const view = render(
    <AuthContext.Provider value={{ user: null }}>
      <MemoryRouter initialEntries={[`/leht/${TOKEN}`]}><Routes><Route path="/leht/:token" element={<WorksheetLinkPage service={service} store={store} />} /></Routes></MemoryRouter>
    </AuthContext.Provider>,
  );
  return { service, repository, store, ...view };
}

const answerAll = (container) => {
  const [, firstFalse, secondTrue] = [...container.querySelectorAll('.ws-page .ws-tfbox')];
  fireEvent.click(firstFalse);
  fireEvent.click(secondTrue);
};

describe('WorksheetLinkPage /leht/:token', () => {
  it('opens the sheet at once (no sign-in), keeps the new attempt on the device, asks the name only at „Esita vastused”, then shows the marks', async () => {
    const { service, repository, store, container } = setup();
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    expect(service.open).toHaveBeenCalledWith({ token: TOKEN, attemptId: '', secret: '' });
    expect(store.write).toHaveBeenCalledWith(TOKEN, { attemptId: 'a1', secret: 's3cret' });
    expect(document.head.querySelector('meta[name="robots"]').content).toMatch(/noindex/);
    expect(screen.getByText('Tee enne tundi')).toBeInTheDocument();
    answerAll(container);
    fireEvent.click(screen.getByRole('button', { name: /Esita vastused/ }));
    expect(await screen.findByText('Kirjuta oma nimi.')).toBeInTheDocument();
    expect(repository.submitWorksheet).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Sinu nimi'), { target: { value: 'Kati' } });
    fireEvent.click(screen.getByRole('button', { name: /Esita vastused/ }));
    await waitFor(() => expect(repository.submitWorksheet).toHaveBeenCalledTimes(1));
    expect(repository.submitWorksheet.mock.calls[0][0]).toMatchObject({ answers: { 'tf:0': 'false', 'tf:1': 'true' }, score: { correct: 2, total: 2, pct: 100 }, childName: 'Kati' });
    expect(await screen.findByText(/100% · 2\/2 õiget/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Esita vastused/ })).toBeNull();
    expect(screen.getByText('Esitas: Kati')).toBeInTheDocument();
  });

  it('a handed-in attempt reopens read-only with its result', async () => {
    const store = memoryStore({ token: TOKEN, attemptId: 'a1', secret: 's3cret' });
    const { service, container } = setup({ store, attempt: { id: 'a1', childName: 'Kati', status: 'done', answers: { 'tf:0': 'false', 'tf:1': 'false' }, score: { correct: 1, total: 2, pct: 50 } } });
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    expect(service.open).toHaveBeenCalledWith({ token: TOKEN, attemptId: 'a1', secret: 's3cret' });
    expect(screen.getByText(/50% · 1\/2 õiget/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Esita vastused/ })).toBeNull();
    expect(screen.queryByLabelText('Sinu nimi')).toBeNull();
  });

  it('a link made for a card greets the child and asks no name', async () => {
    const { container } = setup({ sheetOverride: { studentFirstName: 'Mikk' }, attempt: { id: 'a2', secret: 'x', childName: 'Mikk Test', status: 'in_progress', answers: {} } });
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    expect(screen.getByText('Tere, Mikk!')).toBeInTheDocument();
    expect(screen.queryByLabelText('Sinu nimi')).toBeNull();
  });

  it('a learner copy from the server: the page shows the server\'s marks, sends no score of its own, and shows the full sheet only when it comes back', async () => {
    const copy = learnerSheet(worksheetDoc, { seed: 'x' });
    expect(JSON.stringify(copy)).not.toMatch(/"answer"/);
    const check = { results: { 'tf:0': 'ok', 'tf:1': 'bad' }, perGoal: { _none: { ok: 1, total: 2 } }, speak: [], score: { correct: 1, total: 2, pct: 50 }, part: null };
    const { repository, container } = setup({ sheetOverride: { worksheetDoc: copy, learnerCopy: true } });
    repository.submitWorksheet.mockImplementation(async ({ answers }) => ({ status: 'done', answers, score: check.score, check, reviewDoc: worksheetDoc }));
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    // the learner's copy checked by itself would count nothing right; the server's check is what shows
    const [, firstFalse, , secondFalse] = [...container.querySelectorAll('.ws-page .ws-tfbox')];
    fireEvent.click(firstFalse);
    fireEvent.click(secondFalse);
    fireEvent.change(screen.getByLabelText('Sinu nimi'), { target: { value: 'Kati' } });
    fireEvent.click(screen.getByRole('button', { name: /Esita vastused/ }));
    await waitFor(() => expect(repository.submitWorksheet).toHaveBeenCalledTimes(1));
    expect(repository.submitWorksheet.mock.calls[0][0]).toMatchObject({ answers: { 'tf:0': 'false', 'tf:1': 'false' }, score: null, errorLog: [] });
    expect(await screen.findByText(/50% · 1\/2 õiget/)).toBeInTheDocument();
    expect(container.querySelectorAll('.ws-page .is-ok').length).toBe(1);
    expect(container.querySelectorAll('.ws-page .is-bad').length).toBe(1);
  });

  it('a handed-in check lesson reopens with the server\'s marks only (no full sheet)', async () => {
    const copy = learnerSheet(worksheetDoc, { seed: 'x' });
    const check = { results: { 'tf:0': 'bad', 'tf:1': 'ok' }, perGoal: {}, speak: [], score: { correct: 1, total: 2, pct: 50 }, part: null };
    const store = memoryStore({ token: TOKEN, attemptId: 'a1', secret: 's3cret' });
    const { container } = setup({ store, sheetOverride: { worksheetDoc: copy, learnerCopy: true }, attempt: { id: 'a1', childName: 'Kati', status: 'done', answers: { 'tf:0': 'true', 'tf:1': 'true' }, score: check.score, check } });
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    expect(screen.getByText(/50% · 1\/2 õiget/)).toBeInTheDocument();
    expect(container.querySelectorAll('.ws-page .is-ok').length).toBe(1);
    expect(container.textContent).not.toMatch(/Õige vastus/);
  });

  it('an expired link shows the server message', async () => {
    setup({ openError: 'Link on aegunud. Palu õpetajalt uus link.' });
    expect(await screen.findByText('Link on aegunud. Palu õpetajalt uus link.')).toBeInTheDocument();
  });
});
