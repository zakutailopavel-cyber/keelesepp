// „Õpetaja pedagoogika” (course key `ped`, owner 2026-12-20: „курс по педагогике, как будто я учился в университете на
// педагога эстонского языка … не нужно упрощать”): an MA-level course for a teacher of Estonian as a second language, in
// academic Estonian (owner 2026-12-20). Ten modules of six lessons and a module exam (docs/PEDAGOOGIKA_KURSUS.md).
// Module 1 „Õppimine ja õpetamine”: general pedagogy and the psychology of learning. Lesson ids run through the course:
// module N holds ped-(7N-6) … ped-(7N), the last one the module exam.
import { PED_GOALS, PED_PHASES } from './pedBlocks.js';
import { PED_001 } from './m01/ped001.js';
import { PED_002 } from './m01/ped002.js';
import { PED_003 } from './m01/ped003.js';
import { PED_004 } from './m01/ped004.js';
import { PED_005 } from './m01/ped005.js';
import { PED_006 } from './m01/ped006.js';
import { PED_007 } from './m01/ped007.js';

export const MODULE = {
  id: 'ped-module-01',
  course: 'ped',
  title: 'Õppimine ja õpetamine',
  // the module's learning outcome (docs/PEDAGOOGIKA_KURSUS.md, moodul 1); the Õppevara records carry it
  goal: 'Üliõpilane seob üldpedagoogika ja õpipsühholoogia teooriad (biheiviorism, kognitivism, konstruktivism, mälu, motivatsioon, õpiväljundid ja tagasiside) eesti keele kui teise keele õpetamisega ning analüüsib nende abil oma tunde.',
  // the sheets are written for a teacher at C1 or above (academic Estonian); the level only names the reader
  level: 'C1',
  // the course's own sheet names (1 Teooria · 2 Harjutused · 3 Praktika)
  phases: PED_PHASES,
  // the language-learner sheet norms (40–55 min sheets, level vocabulary, Harno formats) do not apply: a lecture is a
  // theory sheet, the practice part runs over two weeks
  shortSheets: true,
  // a course for the teacher, not for a language learner: quality.js leaves the learner-sheet norms out (meta.audience)
  audience: 'teacher',
};

const withGoals = (lesson) => ({ ...lesson, goals: PED_GOALS, theory: ['discover'] });

export const LESSONS = {
  'ped-001': withGoals(PED_001),
  'ped-002': withGoals(PED_002),
  'ped-003': withGoals(PED_003),
  'ped-004': withGoals(PED_004),
  'ped-005': withGoals(PED_005),
  'ped-006': withGoals(PED_006),
  'ped-007': withGoals(PED_007),
};
