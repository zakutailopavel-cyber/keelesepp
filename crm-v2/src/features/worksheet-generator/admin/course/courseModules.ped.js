// The modules of one course, in course order. „Õpetaja pedagoogika” (course key ped, owner 2026-12-20): an MA-level
// course for the teacher of Estonian as a second language, in Estonian (docs/PEDAGOOGIKA_KURSUS.md). Nobody is assigned
// automatically: only a card that names it in `extraCourses` sees it in „Minu kursus” (self-study/selfStudyModel.js).
// Modules are written in parallel: keep MODULES in number order (a missing module simply is not listed yet).
import * as pedM01 from './ped/module01.js';
import * as pedM02 from './ped/module02.js';
import * as pedM03 from './ped/module03.js';
import * as pedM04 from './ped/module04.js';
import * as pedM05 from './ped/module05.js';
import * as pedM06 from './ped/module06.js';
import * as pedM07 from './ped/module07.js';
import * as pedM08 from './ped/module08.js';
import * as pedM09 from './ped/module09.js';
import * as pedM10 from './ped/module10.js';

export const MODULES = [pedM01, pedM02, pedM03, pedM04, pedM05, pedM06, pedM07, pedM08, pedM09, pedM10];
