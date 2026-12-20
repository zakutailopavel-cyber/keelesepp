// The course modules produced in code (docs/B1_B2_COURSE_PRODUCTION.md). Each module file (listed in courseModules.<course>.js) exports MODULE and LESSONS
// ({ [lessonId]: { title, canDo, practice?, transfer?, discover? } }); the admin page „Kursuse tootmine” previews
// and publishes them lesson by lesson. Avasta sheets that are already published are not part of these files unless a
// module says so.
import { MODULES as A2_MODULES } from './courseModules.a2.js';
import { MODULES as B1_MODULES } from './courseModules.b1.js';
import { MODULES as B1EKSP_MODULES } from './courseModules.b1eksp.js';
import { MODULES as B1NOOR_MODULES } from './courseModules.b1noor.js';
import { MODULES as B1V7_MODULES } from './courseModules.b1v7.js';
import { MODULES as B2_MODULES } from './courseModules.b2.js';
import { MODULES as B2V7_MODULES } from './courseModules.b2v7.js';
import { MODULES as C1_MODULES } from './courseModules.c1.js';
import { MODULES as EK9_MODULES } from './courseModules.ek9.js';
import { MODULES as EK12_MODULES } from './courseModules.ek12.js';
import { MODULES as EN_MODULES } from './courseModules.en.js';
import { MODULES as EN_B2_MODULES } from './courseModules.enb2.js';
import { MODULES as KAANDED_MODULES } from './courseModules.kaanded.js';
import { MODULES as PED_MODULES } from './courseModules.ped.js';

export * from './courseSheet.js';

// every course together: 11 MB of code. A page that shows one course uses courseLoaders.js instead.
export const COURSE_MODULES = [...A2_MODULES, ...B1_MODULES, ...B1NOOR_MODULES, ...B1EKSP_MODULES, ...B1V7_MODULES, ...B2_MODULES, ...B2V7_MODULES, ...C1_MODULES, ...EK9_MODULES, ...EK12_MODULES, ...EN_MODULES, ...EN_B2_MODULES, ...KAANDED_MODULES, ...PED_MODULES];
