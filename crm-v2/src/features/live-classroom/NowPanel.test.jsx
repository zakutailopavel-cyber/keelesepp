import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import NowPanel from './NowPanel.jsx';
import TeacherSidePanel from './TeacherSidePanel.jsx';
import { useLessonPlan } from './useLessonPlan.js';
import { teacherPlanSteps } from './teacherPlanSteps.js';

// invented lesson data (public repo)
const PAGE = {
  plan: [
    '0–7: Alusta — olukord ja «Esimene mõte».',
    { from: 7, to: 22, label: 'Avasta', do: 'Anna ülesanne, siis mängi häälsõnum.', say: 'Kuula. Mida ta otsib?', wait: 'Kaks soovi.', silent: ['Kas ta tahab vaikset kohta?'] },
    '22–30: Märka — kolm paari kus / kuhu / kust.',
  ],
  short: 'Märka koju.',
  errors: ['Mustamäes → Mustamäel'],
};

function fakeService(initial = null) {
  let listener = () => {};
  const service = {
    saved: [],
    subscribe: vi.fn((roomKey, onChange) => { listener = onChange; globalThis.queueMicrotask(() => onChange(initial)); return () => {}; }),
    save: vi.fn(async (roomKey, plan) => { service.saved.push(plan); listener({ ...plan }); }),
  };
  return service;
}

function Harness({ service, defaultSteps, teacherPlan }) {
  const planState = useLessonPlan({ roomKey: 'inv-1', user: { uid: 't1' }, defaultSteps, service });
  return <NowPanel planState={planState} teacherPlan={teacherPlan} />;
}

describe('NowPanel: „Tund praegu” from the lesson’s minute plan', () => {
  const teacherPlan = teacherPlanSteps(PAGE);

  it('shows the first step before the start, starts the clock and moves on with „Valmis → …”', async () => {
    const service = fakeService();
    render(<Harness service={service} defaultSteps={teacherPlan.steps} teacherPlan={teacherPlan} />);
    expect(await screen.findByText('Samm 1 / 3')).toBeInTheDocument();
    expect(screen.getByText('Ainult õpetajale — õpilane seda ei näe.')).toBeInTheDocument();
    expect(service.save).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Alusta tundi · Alusta (7 min)' }));
    await waitFor(() => expect(service.save).toHaveBeenCalledTimes(1));
    expect(service.saved[0].steps.map((step) => step.id)).toEqual(['tp1', 'tp2', 'tp3']);
    expect(await screen.findByRole('button', { name: 'Valmis → Avasta (15 min)' })).toBeInTheDocument();
    expect(screen.getByText(/graafikus/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Valmis → Avasta (15 min)' }));
    await waitFor(() => expect(service.saved[1].current).toBe(1));
    const card = await screen.findByRole('region', { name: 'Praegu: Avasta' });
    expect(within(card).getByText('Anna ülesanne, siis mängi häälsõnum.')).toBeInTheDocument();
    expect(within(card).getByText('«Kuula. Mida ta otsib?»')).toBeInTheDocument();
    expect(within(card).getByText('Kaks soovi.')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Järgmisena' })).toHaveTextContent('Märka · kolm paari kus / kuhu / kust. · 8 min');

    fireEvent.click(screen.getByRole('button', { name: 'Õpilane vaikib' }));
    expect(screen.getByRole('region', { name: 'Õpilane vaikib' })).toHaveTextContent('Kas ta tahab vaikset kohta?');
    fireEvent.click(screen.getByRole('button', { name: 'Tunni tüüpvead' }));
    expect(screen.getByRole('region', { name: 'Tüüpvead' })).toHaveTextContent('Mustamäes → Mustamäel');
    expect(screen.queryByRole('region', { name: 'Õpilane vaikib' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Valmis → Märka (8 min)' }));
    await waitFor(() => expect(service.saved[2].current).toBe(2));
    fireEvent.click(await screen.findByRole('button', { name: 'Valmis → plaan tehtud' }));
    expect(await screen.findByText('Kõik sammud on tehtud')).toBeInTheDocument();
  });

  it('a plain plan line shows its text as „Tee” and no „Õpilane vaikib” without a ladder', async () => {
    render(<Harness service={fakeService()} defaultSteps={teacherPlan.steps} teacherPlan={teacherPlan} />);
    const card = await screen.findByRole('region', { name: 'Praegu: Alusta' });
    expect(within(card).getByText('Tee')).toBeInTheDocument();
    expect(within(card).getByText('olukord ja «Esimene mõte».')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Õpilane vaikib' })).toBeNull();
  });

  it('another plan stored in the room: details are not mixed in; „Kasuta tunni minutiplaani” replaces it', async () => {
    const service = fakeService({ steps: [{ id: 'warmup', label: 'Soojendus', minutes: 5, spentMs: 0 }, { id: 'practice', label: 'Harjuta', minutes: 40, spentMs: 0 }], current: 0, startedAt: '', stepStartedAt: '' });
    render(<Harness service={service} defaultSteps={teacherPlan.steps} teacherPlan={teacherPlan} />);
    expect(await screen.findByText(/Toas on teine plaan/)).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Praegu: Soojendus' })).toHaveTextContent('Sellel sammul pole tunni plaanis teksti.');
    fireEvent.click(screen.getByRole('button', { name: 'Kasuta tunni minutiplaani' }));
    await waitFor(() => expect(service.save).toHaveBeenCalledTimes(1));
    expect(service.saved[0].steps.map((step) => step.label)).toEqual(['Alusta', 'Avasta', 'Märka']);
    expect(await screen.findByRole('region', { name: 'Praegu: Alusta' })).toBeInTheDocument();
  });
});

describe('TeacherSidePanel: „Praegu” only when the lesson has a minute plan', () => {
  const panel = { open: true, tab: 'now', show: vi.fn(), fold: vi.fn(), unfold: vi.fn() };
  const tabs = { words: <p>sõnad</p>, rules: <p>reeglid</p>, plan: <p>plaan</p>, homework: <p>kodu</p>, goals: <p>eesmärgid</p> };
  it('without the tab content the tab is hidden and a saved „Praegu” falls back to „Plaan”', () => {
    render(<TeacherSidePanel panel={panel} tabs={{ ...tabs, now: null }} />);
    expect(screen.queryByRole('tab', { name: 'Praegu' })).toBeNull();
    expect(screen.getByRole('tab', { name: 'Plaan' })).toHaveAttribute('aria-selected', 'true');
  });
  it('with a plan the tab is first and shown', () => {
    render(<TeacherSidePanel panel={panel} tabs={{ ...tabs, now: <p>praegu sisu</p> }} />);
    expect(screen.getAllByRole('tab')[0]).toHaveTextContent('Praegu');
    expect(screen.getByText('praegu sisu')).toBeVisible();
  });
});
