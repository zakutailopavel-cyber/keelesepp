import {
  buildLibraryItems,
  levelFacets,
  moduleFacets,
  searchLibrary,
  sectionsByModule,
  sectionsByRecentModule,
  moduleChange,
  sortLibrary,
  curriculumType,
  filterLibraryItems,
  groupLibraryItems,
  itemsInLibraryPath,
  pathDimension,
} from './libraryModel.js';

const curriculumLessons = [
  { id: 'lesson-1', title: 'Pere tunnikava', subject: 'Eesti keel', level: 'A1', topic: 'Minu pere' },
  { id: 'worksheet-1', title: 'Pere tööleht', subject: 'Eesti keel', level: 'A1', topic: 'Minu pere', worksheetData: { blocks: [{ type: 'fill' }] } },
];
const exercises = [
  { id: 'exercise-1', title: 'Family match', subject: 'Inglise keel', level: 'A1', topic: 'My family', type: 'match' },
];

describe('CRM v2 learning library model', () => {
  it('preserves the legacy curriculum classification', () => {
    expect(curriculumType(curriculumLessons[0])).toBe('lesson');
    expect(curriculumType(curriculumLessons[1])).toBe('worksheet');
    expect(curriculumType({ type: 'test', worksheetData: { blocks: [{ type: 'choice' }] } })).toBe('test');
    expect(curriculumType({ type: 'material', worksheetDoc: { blocks: [{ type: 'gaps' }] } })).toBe('worksheet');
    expect(curriculumType({ type: 'test', worksheetDoc: { blocks: [{ type: 'gaps' }] } })).toBe('test');
  });

  it('builds one searchable list from both existing collections', () => {
    const items = buildLibraryItems(curriculumLessons, exercises);
    expect(items).toHaveLength(3);
    expect(filterLibraryItems(items, { query: 'pere', type: 'worksheet' }).map((item) => item.sourceId)).toEqual(['worksheet-1']);
    expect(filterLibraryItems(items, { query: 'family' }).map((item) => item.sourceId)).toEqual(['exercise-1']);
  });

  it('navigates subject, stage and topic folders without losing records', () => {
    const items = buildLibraryItems(curriculumLessons, exercises);
    expect(groupLibraryItems(items, 'subject').map((folder) => [folder.label, folder.count])).toEqual([
      ['Eesti keel', 2],
      ['Inglise keel', 1],
    ]);
    const estonianA1 = itemsInLibraryPath(items, { subject: 'Eesti keel', stage: 'A1' });
    expect(groupLibraryItems(estonianA1, 'topic')[0]).toMatchObject({ label: 'Minu pere', count: 2 });
    expect(pathDimension({ subject: 'Eesti keel', stage: 'A1', topic: 'Minu pere' })).toBeNull();
  });

  it('keeps legacy exam topic keys in a readable folder', () => {
    const items = buildLibraryItems([], [{
      id: 'exam-1',
      title: 'Kirjutamine',
      subject: 'Eesti keel',
      level: 'B1',
      topic: '__exam__kirjutamine',
    }]);
    expect(groupLibraryItems(items, 'topic')[0]).toMatchObject({ key: '__exam__:kirjutamine', label: 'Eksam: Kirjutamine' });
  });
});

