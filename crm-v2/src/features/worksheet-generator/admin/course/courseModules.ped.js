// The modules of one course, in course order. „Õpetaja pedagoogika” (course key ped, owner 2026-12-20): an MA-level
// course for the teacher of Estonian as a second language, in Estonian (docs/PEDAGOOGIKA_KURSUS.md). Nobody is assigned
// automatically: only a card that names it in `extraCourses` sees it in „Minu kursus” (self-study/selfStudyModel.js).
import * as pedM01 from './ped/module01.js';
import * as pedM02 from './ped/module02.js';
import * as pedM04 from './ped/module04.js';
import * as pedM05 from './ped/module05.js';

export const MODULES = [pedM01, pedM02, pedM04, pedM05];
