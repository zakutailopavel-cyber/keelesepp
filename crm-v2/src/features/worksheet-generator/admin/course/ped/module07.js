// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 7 „Ealine pedagoogika ja kaasav haridus”:
// teaching children, adolescents and adults (andragogy), inclusive education and special educational needs, giftedness
// and differentiation, the multicultural class and newly arrived learners. Lessons ped-043 … ped-048, the module exam
// ped-049.
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_043 } from './m07/ped043.js';
import { PED_044 } from './m07/ped044.js';
import { PED_045 } from './m07/ped045.js';
import { PED_046 } from './m07/ped046.js';
import { PED_047 } from './m07/ped047.js';
import { PED_048 } from './m07/ped048.js';
import { PED_049 } from './m07/ped049.js';

export const MODULE = {
  id: 'ped-module-07',
  course: 'ped',
  title: 'Ealine pedagoogika ja kaasav haridus',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 7); the Õppevara records carry it
  goal: 'Üliõpilane kohandab eesti keele kui teise keele õpetamist õppija vanuse (lapsed, noorukid, täiskasvanud), hariduslike erivajaduste, andekuse ning kultuuri- ja rändetausta järgi, toetudes ealise pedagoogika, kaasava hariduse ja diferentseerimise teooriatele ning Eesti õigusaktidele.',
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
  'ped-043': withGoals(PED_043),
  'ped-044': withGoals(PED_044),
  'ped-045': withGoals(PED_045),
  'ped-046': withGoals(PED_046),
  'ped-047': withGoals(PED_047),
  'ped-048': withGoals(PED_048),
  'ped-049': withGoals(PED_049),
};
