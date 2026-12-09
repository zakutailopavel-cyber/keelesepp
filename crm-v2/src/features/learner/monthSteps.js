// „Kuu sammud” (owner 2026-10-23: цель на месяц — мини-шаги из самих уроков и то, как они усвоены): the „Ma oskan …”
// goals of the lessons a student worked on in the last 30 days, each with how well it is mastered — from the auto-check
// per goal of his submitted sheets (score.perGoal). No invented targets: only the course's own steps.
import { goalEntries } from '../worksheet-studio/engine/goals.js';
import { isTeacherGoal } from '../homework/taskList.js';

import { PRACTISE, goalState } from './goalMastery.js';

const DAY = 86400000;
export { PRACTISE };
const time = (value) => (typeof value?.toMillis === 'function' ? value.toMillis() : Date.parse(value || '') || 0);
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

// the state of a step: the one „omandatud” rule (goalMastery.js, 2026-12-10 — before, „Selge” was ≥ 80 % on one sheet)
export const stepState = (step) => goalState(step);
export const STEP_LABEL = { mastered: 'Selge', practise: 'Harjuta veel', review: 'Kordame', todo: 'Veel tegemata' };

export function monthSteps(assignments = [], { now = Date.now(), days = 30 } = {}) {
  const from = now - days * DAY;
  const steps = new Map();
  assignments
    .filter((item) => time(item.completedAt || item.assignedAt) >= from && (item.worksheetDoc?.meta?.goals))
    .sort((a, b) => time(a.completedAt || a.assignedAt) - time(b.completedAt || b.assignedAt))
    .forEach((item) => {
      const lesson = clean(item.lessonTitle || item.worksheetDoc.meta.title || item.title) || 'Tund';
      const perGoal = item.status === 'done' ? item.score?.perGoal || {} : {};
      // shown to the learner and the family: a goal written for the teacher („Õpilane mõistab …”) reads as the lesson's
      // own promise („Ma oskan …”, meta.canDo), its results counted there; with no promise it is left out
      const canDo = clean(item.worksheetDoc.meta.canDo);
      goalEntries(item.worksheetDoc.meta.goals).forEach(([id, label]) => {
        const text = isTeacherGoal(label) ? (isTeacherGoal(canDo) ? '' : canDo) : clean(label);
        if (!text) return;
        const key = `${lesson}|${text}`;
        const step = steps.get(key) || { key, lesson, goal: text, ok: 0, total: 0, sheets: 0, sheetIds: new Set() };
        const result = perGoal[id];
        if (result?.total) {
          step.ok += Number(result.ok) || 0; step.total += Number(result.total) || 0;
          // one sheet counts once for a step, even when several of its goals read as the same promise
          const sheet = item.id || `${item.lessonId || lesson}|${item.completedAt || ''}|${item.phase || ''}`;
          if (!step.sheetIds.has(sheet)) { step.sheetIds.add(sheet); step.sheets += 1; }
        }
        steps.set(key, step);
      });
    });
  const list = [...steps.values()].map(({ sheetIds: _sheetIds, ...step }) => {
    const pct = step.total ? Math.round((step.ok / step.total) * 100) : null;
    return { ...step, pct, state: stepState(step) };
  });
  const counts = list.reduce((sum, step) => ({ ...sum, [step.state]: (sum[step.state] || 0) + 1 }), {});
  return { steps: list, total: list.length, mastered: counts.mastered || 0, practise: counts.practise || 0, review: counts.review || 0, todo: counts.todo || 0 };
}
