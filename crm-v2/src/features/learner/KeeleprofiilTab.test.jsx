// Fictional learners only (the repository is public).
import { render, screen } from '@testing-library/react';
import KeeleprofiilTab from './KeeleprofiilTab.jsx';
import { fixtureB1, fixtureFew } from './keeleprofiilFixture.js';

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

  it('a card without Estonian says so and reads nothing', async () => {
    let read = 0;
    const counting = { ...repo(fixtureB1(NOW)), assignments: async () => { read += 1; return []; } };
    render(<KeeleprofiilTab student={{ ...student, subject: 'Matemaatika' }} user={user} repository={counting} now={NOW} />);
    expect(await screen.findByText(/Keeleprofiil on eesti keele jaoks/)).toBeInTheDocument();
    expect(read).toBe(0);
  });
});
