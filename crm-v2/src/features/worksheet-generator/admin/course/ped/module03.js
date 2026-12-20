// „Õpetaja pedagoogika” (course key `ped`, docs/PEDAGOOGIKA_KURSUS.md), module 3 „Eesti keele struktuur õpetaja vaates”:
// the sound system and quantity, inflection and stem alternation, the verb, the object and aspect, the clause, word order
// and agreement, and the contrastive analysis of Russian-speaking learners' errors. Lessons ped-015 … ped-020, the
// module exam ped-021.
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_015 } from './m03/ped015.js';
import { PED_016 } from './m03/ped016.js';
import { PED_017 } from './m03/ped017.js';
import { PED_018 } from './m03/ped018.js';
import { PED_019 } from './m03/ped019.js';
import { PED_020 } from './m03/ped020.js';
import { PED_021 } from './m03/ped021.js';

export const MODULE = {
  id: 'ped-module-03',
  course: 'ped',
  title: 'Eesti keele struktuur õpetaja vaates',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 3); the Õppevara records carry it
  goal: 'Üliõpilane kirjeldab eesti keele häälikusüsteemi, morfoloogiat ja süntaksit õpetamise seisukohast, ennustab venekeelsete õppijate tüüpvigu ning põhjendab nende põhjal õpetamise järjestust ja vigade käsitlust.',
  // the sheets are written for a teacher at C1 or above (academic Estonian); the level only names the reader
  level: 'C1',
  phases: PED_PHASES,
  shortSheets: true,
  audience: 'teacher',
};

const withGoals = (lesson) => ({ ...lesson, goals: PED_GOALS, theory: ['discover'] });

export const LESSONS = {
  'ped-015': withGoals(PED_015),
  'ped-016': withGoals(PED_016),
  'ped-017': withGoals(PED_017),
  'ped-018': withGoals(PED_018),
  'ped-019': withGoals(PED_019),
  'ped-020': withGoals(PED_020),
  'ped-021': withGoals(PED_021),
};
