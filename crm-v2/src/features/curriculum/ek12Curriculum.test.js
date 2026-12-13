import { describe, expect, it } from 'vitest';
import { EK12_LEVEL, ek12CurriculumRecords } from './ek12Curriculum.js';
import { LESSONS, MODULE } from '../worksheet-generator/admin/course/ek12/module01.js';

describe('12. klass emakeel curriculum', () => {
  const records = ek12CurriculumRecords();

  it('has 30 lessons in 6 modules, every fifth a check', () => {
    expect(records).toHaveLength(30);
    expect(new Set(records.map((r) => r.id)).size).toBe(30);
    expect(records.map((r) => r.id).slice(0, 3)).toEqual(['ek12-001', 'ek12-002', 'ek12-003']);
    expect(new Set(records.map((r) => r.roadmapModuleId)).size).toBe(6);
    expect(records.filter((r) => r.roadmapKind === 'check').map((r) => r.order)).toEqual([5, 10, 15, 20, 25, 30]);
  });

  it('files the lessons in Õppevara under Eesti keel → 12. klass emakeel', () => {
    records.forEach((r) => expect(r).toMatchObject({ subject: 'Eesti keel', level: EK12_LEVEL, roadmapManaged: true, type: 'lesson' }));
    expect(EK12_LEVEL).toBe('12. klass emakeel');
  });

  it('matches the course module that is built in code', () => {
    expect(MODULE.level).toBe(EK12_LEVEL);
    Object.entries(LESSONS).forEach(([id, lesson]) => {
      const record = records.find((r) => r.id === id);
      expect(record?.title).toBe(lesson.title);
      expect(record?.roadmapModuleId).toBe(MODULE.id);
    });
  });
});

describe('12. klass emakeel plan as data', () => {
  // run from crm-v2, like course.test.js
  it('data/keelesepp-ek12-curriculum.json is the same plan as ek12Curriculum.js', async () => {
    const { readFileSync } = await import('node:fs');
    const { ek12CurriculumManifest } = await import('./ek12Curriculum.js');
    const file = JSON.parse(readFileSync('../data/keelesepp-ek12-curriculum.json', 'utf8'));
    expect(file).toEqual(ek12CurriculumManifest());
    expect(file.exam).toMatchObject({ date: '2027-04-12', points: 100, minutes: 360, reading: 40, writing: 60, essayZeroBelow: 250 });
  });
});
