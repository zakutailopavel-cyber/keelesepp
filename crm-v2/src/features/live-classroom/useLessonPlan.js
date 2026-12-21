import { useEffect, useMemo, useRef, useState } from 'react';
import { liveLessonPlansService } from '../../services/firebase/liveLessonPlans.js';
import { adoptSteps, emptyPlan, goToStep, isDefaultPlan, normalizeSteps, planClock, startPlan } from './lessonPlan.js';
import { roomFocus, stepForFocus } from './teacherPlanSteps.js';
import { isSheetPlan } from './sheetLessonPlan.js';

/**
 * The teacher's lesson plan and attendance of a room (1:1 and group). The stored plan (`liveLessonPlans/{roomKey}`)
 * wins; before the teacher starts or edits it the default agenda is shown and nothing is written. The clock ticks
 * locally (once a second) from the stored timestamps.
 * `studentHere`: a student is in the room now (1:1 — the peer is online; group — any member online). The clock starts by
 * itself once, at the moment the first student came in, when nobody started it yet (owner 2026-12-18: „таймер …
 * правильнее запускать прямо, когда ученик подключился”). Reconnects never restart it; „Alusta tundi” still works.
 */
export function useLessonPlan({ roomKey, kind = 'lesson', user, enabled = true, defaultSteps, plannedStart = '', studentHere = false, service = liveLessonPlansService }) {
  const [stored, setStored] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled || !roomKey || !service?.subscribe) return undefined;
    try {
      return service.subscribe(roomKey, (value) => { setStored(value); setLoaded(true); }, (next) => { setLoaded(true); setError(next?.message || 'Tunniplaani ei saanud laadida.'); });
    } catch (next) {
      globalThis.queueMicrotask(() => setError(next?.message || 'Tunniplaani ei saanud laadida.'));
      return undefined;
    }
  }, [enabled, roomKey, service]);
  const running = Boolean(stored?.startedAt);
  useEffect(() => {
    if (!enabled || !running) return undefined;
    const timer = globalThis.setInterval(() => setNow(Date.now()), 1000);
    return () => globalThis.clearInterval(timer);
  }, [enabled, running]);
  const plan = useMemo(() => (stored
    ? { ...stored, kind, steps: normalizeSteps(stored.steps), attendance: stored.attendance || {} }
    : { ...emptyPlan(defaultSteps || []), kind, plannedStart, attendance: {} }), [stored, defaultSteps, kind, plannedStart]);
  const save = async (next) => {
    setError('');
    const value = { ...next, kind, plannedStart: next.plannedStart || plannedStart };
    setStored((current) => ({ ...(current || {}), ...value }));
    try { await service.save(roomKey, value, user); } catch (failure) { setError(failure?.message || 'Tunniplaani ei saanud salvestada.'); }
  };
  // the moment a student first came into the room (this page's view of it); the start is written once, after the stored
  // plan has loaded (so a plan already running elsewhere is never overwritten)
  const joinedAt = useRef(0);
  const autoStarted = useRef(false);
  const saveRef = useRef(save);
  const planRef = useRef(plan);
  useEffect(() => { saveRef.current = save; planRef.current = plan; });
  useEffect(() => {
    if (studentHere && !joinedAt.current) joinedAt.current = Date.now();
    if (!enabled || !loaded || error || running || autoStarted.current || !studentHere) return;
    autoStarted.current = true;
    saveRef.current(startPlan(planRef.current, joinedAt.current));
  }, [enabled, loaded, error, running, studentHere]);
  // once the clock runs (by hand or by itself) the automatic start is spent for this room
  useEffect(() => { if (running) autoStarted.current = true; }, [running]);
  return { plan, stored: Boolean(stored), loaded, error, now, clock: planClock(plan, now), save, waiting: enabled && !running && !studentHere };
}

/**
 * „Praegu” follows the task the teacher highlights on the board (the yellow frame, owner 2026-12-18: „пункт должен
 * показываться именно то, что учитель сейчас выделил”): a new highlight whose plan step can be told (stepForFocus)
 * moves the running clock to that step exactly like a click on the step. The highlight present when the room opens is
 * taken as already handled; nothing switches before the clock runs, after the plan is done, or when the room holds a
 * different plan than the lesson's minute plan. → { pickByHand }: the newest highlight could not be told to a step and
 * the teacher has not changed the step since — „Praegu” shows „Vali samm käsitsi”.
 */
export function useFollowFocus({ planState, teacherPlan, page, sheets, same, enabled = true }) {
  const focus = useMemo(() => roomFocus(sheets), [sheets]);
  const seen = useRef(null);
  // a new highlight whose step cannot be told (typical of V7 sheets): the step index it was made at, so „Praegu” can
  // show „Vali samm käsitsi” until the step changes (Astra 2026-12-18); the teacher's own choice is never overridden
  const [unmatchedAt, setUnmatchedAt] = useState(-1);
  const key = focus?.key || '';
  const stateRef = useRef(planState);
  useEffect(() => { stateRef.current = planState; });
  useEffect(() => {
    if (seen.current === null) {
      if (!sheets?.length) return;
      seen.current = key;
      return;
    }
    if (key === seen.current) return;
    seen.current = key;
    const { plan, clock, save } = stateRef.current;
    if (!enabled || !focus || !same || !clock.started || clock.done) return;
    const index = stepForFocus(teacherPlan, page, focus.sheet, focus.blockId);
    setUnmatchedAt(index < 0 ? clock.index : -1);
    if (index < 0 || index === clock.index) return;
    save(goToStep(plan, index, Date.now()));
  }, [key, focus, sheets, enabled, same, teacherPlan, page]);
  const { clock } = planState;
  return { pickByHand: unmatchedAt >= 0 && clock.started && !clock.done && clock.index === unmatchedAt };
}

/**
 * One plan per lesson (owner OK on the mockup 2026-12-20, LEIUD 1.4): when the open sheet has its own minute plan
 * (`teacherPlan` from teacherPlanSteps) and the room's stored plan is still the room's own default one, the room takes
 * the lesson's steps — written once per minute plan (lessonPlan.js adoptSteps keeps a running clock). A plan the teacher
 * wrote or edited by hand is never replaced („Praegu” then says „Toas on teine plaan” as before).
 * A plan built from the board's sheets (`teacherPlan.fromSheet`, sheetLessonPlan.js, owner 2026-12-21) replaces only a
 * room-made plan whose clock has not started; a running lesson keeps its plan and „Praegu” offers „Kohanda plaan lehe
 * järgi” (one click, the clock runs on).
 */
export function useAdoptTeacherPlan({ planState, teacherPlan, same, enabled = true }) {
  const adopted = useRef('');
  const stateRef = useRef(planState);
  useEffect(() => { stateRef.current = planState; });
  const key = teacherPlan ? teacherPlan.steps.map((step) => `${step.id}:${step.label}:${step.minutes}`).join('|') : '';
  const { loaded, stored } = planState;
  const storedSteps = planState.plan.steps;
  const roomDefault = isDefaultPlan(storedSteps) || isSheetPlan(storedSteps);
  const running = Boolean(planState.plan.startedAt);
  const fromSheet = Boolean(teacherPlan?.fromSheet);
  useEffect(() => {
    if (!enabled || !key || same || !loaded || !stored || !roomDefault || adopted.current === key) return;
    if (fromSheet && running) return;
    adopted.current = key;
    const { plan, save } = stateRef.current;
    const next = adoptSteps(plan, teacherPlan.steps, Date.now());
    if (next) save(next);
  }, [enabled, key, same, loaded, stored, roomDefault, teacherPlan, fromSheet, running]);
}
