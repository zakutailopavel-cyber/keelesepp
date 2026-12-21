import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import EssayEntryForm from './EssayEntryForm.jsx';
import EssayGrowthBlock from './EssayGrowthBlock.jsx';
import EssayGrowthCard from './EssayGrowthCard.jsx';
import ParentEssayCard from './ParentEssayCard.jsx';
import { DEMO_LESSONS, DEMO_OBSERVATIONS, DEMO_RESULTS, DEMO_STUDENT } from './essayDemo.js';
import { essayGrowthView } from './essayGrowthView.js';

const observationsApi = { subscribeForStudent: (_id, onData) => { onData(DEMO_OBSERVATIONS); return () => {}; } };
const serviceWith = (items = DEMO_RESULTS) => ({
  listForStudent: vi.fn(async () => items), listReleased: vi.fn(async () => items.filter((r) => r.released)),
  add: vi.fn(async () => 'new'), update: vi.fn(async () => {}), release: vi.fn(async () => {}), hide: vi.fn(async () => {}),
});

describe('EssayGrowthCard', () => {
  it('renders the mockup: tiles, chart, criteria table, goals and the note; Russian only when asked', () => {
    const { rerender } = render(<EssayGrowthCard view={essayGrowthView(DEMO_RESULTS)} goals={DEMO_RESULTS[3].goals.map((g, i) => ({ ...g, id: String(i) }))} />);
    expect(screen.getByText('18 / 40', { selector: 'b' })).toBeTruthy();
    expect(screen.getByText('Põhikooli lõpueksam · 28.04.2027')).toBeTruthy();
    expect(screen.getByRole('img', { name: /09\.09 27, 21\.10 24, 15\.11 14, 16\.12 11/ })).toBeTruthy();
    expect(screen.getByText('vigade arv (11)')).toBeTruthy();
    expect(screen.getByText('Oskab')).toBeTruthy();
    expect(screen.getAllByText('Harjutab')).toHaveLength(2);
    expect(screen.getByText(/Vigu on poole vähem/)).toBeTruthy();
    expect(screen.queryByText('как растёт сочинение')).toBeNull();
    rerender(<EssayGrowthCard view={essayGrowthView(DEMO_RESULTS)} ru />);
    expect(screen.getByText('как растёт сочинение')).toBeTruthy();
    expect(screen.getByText('ошибок · было 27')).toBeTruthy();
  });
});

