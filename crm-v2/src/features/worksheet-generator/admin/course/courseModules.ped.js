// The modules of one course, in course order. „Õpetaja pedagoogika” (course key ped, owner 2026-12-20): an MA-level
// course for the teacher of Estonian as a second language, in Estonian (docs/PEDAGOOGIKA_KURSUS.md). Nobody is assigned
// automatically: only a card that names it in `extraCourses` sees it in „Minu kursus” (self-study/selfStudyModel.js).
// Modules are written in parallel: keep MODULES in number order (a missing module simply is not listed yet).
import * as pedM01 from './ped/module01.js';
import * as pedM03 from './ped/module03.js';

export const MODULES = [pedM01, pedM03];
