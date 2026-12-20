// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 9 „Eesti haridussüsteem, õigus ja eetika”:
// the education system and the Basic Schools and Upper Secondary Schools Act, national curricula and the Estonian as a
// second language syllabus, the Language Act and proficiency requirements, qualification, career levels and professional
// development, professional ethics and work with families, data protection. Lessons ped-057 … ped-062, the module exam
// ped-063 (module N holds ped-(7N-6) … ped-(7N)). Legal references checked against Riigi Teataja on 2026-12-20.
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_057 } from './m09/ped057.js';
import { PED_058 } from './m09/ped058.js';
import { PED_059 } from './m09/ped059.js';
import { PED_060 } from './m09/ped060.js';
import { PED_061 } from './m09/ped061.js';
import { PED_062 } from './m09/ped062.js';
import { PED_063 } from './m09/ped063.js';

export const MODULE = {
  id: 'ped-module-09',
  course: 'ped',
  title: 'Eesti haridussüsteem, õigus ja eetika',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 9); the Õppevara records carry it
  goal: 'Üliõpilane tunneb eesti keele kui teise keele õpetamist reguleerivaid õigusakte ja kutse-eetikat ning rakendab neid.',
  level: 'C1',
  phases: PED_PHASES,
  shortSheets: true,
  audience: 'teacher',
};

const withGoals = (lesson) => ({ ...lesson, goals: PED_GOALS, theory: ['discover'] });

export const LESSONS = {
  'ped-057': withGoals(PED_057),
  'ped-058': withGoals(PED_058),
  'ped-059': withGoals(PED_059),
  'ped-060': withGoals(PED_060),
  'ped-061': withGoals(PED_061),
  'ped-062': withGoals(PED_062),
  'ped-063': withGoals(PED_063),
};
