import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { lightOf, measurementId, measurementRecord, normalizeMeasurement, normalizeSignal, signalOf, subjectKey } from '../../services/firebase/levelMeasurements.js';
import CourseGrowthCard from './CourseGrowthCard.jsx';
import LearnerGrowthCard from './LearnerGrowthCard.jsx';
import LevelMeasureCard from './LevelMeasureCard.jsx';
import { courseGrowth, curvePoints, learnerPhrase, measurementSlots, rubricMarks } from './levelMeasurement.js';

const m = (point, scores, extra = {}) => normalizeMeasurement(`s1__eesti-keel__${point}`, { studentId: 's1', subject: 'Eesti keel', level: 'B1', point, date: { algus: '2026-10-05', keskel: '2026-11-23', lopp: '2027-02-10' }[point], scores, by: 't1', at: '2026-11-23T10:00:00.000Z', ...extra });
const user = { uid: 't1', displayName: 'Jelena' };

describe('the data: points, colours, ids', () => {
  it('keeps the subject readable in the id and one document per point', () => {
    expect(subjectKey('Eesti keel')).toBe('eesti-keel');
    expect(subjectKey('Inglise Keel')).toBe('inglise-keel');
    expect(subjectKey('Õigekiri')).toBe('oigekiri');
    expect(measurementId('s1', 'Eesti keel', 'keskel')).toBe('s1__eesti-keel__keskel');
  });

  it('checks „Hinda” before saving', () => {
    const ok = { studentId: 's1', subject: 'Eesti keel', level: 'B1', point: 'algus', date: '2026-10-05', scores: [3, 2, 2, 2] };
    expect(measurementRecord(ok, user, 'T')).toEqual({ ...ok, by: 't1', byName: 'Jelena', at: 'T' });
    expect(() => measurementRecord({ ...ok, scores: [3, 2, null, 2] }, user)).toThrow('neli hinnet');
    expect(() => measurementRecord({ ...ok, scores: [6, 2, 2, 2] }, user)).toThrow('neli hinnet');
    expect(() => measurementRecord({ ...ok, point: 'vahel' }, user)).toThrow('algus, keskel või lõpp');
    expect(() => measurementRecord({ ...ok, level: '' }, user)).toThrow('tase');
  });

  it('sums kiri and kõne and gives the colour by the share of 20 (< 50 % / 50–69 % / ≥ 70 %)', () => {
    expect(m('algus', [3, 2, 2, 2])).toMatchObject({ total: 9, kiri: 5, kone: 4 });
    expect(m('algus', [3, 2, null, 2]).total).toBeNull();
    expect([0, 9, 10, 13, 14, 20].map(lightOf)).toEqual(['r', 'r', 'y', 'y', 'g', 'g']);
  });

  it("the learner's copy has colours and months only — no number of points", () => {
    const signal = signalOf([m('algus', [3, 2, 2, 2]), m('keskel', [4, 3, 3, 3])], 's1', 'Eesti keel');
    expect(signal).toEqual({ studentId: 's1', subject: 'Eesti keel', lights: 'ry-', months: '2026-10,2026-11,' });
    expect(JSON.stringify(signal)).not.toMatch(/\b(9|13)\b/);
    expect(normalizeSignal('x', signal).points).toEqual([{ point: 'algus', light: 'r', month: '2026-10' }, { point: 'keskel', light: 'y', month: '2026-11' }, { point: 'lopp', light: '', month: '' }]);
  });
});

