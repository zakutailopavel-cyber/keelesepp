// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 10 „Uurimuslik praktika ja portfoolio”:
// research methods in education, action research, collecting and analysing classroom data, academic writing and the
// portfolio against the occupational standard „Õpetaja, tase 7” (v12); the module exam is the portfolio defence.
// Lessons ped-064 … ped-070 (module N holds ped-(7N-6) … ped-(7N)).
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_064 } from './m10/ped064.js';
import { PED_065 } from './m10/ped065.js';
import { PED_066 } from './m10/ped066.js';
import { PED_067 } from './m10/ped067.js';
import { PED_068 } from './m10/ped068.js';
import { PED_069 } from './m10/ped069.js';
import { PED_070 } from './m10/ped070.js';

export const MODULE = {
  id: 'ped-module-10',
  course: 'ped',
  title: 'Uurimuslik praktika ja portfoolio',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 10); the Õppevara records carry it
  goal: 'Üliõpilane kavandab ja viib oma tundides läbi väikese tegevusuuringu (uurimisküsimus, eetika, andmete kogumine ja analüüs), kirjutab sellest akadeemilise aruande ning esitab ja kaitseb tõenditel põhineva portfoolio kutsestandardi „Õpetaja, tase 7” järgi.',
  // the sheets are written for a teacher at C1 or above (academic Estonian); the level only names the reader
  level: 'C1',
  // the course's own sheet names (1 Teooria · 2 Harjutused · 3 Praktika)
  phases: PED_PHASES,
  // the language-learner sheet norms do not apply: a lecture is a theory sheet, the practice part runs over two weeks
  shortSheets: true,
  // a course for the teacher, not for a language learner: quality.js leaves the learner-sheet norms out (meta.audience)
  audience: 'teacher',
};

const withGoals = (lesson) => ({ ...lesson, goals: PED_GOALS, theory: ['discover'] });

export const LESSONS = {
  'ped-064': withGoals(PED_064),
  'ped-065': withGoals(PED_065),
  'ped-066': withGoals(PED_066),
  'ped-067': withGoals(PED_067),
  'ped-068': withGoals(PED_068),
  'ped-069': withGoals(PED_069),
  'ped-070': withGoals(PED_070),
};
