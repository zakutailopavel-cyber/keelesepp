// The course map for the home's „Rada”: `curriculumLessons` is the whole Õppevara (hundreds of documents), too much to
// read on every opening of the home page. The compact catalogue (course → module → lesson id, title, number) is kept in
// this browser for CATALOG_TTL and read again after that; a new lesson or a changed title shows up within that time.
// Titles only — nothing of a person. Storage blocked or full → read every time, as „Minu kursus” does.
import { courseCatalog } from '../self-study/selfStudyNext.js';

export const CATALOG_KEY = 'ks-course-catalog-v1';
export const CATALOG_TTL = 12 * 60 * 60 * 1000;

const withIndex = (levels) => ({ levels, byId: new Map(levels.flatMap((level) => (level.modules || []).flatMap((module) => module.lessons.map((lesson) => [lesson.id, lesson])))) });

export function readCatalogCache(now = Date.now(), storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage?.getItem(CATALOG_KEY) || 'null');
    if (!saved || !Array.isArray(saved.levels) || !saved.levels.length || !(now - saved.at < CATALOG_TTL) || now < saved.at) return null;
    return withIndex(saved.levels);
  } catch { return null; }
}

export function writeCatalogCache(catalog, now = Date.now(), storage = globalThis.localStorage) {
  try { storage?.setItem(CATALOG_KEY, JSON.stringify({ at: now, levels: catalog.levels })); } catch { /* private mode / full: no cache */ }
}

/** → the catalogue ({ levels, byId }) or null when the course cannot be read */
export async function loadCourseCatalog(repository, { now = Date.now(), storage = globalThis.localStorage } = {}) {
  const cached = readCatalogCache(now, storage);
  if (cached) return cached;
  const list = await repository?.listCurriculum?.();
  if (!list) return null;
  const catalog = courseCatalog(list);
  if (catalog.levels.length) writeCatalogCache(catalog, now, storage);
  return catalog;
}
