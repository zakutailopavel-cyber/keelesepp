import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';

vi.mock('../homework/WorksheetPlayer.jsx', () => ({ default: ({ assignment }) => <div>Mängija: {assignment.lessonId} {assignment.phase}</div> }));
vi.mock('../calendar/lessonTopic.js', () => ({
  buildTopicCatalog: () => ({ byId: new Map(), levels: [{ key: 'B2', label: 'B2', modules: [{ key: 'm1', label: 'Moodul 1', lessons: [{ id: 'b1b2-001', title: 'Tervitus', number: 1 }, { id: 'b1b2-002', title: 'Pere', number: 2 }] }, { key: 'm2', label: 'Moodul 2', lessons: [{ id: 'b1b2-003', title: 'Kodu', number: 3 }, { id: 'b1b2-004', title: 'Töö', number: 4 }] }] }] }),
}));
const { default: StudentCoursePage } = await import('./StudentCoursePage.jsx');
const { courseLessons } = await import('./selfStudyNext.js');

const repo = (student, assignments = []) => ({
  students: vi.fn().mockResolvedValue([student]),
  curriculum: vi.fn().mockResolvedValue([]),
  assignments: vi.fn().mockResolvedValue(assignments),
  sheets: vi.fn().mockResolvedValue([{ id: 'discover', worksheetDocStatus: 'published', publishedWorksheetDoc: { blocks: [{ id: 'x', type: 'text' }] } }]),
  start: vi.fn(async ({ lesson, phase }) => ({ id: 'new', lessonId: lesson.id, phase })),
});
const renderPage = (repository) => render(<MemoryRouter><AuthContext.Provider value={{ user: { uid: 'u1', roles: ['student'] } }}><StudentCoursePage repository={repository} /></AuthContext.Provider></MemoryRouter>);

describe('Minu kursus (owner 2026-10-23)', () => {
  it('a self-study student starts the next lesson himself', async () => {
    const repository = repo({ id: 's1', name: 'Liudmila', level: 'B2', isSelfStudent: true }, [{ lessonId: 'b1b2-001', phase: 'discover', status: 'done', score: { correct: 9, total: 10 } }, { lessonId: 'b1b2-001', phase: 'practice', status: 'done' }, { lessonId: 'b1b2-001', phase: 'transfer', status: 'done' }]);
    renderPage(repository);
    expect(await screen.findByRole('heading', { name: '2. Pere' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Alusta/ }));
    await waitFor(() => expect(repository.start).toHaveBeenCalledWith(expect.objectContaining({ phase: 'discover', lesson: expect.objectContaining({ id: 'b1b2-002' }) })));
    expect(await screen.findByText('Mängija: b1b2-002 discover')).toBeInTheDocument();
    expect(screen.getByText('1/2 tundi tehtud')).toBeInTheDocument();
  });

  it('a student with a teacher and nothing passed sees only the next lesson, locked (variant C, owner 2026-12-11)', async () => {
    const repository = repo({ id: 's2', name: 'Mia', level: 'B2' });
    renderPage(repository);
    expect(await screen.findByRole('heading', { name: '1. Tervitus' })).toBeInTheDocument();
    expect(screen.getByText(/Avaneb tunnis koos õpetajaga/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Alusta/ })).toBeNull();
    expect(screen.queryByText('Moodul 1')).toBeNull();
    expect(screen.queryByText(/Pere|Kodu|Töö/)).toBeNull();
    expect(repository.sheets).not.toHaveBeenCalled();
  });
});

describe('Õpi ise: one lesson at a time, the next opens at ≥ 70 % (owner 2026-12-13)', () => {
  const self = { id: 's9', name: 'Mari Tamm', level: 'B2', isSelfStudent: true };
  it('a new self-learner: lesson 1 to start, lesson 2 locked with the reason', async () => {
    const repository = repo(self);
    renderPage(repository);
    expect(await screen.findByRole('heading', { name: '1. Tervitus' })).toBeInTheDocument();
    expect(screen.getByText(/Avaneb, kui eelmine tund on tehtud vähemalt 70 %-le/)).toBeInTheDocument();
    expect(screen.getByText('2. Pere').closest('li')).toHaveClass('is-locked');
    expect(screen.queryByText('Moodul 2')).toBeInTheDocument();
  });

  it('three sheets in but 64 %: the yellow box, lesson 2 stays locked, „Tee „Harjuta” uuesti” makes a new try', async () => {
    const repository = repo(self, [
      { id: 'd', lessonId: 'b1b2-001', phase: 'discover', status: 'done', score: { pct: 80 } },
      { id: 'p', lessonId: 'b1b2-001', phase: 'practice', status: 'done', score: { pct: 48 } },
      { id: 't', lessonId: 'b1b2-001', phase: 'transfer', status: 'done' },
    ]);
    repository.sheets.mockResolvedValue([{ id: 'practice', worksheetDocStatus: 'published', publishedWorksheetDoc: { blocks: [{ id: 'x', type: 'text' }] } }]);
    renderPage(repository);
    expect(await screen.findByText(/Praegu 64 %/)).toBeInTheDocument();
    expect(screen.getByText('2. Pere').closest('li')).toHaveClass('is-locked');
    fireEvent.click(screen.getAllByRole('button', { name: /Tee „Harjuta” uuesti/ })[0]);
    await waitFor(() => expect(repository.start).toHaveBeenCalledWith(expect.objectContaining({ phase: 'practice', lesson: expect.objectContaining({ id: 'b1b2-001' }) })));
  });

  it('a second, better try counts: lesson 2 opens', async () => {
    const repository = repo(self, [
      { lessonId: 'b1b2-001', phase: 'discover', status: 'done', score: { pct: 80 } },
      { lessonId: 'b1b2-001', phase: 'practice', status: 'done', score: { pct: 48 } },
      { lessonId: 'b1b2-001', phase: 'practice', status: 'done', score: { pct: 90 } },
      { lessonId: 'b1b2-001', phase: 'transfer', status: 'done' },
    ]);
    renderPage(repository);
    expect(await screen.findByRole('heading', { name: '2. Pere' })).toBeInTheDocument();
    expect(screen.queryByText(/Praegu \d+ %/)).toBeNull();
    expect(screen.getByText('✓ 85 %')).toBeInTheDocument();
  });
});

