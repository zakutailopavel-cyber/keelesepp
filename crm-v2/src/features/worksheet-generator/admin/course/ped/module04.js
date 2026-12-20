// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 4 „Osaoskuste ja keelevahendite
// didaktika”: teaching reading, listening, writing and speaking, vocabulary and grammar in Estonian as a second language.
// Lessons ped-022 … ped-027, the module exam ped-028 (module N holds ped-(7N-6) … ped-(7N)).
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_022 } from './m04/ped022.js';
import { PED_023 } from './m04/ped023.js';
import { PED_024 } from './m04/ped024.js';
import { PED_025 } from './m04/ped025.js';
import { PED_026 } from './m04/ped026.js';
import { PED_027 } from './m04/ped027.js';
import { PED_028 } from './m04/ped028.js';

export const MODULE = {
  id: 'ped-module-04',
  course: 'ped',
  title: 'Osaoskuste ja keelevahendite didaktika',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 4); the Õppevara records carry it
  goal: 'Üliõpilane kavandab ja põhjendab uurimistulemuste toel lugemise, kuulamise, kirjutamise, rääkimise, sõnavara ja grammatika õpetamise tegevusi eesti keele kui teise keele tunnis ning analüüsib nende abil oma tunde ja õppijate keelekasutust.',
  level: 'C1',
  phases: PED_PHASES,
  shortSheets: true,
  audience: 'teacher',
};

const withGoals = (lesson) => ({ ...lesson, goals: PED_GOALS, theory: ['discover'] });

export const LESSONS = {
  'ped-022': withGoals(PED_022),
  'ped-023': withGoals(PED_023),
  'ped-024': withGoals(PED_024),
  'ped-025': withGoals(PED_025),
  'ped-026': withGoals(PED_026),
  'ped-027': withGoals(PED_027),
  'ped-028': withGoals(PED_028),
};
