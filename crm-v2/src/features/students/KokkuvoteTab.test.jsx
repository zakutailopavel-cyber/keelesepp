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
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} schedule={fx.schedule} user={user} isAdmin repository={fx.repository} now={fx.now} />);
    await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 });
    expect(screen.getByText(/Viimase 30 päeva põhjal · \d+ tundi/)).toBeInTheDocument();
    // „Õpilase aju”: five lamps, three next steps, „Mida veel ei tea”; the 8 rows open from a lamp
    expect(document.querySelectorAll('.brain-lamp')).toHaveLength(5);
    // 2 recorded lessons, 1–2 points for grammar: only one language lamp is firm → „Esialgne pilt” (B5); the next lesson
    // and the check stay (N4)
    expect(screen.getByText(/^Esialgne pilt: \d+ tundi/)).toBeInTheDocument();
    expect(screen.getByText('Järgmised sammud')).toBeInTheDocument();
    expect(screen.getAllByText(/^Järgmine tund · /).length).toBe(1);
    expect(screen.getByText('Mida veel ei tea')).toBeInTheDocument();
    expect(document.querySelectorAll('.kokkuvote-crit')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Kõik 8 kriteeriumi' }));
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
    expect(document.querySelector('.kokkuvote-review').textContent).toMatch(/retsept/);
  });

  it('„Järgmine tund” replaces „Enne tundi” on Profiil; „Vanema aruanne” shows the text with a copy button, nothing is sent', async () => {
    const writeText = vi.fn().mockResolvedValue();
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} user={user} isAdmin repository={fx.repository} now={fx.now} />);
    await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 });
    // owner OK 2026-12-18 (mockup 5): the goals and what to bring are on top; the old „Enne tundi” card is gone here
    expect(screen.getByRole('region', { name: 'Järgmine tund' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Enne tundi/ })).toBeNull();
    expect(screen.getByText(/^Rohkem: järgmised sammud/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Vanema aruanne' }));
    const parent = screen.getByRole('dialog');
    const text = parent.querySelector('.kokkuvote-parent__text').textContent;
    expect(text).not.toMatch(/%|\d/);
    expect(within(parent).getByText(/Midagi ei saadeta automaatselt/)).toBeInTheDocument();
    fireEvent.click(within(parent).getByRole('button', { name: /Kopeeri tekst/ }));
    await within(parent).findByText('Kopeeritud.');
    expect(writeText).toHaveBeenCalledWith(text);
  });

  it('„Kirjandi areng” (afterNext) sits right under „Järgmine tund”, before the level tiles', async () => {
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} user={user} isAdmin repository={fx.repository} now={fx.now}
      afterNext={<section aria-label="Kirjandi areng">essays</section>} />);
    await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 });
    const next = screen.getByRole('region', { name: 'Järgmine tund' });
    const essays = screen.getByRole('region', { name: 'Kirjandi areng' });
    expect(next.nextElementSibling).toBe(essays);
  });

  it('a teacher reads recordings as a teacher and only the works the card keeps', async () => {
    const recordings = vi.fn().mockResolvedValue([]);
    const assignments = vi.fn().mockResolvedValue([]);
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} user={user} isAdmin={false} keep={() => false}
      repository={fx.repository} homeworkApi={{ listWorksheetAssignmentsByStudentIds: assignments }} recordingApi={{ listForStudent: recordings }} now={fx.now} />);
    await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 });
    expect(recordings).toHaveBeenCalledWith({ studentId: 'demo', user, isAdmin: false });
    expect(assignments).toHaveBeenCalledWith(['demo']);
  });

  it('a teacher sees „Õpilase pilt” (owner 2026-12-11: admin + teacher) and the lamps without „Kõne tase” / „Kõne areng”', async () => {
    const { speechGrowthRecordings } = await import('../../test/kokkuvoteLab/speechGrowthFixture.js');
    const repository = { ...fx.repository, recordings: async () => speechGrowthRecordings({}) };
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} schedule={fx.schedule} user={user} isAdmin={false} repository={repository} now={fx.now} />);
    await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 });
    const picture = screen.getByRole('region', { name: 'Õpilase pilt' });
    expect(picture).toHaveTextContent(/Tase praegu/);
    // outside the card: the lamps keep the old rule (no speech level for a teacher)
    expect(document.body.textContent.replace(picture.textContent, '')).not.toMatch(/Kõne tase|A2\+ … B1|tempoga/);
    expect(screen.getByText(/^Esialgne pilt: .*Keeleoskuste kohta on mõõtmisi veel vähe/)).toBeInTheDocument();
  });

  it('an admin with 24 recorded lessons gets the 3 steps from the course and the calendar', async () => {
    const { speechGrowthRecordings } = await import('../../test/kokkuvoteLab/speechGrowthFixture.js');
    const repository = { ...fx.repository, recordings: async () => [...(await fx.repository.recordings()), ...speechGrowthRecordings({})] };
    render(<KokkuvoteTab student={fx.student} lessons={fx.lessons} schedule={fx.schedule} user={user} isAdmin repository={repository} now={fx.now} />);
    await screen.findByText('Järgmised 3 sammu', {}, { timeout: 4000 });
    expect(screen.getByText(/Järgmine tund · reede 11\.12/)).toBeInTheDocument();
    expect(screen.getByText('„Tervis 3”')).toBeInTheDocument();
    expect(screen.getByText(/^Kontroll · 2 tunni pärast \(≈ 18\.12\)/)).toBeInTheDocument();
  });
});