describe('library search and table of contents', () => {
  const lessons = [
    { id: 'b1-2', title: 'Partitiiv toidu juures', level: 'B1', roadmapModuleTitle: 'Toit ja teenindus', roadmapModuleNumber: 6, roadmapLessonNumber: 2, updatedAt: '2026-09-01T10:00:00Z' },
    { id: 'b1-1', title: 'Menüü lugemine', level: 'B1', roadmapModuleTitle: 'Toit ja teenindus', roadmapModuleNumber: 6, roadmapLessonNumber: 1, languageFocus: 'Kogus, partitiiv', updatedAt: '2026-09-20T10:00:00Z' },
    { id: 'b1-0', title: 'Minu päev', level: 'B1', roadmapModuleTitle: 'Igapäevaelu', roadmapModuleNumber: 1, roadmapLessonNumber: 1, updatedAt: '2026-08-01T10:00:00Z' },
    { id: 'a2', title: 'Tööleht kellast', level: 'A2', topic: 'Aeg', worksheetDoc: { meta: { title: 'Tööleht kellast' }, blocks: [{ type: 'gaps', data: { instruction: 'Kirjuta, mis kell on.' } }] } },
  ];
  const items = buildLibraryItems(lessons, []);

  it('orders like a textbook: level, module number, lesson number', () => {
    const order = sortLibrary(searchLibrary(items), 'toc').map((r) => r.item.sourceId);
    expect(order).toEqual(['a2', 'b1-0', 'b1-1', 'b1-2']);
    const sections = sectionsByModule(sortLibrary(searchLibrary(items, { level: 'B1' }), 'toc'));
    expect(sections.map((s) => [s.label, s.results.length])).toEqual([['Igapäevaelu', 1], ['Toit ja teenindus', 2]]);
  });

  it('keeps a pilot course after the main course of the same level, not between its modules', () => {
    const mixed = buildLibraryItems([
      { id: 'b1-m1', title: 'Tund 1', level: 'B1', curriculumId: 'est-b1', topic: '01. Igapäevaelu', roadmapLessonNumber: 1 },
      { id: 'b1-m2', title: 'Tund 6', level: 'B1', curriculumId: 'est-b1', topic: '02. Mina, pere ja suhted', roadmapLessonNumber: 6 },
      { id: 'v7-m1', title: 'Pilot 1', level: 'B1', curriculumId: 'est-b1-v7-pilot', topic: '01. Iseseisev elu', roadmapLessonNumber: 1 },
      { id: 'v7-m2', title: 'Pilot 6', level: 'B1', curriculumId: 'est-b1-v7-pilot', topic: '02. Tervis ja heaolu', roadmapLessonNumber: 6 },
    ], []);
    expect(sortLibrary(searchLibrary(mixed), 'toc').map((r) => r.item.sourceId)).toEqual(['b1-m1', 'b1-m2', 'v7-m1', 'v7-m2']);
  });

  it('needs every word, ranks title matches first and explains content matches', () => {
    const results = sortLibrary(searchLibrary(items, { query: 'partitiiv' }), 'relevance');
    expect(results.map((r) => r.item.sourceId)).toEqual(['b1-2', 'b1-1']);
    expect(results[1].snippet).toEqual({ label: 'Keelefookus', text: 'Kogus, partitiiv' });
    expect(searchLibrary(items, { query: 'partitiiv menüü' }).map((r) => r.item.sourceId)).toEqual(['b1-1']);
    expect(searchLibrary(items, { query: 'mis kell' })[0].snippet.label).toBe('Tööleht');
  });

  it('facets count what is left after the other filters and sorts by last change', () => {
    expect(levelFacets(items).map((f) => [f.key, f.count])).toEqual([['A2', 1], ['B1', 3]]);
    expect(levelFacets(['10. klass emakeel', '2. klass emakeel', '1. klass emakeel'].map((level) => ({ level }))).map((f) => f.key)).toEqual(['1. klass emakeel', '2. klass emakeel', '10. klass emakeel']);
    expect(moduleFacets(searchLibrary(items, { level: 'B1' }).map((r) => r.item)).map((f) => f.label)).toEqual(['Igapäevaelu', 'Toit ja teenindus']);
    expect(sortLibrary(searchLibrary(items, { level: 'B1' }), 'recent')[0].item.sourceId).toBe('b1-1');
  });
});

