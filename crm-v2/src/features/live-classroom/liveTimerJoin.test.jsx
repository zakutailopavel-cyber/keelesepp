import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import NowPanel from './NowPanel.jsx';
import { emptyPlan, goToStep, planClock, startPlan, stepState } from './lessonPlan.js';
import { roomFocus, stepForFocus, teacherPlanSteps } from './teacherPlanSteps.js';
import { useFollowFocus, useLessonPlan } from './useLessonPlan.js';

// owner 2026-12-18: „таймер странно работает, считает все задания разом … правильнее запускать его прямо, когда ученик
// подключился”; „пункт должен показываться именно то, что учитель сейчас выделил”. Invented lesson data (public repo).
const PAGE = {
  plan: [
    '0–8: пункт 1 — крючок и вопрос.',
    '8–25: пункт 2 — слова и текст.',
    '25–42: пункт 3 — правило.',
    '42–65: пункт 4 — сообщение учителю.',
    '65–90: запас',
  ],
  stations: [{ n: 1, tasks: [{ id: 'b1' }] }, { n: 2, tasks: [{ id: 'b2' }, { id: 'b3' }] }],
};
const SHEET = { id: 'as1', phase: 'discover', worksheetDoc: { blocks: [
  { id: 'b1', data: { station: { n: 1 } } }, { id: 'b2', data: { station: { n: 2 } } }, { id: 'b3', data: {} },
  { id: 'b4', data: { station: { n: 3 } } }, { id: 'b5', data: {} }, { id: 'b6', data: { station: { n: 4 } } }, { id: 'x', data: {} },
] } };
const T0 = Date.parse('2026-12-18T10:00:00.000Z');
const min = (n) => n * 60_000;

function fakeService(initial = null) {
  let listener = () => {};
  const service = {
    saved: [],
    subscribe: vi.fn((roomKey, onChange) => { listener = onChange; globalThis.queueMicrotask(() => onChange(initial)); return () => {}; }),
    save: vi.fn(async (roomKey, plan) => { service.saved.push(plan); listener({ ...plan }); }),
  };
  return service;
}

const teacherPlan = teacherPlanSteps(PAGE);

function Room({ service, here, sheets = [] }) {
  const planState = useLessonPlan({ roomKey: 'inv-1', user: { uid: 't1' }, defaultSteps: teacherPlan.steps, studentHere: here, service });
  const { pickByHand } = useFollowFocus({ planState, teacherPlan, page: PAGE, sheets, same: true });
  return <NowPanel planState={planState} teacherPlan={teacherPlan} pickByHand={pickByHand} />;
}

describe('the cause: a jump ahead painted every step in between as done', () => {
  it('steps passed without time are „skipped”, not „done”', () => {
    let plan = startPlan(emptyPlan(teacherPlan.steps), T0);
    plan = goToStep(plan, 3, T0 + min(2));
    const clock = planClock(plan, T0 + min(3));
    expect([0, 1, 2, 3, 4].map((i) => stepState(plan, clock, i))).toEqual(['done', 'skipped', 'skipped', 'now', '']);
    expect(stepState(emptyPlan(teacherPlan.steps), planClock(emptyPlan(teacherPlan.steps)), 0)).toBe('');
  });
});