describe('Minu kursus opens the course „Minu areng” talks about (walkthrough 2026-11-01)', () => {
  it('counts a lesson held with the teacher as done and goes on after it', async () => {
    const repository = { ...repo({ id: 's3', name: 'Mia', level: 'B2' }), lessons: vi.fn().mockResolvedValue([{ topicLessonId: 'b1b2-001', status: 'Toimunud' }]) };
    renderPage(repository);
    expect(await screen.findByRole('heading', { name: '2. Pere' })).toBeInTheDocument();
    expect(repository.lessons).toHaveBeenCalledWith(['s3']);
    expect(screen.getByText('1 tund tehtud')).toBeInTheDocument();
  });

  it('shows only lessons he passed or got sheets for; a passed lesson opens again for review; later lessons stay hidden', async () => {
    const repository = { ...repo({ id: 's4', name: 'Mia', level: 'B2' }, [{ id: 'a3', lessonId: 'b1b2-003', phase: 'practice', status: 'new' }]),
      lessons: vi.fn().mockResolvedValue([{ topicLessonId: 'b1b2-001', status: 'Toimunud' }, { topicLessonId: 'b1b2-002', status: 'Toimunud' }]) };
    renderPage(repository);
    // the next lesson (3) has a sheet from the teacher: not locked, and in the list with that sheet only
    expect(await screen.findByRole('heading', { name: '3. Kodu' })).toBeInTheDocument();
    expect(screen.queryByText(/Avaneb tunnis/)).toBeNull();
    expect(screen.queryByText(/Töö/)).toBeNull();
    expect(screen.getByText('Moodul 1')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Moodul 1'));
    expect(screen.getByText('1. Tervitus')).toBeInTheDocument();
    const avasta = screen.getAllByRole('button', { name: /Avasta/ })[0];
    expect(avasta).toBeEnabled();
    fireEvent.click(avasta);
    await waitFor(() => expect(repository.start).toHaveBeenCalledWith(expect.objectContaining({ phase: 'discover', lesson: expect.objectContaining({ id: 'b1b2-001' }) })));
  });

  it('a submitted sheet makes the lesson passed even without the calendar mark', async () => {
    const repository = repo({ id: 's5', name: 'Mia', level: 'B2' }, [{ id: 'a1', lessonId: 'b1b2-001', phase: 'discover', status: 'done', score: { pct: 80 } }]);
    renderPage(repository);
    // lesson 1 is begun and not finished, so it is also the next lesson (heading) — and in the list for review
    expect(await screen.findAllByText('1. Tervitus')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Harjuta/ })).toBeEnabled();
    expect(screen.queryByText(/Kodu|Töö/)).toBeNull();
  });
});

describe('courseLessons', () => {
  it('keeps only the course lessons when the library has them, so old personal lessons stay out', () => {
    const lessons = [{ id: 'b1b2-001', roadmapManaged: true }, { id: 'old', title: 'Konstantin' }];
    expect(courseLessons(lessons).map((lesson) => lesson.id)).toEqual(['b1b2-001']);
    expect(courseLessons([{ id: 'old' }]).map((lesson) => lesson.id)).toEqual(['old']);
  });
});

describe('StudentCoursePage — a lesson opened from the home page\'s „Rada” (?tund=)', () => {
  it('opens the module of that lesson and marks its row', async () => {
    const lessons = [1, 2, 3, 4].map((n) => ({ id: `b1b2-00${n}`, type: 'lesson', level: 'B2', curriculumId: 'est-b1-b2-roadmap-v1', subject: 'Eesti keel', roadmapManaged: true, roadmapLessonId: `b1b2-00${n}`,
      roadmapModuleId: `b1b2-module-0${n < 3 ? 1 : 2}`, roadmapModuleNumber: n < 3 ? 1 : 2, roadmapModuleTitle: n < 3 ? 'Esimene' : 'Teine', topic: `0${n < 3 ? 1 : 2}. ${n < 3 ? 'Esimene' : 'Teine'}`, roadmapLessonNumber: n, order: n, title: `Teema ${n}` }));
    const repository = {
      students: async () => [{ id: 'c1', level: 'B1', targetLevel: 'B2', isSelfStudent: true }], curriculum: async () => lessons, assignments: async () => [], lessons: async () => [],
      sheets: async () => [], start: async () => null,
    };
    const { container } = render(<MemoryRouter initialEntries={['/student/kursus?tund=b1b2-003']}><AuthContext.Provider value={{ user: { uid: 'u1', roles: ['student'] } }}><StudentCoursePage repository={repository} /></AuthContext.Provider></MemoryRouter>);
    // without the link the first module (the next lesson's) would be the open one
    await waitFor(() => expect(container.querySelector('#tund-b1b2-003')).not.toBeNull());
    expect(container.querySelector('#tund-b1b2-003')).toHaveClass('is-target', 'is-locked');
    expect(container.querySelector('#tund-b1b2-002')).toBeNull();
  });
});