describe('lesson phases', () => {
  it('reads the summary, treats a newer draft of a published sheet as published with a draft and filters', async () => {
    const { lessonPhases, matchesPhaseFilter, phasesDone } = await import('./libraryModel.js');
    const phases = lessonPhases({ worksheetPhases: {
      discover: { title: 'Avasta', status: 'draft', version: 6, publishedVersion: 5 },
      practice: { title: 'Harjuta', status: 'draft', version: 1, publishedVersion: 0 },
    } });
    expect(phases.map((phase) => phase.state)).toEqual(['published', 'draft', 'none']);
    expect(phases[0].newerDraft).toBe(true);
    expect(phasesDone(phases)).toBe(1);
    expect(matchesPhaseFilter(phases, 'partial')).toBe(true);
    expect(matchesPhaseFilter(phases, 'drafts')).toBe(true);
    expect(matchesPhaseFilter(phases, 'ready')).toBe(false);
    expect(matchesPhaseFilter(lessonPhases({}), 'none')).toBe(true);
  });
  it('shows the Õpik sheet only when the lesson has one and does not count it in the filters', async () => {
    const { lessonPhases, matchesPhaseFilter } = await import('./libraryModel.js');
    const published = { status: 'published', version: 1, publishedVersion: 1 };
    expect(lessonPhases({ worksheetPhases: { discover: published } }).map((phase) => phase.id)).toEqual(['discover', 'practice', 'transfer']);
    const phases = lessonPhases({ worksheetPhases: { discover: published, practice: published, transfer: published, opik: { status: 'draft', version: 1, publishedVersion: 0 } } });
    expect(phases.map((phase) => phase.label)).toEqual(['Avasta', 'Harjuta', 'Kasuta', 'Õpik']);
    expect(phases[3].extra).toBe(true);
    expect(matchesPhaseFilter(phases, 'ready')).toBe(true);
    expect(matchesPhaseFilter(phases, 'drafts')).toBe(false);
  });
  it('a course with its own sheet names (phaseLabels) lists only those sheets, under those names', async () => {
    const { lessonPhases, lessonPhaseLabel, matchesPhaseFilter, modulePhaseProgress } = await import('./libraryModel.js');
    const published = { status: 'published', version: 1, publishedVersion: 1 };
    const phaseLabels = { discover: 'Täiskasvanu', practice: 'Laps' };
    const own = lessonPhases({ phaseLabels, worksheetPhases: { discover: published } });
    expect(own.map((phase) => [phase.id, phase.label, phase.state])).toEqual([['discover', 'Täiskasvanu', 'published'], ['practice', 'Laps', 'none']]);
    // „Kasuta” is not a missing sheet of such a lesson
    expect(matchesPhaseFilter(lessonPhases({ phaseLabels, worksheetPhases: { discover: published, practice: published } }), 'ready')).toBe(true);
    expect(lessonPhaseLabel({ phaseLabels }, 'practice')).toBe('Laps');
    expect(lessonPhaseLabel({}, 'practice')).toBe('Harjuta');
    expect(lessonPhaseLabel({ phaseLabels }, 'opik')).toBe('Õpik');
    // an empty or foreign phaseLabels keeps the three core phases
    expect(lessonPhases({ phaseLabels: {} }).map((phase) => phase.label)).toEqual(['Avasta', 'Harjuta', 'Kasuta']);
    expect(lessonPhases({ phaseLabels: { other: 'X' } }).map((phase) => phase.label)).toEqual(['Avasta', 'Harjuta', 'Kasuta']);
    const item = (source) => ({ withPhases: true, phases: lessonPhases(source) });
    expect(modulePhaseProgress([item({ phaseLabels, worksheetPhases: { discover: published, practice: published } }), item({ phaseLabels, worksheetPhases: { discover: published } })]))
      .toBe('Täiskasvanu 2/2 · Laps 1/2');
    // the default heading is unchanged
    expect(modulePhaseProgress([item({ worksheetPhases: { discover: published } }), item({})])).toBe('Avasta 1/2 · Harjuta 0/2 · Kasuta 0/2');
  });
  it('shows the newest date even when the lesson keeps updatedAt as a Firestore Timestamp', async () => {
    const { isoDate } = await import('./libraryModel.js');
    expect(isoDate({ toDate: () => new Date('2026-09-14T10:00:00Z') })).toBe('2026-09-14T10:00:00.000Z');
    expect(isoDate({ seconds: 1789392599, nanoseconds: 0 })).toMatch(/^2026-/);
    const [item] = buildLibraryItems([{ id: 'a2b1-007', title: 'Välimus', level: 'B1', updatedAt: { seconds: 1789392599, nanoseconds: 0 },
      worksheetPhases: { discover: { status: 'published', version: 10, publishedVersion: 10, updatedAt: '2026-10-18T06:26:48.914Z' } } }]);
    expect(item.updatedAt).toBe('2026-10-18T06:26:48.914Z');
  });
});

describe('subjects', () => {
  it('reads the subject from the level label and counts it', async () => {
    const { subjectOfLevel, subjectFacets } = await import('./libraryModel.js');
    expect(['A2', 'B1', 'C1', '9. klass emakeel', 'English A2', '—', ''].map(subjectOfLevel)).toEqual(['et', 'et', 'et', 'ek', 'en', '', '']);
    expect(['Eelkool 5–6 a', 'Kooliks valmis 6–7 a', '2.–3. klass 8–9 a'].map(subjectOfLevel)).toEqual(['kids', 'kids', 'kids']);
    expect(['5. klass matemaatika', '10. klass matemaatika lai', 'English 5. klass', '5. klass emakeel'].map(subjectOfLevel)).toEqual(['ma', 'ma', 'en', 'ek']);
    expect(subjectFacets([{ level: 'A2' }, { level: 'B2' }, { level: 'English B1' }]).map((f) => [f.key, f.count])).toEqual([['et', 2], ['en', 1]]);
  });
});

describe('module change date', () => {
  const lesson = (n, moduleKey, updatedAt) => ({ item: { lessonNumber: n, title: `T${n}`, moduleKey, level: 'B1', kind: 'curriculum', updatedAt } });
  it('shows the newest change of a module and the lessons changed that day', () => {
    const results = [lesson(26, 'm6', '2026-11-04T10:00:00Z'), lesson(27, 'm6', '2026-11-19T09:00:00Z'), lesson(28, 'm6', '2026-11-19T11:00:00Z'), lesson(29, 'm6', '')];
    expect(moduleChange(results)).toEqual({ at: '2026-11-19T11:00:00Z', day: '2026-11-19', lessons: ['27. T27', '28. T28'] });
    expect(moduleChange([lesson(1, 'm1', '')]).day).toBe('');
  });
  it('„Viimati muudetud” keeps a module in one section, the latest changed module first', () => {
    const results = [lesson(51, 'm11', '2026-11-19T09:00:00Z'), lesson(26, 'm6', '2026-11-18T09:00:00Z'), lesson(52, 'm11', '2026-11-04T09:00:00Z')];
    const sections = sectionsByRecentModule(results);
    expect(sections.map((s) => [s.key, s.results.length])).toEqual([['m11', 2], ['m6', 1]]);
  });
});
