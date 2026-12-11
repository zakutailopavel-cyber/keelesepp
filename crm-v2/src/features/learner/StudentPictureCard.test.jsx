// „Õpilase pilt” card — fictional learner only (public repo): no real names, invented numbers.
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';
import StudentPictureCard from './StudentPictureCard.jsx';
import { focusHomeworkSource } from './studentPictureCompose.js';
import { studentPicture } from './studentPicture.js';

const NOW = new Date('2026-12-09T12:00:00Z');
const B1 = { from: 'A2', to: 'B1', title: 'A2→B1' };

function recordings() {
  const recs = speechGrowthRecordings();
  recs.filter((r) => r.id.startsWith('kr')).slice(-5).forEach((r, i) => {
    r.studentId = 'stu-test';
    r.analysis = { ...r.analysis, errors: [
      { said: 'Õhtuti ma teen kodutööd', corrected: 'Õhtuti teen ma kodutööd', kind: 'sõnajärg', startMs: 1000 + i },
      { said: 'Ma elan Tallinn', corrected: 'Ma elan Tallinnas', kind: 'vorm', startMs: 2000 + i },
    ] };
    r.segments = [{ path: `lessons/${r.id}/student-0.webm`, track: 'student', startMs: 0 }];
  });
  return recs;
}

const journal = ['11-12', '11-15', '11-19', '11-22', '11-26', '12-01', '12-03'].map((d) => ({ date: `2026-${d}`, status: 'Toimunud' }));

describe('StudentPictureCard', () => {
  const recs = recordings();
  const picture = studentPicture({ recordings: recs, lessons: journal, assignments: [], practice: null, target: B1, now: NOW });

  it('shows the title with the first name, the level block, 5 criteria and „Järgmises tunnis”', () => {
    render(<StudentPictureCard picture={picture} studentName="Mari Tamm" recordings={recs} reviewService={{ audioUrl: vi.fn() }} />);
    expect(screen.getByRole('heading', { name: 'Õpilase pilt · Mari' })).toBeInTheDocument();
    expect(screen.getByText(/tundi · 120 päeva/)).toBeInTheDocument();
    expect(screen.getByText('Tase praegu')).toBeInTheDocument();
    expect(screen.getByText(/siht B1/)).toBeInTheDocument();
    for (const label of ['Rääkimine', 'Grammatika', 'Sõnavara', 'Kodutööd ja Harjuta', 'Kohalkäimine']) expect(screen.getByText(label)).toBeInTheDocument();
    // no sheets and no Harjuta account data → „vähe andmeid”
    expect(screen.getAllByText('vähe andmeid').length).toBeGreaterThan(0);
    const next = screen.getByRole('region', { name: 'Järgmises tunnis' });
    expect(within(next).getAllByRole('listitem').length).toBeGreaterThan(0);
    expect(within(next).getAllByRole('button', { name: /^Kuula/ }).length).toBeGreaterThan(0);
  });

  it('opens the basis of a criterion on tap', () => {
    render(<StudentPictureCard picture={picture} studentName="Mari Tamm" recordings={recs} />);
    const grammar = picture.criteria.find((c) => c.key === 'grammar');
    fireEvent.click(screen.getByRole('button', { name: /Grammatika/ }));
    expect(screen.getByText(grammar.basis)).toBeInTheDocument();
  });

  it('has no „Kuula” without the audio service, and offers „Koosta tund nendest”', () => {
    render(<StudentPictureCard picture={picture} studentName="Mari Tamm" recordings={recs} />);
    expect(screen.queryByRole('button', { name: /^Kuula/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Koosta tund nendest/ })).toBeInTheDocument();
  });

  it('marks the weakest criterion (≤ 2) and shows „esialgne” for a preliminary level', () => {
    const weak = { ...picture, level: { ...picture.level, confidence: 'esialgne' },
      criteria: picture.criteria.map((c) => (c.key === 'attendance' ? { ...c, score1to5: 1, basis: 'testi alus' } : { ...c, score1to5: 4 })) };
    const { container } = render(<StudentPictureCard picture={weak} studentName="Mari Tamm" recordings={recs} />);
    expect(screen.getByText('esialgne')).toBeInTheDocument();
    const weakRows = container.querySelectorAll('.opilase-pilt__crit.is-weak');
    expect(weakRows).toHaveLength(1);
    expect(weakRows[0]).toHaveTextContent('Kohalkäimine');
  });
});

describe('focusHomeworkSource', () => {
  it('takes only the shown topics’ errors and the newest analysed lesson', () => {
    const recs = recordings();
    const picture = studentPicture({ recordings: recs, target: B1, now: NOW });
    const source = focusHomeworkSource(recs, picture.nextFocus);
    expect(source.recording.studentId).toBe('stu-test');
    expect(source.analysis.errors.length).toBe(10);
    expect(source.analysis.focus[0].key).toBe(picture.nextFocus[0].key);
  });
  it('is null without topics or without a learner id', () => {
    expect(focusHomeworkSource([], [])).toBeNull();
    const recs = speechGrowthRecordings();
    expect(focusHomeworkSource(recs, [{ key: 'cases', count: 1 }])).toBeNull();
  });
});
