import { fireEvent, render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import KokkuvoteTab from './KokkuvoteTab.jsx';
import { courseSegments, evidenceLine, shortDate, trendOf } from './kokkuvoteView.js';
import { kokkuvoteFixture } from '../../test/kokkuvoteLab/fixture.js';

// fictional learner only (public repo)
const fx = kokkuvoteFixture();
const user = { uid: 't1', displayName: 'Õpetaja' };
const rowOf = (label) => screen.getAllByText(label).map((el) => el.closest('.kokkuvote-crit')).find(Boolean);

describe('KokkuvoteTab — full data (fictional learner)', () => {
  it('renders the verdict band, 8 criteria, mistakes, lessons and the course path', async () => {
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} user={user} isAdmin repository={fx.repository} now={fx.now} />);
    await screen.findByText('Suured kriteeriumid', {}, { timeout: 4000 });
    expect(screen.getByText('Järgmine samm')).toBeInTheDocument();
    expect(screen.getByText(/Viimase 30 päeva põhjal · \d+ tundi/)).toBeInTheDocument();
    expect(document.querySelectorAll('.kokkuvote-crit')).toHaveLength(8);
    expect(within(rowOf('Kohalkäimine')).getByText(/%$/)).toBeInTheDocument();
    expect(within(rowOf('Lugemine')).queryByText('andmeid pole')).toBeNull();
    // recurring mistakes with an example wrong → right and a count
    const errors = document.querySelectorAll('.kokkuvote-err');
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].textContent).toMatch(/→/);
    expect(errors[0].textContent).toMatch(/\d×/);
    // the last 4 lessons, newest first; the absence is tagged
    const lessons = document.querySelectorAll('.kokkuvote-les');
    expect(lessons).toHaveLength(4);
    expect(lessons[0].textContent).toMatch(/Rääkis palju/);
    expect(screen.getByText('puudus')).toBeInTheDocument();
    // course: 6 module segments, 2 done, the module check 78 % → grade
    expect(document.querySelectorAll('.kokkuvote-path i')).toHaveLength(6);
    expect(document.querySelectorAll('.kokkuvote-path i.is-done')).toHaveLength(2);
    expect(screen.getByText(/Kontroll 2: töö: 78%/)).toBeInTheDocument();
    // Korda Harjutas: forgotten words (no course items in this fixture)
    expect(screen.getByText('retsept')).toBeInTheDocument();
  });

  it('„Enne tundi” opens the short card; „Vanema aruanne” shows the text with a copy button, nothing is sent', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} user={user} isAdmin repository={fx.repository} now={fx.now} />);
    await screen.findByText('Suured kriteeriumid', {}, { timeout: 4000 });
    fireEvent.click(screen.getByRole('button', { name: /Enne tundi/ }));
    const before = screen.getByRole('dialog');
    expect(within(before).getByText('Kaks viga')).toBeInTheDocument();
    expect(within(before).getAllByRole('listitem').length).toBeGreaterThan(0);
    fireEvent.click(within(before).getByRole('button', { name: 'Sulge' }));
    fireEvent.click(screen.getByRole('button', { name: 'Vanema aruanne' }));
    const parent = screen.getByRole('dialog');
    const text = parent.querySelector('.kokkuvote-parent__text').textContent;
    expect(text).not.toMatch(/%|\d/);
    expect(within(parent).getByText(/Midagi ei saadeta automaatselt/)).toBeInTheDocument();
    fireEvent.click(within(parent).getByRole('button', { name: /Kopeeri tekst/ }));
    await within(parent).findByText('Kopeeritud.');
    expect(writeText).toHaveBeenCalledWith(text);
  });

  it('a teacher reads recordings as a teacher and only the works the card keeps', async () => {
    const recordings = vi.fn().mockResolvedValue([]);
    const assignments = vi.fn().mockResolvedValue([]);
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} user={user} isAdmin={false} keep={() => false}
      repository={fx.repository} homeworkApi={{ listWorksheetAssignmentsByStudentIds: assignments }} recordingApi={{ listForStudent: recordings }} now={fx.now} />);
    await screen.findByText('Suured kriteeriumid', {}, { timeout: 4000 });
    expect(recordings).toHaveBeenCalledWith({ studentId: 'demo', user, isAdmin: false });
    expect(assignments).toHaveBeenCalledWith(['demo']);
  });
});

describe('KokkuvoteTab — no data', () => {
  it('every criterion says „andmeid pole”, never 0 %', async () => {
    render(<KokkuvoteTab student={fx.student} lessons={[]} user={user} isAdmin repository={fx.emptyRepository} now={fx.now} />);
    await screen.findByText('Suured kriteeriumid', {}, { timeout: 4000 });
    expect(screen.getByText(/Andmeid on veel vähe: pärast 3 tundi/)).toBeInTheDocument();
    const rows = document.querySelectorAll('.kokkuvote-crit');
    expect(rows).toHaveLength(8);
    rows.forEach((row) => expect(row.textContent).toMatch(/andmeid pole/));
    expect(document.body.textContent).not.toMatch(/0%/);
    expect(document.querySelector('.kokkuvote-verdict__evidence')).toBeNull();
  });
});

describe('kokkuvoteView helpers', () => {
  it('trend, date and course segments', () => {
    expect(trendOf(6)).toEqual({ text: '▲ 6', tone: 'up' });
    expect(trendOf(-4)).toEqual({ text: '▼ 4', tone: 'down' });
    expect(trendOf(0)).toEqual({ text: '= 0', tone: 'same' });
    expect(trendOf(null).text).toBe('');
    expect(shortDate('2026-12-05')).toBe('05.12');
    expect(courseSegments({ noData: false, modulesTotal: 4, modulesDone: 1, currentModule: { key: 'm2' } })).toEqual(['done', 'current', '', '']);
    expect(courseSegments({ noData: true })).toEqual([]);
    expect(evidenceLine({ now: fx.now })).toBe('');
  });
});
