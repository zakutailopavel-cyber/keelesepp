import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import ChangeRequestsPanel from './ChangeRequestsPanel.jsx';

describe('change requests in the calendar', () => {
  it('confirms a proposed time or declines with a note', () => {
    const onAccept = vi.fn();
    const onDecline = vi.fn();
    const request = { id: 'r1', studentName: 'Полина', occurrenceDate: '2026-10-13', occurrenceTime: '16:00', reason: 'kunstikool', late: true, proposals: [{ date: '2026-10-16', time: '15:00' }] };
    render(<ChangeRequestsPanel requests={[request]} onAccept={onAccept} onDecline={onDecline} />);
    expect(screen.getByText('vähem kui 24 h')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Kinnita/ }));
    expect(onAccept).toHaveBeenCalledWith(request, { date: '2026-10-16', time: '15:00' });
    fireEvent.change(screen.getByLabelText('Vastus õpilasele'), { target: { value: 'Sel nädalal ei saa' } });
    fireEvent.click(screen.getByRole('button', { name: 'Keeldu' }));
    expect(onDecline).toHaveBeenCalledWith(request, 'Sel nädalal ei saa');
  });

  const absence = (createdAt) => ({ id: 'r2', studentName: 'Õpilane A', occurrenceDate: '2027-01-12', occurrenceTime: '16:00', proposals: [], other: '', reason: 'haige', createdAt: new Date(createdAt).toISOString() });

  it('a notice in time: „Märgi puudumine”, hours before shown, no late badge', () => {
    const onAbsent = vi.fn();
    const request = absence('2027-01-10T16:00:00');
    render(<ChangeRequestsPanel requests={[request]} onAccept={vi.fn()} onDecline={vi.fn()} onAbsent={onAbsent} canWaive />);
    expect(screen.queryByText('vähem kui 24 h')).not.toBeInTheDocument();
    expect(screen.getByText(/teatas 48 h enne/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Erand/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Märgi puudumine' }));
    expect(onAbsent).toHaveBeenCalledWith(request);
  });

  it('a late notice: charged by default; the admin waives only with a reason', () => {
    const onAbsent = vi.fn();
    const request = absence('2027-01-12T13:00:00');
    render(<ChangeRequestsPanel requests={[request]} onAccept={vi.fn()} onDecline={vi.fn()} onAbsent={onAbsent} canWaive />);
    expect(screen.getByText('vähem kui 24 h')).toBeInTheDocument();
    expect(screen.getByText(/teatas 3 h enne/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Erand: ei arvesta tasu' }));
    const confirm = screen.getByRole('button', { name: 'Märgi puudumine · ei arvesta' });
    expect(confirm).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Erandi põhjus'), { target: { value: 'haiglas' } });
    fireEvent.click(confirm);
    expect(onAbsent).toHaveBeenCalledWith(request, { waive: true, reason: 'haiglas' });
    fireEvent.click(screen.getByRole('button', { name: 'Märgi puudumine · tund arvestatakse' }));
    expect(onAbsent).toHaveBeenLastCalledWith(request);
  });

  it('a teacher sees no waiver, only the hint', () => {
    render(<ChangeRequestsPanel requests={[absence('2027-01-12T13:00:00')]} onAccept={vi.fn()} onDecline={vi.fn()} onAbsent={vi.fn()} />);
    expect(screen.queryByRole('button', { name: /Erand/ })).not.toBeInTheDocument();
    expect(screen.getByText(/Erandi saab teha administraator/)).toBeInTheDocument();
  });

  it('is hidden without requests', () => {
    const { container } = render(<ChangeRequestsPanel requests={[]} onAccept={vi.fn()} onDecline={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