describe('the computations', () => {
  it('shows each slot with its change from the one before', () => {
    const slots = measurementSlots([m('algus', [3, 2, 2, 2]), m('keskel', [4, 3, 3, 3])], 'Eesti keel');
    expect(slots.map((slot) => [slot.point, slot.item?.total ?? null, slot.change])).toEqual([['algus', 9, null], ['keskel', 13, 4], ['lopp', null, null]]);
  });

  it('takes only the fully scored exam rubrics from the learner sheets', () => {
    const sheet = (id, answers, extra = {}) => ({ id, title: 'KT 2 · Kasuta', reviewedAt: '2026-10-20T10:00:00.000Z', answers, worksheetDoc: { blocks: [{ id: 'r1', type: 'examrubric', data: { criteria: [{ max: 3 }, { max: 3 }, { max: 2 }] } }, { id: 'g', type: 'gaps', data: {} }] }, ...extra });
    const marks = rubricMarks([sheet('a', { 'r1:0': 2, 'r1:1': 3, 'r1:2': 1 }), sheet('b', { 'r1:0': 2 }), { id: 'c', worksheetDoc: { blocks: [] } }]);
    expect(marks).toEqual([{ id: 'a', date: '2026-10-20', percent: 75, label: 'KT 2', kind: 'rubric', subject: '' }]);
    const points = curvePoints([m('algus', [3, 2, 2, 2]), m('keskel', [4, 3, 3, 3])], marks);
    expect(points.map((p) => [p.label, p.percent])).toEqual([['algus', 45], ['KT 2', 75], ['keskel', 65]]);
  });

  it('the points saved in the check window (rubricScores) win over the sheet answers', () => {
    const doc = { blocks: [{ id: 'r1', type: 'examrubric', data: { criteria: [{ max: 5 }, { max: 5 }] } }] };
    const marks = rubricMarks([{ id: 'a', title: 'Eksam', reviewedAt: '2026-12-20T10:00:00.000Z', answers: { 'r1:0': 1 }, rubricScores: { r1: [4, 3] }, worksheetDoc: doc }, { id: 'b', title: 'Eksam', reviewedAt: '2026-12-21T10:00:00.000Z', answers: { 'r1:0': 5, 'r1:1': 5 }, rubricScores: { r1: [4, null] }, worksheetDoc: doc }]);
    expect(marks.map((mark) => [mark.id, mark.percent])).toEqual([['a', 70]]);
  });

  it('„Kas kursus õpetab?”: learners, averages and growth per course', () => {
    const rows = courseGrowth([
      m('algus', [2, 2, 2, 2]), m('keskel', [3, 3, 3, 3]),
      normalizeMeasurement('s2a', { studentId: 's2', subject: 'Eesti keel', level: 'B1', point: 'algus', date: '2026-10-01', scores: [3, 3, 2, 2] }),
      normalizeMeasurement('s3a', { studentId: 's3', subject: 'Eesti keel', level: 'A2', point: 'algus', date: '2026-10-01', scores: [1, 1, 2, 2] }),
    ]);
    expect(rows[0]).toMatchObject({ course: 'Eesti keel B1', measured: 2, algus: 9, keskel: 12, lopp: null, growth: 4, grown: 1 });
    expect(rows[1]).toMatchObject({ course: 'Eesti keel A2', measured: 1, growth: null });
  });

  it("speaks to the learner from the colours", () => {
    expect(learnerPhrase([{ light: 'y', month: '2026-10' }, { light: 'g', month: '2026-11' }, { light: '' }])).toBe('Kirjutad ja räägid paremini kui oktoobris.');
    expect(learnerPhrase([{ light: 'y', month: '2026-10' }])).toMatch(/Esimene mõõt/);
    expect(learnerPhrase([{ light: 'g', month: '2026-10' }, { light: 'y', month: '2026-11' }])).toMatch(/raskemini/);
    expect(learnerPhrase([{ light: '' }])).toBe('');
  });
});

