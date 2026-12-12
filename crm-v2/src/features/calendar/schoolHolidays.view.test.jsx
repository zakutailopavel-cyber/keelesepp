import { render, screen } from '@testing-library/react';
import LessonPanel from './LessonPanel.jsx';
import TimeGrid from './TimeGrid.jsx';

const week = (from) => Array.from({ length: 7 }, (_, index) => {
  const date = new Date(`${from}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + index);
  const iso = date.toISOString().slice(0, 10);
  return { key: iso, date: iso, title: iso.slice(-2), subtitle: 'E', today: '2026-12-12', isToday: false, items: [] };
});

describe('school holidays in the staff calendar (owner 2026-12-12)', () => {
  it('the week view shows the band from the first holiday day and hatches holiday columns', () => {
    const { container } = render(<TimeGrid columns={week('2026-12-21')} onOpen={() => {}} holidays />);
    const band = screen.getByRole('note');
    expect(band).toHaveTextContent('Koolivaheaeg · jõuluvaheaeg21.12 – 3.01 · koolides tunde pole');
    expect(band.style.gridColumn).toBe('2 / span 7');
    expect(container.querySelectorAll('.tg-col.is-holiday')).toHaveLength(7);
  });

  it('a holiday that starts mid-week: a short band over its own days only', () => {
    const { container } = render(<TimeGrid columns={week('2026-10-12')} onOpen={() => {}} holidays />);
    expect(screen.queryByRole('note')).toBeNull();
    expect(container.querySelectorAll('.tg-col.is-holiday')).toHaveLength(0);
    const { container: next } = render(<TimeGrid columns={[...week('2027-02-15').slice(5), ...week('2027-02-22').slice(0, 5)]} onOpen={() => {}} holidays />);
    const band = next.querySelector('.tg-holiday');
    expect(band.style.gridColumn).toBe('4 / span 5');
    expect(band).toHaveTextContent('Koolivaheaeg · talvevaheaeg');
  });

  it('the summer gets the band but no hatching', () => {
    const { container } = render(<TimeGrid columns={week('2027-07-05')} onOpen={() => {}} holidays />);
    expect(screen.getByRole('note')).toHaveTextContent('suvevaheaeg');
    expect(container.querySelectorAll('.tg-col.is-holiday')).toHaveLength(0);
  });

  it('nothing without the holidays switch (other grids: planner, teacher week)', () => {
    const { container } = render(<TimeGrid columns={week('2026-12-21')} onOpen={() => {}} />);
    expect(screen.queryByRole('note')).toBeNull();
    expect(container.querySelectorAll('.tg-col.is-holiday')).toHaveLength(0);
  });

  it('the lesson panel asks to check with the family for a planned lesson in the holidays', () => {
    render(<LessonPanel item={{ id: 's', studentId: 'p', studentName: 'Mari Tamm', status: 'Planeeritud', occurrenceDate: '2026-12-25', time: '17:00' }} />);
    expect(screen.getByText('🎄 Koolivaheaeg')).toBeInTheDocument();
    expect(screen.getByText(/uuri perelt, kas tund toimub/)).toBeInTheDocument();
  });

  it('no holiday tag outside the holidays or on a lesson already marked', () => {
    const { unmount } = render(<LessonPanel item={{ id: 's', studentId: 'p', studentName: 'Mari Tamm', status: 'Planeeritud', occurrenceDate: '2026-12-18', time: '17:00' }} />);
    expect(screen.queryByText(/Koolivaheaeg/)).toBeNull();
    unmount();
    render(<LessonPanel item={{ id: 's', studentId: 'p', studentName: 'Mari Tamm', status: 'Toimunud', lessonRecordId: 'r1', record: { status: 'Toimunud' }, occurrenceDate: '2026-12-22', time: '17:00' }} />);
    expect(screen.queryByText(/Koolivaheaeg/)).toBeNull();
  });
});
