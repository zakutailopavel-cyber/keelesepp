import { describe, expect, it } from 'vitest';
import { buildLibraryItems, subjectFacets, subjectOfItem } from '../library/libraryModel.js';
import { buildTopicCatalog } from '../calendar/lessonTopic.js';
import { courseCatalog } from '../self-study/selfStudyNext.js';
import { programLessons } from '../worksheet-studio/bookProgram.js';
import {
  addModule,
  buildCourseDoc,
  buildLessonDoc,
  canDeleteLesson,
  continueRequest,
  courseDocsOf,
  courseForLevelKey,
  isCourseDoc,
  lessonSheets,
  moduleCount,
  moveModule,
  newCourseId,
  newLessonId,
  pendingRequest,
  slugify,
  updateModule,
  validateCourseForm,
  withoutCourseDocs,
} from './courseModel.js';

const form = { title: 'Eesti keel A2 → B1 · õhtugrupp', subject: 'et', levelFrom: 'A2', levelTo: 'B1', audience: 'adults', lessonMinutes: 60, plannedLessons: 40, lessonShape: 'three' };
const user = { uid: 'teacher-1', displayName: 'Õpetaja' };
const seq = () => { let i = 0; return () => ((i++ * 0.137) % 1); };

describe('course builder model', () => {
  it('makes stable ids that pass the lesson id pattern', () => {
    expect(slugify('Eesti keel A2 → B1 · õhtugrupp')).toBe('eesti-keel-a2-b1-ohtugrupp');
    const id = newCourseId(form.title, seq());
    expect(id).toMatch(/^kursus-eesti-keel-a2-b1-ohtugrupp-[a-z0-9]{6}$/);
    expect(newLessonId(id, seq())).toMatch(/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/);
  });

  it('validates the dialog', () => {
    expect(validateCourseForm(form)).toEqual({});
    expect(validateCourseForm({ ...form, title: 'x' }).title).toBeTruthy();
    expect(validateCourseForm(form, { takenTitles: ['eesti keel a2 → b1 · õhtugrupp'] }).title).toMatch(/juba olemas/);
    expect(validateCourseForm({ ...form, levelFrom: 'B2', levelTo: 'A2' }).level).toMatch(/madalam/);
    expect(validateCourseForm({ ...form, subject: 'ma', levelFrom: '10. klass', levelTo: '12. klass' })).toEqual({});
    expect(validateCourseForm({ ...form, lessonMinutes: 5 }).lessonMinutes).toBeTruthy();
  });

  it('builds the course document without lesson fields other readers key on', () => {
    const doc = buildCourseDoc(form, { user, now: '2026-12-20T10:00:00.000Z' });
    expect(doc).toMatchObject({ type: 'course', title: form.title, subject: 'et', levelFrom: 'A2', levelTo: 'B1', lessonShape: 'three', modules: [], continueRequests: [], createdBy: 'teacher-1' });
    // functions/sheet-builder-api.js lists `roadmapManaged || curriculumId`, `where level ==`: the course doc has none
    expect(doc).not.toHaveProperty('level');
    expect(doc).not.toHaveProperty('roadmapManaged');
    expect(doc).not.toHaveProperty('curriculumId');
  });

  it('adds, renames and reorders modules', () => {
    let modules = addModule([], { title: 'Mina ja minu päev', goal: 'räägin oma päevast' }, seq());
    modules = addModule(modules, { title: 'Kodu ja linn' }, seq());
    expect(modules.map((m) => [m.title, m.order])).toEqual([['Mina ja minu päev', 1], ['Kodu ja linn', 2]]);
    modules = updateModule(modules, modules[1].id, { title: 'Kodu' });
    expect(modules[1].title).toBe('Kodu');
    const moved = moveModule(modules, modules[1].id, -1);
    expect(moved.map((m) => [m.title, m.order])).toEqual([['Kodu', 1], ['Mina ja minu päev', 2]]);
    expect(moveModule(moved, moved[0].id, -1).map((m) => m.title)).toEqual(['Kodu', 'Mina ja minu päev']);
  });

  it('builds a lesson that Õppevara shows under the course title as its level', () => {
    const course = { id: 'kursus-x-abc123', ...buildCourseDoc(form, { user }) };
    const module = { id: 'm-1', title: 'Mina ja minu päev', goal: 'g', order: 1 };
    const lesson = { id: 'kursus-x-abc123-t1', ...buildLessonDoc(course, module, { title: 'Tere, ma olen …', topicLine: 'olema' }, { order: 1, user }) };
    expect(lesson).toMatchObject({ type: 'lesson', curriculumId: course.id, curriculumTitle: form.title, level: form.title, levelStage: 'B1', topic: 'Mina ja minu päev', roadmapModuleId: 'm-1', roadmapModuleNumber: 1, roadmapModuleTitle: 'Mina ja minu päev', order: 1, roadmapManaged: true, contactMinutes: 60, courseDraft: false, courseSubject: 'et' });
    const items = buildLibraryItems([course, lesson]);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ level: form.title, moduleTitle: 'Mina ja minu päev', lessonNumber: 1 });
  });

  it('keeps a one-sheet course to one sheet called „Leht”', () => {
    const course = { id: 'kursus-y', ...buildCourseDoc({ ...form, lessonShape: 'single' }, { user }) };
    const lesson = buildLessonDoc(course, { id: 'm', title: 'M', order: 1 }, { title: 'T' }, { order: 1 });
    expect(lesson.phaseLabels).toEqual({ practice: 'Leht' });
    expect(lessonSheets(course, lesson)).toEqual([{ id: 'practice', label: 'Leht', state: 'none' }]);
  });

  it('counts finished lessons per module and guards deleting', () => {
    const course = { lessonShape: 'three' };
    const done = { status: 'published', publishedVersion: 1 };
    const lessons = [
      { id: 'a', roadmapModuleId: 'm', order: 1, worksheetPhases: { discover: done, practice: done, transfer: done } },
      { id: 'b', roadmapModuleId: 'm', order: 2, worksheetPhases: { discover: { status: 'draft', version: 1 } } },
      { id: 'c', roadmapModuleId: 'm', order: 3, courseDraft: true },
      { id: 'd', roadmapModuleId: 'other', order: 1 },
    ];
    expect(moduleCount(course, lessons, 'm')).toEqual({ ready: 1, total: 3 });
    expect(lessonSheets(course, lessons[1]).map((s) => s.state)).toEqual(['draft', 'none', 'none']);
    expect(canDeleteLesson(lessons[2])).toBe(true);
    expect(canDeleteLesson(lessons[1])).toBe(false);
    expect(canDeleteLesson(lessons[2], [{ id: 'discover' }])).toBe(false);
  });

  it('keeps one pending „Jätka minu näidise järgi” request per module', () => {
    const request = continueRequest('m-1', { user, now: '2026-12-20T10:00:00.000Z' });
    expect(request).toEqual({ moduleId: 'm-1', at: '2026-12-20T10:00:00.000Z', byUid: 'teacher-1', byName: 'Õpetaja', status: 'pending', count: 2 });
    expect(pendingRequest({ continueRequests: [request] }, 'm-1')).toBe(request);
    expect(pendingRequest({ continueRequests: [{ ...request, status: 'done' }] }, 'm-1')).toBeNull();
    expect(pendingRequest({ continueRequests: [request] }, 'm-2')).toBeNull();
  });

  it('finds the course of a level chip', () => {
    const courses = [{ id: 'k1', title: 'Minu kursus' }];
    expect(courseForLevelKey(courses, 'Minu kursus')).toBe(courses[0]);
    expect(courseForLevelKey(courses, 'B1')).toBeNull();
  });
});

