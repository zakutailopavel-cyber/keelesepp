import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { vi } from 'vitest';
import { SCHEMA } from '../worksheet-studio/engine/schema.js';
import WorksheetLinkAttemptsPage from './WorksheetLinkAttemptsPage.jsx';
import { worksheetLinkNotifications } from '../notifications/notificationModel.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const worksheetDoc = {
  schema: SCHEMA, id: 'doc-1', meta: { title: 'Linnas', level: 'A2' },
  blocks: [{ id: 'tf', type: 'truefalse', width: 'half', tone: 'green', data: { title: 'Õige või vale?', statements: [{ text: 'Päeval on pime.', answer: 'false' }, { text: 'Hommikul ma ärkan.', answer: 'true' }] } }],
};
const link = { id: 'h1', title: 'Linnas', studentName: '', state: 'active', expiresAt: Date.UTC(2026, 11, 13), attemptCount: 2, submittedCount: 1, worksheetDoc };
const attempts = [
  { id: 'a1', childName: 'Kati', status: 'done', answers: { 'tf:0': 'false', 'tf:1': 'false' }, score: { correct: 1, total: 2, pct: 50 }, submittedAt: '2026-12-06T10:00:00.000Z', seen: false },
  { id: 'a2', childName: '', status: 'in_progress', answers: {}, score: null, submittedAt: '', seen: true },
];

function setup(path = '/library/lingid/h1') {
  const service = { attempts: vi.fn().mockResolvedValue({ link, attempts }), seen: vi.fn().mockResolvedValue({ seen: true }) };
  const view = render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/library/lingid/:linkId" element={<WorksheetLinkAttemptsPage service={service} />} /></Routes></MemoryRouter>);
  return { service, ...view };
}

describe('WorksheetLinkAttemptsPage „Vaata vastuseid”', () => {
  it('lists every child with the score; a click shows the answers read-only with marks and clears the bell notice', async () => {
    const { service, container } = setup();
    expect(await screen.findByRole('heading', { name: 'Linnas' })).toBeInTheDocument();
    expect(service.attempts).toHaveBeenCalledWith({ linkId: 'h1' });
    expect(screen.getByText('avatud 2 · esitatud 1', { exact: false })).toBeInTheDocument();
    expect(screen.getByText('1/2')).toBeInTheDocument();
    expect(screen.getByText('pooleli')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Kati/ }));
    await waitFor(() => expect(container.querySelector('.ws-page')).not.toBeNull(), { timeout: 8000 });
    expect(container.querySelector('.ws-page .is-bad, .ws-page [class*="bad"]')).not.toBeNull();
    await waitFor(() => expect(service.seen).toHaveBeenCalledWith({ attemptId: 'a1' }));
  });

  it('the bell notice opens the work directly', async () => {
    const { service } = setup('/library/lingid/h1?katse=a1');
    await waitFor(() => expect(service.seen).toHaveBeenCalledWith({ attemptId: 'a1' }));
  });

  it('the bell says who handed in which sheet with the score', () => {
    const [item] = worksheetLinkNotifications([{ id: 'a1', linkId: 'h1', title: 'Linnas', childName: 'Kati', score: { correct: 7, total: 10 }, submittedAt: '2026-12-06T10:00:00.000Z' }]);
    expect(item.title).toBe('Kati esitas töölehe „Linnas” · 7/10');
    expect(item.to).toBe('/library/lingid/h1?katse=a1');
    expect(item.meta).toBe('06.12.2026');
  });
});
