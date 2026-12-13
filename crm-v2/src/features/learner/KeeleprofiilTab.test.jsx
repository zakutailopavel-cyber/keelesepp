// Fictional learners only (the repository is public).
import { fireEvent, render, screen, within } from '@testing-library/react';
import KeeleprofiilTab from './KeeleprofiilTab.jsx';
import { fixtureB1, fixtureFew } from './keeleprofiilFixture.js';
import { skillDetailFixture } from './skillDetailFixture.js';

const NOW = Date.parse('2026-12-10T12:00:00Z');
const user = { uid: 't1', displayName: 'Õpetaja' };
const student = { id: 's1', name: 'Jaan Kask', subject: 'Eesti keel', level: 'B1', targetLevel: 'B2' };
const repo = (data) => ({ assignments: async () => data.assignments, recordings: async () => data.recordings, words: async () => data.words,
  presence: async () => ({ practice: data.practice }), curriculum: async () => [] });

describe('KeeleprofiilTab', () => {
  it('renders the overall level, Harno lines, four skills and the two base cards', async () => {
    render(<KeeleprofiilTab student={student} user={user} isAdmin repository={repo(fixtureB1(NOW))} now={NOW} />);
    expect(await screen.findByText('Neli osaoskust', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(document.querySelector('.kp-big').textContent).toMatch(/^B1 · \d+ %/);
    expect(screen.getByText(/^B1 eksam: kokku ~\d+ \/ 100/)).toBeInTheDocument();
    expect(screen.getByText('läbiks')).toBeInTheDocument();
    expect(screen.getByText('veel mitte')).toBeInTheDocument();
    expect(document.querySelectorAll('.kp-grid4 .kp-sk')).toHaveLength(4);
    expect(screen.getAllByText('alus, kaaluta')).toHaveLength(2);
    expect(screen.getByText('Mida veel ei tea')).toBeInTheDocument();
    expect(screen.getByText('Kuidas see on arvutatud')).toBeInTheDocument();
  });

  it('little data → „andmeid vähe”, no overall number', async () => {
    render(<KeeleprofiilTab student={student} user={user} isAdmin repository={repo(fixtureFew(NOW))} now={NOW} />);
    await screen.findByText('Neli osaoskust', {}, { timeout: 4000 });
    expect(document.querySelector('.kp-big').textContent).toBe('andmeid vähe');
    expect(screen.getByText(/Hinnanguks on vaja vähemalt kahte osaoskust/)).toBeInTheDocument();
  });

  it('the head line counts only Estonian; the course lessons are read only for a card with several subjects', async () => {
    let courses = 0;
    const counting = { ...repo(fixtureFew(NOW)), curriculum: async () => { courses += 1; return []; } };
    const lessons = [{ id: 'a', status: 'Toimunud', subject: 'Eesti keel' }, { id: 'b', status: 'Toimunud', subject: 'Inglise keel' }];
    const one = render(<KeeleprofiilTab student={student} lessons={[lessons[0]]} user={user} isAdmin repository={counting} now={NOW} />);
    await screen.findByText('Neli osaoskust', {}, { timeout: 4000 });
    expect(courses).toBe(0);
    one.unmount();
    const two = { ...student, subject: 'Inglise keel', level: 'C1', enrollments: [{ subject: 'Inglise keel', level: 'C1' }, { subject: 'Eesti keel', level: 'A2' }] };
    render(<KeeleprofiilTab student={two} lessons={lessons} user={user} isAdmin repository={counting} now={NOW} />);
    await screen.findByText('Neli osaoskust', {}, { timeout: 4000 });
    expect(courses).toBe(1);
    expect(screen.getByText(/^Eesti keel · kaardil A2 · 1 tund · 1 tööleht /)).toBeInTheDocument();
  });

  it('a card without Estonian says so and reads nothing', async () => {
    let read = 0;
    const counting = { ...repo(fixtureB1(NOW)), assignments: async () => { read += 1; return []; } };
    render(<KeeleprofiilTab student={{ ...student, subject: 'Matemaatika' }} user={user} repository={counting} now={NOW} />);
    expect(await screen.findByText(/Keeleprofiil on eesti keele jaoks/)).toBeInTheDocument();
    expect(read).toBe(0);
  });

  it('„Osaoskuse koond”: only with `detail` (admin + own teacher) a skill opens everything it rests on', async () => {
    const data = skillDetailFixture(NOW);
    const audio = { audioUrl: async () => 'blob:fictional' };
    const plain = render(<KeeleprofiilTab student={student} user={user} isAdmin repository={repo(data)} now={NOW} />);
    await screen.findByText('Neli osaoskust', {}, { timeout: 4000 });
    expect(screen.queryAllByRole('button', { name: /kõik, millel hinnang põhineb/ })).toHaveLength(0);
    plain.unmount();
    render(<KeeleprofiilTab student={student} user={user} isAdmin detail repository={{ ...repo(data), audio }} now={NOW} />);
    await screen.findByText('Neli osaoskust', {}, { timeout: 4000 });
    const cards = screen.getAllByRole('button', { name: 'Rääkimine: kõik, millel hinnang põhineb' });
    fireEvent.click(cards.at(-1));
    const dialog = await screen.findByRole('dialog', {}, { timeout: 4000 });
    expect(within(dialog).getByText('3 kõige püsivamat viga')).toBeInTheDocument();
    expect(within(dialog).getByText('Miks see tase')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('tab', { name: /^Vead \(27\)/ }));
    expect(within(dialog).getByText('Vigade analüüs teemade kaupa')).toBeInTheDocument();
    expect(dialog.querySelectorAll('.skd-err')).toHaveLength(20);
    expect(within(dialog).getAllByRole('button', { name: /^Kuula: / }).length).toBeGreaterThan(0);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Järgmised →' }));
    expect(dialog.querySelectorAll('.skd-err')).toHaveLength(7);
    fireEvent.click(within(dialog).getByRole('tab', { name: /^Head laused/ }));
    expect(within(dialog).getAllByText(/Kui ma olin väike/).length).toBeGreaterThan(0);
  });

  it('„Osaoskuse koond” of reading lists each sheet and, opened, each question', async () => {
    render(<KeeleprofiilTab student={student} user={user} isAdmin detail repository={repo(skillDetailFixture(NOW))} now={NOW} />);
    await screen.findByText('Neli osaoskust', {}, { timeout: 4000 });
    fireEvent.click(screen.getAllByRole('button', { name: 'Lugemine: kõik, millel hinnang põhineb' }).at(-1));
    const dialog = await screen.findByRole('dialog', {}, { timeout: 4000 });
    const rows = dialog.querySelectorAll('.skd-row-btn');
    expect(rows).toHaveLength(4);
    fireEvent.click(rows[rows.length - 1]);
    expect(dialog.querySelectorAll('.skd-qs li')).toHaveLength(10);
    expect(within(dialog).getAllByText(/Vastas: vale/).length).toBe(2);
  });
});
