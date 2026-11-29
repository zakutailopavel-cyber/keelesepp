// The modules of one course, in course order. A new module of this course is one import and one place in this list.
import * as b1m01 from './b1/module01.js';
import * as b1m02 from './b1/module02.js';
import * as b1m03 from './b1/module03.js';
import * as b1m04 from './b1/module04.js';
import * as b1m05 from './b1/module05.js';
import * as b1m06 from './b1/module06.js';
import * as b1m07 from './b1/module07.js';
import * as b1m08 from './b1/module08.js';
import * as b1m09 from './b1/module09.js';
import * as b1m10 from './b1/module10.js';
import * as b1m11 from './b1/module11.js';
import * as b1m12 from './b1/module12.js';
import * as b1m13 from './b1/module13.js';
import * as b1m14 from './b1/module14.js';
import * as b1m15 from './b1/module15.js';
import * as b1m16 from './b1/module16.js';
import * as b1m17 from './b1/module17.js';
import * as b1m18 from './b1/module18.js';
import * as b1suuline from './b1/suuline.js';
import * as b1eeksam from './b1/eeksam.js';
import * as b1eeksam2 from './b1/eeksam2.js';
// „Tasememõõt” (owner 2026-11-29): three level measurements + the teacher's guide (b1/tasememoot.js)
import * as b1tasememoot from './b1/tasememoot.js';
// the e-exam task types, each right after the module of its exam station (b1/eeksamHarjutus.js)
import { E_EXAM_LISTENING, E_EXAM_READING, E_EXAM_WRITING } from './b1/eeksamHarjutus.js';

export const MODULES = [b1m01, b1m02, b1m03, b1m04, b1m05, b1m06, b1m07, E_EXAM_LISTENING, b1m08, b1m09, b1m10, b1m11, E_EXAM_READING, b1m12, E_EXAM_WRITING, b1m13, b1m14, b1m15, b1m16, b1m17, b1m18, b1suuline, b1eeksam, b1eeksam2, b1tasememoot];
