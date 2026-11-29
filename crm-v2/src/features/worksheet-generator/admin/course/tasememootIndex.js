// The four course measurements „Tasememõõt” as plain data (owner 2026-11-29), for the measurement screens: per course the
// three variants (algus / keskel / lõpp: lessonId + phase of the sheet, writing situation and points, speaking card),
// the four criteria with what 0–5 means at that level, the guide sheet (lessonId + phase — the „näidis” link) and the
// three marked writing samples (2, 3 and 5 points). Content: tasememoot.js and <course>/tasememoot.js.
import { MEASURE as a2 } from './a2/tasememoot.js';
import { MEASURE as b1 } from './b1/tasememoot.js';
import { MEASURE as b2 } from './b2/tasememoot.js';
import { MEASURE as c1 } from './c1/tasememoot.js';

export { MEASURE_CRITERIA, MEASURE_MAX, MEASURE_PARTS, PART_NAMES } from './tasememoot.js';
export const LEVEL_MEASURES = { a2, b1, b2, c1 };
export const levelMeasureFor = (course) => LEVEL_MEASURES[course] || null;
