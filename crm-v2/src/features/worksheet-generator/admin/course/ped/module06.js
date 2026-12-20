// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 6 „Tunni ja kursuse kavandamine,
// klassijuhtimine, veaparandus”: needs analysis and course design, the lesson plan and its stages, choosing and adapting
// materials, classroom management and group dynamics, oral corrective feedback, written feedback and error analysis.
// Lessons ped-036 … ped-041, the module exam ped-042.
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_036 } from './m06/ped036.js';
import { PED_037 } from './m06/ped037.js';
import { PED_038 } from './m06/ped038.js';
import { PED_039 } from './m06/ped039.js';
import { PED_040 } from './m06/ped040.js';
import { PED_041 } from './m06/ped041.js';
import { PED_042 } from './m06/ped042.js';

export const MODULE = {
  id: 'ped-module-06',
  course: 'ped',
  title: 'Tunni ja kursuse kavandamine, klassijuhtimine, veaparandus',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 6); the Õppevara records carry it
  goal: 'Üliõpilane kavandab vajaduste ja keskkonna analüüsi põhjal kursuse ja tunni, valib ja kohandab õppematerjali, juhib rühma ja rühmatööd ning valib põhjendatud suulise ja kirjaliku veaparanduse viisi, toetudes vigade analüüsile.',
  // the sheets are written for a teacher at C1 or above (academic Estonian); the level only names the reader
  level: 'C1',
  phases: PED_PHASES,
  // a lecture is a theory sheet, the practice part runs over two weeks: the learner-sheet length norms do not apply
  shortSheets: true,
  // a course for the teacher, not for a language learner: quality.js leaves the learner-sheet norms out (meta.audience)
  audience: 'teacher',
};

const withGoals = (lesson) => ({ ...lesson, goals: PED_GOALS, theory: ['discover'] });

export const LESSONS = {
  'ped-036': withGoals(PED_036),
  'ped-037': withGoals(PED_037),
  'ped-038': withGoals(PED_038),
  'ped-039': withGoals(PED_039),
  'ped-040': withGoals(PED_040),
  'ped-041': withGoals(PED_041),
  'ped-042': withGoals(PED_042),
};