describe('readers that list lessons skip the course document (type: course)', () => {
  const course = { id: 'kursus-k-abc123', type: 'course', title: 'Inglise keel B1 · grupp', subject: 'en', levelFrom: 'A2', levelTo: 'B1', modules: [] };
  const lesson = { id: 'kursus-k-abc123-t1', type: 'lesson', title: 'Hello', level: 'Inglise keel B1 · grupp', courseSubject: 'en', curriculumId: course.id, roadmapManaged: true, roadmapModuleTitle: 'Intro', roadmapModuleNumber: 1, order: 1 };
  const old = { id: 'b1b2-001', title: 'Vana', level: 'B2', roadmapManaged: true, roadmapModuleTitle: 'M', roadmapModuleNumber: 1 };

  it('splits courses from lessons', () => {
    expect(isCourseDoc(course)).toBe(true);
    expect(isCourseDoc(lesson)).toBe(false);
    expect(withoutCourseDocs([course, lesson, old])).toEqual([lesson, old]);
    expect(courseDocsOf([course, lesson, old])).toEqual([course]);
  });

  it('Õppevara items, topic catalogue (calendar, vocabulary, student plan), self-study and the book', () => {
    expect(buildLibraryItems([course, lesson, old]).map((item) => item.sourceId)).toEqual([lesson.id, old.id]);
    expect([...buildTopicCatalog([course, lesson, old]).byId.keys()]).toEqual(expect.not.arrayContaining([course.id]));
    expect([...courseCatalog([course, lesson, old]).byId.keys()].sort()).toEqual([lesson.id, old.id].sort());
    expect(programLessons([course, lesson, old]).map((entry) => entry.id)).not.toContain(course.id);
  });

  it('puts a course lesson under its own subject, not the one read from its title', () => {
    const [item] = buildLibraryItems([lesson]);
    expect(subjectOfItem(item)).toBe('en');
    expect(subjectFacets(buildLibraryItems([lesson, old])).map((facet) => facet.key)).toEqual(['et', 'en']);
  });
});
