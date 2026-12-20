// The modules of one course, in course order. „B2 V7 pilot” (course key b2v7, curriculumId est-b2-v7-pilot, owner
// 2026-12-17): the B1 → B2 course in methodology V7 (docs/V7_LESSON_PLAYBOOK.md, course map docs/V7_B2_COURSE_MAP.md),
// a separate pilot package next to „Eesti keel B2”; nobody is assigned. Modules are added one by one.
import * as b2v7M01 from './b2v7/module01.js';
import * as b2v7M02 from './b2v7/module02.js';
import * as b2v7M03 from './b2v7/module03.js';
import * as b2v7M04 from './b2v7/module04.js';
import * as b2v7M05 from './b2v7/module05.js';
import * as b2v7M06 from './b2v7/module06.js';

export const MODULES = [b2v7M01, b2v7M02, b2v7M03, b2v7M04, b2v7M05, b2v7M06];