describe('EssayEntryForm', () => {
  it('computes spelling points and the total while typing; saves a rules-shaped record', async () => {
    const onSave = vi.fn(async () => {});
    render(<EssayEntryForm student={DEMO_STUDENT} grade="9" lessons={DEMO_LESSONS} user={{ uid: 't1' }} onSave={onSave} onClose={() => {}} now={Date.parse('2026-12-16T12:00:00Z')} />);
    fireEvent.change(screen.getByLabelText('Kirjandi pealkiri'), { target: { value: 'Kas internet aitab mul õppida?' } });
    fireEvent.change(screen.getByLabelText('Sõnu'), { target: { value: '214' } });
    fireEvent.change(screen.getByLabelText('Õigekirjavigu'), { target: { value: '11' } });
    fireEvent.change(screen.getByLabelText(/^Sisu/), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText(/^Sõnavara ja stiil/), { target: { value: '3' } });
    fireEvent.change(screen.getByLabelText(/^Ülesehitus/), { target: { value: '2' } });
    expect(screen.getByText(/Õigekiri 3 p \(11 viga\)/)).toBeTruthy();
    expect(screen.getByText('18 / 40')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(onSave.mock.calls[0][0]).toMatchObject({ studentId: 'demo-ek9', lessonId: 'l4', date: '2026-12-16', total: 18, released: false, createdByUid: 't1' });
  });
  it('under 150 words the total is 0', () => {
    render(<EssayEntryForm inline student={DEMO_STUDENT} lessons={DEMO_LESSONS} onSave={() => {}} onClose={() => {}} />);
    fireEvent.change(screen.getByLabelText('Sõnu'), { target: { value: '120' } });
    fireEvent.change(screen.getByLabelText(/^Sisu/), { target: { value: '20' } });
    expect(screen.getByText('0 / 40')).toBeTruthy();
    expect(screen.getByText(/alla 150 sõna = 0/)).toBeTruthy();
  });
  it('12. klass shows the four 0–5 criteria and /60', () => {
    render(<EssayEntryForm inline student={DEMO_STUDENT} grade="12" lessons={DEMO_LESSONS} onSave={() => {}} onClose={() => {}} />);
    expect(screen.getByLabelText(/Keeleline õigsus \(0–5 × 4\)/)).toBeTruthy();
    expect(screen.getByText('0 / 60')).toBeTruthy();
  });
});

describe('EssayGrowthBlock (staff)', () => {
  it('nothing for a learner of Estonian as a second language', () => {
    const { container } = render(<EssayGrowthBlock student={{ id: 'x', subject: 'Eesti keel', level: 'B1' }} service={serviceWith()} observationsApi={observationsApi} />);
    expect(container.innerHTML).toBe('');
  });
  it('a teacher sees all essays and goals, but no release button', async () => {
    render(<EssayGrowthBlock student={DEMO_STUDENT} lessons={DEMO_LESSONS} service={serviceWith()} observationsApi={observationsApi} />);
    expect(await screen.findByText('18 / 40', { selector: 'b' })).toBeTruthy();
    expect(screen.getByText('Iga mõte: väide → selgitus → näide')).toBeTruthy();
    expect(screen.getByText('ainult õpetajad')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Näita perele/ })).toBeNull();
  });
  it('the admin releases the hidden essays with the goals snapshot on the newest', async () => {
    const service = serviceWith();
    render(<EssayGrowthBlock student={DEMO_STUDENT} lessons={DEMO_LESSONS} service={service} observationsApi={observationsApi} isAdmin />);
    fireEvent.click(await screen.findByRole('button', { name: 'Näita perele (1)' }));
    await waitFor(() => expect(service.release).toHaveBeenCalled());
    const [ids, { goals, newestId }] = service.release.mock.calls[0];
    expect(ids).toEqual(['e4']);
    expect(newestId).toBe('e4');
    expect(goals.map((g) => g.state)).toEqual(['mastered', 'practise', 'practise', 'again']);
  });
});

describe('ParentEssayCard', () => {
  it('only released essays, Russian lines, goals from the released snapshot', async () => {
    const released = DEMO_RESULTS.map((r) => ({ ...r, released: true }));
    const service = serviceWith(released);
    render(<ParentEssayCard records={[DEMO_STUDENT]} service={service} />);
    const card = await screen.findByRole('region', { name: 'Kirjandi areng' });
    expect(service.listReleased).toHaveBeenCalledWith(['demo-ek9']);
    expect(within(card).getByText('как растёт сочинение')).toBeTruthy();
    expect(within(card).getByText('Kirjavahemärgid põimlauses')).toBeTruthy();
    expect(within(card).queryByRole('button')).toBeNull();
  });
  it('nothing while nothing is released, and nothing for a non-native child', async () => {
    const service = serviceWith(DEMO_RESULTS.map((r) => ({ ...r, released: false })));
    const { container, rerender } = render(<ParentEssayCard records={[DEMO_STUDENT]} service={service} />);
    await waitFor(() => expect(service.listReleased).toHaveBeenCalled());
    expect(container.innerHTML).toBe('');
    const other = serviceWith();
    rerender(<ParentEssayCard records={[{ id: 'y', subject: 'Eesti keel', level: 'A2' }]} service={other} />);
    expect(other.listReleased).not.toHaveBeenCalled();
    expect(container.innerHTML).toBe('');
  });
});
