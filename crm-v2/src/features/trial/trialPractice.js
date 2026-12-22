// Harjuta for a trial learner (docs/PROOVIMOODUL.md „Harjuta”): the same practice engine as for students
// (practice/studentPractice.js), fed with the trial doc through trialModel.js — the trial lessons he has completed count as
// held, so Harjuta repeats only those (coveredPool), never ahead and never module 2. Students' Harjuta is not touched.
// Behind the flag: nothing comes out while the trial is not visible to the account (trialVisible).
import { loadCoursePool, loadStudentPractice } from '../practice/studentPractice.js';
import { trialHeldLessons, trialPracticeStudent, trialVisible } from './trialModel.js';

const inputs = (trial) => ({ student: trialPracticeStudent(trial), lessons: trialHeldLessons(trial) });

/** → loadCoursePool's { course, pool, moduleId, modules, covered } for the trial learner, or an empty pool behind the flag */
export async function loadTrialPool({ trial, user, flag, loaders }) {
  if (!trial || !trialVisible(user, flag)) return { course: '', pool: [], moduleId: '', modules: 0, covered: 0 };
  return loadCoursePool({ ...inputs(trial), loaders });
}

/** → loadStudentPractice's result for the trial learner (no own sentences, no teacher marks), or no items behind the flag */
export async function loadTrialPractice({ trial, user, flag, loaders, ...options }) {
  if (!trial || !trialVisible(user, flag)) return { items: [], own: 0, course: '', moduleId: '', focus: '', types: [], pictures: 0, hard: [], plan: [] };
  return loadStudentPractice({ ...options, ...inputs(trial), words: [], stats: [], loops: [], loaders, focusTopics: null });
}
