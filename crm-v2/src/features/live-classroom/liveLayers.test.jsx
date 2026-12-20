import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import LessonLayer from './LessonLayer.jsx';
import TeacherSidePanel from './TeacherSidePanel.jsx';
import { useLessonPlan } from './useLessonPlan.js';
import { defaultPlanSteps, planClock, startPlan } from './lessonPlan.js';
import { teacherPlanSteps } from './teacherPlanSteps.js';
import { assistantHints, defaultFlowFor, doneSteps, markHomeworkTask, nowStep } from './liveLayers.js';
import { readPanelState } from './teacherPanelState.js';

// invented lesson data (public repo)
const today = {
  marks: [
    { key: 'a:m1', sheet: 'ma või da', said: 'lähen', corrected: 'läksin', why: 'Eile → minevik.' },
    { key: 'a:m2', sheet: 'ma või da', said: 'minema', corrected: 'minna', why: 'vaja + da-vorm.' },
  ],
  tasks: [{ key: 'a:t3', sheet: 'ma või da', num: 3, title: 'Lünk', wrong: 2, total: 5 }],
  count: 3,
};

describe('liveLayers: the pure helpers of the layered lesson', () => {
  it('a lesson without its own plan runs the default steps with a line for each', () => {
    const steps = defaultPlanSteps({ minutes: 60 });
    const plan = { steps, current: 0, startedAt: '', stepStartedAt: '' };
    const now = nowStep(plan, planClock(plan));
    expect(now.step.label).toBe('Soojendus');
    expect(now.say).toMatch(/Mida sa eile tegid/);
    expect(now.following.label).toBe('Avasta');
    expect(defaultFlowFor({ id: 'step7', label: 'Harjuta' })).toBe(defaultFlowFor({ id: 'practice' }));
    expect(defaultFlowFor({ id: 'x', label: 'Muu' })).toBeNull();
  });

  it('the lesson’s own minute plan wins over the default line', () => {
    const teacherPlan = teacherPlanSteps({ plan: [{ from: 0, to: 5, label: 'Avasta', say: 'Kuula.' }, '5–10: Kasuta — räägi.'] });
    const plan = startPlan({ steps: teacherPlan.steps, current: 0 }, 1000);
    const now = nowStep(plan, planClock(plan, 61_000), teacherPlan.details);
    expect(now.say).toBe('Kuula.');
    expect(now.progress).toBeCloseTo(1 / 5);
  });

  it('„Abiline” gives the newest sheet mark first, then tasks, low talk and the step hints; „Hiljem” hides one', () => {
    const now = { step: { id: 's1' }, error: 'Mustamäes → Mustamäel', silent: ['Kas sa tahad kohvi?'] };
    const talk = { share: 0.3, recent: { share: 0.2 } };
    const hints = assistantHints({ today, now, talk });
    expect(hints.map((hint) => hint.kind)).toEqual(['mark', 'mark', 'task', 'talk', 'step', 'silent']);
    expect(hints[0]).toMatchObject({ said: 'minema', fix: 'minna', where: 'Lehel · ma või da' });
    expect(hints[2].where).toBe('Lehel · ül. 3');
    const at = 1_000_000;
    const later = assistantHints({ today, now, talk, dismissed: { [hints[0].key]: at, talk: at }, at: at + 60_000 });
    expect(later.map((hint) => hint.kind)).toEqual(['mark', 'task', 'step', 'silent']);
    // the talk hint comes back after 10 minutes, a dismissed mark does not
    const after = assistantHints({ today, now, talk, dismissed: { [hints[0].key]: at, talk: at }, at: at + 11 * 60_000 });
    expect(after.map((hint) => hint.kind)).toContain('talk');
    expect(after.filter((hint) => hint.kind === 'mark')).toHaveLength(1);
  });

  it('Kiht 3 lists each step as done, running, skipped or still ahead', () => {
    const plan = { steps: [{ id: 'a', label: 'A', minutes: 5, spentMs: 240_000 }, { id: 'b', label: 'B', minutes: 5, spentMs: 0 }, { id: 'c', label: 'C', minutes: 5, spentMs: 0 }, { id: 'd', label: 'D', minutes: 5, spentMs: 0 }], current: 2, startedAt: 'x' };
    const steps = doneSteps(plan, { started: true, done: false, index: 2, stepMs: 120_000 });
    expect(steps.map((step) => step.state)).toEqual(['done', 'skipped', 'now', 'ahead']);
    expect(steps[0].spentMin).toBe(4);
    expect(markHomeworkTask(' minema ')).toBe('Paranda tunnis tehtud viga: „minema”');
  });

  it('the layered room opens on Kiht 1 whatever tab this browser saved', () => {
    globalThis.localStorage?.setItem?.('keelesepp.liveTeacherPanel', JSON.stringify({ open: true, tab: 'words' }));
    expect(readPanelState(1280, 'lesson').tab).toBe('lesson');
    expect(readPanelState(1280).tab).toBe('words');
    globalThis.localStorage?.removeItem?.('keelesepp.liveTeacherPanel');
  });
});

