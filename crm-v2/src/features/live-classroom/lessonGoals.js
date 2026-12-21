import { checkDocument } from '../worksheet-studio/engine/registry.js';
import { goalEntries } from '../worksheet-studio/engine/goals.js';

/**
 * Per goal of the sheet: „3/8” (right answers / scored items so far), a pair or speaking goal „räägib”, or „—”.
 * The same evidence the sheet's „Tunni eesmärgid praegu” box showed under the sheet (GoalEvidence.jsx); pure.
 */
export function lessonGoalRows(doc, answers = {}) {
  const goals = goalEntries(doc?.meta?.goals);
  if (!goals.length) return [];
  const evidence = checkDocument(doc, answers || {});
  const perGoal = evidence?.perGoal || {};
  const speak = evidence?.speak || [];
  return goals.map(([id, label]) => {
    const g = perGoal[id];
    const sp = speak.find((item) => item.goal === id);
    const value = g ? `${g.ok}/${g.total}` : sp ? (sp.recorded ? `${sp.seconds} s` : 'räägib') : '—';
    const share = g?.total ? g.ok / g.total : 0;
    return { id, label, value, state: g ? (share >= 0.8 ? 'is-done' : share > 0 ? 'is-part' : 'is-open') : 'is-none' };
  });
}
