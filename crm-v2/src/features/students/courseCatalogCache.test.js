import { describe, expect, it, vi } from 'vitest';
import { CATALOG_KEY, CATALOG_TTL, loadCourseCatalog, readCatalogCache } from './courseCatalogCache.js';

const memory = () => { const data = new Map(); return { getItem: (key) => (data.has(key) ? data.get(key) : null), setItem: (key, value) => data.set(key, value), data }; };
const curriculum = [1, 2].map((n) => ({ id: `b1b2-00${n}`, type: 'lesson', level: 'B2', curriculumId: 'est-b1-b2-roadmap-v1', subject: 'Eesti keel', roadmapManaged: true, roadmapLessonId: `b1b2-00${n}`,
  roadmapModuleId: 'b1b2-module-01', roadmapModuleNumber: 1, roadmapModuleTitle: 'Igapäevaelu', topic: '01. Igapäevaelu', roadmapLessonNumber: n, order: n, title: `Teema ${n}` }));

describe('courseCatalogCache — the course map of the home page is read once in half a day', () => {
  it('reads Õppevara once, then serves the compact catalogue from this browser until it is too old', async () => {
    const storage = memory();
    const repository = { listCurriculum: vi.fn().mockResolvedValue(curriculum) };
    const first = await loadCourseCatalog(repository, { now: 1000, storage });
    expect(first.levels[0].modules[0].lessons.map((lesson) => lesson.title)).toEqual(['Teema 1', 'Teema 2']);
    const second = await loadCourseCatalog(repository, { now: 1000 + CATALOG_TTL - 1, storage });
    expect(repository.listCurriculum).toHaveBeenCalledTimes(1);
    expect(second.levels).toEqual(first.levels);
    expect(second.byId.get('b1b2-002').title).toBe('Teema 2');
    await loadCourseCatalog(repository, { now: 1000 + CATALOG_TTL + 1, storage });
    expect(repository.listCurriculum).toHaveBeenCalledTimes(2);
    // only the course map is kept: no fields of a person
    expect(storage.data.get(CATALOG_KEY)).not.toMatch(/student|uid|email/i);
  });

  it('a broken or blocked store is no error: the course is simply read', async () => {
    expect(readCatalogCache(5, { getItem: () => '{oops' })).toBeNull();
    const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('full'); } };
    const catalog = await loadCourseCatalog({ listCurriculum: async () => curriculum }, { storage: blocked });
    expect(catalog.levels).toHaveLength(1);
    expect(await loadCourseCatalog({}, { storage: memory() })).toBeNull();
  });
});
