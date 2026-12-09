// „Eesmärk omandatud” — ONE rule (owner 2026-11-04 „One meaning of „Oskan””, docs/PROGRESS_ESTIMATE.md; made the only
// rule on 2026-12-10, docs/SYSTEM_MAP.md fix 8). Before, the staff's „Kuu sammud” and the parent's month report said
// „Selge” from 80 % on ONE sheet, while the level curve and the family's lights needed ≥ 2 sheets and ≥ 70 % — the same
// goal was „learned” on one screen and not on the next.
//
// A lesson goal (score.perGoal of the submitted sheets, pooled) is
//   mastered  ≥ OSKAN_SHEETS sheets scored it automatically and together ≥ OSKAN_PCT % right („Oskan”, „Selge”);
//   practise  a result, not yet mastered, ≥ PRACTISE % (or ≥ OSKAN_PCT % from one sheet only) („Harjutan”);
//   review    a result under PRACTISE % („Kordame”);
//   todo      no result yet.
// Used by progress-points/levelCurve.js (the „Keeleoskus” curve), learner/goalLights.js (family and learner lights),
// learner/monthSteps.js (staff „Kuu sammud”, the parent's month report) and lesson-recording/lessonReport.js (one
// sheet: OSKAN_PCT). Not a mastery rule: the pet's reward for a goal fully right on a sheet (pet/petModel.js) and
// the study plan's „lesson learned, do not plan again” (students/studyPlanModel.js, a whole lesson at 85 %).
import { READY } from '../students/levelProgress.js';

export const OSKAN_PCT = READY; // 70 %
export const OSKAN_SHEETS = 2;
export const PRACTISE = 50;

export function goalState({ ok = 0, total = 0, sheets = 0 } = {}) {
  if (!(Number(total) > 0)) return 'todo';
  const pct = (Number(ok) / Number(total)) * 100;
  if (sheets >= OSKAN_SHEETS && pct >= OSKAN_PCT) return 'mastered';
  return pct >= PRACTISE ? 'practise' : 'review';
}

export const isGoalMastered = (sum) => goalState(sum) === 'mastered';
