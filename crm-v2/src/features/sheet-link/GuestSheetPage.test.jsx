import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import { SCHEMA } from '../worksheet-studio/engine/schema.js';
import GuestSheetPage from './GuestSheetPage.jsx';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const TOKEN = 'abcdefghijklmnopqrstuvwxyz12';
const worksheetDoc = {
  schema: SCHEMA,
  id: 'doc-1',
  meta: { title: 'Linnas', level: 'B1' },
  blocks: [
    { id: 'tf', type: 'truefalse', width: 'half', tone: 'green', data: { title: 'Õige või vale?', statements: [{ text: 'Päeval on pime.', answer: 'false' }, { text: 'Hommikul ma ärkan.', answer: 'true' }] } },
  ],
};
const sheet = { lessonTitle: 'Linnas', phase: 'practice', phaseLabel: 'Harjuta', subject: 'Eesti keel', level: 'B1', worksheetDoc, expiresAt: Date.now() + 86_400_000 };

function memoryStore(initial = null) {
  let kept = initial;
  return { read: vi.fn(() => kept), write: vi.fn((token, value) => { kept = { token, ...value }; }), clear: vi.fn(() => { kept = null; }) };
}

function setup({ work = null, store = memoryStore(), user = null, openError = null } = {}) {
  const repository = {
    saveWorksheetDraft: vi.fn().mockResolvedValue({ status: 'in_progress' }),
    submitWorksheet: vi.fn(async ({ answers, score }) => ({ status: 'done', answers, score })),
    saveSelfAssessment: vi.fn().mockResolvedValue({}),
    uploadRecording: vi.fn(),
  };
  const service = {
    open: openError ? vi.fn().mockRejectedValue(new Error(openError)) : vi.fn().mockResolvedValue({ sheet, work }),
    start: vi.fn().mockResolvedValue({ workId: 'w1', secret: 's3cret', work: { id: 'w1', name: 'Kati', status: 'in_progress', answers: {} } }),
    repository: vi.fn(() => repository),
  };
  const view = render(
    <AuthContext.Provider value={{ user }}>
      <MemoryRouter initialEntries={[`/l/${TOKEN}`]}><Routes><Route path="/l/:token" element={<GuestSheetPage service={service} store={store} />} /></Routes></MemoryRouter>
    </AuthContext.Provider>,
  );
  return { service, repository, store, ...view };
}

describe('GuestSheetPage /l/:token', () => {
  it('asks the name, starts a work, keeps its id + secret on the device and opens the sheet; robots are told noindex', async () => {
    const { service, store, container } = setup();
    expect(await screen.findByRole('heading', { name: 'Linnas' })).toBeInTheDocument();
    expect(screen.getByText('Harjuta tööleht')).toBeInTheDocument();
    expect(document.head.querySelector('meta[name="robots"]').content).toMatch(/noindex/);
    fireEvent.click(screen.getByRole('button', { name: 'Alusta' }));
    expect(await screen.findByText('Kirjuta oma nimi.')).toBeInTheDocument();
    expect(service.start).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText('Sinu nimi'), { target: { value: '  Kati  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Alusta' }));
    await waitFor(() => expect(service.start).toHaveBeenCalledWith({ token: TOKEN, name: 'Kati' }));
    expect(store.write).toHaveBeenCalledWith(TOKEN, { workId: 'w1', secret: 's3cret' });
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    expect(service.repository).toHaveBeenCalledWith({ token: TOKEN, workId: 'w1', secret: 's3cret' });
  });

  it('the same device continues its work; the sheet is filled and handed in with the automatic check, then read-only', async () => {
    const store = memoryStore({ token: TOKEN, workId: 'w1', secret: 's3cret' });
    const { service, repository, container } = setup({ store, work: { id: 'w1', name: 'Kati', status: 'in_progress', answers: {} } });
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    expect(service.open).toHaveBeenCalledWith({ token: TOKEN, workId: 'w1', secret: 's3cret' });
    expect(screen.queryByLabelText('Sinu nimi')).toBeNull();
    const [, firstFalse, secondTrue] = [...container.querySelectorAll('.ws-page .ws-tfbox')];
    fireEvent.click(firstFalse);
    fireEvent.click(secondTrue);
    fireEvent.click(screen.getByRole('button', { name: /Esita tööleht/ }));
    await waitFor(() => expect(repository.submitWorksheet).toHaveBeenCalledTimes(1));
    expect(repository.submitWorksheet.mock.calls[0][0]).toMatchObject({ answers: { 'tf:0': 'false', 'tf:1': 'true' }, score: { correct: 2, total: 2, pct: 100 } });
    expect(await screen.findByText(/100% · 2\/2 õiget/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Esita tööleht/ })).toBeNull();
  });

  it('a signed-in teacher testing the link fills it as a guest (no student words, no staff tools)', async () => {
    const store = memoryStore({ token: TOKEN, workId: 'w1', secret: 's3cret' });
    const teacher = { uid: 't1', roles: ['teacher'] };
    const { container } = setup({ store, user: teacher, work: { id: 'w1', name: 'Test', status: 'in_progress', answers: {} } });
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    expect(container.querySelector('.is-marked')).toBeNull();
  });

  it('a work this device no longer owns is forgotten and the name is asked again; a dead link says why', async () => {
    const store = memoryStore({ token: TOKEN, workId: 'old', secret: 'x' });
    setup({ store, work: null });
    expect(await screen.findByLabelText('Sinu nimi')).toBeInTheDocument();
    expect(store.clear).toHaveBeenCalledWith(TOKEN);
  });

  it('an expired or cancelled link shows the server message', async () => {
    setup({ openError: 'Link on aegunud. Palu õpetajalt uus link.' });
    expect(await screen.findByText('Link on aegunud. Palu õpetajalt uus link.')).toBeInTheDocument();
  });
});