describe('KokkuvoteTab — no data', () => {
  it('every criterion says „andmeid pole”, never 0 %', async () => {
    render(<KokkuvoteTab student={fx.student} lessons={[]} user={user} isAdmin repository={fx.emptyRepository} now={fx.now} />);
    await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 });
    expect(screen.getByText(/^Esialgne pilt: 0 tundi, 0 töölehte, salvestusi pole\./)).toBeInTheDocument();
    expect(document.querySelectorAll('.brain-lamp.is-none')).toHaveLength(5);
    fireEvent.click(screen.getByRole('button', { name: 'Kõik 8 kriteeriumi' }));
    const rows = document.querySelectorAll('.kokkuvote-crit');
    expect(rows).toHaveLength(8);
    rows.forEach((row) => expect(row.textContent).toMatch(/andmeid pole/));
    [...document.querySelectorAll('.brain-lamp, .brain-miss li, .brain-hero')].forEach((el) => expect(el.textContent).not.toMatch(/\b0 ?%/));
    expect(document.querySelector('.kokkuvote-verdict__evidence')).toBeNull();
  });

  it('a new learner with little data gets the honest „esialgne pilt”', async () => {
    render(<KokkuvoteTab student={fx.newStudent} lessons={fx.newLessons} schedule={fx.schedule} user={user} isAdmin repository={fx.newRepository} now={fx.now} />);
    await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 });
    expect(screen.getByText('Esialgne pilt: 2 tundi, 1 tööleht, salvestusi pole. Kindla järelduse jaoks on vaja veel 3 tundi ja 2 töölehte.')).toBeInTheDocument();
    expect(screen.queryByText('Järgmised 3 sammu')).toBeNull();
    expect(screen.queryByText(/^Harjuta · /)).toBeNull();
    [...document.querySelectorAll('.brain-lamp, .brain-miss li, .brain-hero')].forEach((el) => expect(el.textContent).not.toMatch(/\b0 ?%/));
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

describe('KokkuvoteTab — a card with two subjects (B3, fictional learner)', () => {
  const two = { ...fx.student, enrollments: [{ subject: 'Eesti keel', level: 'A2', targetLevel: 'B1' }, { subject: 'Inglise keel', level: 'A2', targetLevel: 'B1' }] };
  const englishSheet = { id: 'en1', lessonId: 'en-a2-001', subject: 'Eesti keel', status: 'done', completedAt: new Date(fx.now - 2 * 864e5).toISOString(), title: 'Unit 1',
    score: { correct: 1, total: 10, pct: 10 }, errorLog: [{ blockLabel: 'negatives and questions', given: 'he not go', correct: "he doesn't go" }, { blockLabel: 'negatives and questions', given: 'she not like', correct: "she doesn't like" }] };
  const repository = { ...fx.repository, assignments: async () => [...(await fx.repository.assignments()), englishSheet] };

  it('„all” chosen → the main subject, said in a line; English sheet mistakes stay out', async () => {
    render(<KokkuvoteTab student={two} lessons={fx.lessons} schedule={fx.schedule} user={user} isAdmin repository={repository} now={fx.now} />);
    // Estonian → „Profiil” (owner OK 2026-12-16): the level and skill tiles on top, the rest folded under „Rohkem”
    await screen.findByText(/Vajuta osaoskusele/, {}, { timeout: 4000 });
    expect(screen.getByText(/^Kokkuvõte: Eesti keel\./)).toBeInTheDocument();
    expect(screen.queryByText(/negatives and questions/)).toBeNull();
    expect(screen.getByText(/^Rohkem: /)).toBeInTheDocument();
    for (const name of ['Kuulamine', 'Lugemine', 'Kirjutamine', 'Rääkimine', 'Grammatika', 'Sõnavara']) expect(screen.getByRole('button', { name: `${name}: ava kõik` })).toBeInTheDocument();
  });
  it('„Profiil”: a skill tile opens its page in place (✓ hästi, back to the tiles)', async () => {
    render(<KokkuvoteTab student={two} lessons={fx.lessons} schedule={fx.schedule} user={user} isAdmin repository={repository} now={fx.now} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Rääkimine: ava kõik' }, { timeout: 4000 }));
    expect(await screen.findByText('✓ Mis tuleb hästi välja', {}, { timeout: 4000 })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tagasi profiili' }));
    expect(await screen.findByText(/Vajuta osaoskusele/)).toBeInTheDocument();
  });
  it('Inglise keel chosen → its own sheet is in, Estonian sheets are out', async () => {
    render(<KokkuvoteTab student={two} lessons={[]} schedule={[]} subject="Inglise keel" user={user} isAdmin repository={repository} now={fx.now} />);
    expect((await screen.findAllByText(/negatives and questions/, {}, { timeout: 4000 })).length).toBeGreaterThan(0);
    expect(screen.queryByText(/^Kokkuvõte: /)).toBeNull();
    expect(screen.queryByText(/Osastav/)).toBeNull();
  });
});
