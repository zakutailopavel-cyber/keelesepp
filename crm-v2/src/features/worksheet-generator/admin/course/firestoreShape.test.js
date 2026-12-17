import { describe, expect, it } from 'vitest';
import { COURSE_MODULES, moduleSheets } from './registry.js';

// Firestore cannot store an array directly inside an array: a sheet with such data is published, but assigning it to a
// learner fails („Nested arrays are not supported”, 2026-12-17, b1v7-002 listings facts). Every course sheet is checked.
function nestedArrays(value, path, out) {
  if (Array.isArray(value)) value.forEach((item, i) => { if (Array.isArray(item)) out.push(`${path}[${i}]`); nestedArrays(item, `${path}[${i}]`, out); });
  else if (value && typeof value === 'object') Object.entries(value).forEach(([k, v]) => nestedArrays(v, `${path}.${k}`, out));
  return out;
}

describe('course sheets can be saved to Firestore', () => {
  it('no array directly inside an array', () => {
    const problems = [];
    for (const mod of COURSE_MODULES) {
      for (const [lessonId, phases] of Object.entries(moduleSheets(mod))) {
        for (const [phase, sheet] of Object.entries(phases)) {
          const found = nestedArrays(sheet, '', []);
          if (found.length) problems.push(`${lessonId} ${phase}: ${found.slice(0, 2).join(', ')}`);
        }
      }
    }
    expect(problems).toEqual([]);
  });
});
