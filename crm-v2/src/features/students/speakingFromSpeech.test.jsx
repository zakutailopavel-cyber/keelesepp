// Fictional profiles and learner only (the repository is public).
import { fireEvent, render, screen, within } from '@testing-library/react';
import KokkuvoteTab from './KokkuvoteTab.jsx';
import { speakingFromSpeech } from './kokkuvoteView.js';
import { kokkuvoteFixture } from '../../test/kokkuvoteLab/fixture.js';

const NOW = Date.parse('2026-12-09T12:00:00Z');
const day = (n) => new Date(NOW - n * 864e5).toISOString();
// a version-2 profile on the B1 boundary of every measure (score 3 → step „B1”), changed by `over`
const prof = (over = {}) => ({ version: 2, words: 400, sentenceLength: { avg: 7 }, subordinate: { share: 18 }, caseKinds: 8, tenseKinds: 3,
  errorsPer100: 6, vocabulary: { aboveA1: 35 }, ...over });
const rec = (id, daysAgo, profile) => ({ id, startedAt: day(daysAgo), analysis: { profile } });
const crit = (speaking = { key: 'speaking', label: 'Rääkimine', pct: null, trend: null, noData: true, basis: '' }) => [
  { key: 'reading', label: 'Lugemine', pct: 70, trend: 2, noData: false, basis: '' }, speaking];
const speakingOf = (rows) => rows.find((c) => c.key === 'speaking');

// 6 lessons, 2400 words → „keskmine”; the older ones lower (A2) so the step rises within 30 days
const middle = [
  rec('a', 50, prof({ errorsPer100: 10, sentenceLength: { avg: 5 } })), rec('b', 45, prof({ errorsPer100: 10, sentenceLength: { avg: 5 } })),
  rec('c', 40, prof({ errorsPer100: 10, sentenceLength: { avg: 5 } })),
  rec('d', 6, prof()), rec('e', 4, prof()), rec('f', 2, prof()),
];

describe('speakingFromSpeech', () => {
  it('no speaking data on the sheets + a „keskmine” level → the level „tundide salvestustest” with a step trend', () => {
    const s = speakingOf(speakingFromSpeech(crit(), middle, NOW)).speech;
    expect(s.note).toBe('tundide salvestustest');
    expect(s.text).toMatch(/^(A2|B1)/);
    expect(s.trend).toBeGreaterThan(0);
    expect(s.basis).toMatch(/usaldus keskmine/);
  });

  it('fewer than 5 lessons → the level marked „esialgne”; no level 30 days ago → no trend', () => {
    const s = speakingOf(speakingFromSpeech(crit(), [rec('a', 3, prof()), rec('b', 1, prof())], NOW)).speech;
    expect(s.note).toBe('esialgne');
    expect(s.text).toBe('B1');
    expect(s.trend).toBeNull();
  });

  it('keeps the criteria as they are: sheet data present, no recordings, or no v2 lesson that counts', () => {
    const measured = crit({ key: 'speaking', label: 'Rääkimine', pct: 64, trend: 0, noData: false, basis: '' });
    expect(speakingFromSpeech(measured, middle, NOW)).toBe(measured);
    const empty = crit();
    expect(speakingFromSpeech(empty, [], NOW)).toBe(empty);
    expect(speakingFromSpeech(empty, [rec('x', 1, { ...prof(), version: 1 })], NOW)).toBe(empty);
  });
});

describe('KokkuvoteTab — „Rääkimine” from the recordings', () => {
  const fx = kokkuvoteFixture();
  const user = { uid: 't1', displayName: 'Õpetaja' };
  const repository = { ...fx.emptyRepository, recordings: async () => middle };
  const rowOf = () => screen.getAllByText('Rääkimine').map((el) => el.closest('.kokkuvote-crit')).find(Boolean);
  // the 8 rows open under the five lamps („Õpilase aju”)
  const openRows = async () => { await screen.findByText('Viis suurt kriteeriumi', {}, { timeout: 4000 }); fireEvent.click(screen.getByRole('button', { name: 'Kõik 8 kriteeriumi' })); };

  it('an admin sees the level in the same row', async () => {
    render(<KokkuvoteTab student={fx.student} lessons={[]} user={user} isAdmin repository={repository} now={NOW} />);
    await openRows();
    const row = rowOf();
    expect(within(row).queryByText('andmeid pole')).toBeNull();
    expect(row.textContent).toMatch(/tundide salvestustest/);
    expect(row.querySelector('.kokkuvote-crit__trend').textContent).toMatch(/▲/);
    // the Rääkimine lamp shows the same speech level
    expect(document.querySelector('.brain-lamp').textContent).toMatch(/Kõne tase v2/);
  });

  it('a teacher sees the row as before', async () => {
    render(<KokkuvoteTab student={fx.student} lessons={[]} user={user} isAdmin={false} repository={repository} now={NOW} />);
    await openRows();
    expect(within(rowOf()).getByText('andmeid pole')).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/tundide salvestustest|Kõne tase/);
  });
});