describe('the clock starts when the student joins', () => {
  it('waits for the student, starts once at the join moment, a reconnect does not restart it', async () => {
    const service = fakeService();
    const { rerender } = render(<Room service={service} here={false} />);
    expect(await screen.findByText('Kell käivitub, kui õpilane liitub.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Alusta tundi/ })).toBeInTheDocument();
    expect(service.save).not.toHaveBeenCalled();
    const before = Date.now();
    rerender(<Room service={service} here />);
    await waitFor(() => expect(service.save).toHaveBeenCalledTimes(1));
    expect(Date.parse(service.saved[0].startedAt)).toBeGreaterThanOrEqual(before);
    expect(service.saved[0].current).toBe(0);
    expect(screen.queryByText('Kell käivitub, kui õpilane liitub.')).toBeNull();
    rerender(<Room service={service} here={false} />);
    rerender(<Room service={service} here />);
    await act(async () => {});
    expect(service.save).toHaveBeenCalledTimes(1);
  });

  it('a plan already running in the room is never restarted', async () => {
    const service = fakeService({ ...startPlan(emptyPlan(teacherPlan.steps), T0 - min(5)) });
    render(<Room service={service} here />);
    expect(await screen.findByRole('button', { name: /Valmis → пункт 2/ })).toBeInTheDocument();
    await act(async () => {});
    expect(service.save).not.toHaveBeenCalled();
  });
});

describe('„Praegu” follows the highlighted task', () => {
  it('maps a task to its plan step by the station; unknown → -1', () => {
    expect(teacherPlan.stations).toEqual({ tp1: 1, tp2: 2, tp3: 3, tp4: 4, tp5: 0 });
    expect(stepForFocus(teacherPlan, PAGE, SHEET, 'b3')).toBe(1); // teacher page list
    expect(stepForFocus(teacherPlan, PAGE, SHEET, 'b5')).toBe(2); // the block after „station 3” on the sheet
    expect(stepForFocus(teacherPlan, {}, { id: 's', worksheetDoc: { blocks: [{ id: 'q' }] } }, 'q')).toBe(-1);
    const phased = teacherPlanSteps({ plan: ['0–7: Meenuta — üks.', '7–22: Avasta — kaks.', '22–30: Kasuta — kolm.'] });
    expect(stepForFocus(phased, {}, { id: 's', phase: 'transfer', worksheetDoc: { blocks: [{ id: 'q' }] } }, 'q')).toBe(2);
    expect(roomFocus([{ id: 'a', liveFocus: { blockId: 'b1', at: '2026-12-18T10:00:00Z' } }, { id: 'c', liveFocus: { blockId: 'b4', at: '2026-12-18T10:05:00Z' } }]).blockId).toBe('b4');
  });

  it('a new highlight moves the running step; the highlight present on open does not', async () => {
    const service = fakeService({ ...startPlan(emptyPlan(teacherPlan.steps), Date.now() - min(1)) });
    const sheet = (blockId, at) => [{ ...SHEET, liveFocus: { blockId, at } }];
    const { rerender } = render(<Room service={service} here sheets={sheet('b4', '2026-12-18T10:00:00Z')} />);
    expect(await screen.findByRole('region', { name: 'Praegu: пункт 1' })).toBeInTheDocument();
    await act(async () => {});
    expect(service.save).not.toHaveBeenCalled();
    rerender(<Room service={service} here sheets={sheet('b2', '2026-12-18T10:01:00Z')} />);
    await waitFor(() => expect(service.save).toHaveBeenCalledTimes(1));
    expect(service.saved[0].current).toBe(1);
    expect(await screen.findByRole('region', { name: 'Praegu: пункт 2' })).toBeInTheDocument();
    expect(screen.queryByText(/Vali samm käsitsi/)).toBeNull();
    // a task without a step of its own (typical of V7): stay on the step, ask the teacher to pick it by hand
    rerender(<Room service={service} here sheets={sheet('x9', '2026-12-18T10:02:00Z')} />);
    await act(async () => {});
    expect(service.save).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('status')).toHaveTextContent('Vali samm käsitsi');
    // the teacher's own choice is kept and the hint goes away
    fireEvent.click(screen.getByRole('button', { name: /^пункт 3/ }));
    await waitFor(() => expect(service.saved.at(-1).current).toBe(2));
    expect(await screen.findByRole('region', { name: 'Praegu: пункт 3' })).toBeInTheDocument();
    expect(screen.queryByText(/Vali samm käsitsi/)).toBeNull();
  });
});
