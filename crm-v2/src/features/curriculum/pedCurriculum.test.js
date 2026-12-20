import { describe, expect, it } from 'vitest';
import { PED_CURRICULUM_ID, PED_LEVEL, PED_VERSION, pedCurriculumRecords } from './pedCurriculum.js';
import { MODULES } from '../worksheet-generator/admin/course/courseModules.ped.js';
import { courseChoice } from '../self-study/selfStudyModel.js';
import { subjectOfLevel } from '../library/libraryModel.js';
import { buildTopicCatalog } from '../calendar/lessonTopic.js';

describe('Õppevara records of „Õpetaja pedagoogika” (course ped)', () => {
  const records = pedCurriculumRecords(MODULES);

  it('files every lesson under Eesti keel → Õpetaja pedagoogika, the seventh lesson of a module is its exam', () => {
    expect(records.map((r) => r.id)).toEqual(MODULES.flatMap((mod) => Object.keys(mod.LESSONS)));
    expect(subjectOfLevel(PED_LEVEL)).toBe('et');
    records.forEach((r) => expect(r).toMatchObject({ type: 'lesson', subject: 'Eesti keel', level: PED_LEVEL, order: Number(r.id.split('-').pop()), curriculumId: PED_CURRICULUM_ID, roadmapVersion: PED_VERSION, roadmapManaged: true }));
    expect(records.filter((r) => r.roadmapKind === 'check').map((r) => r.id)).toEqual(records.filter((r) => r.order % 7 === 0).map((r) => r.id));
    expect(records[0].roadmapModuleGoal.length).toBeGreaterThan(40);
    // the module number comes from the module id (ped-module-03 → 3), so a module may land before the one in front of it
    MODULES.forEach((mod) => expect(records.find((r) => r.id === Object.keys(mod.LESSONS)[0]).roadmapModuleNumber).toBe(Number(mod.MODULE.id.split('-').pop())));
    // nothing in a record assigns the course to anyone
    records.forEach((r) => expect(Object.keys(r).some((k) => /student|assign/i.test(k))).toBe(false));
  });

  it('becomes a course of the catalogue that only a card with extraCourses sees', () => {
    const catalog = buildTopicCatalog(records);
    const ped = catalog.levels.find((l) => l.key === PED_LEVEL);
    expect(ped.modules.flatMap((m) => m.lessons).map((l) => l.id)).toEqual(records.map((r) => r.id));
    expect(courseChoice({ level: 'B1' }, catalog.levels).offered.map((l) => l.key)).not.toContain(PED_LEVEL);
    expect(courseChoice({ level: 'B2', extraCourses: [PED_LEVEL] }, catalog.levels).current.key).toBe(PED_LEVEL);
  });
});
