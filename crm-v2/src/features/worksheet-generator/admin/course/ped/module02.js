// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 2 „Teise keele omandamise teooriad”:
// second language acquisition (SLA) — interlanguage and developmental sequences, input and noticing, interaction and
// output, explicit and implicit knowledge, individual differences, multilingualism and translanguaging in the Estonian
// school. Lessons ped-008 … ped-013, the module exam ped-014.
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_008 } from './m02/ped008.js';
import { PED_009 } from './m02/ped009.js';
import { PED_010 } from './m02/ped010.js';
import { PED_011 } from './m02/ped011.js';
import { PED_012 } from './m02/ped012.js';
import { PED_013 } from './m02/ped013.js';
import { PED_014 } from './m02/ped014.js';

export const MODULE = {
  id: 'ped-module-02',
  course: 'ped',
  title: 'Teise keele omandamise teooriad',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 2); the Õppevara records carry it
  goal: 'Üliõpilane selgitab teise keele omandamise peamisi teooriaid ja uurimistulemusi (vahekeel ja arengujärjestused, sisend ja märkamine, interaktsioon ja väljund, eksplitsiitne ja implitsiitne teadmine, individuaalsed erinevused, mitmekeelsus ja ülekeelsus) ning hindab nende tähendust eesti keele kui teise keele tunni jaoks.',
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
  'ped-008': withGoals(PED_008),
  'ped-009': withGoals(PED_009),
  'ped-010': withGoals(PED_010),
  'ped-011': withGoals(PED_011),
  'ped-012': withGoals(PED_012),
  'ped-013': withGoals(PED_013),
  'ped-014': withGoals(PED_014),
};
