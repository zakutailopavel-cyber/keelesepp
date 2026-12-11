import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { localDate } from '../../utils/localDate.js';
import StudentWorksPanel from './StudentWorksPanel.jsx';

const shift = (days) => localDate(new Date(Date.now() + days * 864e5));
const sheet = (id, extra = {}) => ({ id, studentId: 's1', title: `Leht ${id}`, status: 'new', answers: {}, assignedAt: new Date(Date.now() - 20 * 864e5).toISOString(), ...extra });

function renderPanel(assignments, extra = {}) {
  const homeworkApi = {
    listSubmissionsByStudentIds: vi.fn().mockResolvedValue([]),
    listWorksheetAssignmentsByStudentIds: vi.fn().mockResolvedValue(assignments),
    setWorksheetDueDate: vi.fn().mockResolvedValue(undefined),
    ...extra,
  };
  render(<MemoryRouter><StudentWorksPanel student={{ id: 's1', name: 'Mari Tamm' }} user={{ uid: 't1', roles: ['teacher'] }} homeworkApi={homeworkApi}
    privateWorksheetApi={{ listDraftsByStudent: vi.fn().mockResolvedValue([]) }} /></MemoryRouter>);
  return homeworkApi;
}

describe('„Tööd”: the student\'s queue for the teacher (owner 2026-12-11)', () => {
  it('a sheet missed by more than a week stands under „Vahele jäänud”; „Määra uuesti” changes only the deadline', async () => {
    const api = renderPanel([
      sheet('a', { dueDate: shift(1) }), sheet('b', { dueDate: shift(2) }), sheet('c', { dueDate: shift(3) }), sheet('d', { dueDate: shift(4) }),
      sheet('gone', { dueDate: shift(-10), title: 'Vana leht' }),
    ]);
    const missed = await screen.findByRole('region', { name: 'Vahele jäänud' });
    expect(within(missed).getByRole('heading', { name: 'Vahele jäänud (1)' })).toBeInTheDocument();
    expect(missed).toHaveTextContent('Vana leht');
    expect(missed).toHaveTextContent('10 p möödas');
    expect(missed).toHaveTextContent('kuni 3 lehte');
    // the open list holds the rest; the fourth waits locked in the student's queue
    const open = screen.getByRole('region', { name: 'Määratud, veel esitamata' });
    expect(within(open).getAllByRole('button')).toHaveLength(4);
    expect(within(open).getAllByText('Järjekorras')).toHaveLength(1);
    expect(open).not.toHaveTextContent('Vana leht');

    fireEvent.click(within(missed).getByRole('button', { name: 'Määra uuesti' }));
    expect(within(missed).getByLabelText('Uus tähtaeg')).toHaveValue(shift(7));
    fireEvent.click(within(missed).getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(api.setWorksheetDueDate).toHaveBeenCalledWith('gone', shift(7)));
    expect(await screen.findByText(/on uuesti määratud/)).toBeInTheDocument();
  });

  it('nothing missed: no block', async () => {
    renderPanel([sheet('a', { dueDate: shift(1) })]);
    await screen.findByRole('region', { name: 'Määratud, veel esitamata' });
    expect(screen.queryByRole('region', { name: 'Vahele jäänud' })).not.toBeInTheDocument();
  });
});