describe('the screens', () => {
  it('the card shows the measurements, the change and an empty „Hinda”; „Hinda” saves the four points at once', async () => {
    const saved = [];
    const service = {
      listForStudent: vi.fn(async () => [m('algus', [3, 2, 2, 2]), m('keskel', [4, 3, 3, 3])]),
      save: vi.fn(async (input, who, known) => { saved.push({ input, who, known }); return m(input.point, input.scores); }),
    };
    render(<LevelMeasureCard student={{ id: 's1', name: 'Polina', targetLevel: 'B1' }} user={user} subjects={['Eesti keel']} service={service} loadSheets={async () => []} />);
    expect(await screen.findByText('Tasememõõt')).toBeInTheDocument();
    await screen.findByRole('button', { name: /Algus 05\.10: 9 \/ 20/ });
    expect(screen.getByRole('button', { name: /Keskel 23\.11: 13 \/ 20/ })).toBeInTheDocument();
    expect(screen.getByText('+4')).toBeInTheDocument();
    expect(screen.getByText(/kiri 7 · kõne 6/)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Tasememõõdu kõver/ })).toBeInTheDocument();
    expect(screen.getByText(/Harno lävi ≈ 12 \/ 20/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hinda: Lõpp' }));
    const dialog = await screen.findByRole('dialog', { name: 'Hinda tasememõõtu' });
    expect(within(dialog).getByRole('button', { name: 'Salvesta' })).toBeDisabled();
    fireEvent.click(within(dialog).getAllByRole('button', { name: 'näidis' })[0]);
    expect(within(dialog).getByRole('note')).toHaveTextContent('Näidised tulekul');
    [['Kiri · sisu', 4], ['Kiri · keel', 4], ['Kõne · sisu', 3], ['Kõne · keel', 4]].forEach(([label, value]) => fireEvent.click(within(dialog).getByRole('button', { name: `${label}: ${value}` })));
    expect(within(dialog).getByText(/15 \/ 20/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(service.save).toHaveBeenCalledTimes(1));
    expect(saved[0].input).toMatchObject({ studentId: 's1', subject: 'Eesti keel', point: 'lopp', level: 'B1', scores: [4, 4, 3, 4] });
    expect(saved[0].known).toHaveLength(2);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('a saved measurement opens for correction with its points', async () => {
    const service = { listForStudent: async () => [m('algus', [3, 2, 2, 2])], save: vi.fn() };
    render(<LevelMeasureCard student={{ id: 's1' }} user={user} subjects={['Eesti keel']} service={service} loadSheets={async () => []} />);
    fireEvent.click(await screen.findByRole('button', { name: /Algus 05\.10: 9 \/ 20/ }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('button', { name: 'Kiri · sisu: 3' })).toHaveAttribute('aria-pressed', 'true');
    expect(within(dialog).getByRole('button', { name: 'Salvesta' })).toBeEnabled();
  });

  it('„Sinu areng” shows colours and a sentence, never the points', async () => {
    const service = { listSignals: async () => [normalizeSignal('s1__eesti-keel', { studentId: 's1', subject: 'Eesti keel', lights: 'yg-', months: '2026-10,2026-11,' })] };
    const { container } = render(<LearnerGrowthCard studentIds={['s1']} service={service} />);
    expect(await screen.findByText('Sinu areng')).toBeInTheDocument();
    expect(screen.getByText('Kirjutad ja räägid paremini kui oktoobris.')).toBeInTheDocument();
    expect(screen.getByLabelText('okt: kollane')).toBeInTheDocument();
    expect(screen.getByLabelText('nov: roheline')).toBeInTheDocument();
    expect(screen.getByLabelText('Lõpp: veel ees')).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\d/);
  });

  it('„Sinu areng” stays away before the first measurement', async () => {
    const service = { listSignals: vi.fn(async () => []) };
    const { container } = render(<LearnerGrowthCard studentIds={['s1']} service={service} />);
    await waitFor(() => expect(service.listSignals).toHaveBeenCalled());
    expect(container).toBeEmptyDOMElement();
  });

  it('„Kas kursus õpetab?” lists the courses with the averages and the growth', async () => {
    const service = { listAll: async () => [m('algus', [2, 2, 2, 2]), m('keskel', [3, 3, 3, 3])] };
    render(<CourseGrowthCard service={service} />);
    const row = (await screen.findByRole('rowheader', { name: 'Eesti keel B1' })).closest('tr');
    expect(within(row).getAllByRole('cell').map((cell) => cell.textContent)).toEqual(['1', '8', '12', '—', '+4 (1)']);
  });
});
