// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 8 „Digivahendid, LAK-õpe ja keelekümblus”:
// digital competence and TPACK, online and hybrid learning, AI in language learning, content and language integrated
// learning, language immersion in Estonia and the transition to Estonian-medium education.
// Lessons ped-050 … ped-055, the module exam ped-056 (module N holds ped-(7N-6) … ped-(7N)).
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_050 } from './m08/ped050.js';
import { PED_051 } from './m08/ped051.js';
import { PED_052 } from './m08/ped052.js';
import { PED_053 } from './m08/ped053.js';
import { PED_054 } from './m08/ped054.js';
import { PED_055 } from './m08/ped055.js';
import { PED_056 } from './m08/ped056.js';

export const MODULE = {
  id: 'ped-module-08',
  course: 'ped',
  title: 'Digivahendid, LAK-õpe ja keelekümblus',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 8); the Õppevara records carry it
  goal: 'Üliõpilane valib ja põhjendab teooria ja uurimistulemuste toel digivahendeid ning tehisintellekti kasutust eesti keele kui teise keele õppes, kavandab aine- ja keeleõppe lõimimist (LAK-õpe) ning kasutab keelekümbluse kogemust ja kehtivaid õigusakte eestikeelsele õppele ülemineku olukorras.',
  level: 'C1',
  phases: PED_PHASES,
  shortSheets: true,
  audience: 'teacher',
};

const withGoals = (lesson) => ({ ...lesson, goals: PED_GOALS, theory: ['discover'] });

export const LESSONS = {
  'ped-050': withGoals(PED_050),
  'ped-051': withGoals(PED_051),
  'ped-052': withGoals(PED_052),
  'ped-053': withGoals(PED_053),
  'ped-054': withGoals(PED_054),
  'ped-055': withGoals(PED_055),
  'ped-056': withGoals(PED_056),
};