function fakeService() {
  let listener = () => {};
  const service = {
    saved: [],
    subscribe: vi.fn((roomKey, onChange) => { listener = onChange; globalThis.queueMicrotask(() => onChange(null)); return () => {}; }),
    save: vi.fn(async (roomKey, plan) => { service.saved.push(plan); listener({ ...plan }); }),
  };
  return service;
}

function Layer({ service, homework, onMore = vi.fn(), onEnd = vi.fn(), marks = today }) {
  const planState = useLessonPlan({ roomKey: 'inv-1', user: { uid: 't1' }, defaultSteps: defaultPlanSteps({ minutes: 60 }), service });
  return <LessonLayer planState={planState} teacherPlan={null} today={marks} talk={{ share: 0.46, recent: { share: 0.5 } }} listening
    invitation={{ id: 'inv-1', studentId: 's-1' }} user={{ uid: 't1' }} homework={homework} onMore={onMore} onEnd={onEnd} />;
}

describe('Kiht 1 „Tund”: Praegu, Abiline, talk share', () => {
  it('„Praegu” follows the default flow: Alusta → Edasi → back with ◀', async () => {
    const service = fakeService();
    render(<Layer service={service} homework={{ createFromLesson: vi.fn() }} />);
    const card = await screen.findByRole('region', { name: 'Praegu: Soojendus' });
    expect(card).toHaveTextContent('Esimene samm · samm 1 / 5');
    expect(card).toHaveTextContent('Järgmine: Avasta');
    fireEvent.click(within(card).getByRole('button', { name: /Alusta/ }));
    await waitFor(() => expect(service.saved).toHaveLength(1));
    fireEvent.click(await screen.findByRole('button', { name: /Edasi/ }));
    await waitFor(() => expect(service.saved[1].current).toBe(1));
    expect(await screen.findByRole('region', { name: 'Praegu: Avasta' })).toHaveTextContent('Ütle: „Vaata teksti. Mis on siin uut?”');
    fireEvent.click(screen.getByRole('button', { name: 'Eelmine samm' }));
    await waitFor(() => expect(service.saved[2].current).toBe(0));
  });

  it('„Abiline” shows one hint; „Lisa kodutöösse” gives the mark as homework; „Järgmine” moves on', async () => {
    const homework = { createFromLesson: vi.fn(async () => ({ id: 'h1' })) };
    render(<Layer service={fakeService()} homework={homework} />);
    const card = screen.getByRole('region', { name: 'Abiline' });
    expect(card).toHaveTextContent('Kuulab');
    expect(card).toHaveTextContent('minema → minna');
    expect(card).toHaveTextContent('1 / 3');
    fireEvent.click(within(card).getByRole('button', { name: 'Selgita' }));
    expect(card).toHaveTextContent('vaja + da-vorm.');
    fireEvent.click(within(card).getByRole('button', { name: /Lisa kodutöösse/ }));
    await waitFor(() => expect(homework.createFromLesson).toHaveBeenCalledWith(expect.objectContaining({ task: 'Paranda tunnis tehtud viga: „minema”', worksheet: null })));
    expect(await within(card).findByRole('button', { name: /Kodutöös/ })).toBeDisabled();
    fireEvent.click(within(card).getByRole('button', { name: 'Järgmine' }));
    expect(card).toHaveTextContent('lähen → läksin');
  });

  it('without anything to say „Abiline” stays quiet; the talk card shows the share', () => {
    render(<Layer service={fakeService()} homework={{ createFromLesson: vi.fn() }} marks={{ marks: [], tasks: [], count: 0 }} />);
    expect(screen.getByRole('region', { name: 'Abiline' })).toHaveTextContent('Praegu pole midagi teha');
    expect(screen.getByRole('region', { name: 'Kõneaeg' })).toHaveTextContent('46 %');
  });
});

describe('TeacherSidePanel with layers', () => {
  const tabs = { now: null, words: <p>sõnad</p>, rules: <p>reeglid</p>, plan: <p>plaan</p>, homework: <p>kodu</p>, goals: <p>eesmärgid</p> };
  it('shows Kiht 1 (live text + lesson) and hides the tabs until „⋯ Rohkem”', () => {
    const panel = { open: true, tab: 'lesson', show: vi.fn(), fold: vi.fn(), unfold: vi.fn() };
    const { rerender } = render(<TeacherSidePanel panel={panel} tabs={tabs} top={<p>otse</p>} lesson={<p>tunni kiht</p>} />);
    expect(screen.getByRole('region', { name: 'Tund praegu' })).toHaveTextContent('tunni kiht');
    expect(screen.getByText('otse')).toBeVisible();
    expect(screen.queryByRole('tab')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '⋯ Rohkem' }));
    expect(panel.show).toHaveBeenCalledWith('words');
    rerender(<TeacherSidePanel panel={{ ...panel, tab: 'words' }} tabs={tabs} top={<p>otse</p>} lesson={<p>tunni kiht</p>} />);
    expect(screen.getByRole('tab', { name: 'Sõnad' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('otse')).not.toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: 'Tagasi: Tund' }));
    expect(panel.show).toHaveBeenLastCalledWith('lesson');
  });
});
