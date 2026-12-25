import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { localDate } from '../../utils/localDate.js';
import StudentWorksPanel from './StudentWorksPanel.jsx';

vi.mock('../worksheet-studio/LiveWorksheetView.jsx', () => ({ default: () => <div>live view</div> }));

const shift = (days) => localDate(new Date(Date.now() + days * 864e5));
const sheet = (id, extra = {}) => ({ id, studentId: 's1', title: `Leht ${id}`, status: 'new', answers: {}, assignedAt: new Date(Date.now() - 20 * 864e5).toISOString(), ...extra });

function renderPanel(assignments) {
  const homeworkApi = {
    listSubmissionsByStudentIds: vi.fn().mockResolvedValue([]),
    listWorksheetAssignmentsByStudentIds: vi.fn().mockResolvedValue(assignments),
    openWorksheetNow: vi.fn().mockResolvedValue(undefined),
  };
  render(<MemoryRouter><StudentWorksPanel student={{ id: 's1', name: 'Mari Tamm' }} user={{ uid: 't1', roles: ['teacher'] }} homeworkApi={homeworkApi}
    privateWorksheetApi={{ listDraftsByStudent: vi.fn().mockResolvedValue([]) }} /></MemoryRouter>);
  return homeworkApi;
}

describe('„Ava kohe”: a sheet locked in the student\'s queue opens at once (owner 2026-12-25)', () => {
  it('the locked sheet\'s window offers „Ava kohe”, which opens it as a test', async () => {
    const api = renderPanel([sheet('a', { dueDate: shift(1) }), sheet('b', { dueDate: shift(2) }), sheet('c', { dueDate: shift(3) }), sheet('exam', { title: 'Proovieksam' })]);
    const open = await screen.findByRole('region', { name: 'Määratud, veel esitamata' });
    const row = within(open).getByRole('button', { name: /Proovieksam/ });
    expect(row).toHaveTextContent('Järjekorras');
    fireEvent.click(row);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('ootab õpilasel järjekorras');
    fireEvent.click(within(dialog).getByRole('button', { name: /Ava kohe/ }));
    await waitFor(() => expect(api.openWorksheetNow).toHaveBeenCalledWith('exam'));
    expect(await screen.findByText(/on õpilasel nüüd kohe avatud/)).toBeInTheDocument();
  });

  it('a sheet the student already sees has no „Ava kohe”', async () => {
    renderPanel([sheet('a', { dueDate: shift(1) })]);
    const open = await screen.findByRole('region', { name: 'Määratud, veel esitamata' });
    fireEvent.click(within(open).getByRole('button', { name: /Leht a/ }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).queryByRole('button', { name: /Ava kohe/ })).not.toBeInTheDocument();
  });
});
