// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 5 „Hindamine ja testimine”: language
// assessment — validity, reliability, practicality and impact; the CEFR and level descriptors; the Harno proficiency
// exams A2–C1 and the 9th-grade e-exam; rating speaking and writing and rater agreement; writing and analysing test
// items; formative assessment, grading and reporting under the national curriculum. Lessons ped-029 … ped-034, the
// module exam ped-035.
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_029 } from './m05/ped029.js';
import { PED_030 } from './m05/ped030.js';
import { PED_031 } from './m05/ped031.js';
import { PED_032 } from './m05/ped032.js';
import { PED_033 } from './m05/ped033.js';
import { PED_034 } from './m05/ped034.js';
import { PED_035 } from './m05/ped035.js';

export const MODULE = {
  id: 'ped-module-05',
  course: 'ped',
  title: 'Hindamine ja testimine',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 5); the Õppevara records carry it
  goal: 'Üliõpilane koostab ja analüüsib keeleteste (valiidsus, reliaablus, praktilisus, mõju, ülesannete analüüs), hindab õppijate sooritust CEFR-i tasemekirjelduste ja Harno hindamisjuhendite järgi ning kasutab kujundavat hindamist ja hindamisest teavitamist kooskõlas riikliku õppekavaga.',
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
  'ped-029': withGoals(PED_029),
  'ped-030': withGoals(PED_030),
  'ped-031': withGoals(PED_031),
  'ped-032': withGoals(PED_032),
  'ped-033': withGoals(PED_033),
  'ped-034': withGoals(PED_034),
  'ped-035': withGoals(PED_035),
};
