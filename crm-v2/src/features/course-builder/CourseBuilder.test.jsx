import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import ConfirmHost from '../../components/ui/ConfirmHost.jsx';
import CoursePage from './CoursePage.jsx';
import NewCourseDialog from './NewCourseDialog.jsx';
import LibraryPage from '../library/LibraryPage.jsx';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };

function Where() { const location = useLocation(); return <output data-testid="where">{location.pathname}{location.search}</output>; }

describe('NewCourseDialog', () => {
  it('creates a course from the form', async () => {
    const repository = { create: vi.fn().mockResolvedValue({ id: 'kursus-minu-abc123', title: 'Minu kursus' }) };
    const onCreated = vi.fn();
    render(<NewCourseDialog repository={repository} user={user} onClose={() => {}} onCreated={onCreated} />);
    fireEvent.change(screen.getByLabelText('Kursuse nimi'), { target: { value: 'Minu kursus' } });
    fireEvent.click(screen.getByRole('radio', { name: 'Noored 13–18' }));
    fireEvent.click(screen.getByRole('radio', { name: 'Üks leht' }));
    fireEvent.change(screen.getByLabelText('Tunde kokku (plaan)'), { target: { value: '20' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo kursus' }));
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ id: 'kursus-minu-abc123', title: 'Minu kursus' }));
    expect(repository.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Minu kursus', subject: 'et', levelFrom: 'A2', levelTo: 'B1', audience: 'teens', lessonShape: 'single', plannedLessons: '20' }), { user });
  });

  it('does not save a course without a name or with a taken name', async () => {
    const repository = { create: vi.fn() };
    render(<NewCourseDialog repository={repository} user={user} takenTitles={['Õhtune B1']} onClose={() => {}} onCreated={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Loo kursus' }));
    expect(await screen.findByText(/Kirjuta kursuse nimi/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Kursuse nimi'), { target: { value: 'õhtune b1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo kursus' }));
    expect(await screen.findByText(/juba olemas/)).toBeInTheDocument();
    expect(repository.create).not.toHaveBeenCalled();
  });

  it('offers school grades for maths', () => {
    render(<NewCourseDialog repository={{ create: vi.fn() }} user={user} onClose={() => {}} onCreated={() => {}} />);
    fireEvent.change(screen.getByLabelText('Aine'), { target: { value: 'ma' } });
    expect(within(screen.getByLabelText('Sihttase')).getByRole('option', { name: '12. klass' })).toBeInTheDocument();
  });
});

const published = { status: 'published', version: 1, publishedVersion: 1 };
function courseData() {
  return {
    course: { id: 'kursus-minu-abc123', type: 'course', title: 'Minu kursus', subject: 'et', levelFrom: 'A2', levelTo: 'B1', audience: 'adults', lessonMinutes: 60, plannedLessons: 40, lessonShape: 'three',
      modules: [{ id: 'm-1', title: 'Mina ja minu päev', goal: 'räägin oma päevast', order: 1 }, { id: 'm-2', title: 'Kodu ja linn', goal: '', order: 2 }], continueRequests: [] },
    lessons: [
      { id: 'kursus-minu-abc123-t1', title: 'Tere, ma olen …', languageFocus: 'olema', roadmapModuleId: 'm-1', order: 1, worksheetPhases: { discover: published, practice: published, transfer: published } },
      { id: 'kursus-minu-abc123-t2', title: 'Kus sa käid?', languageFocus: 'kus/kuhu', roadmapModuleId: 'm-1', order: 2, worksheetPhases: { discover: published } },
      { id: 'kursus-minu-abc123-t3', title: 'Minu nädal', languageFocus: 'nädalapäevad', roadmapModuleId: 'm-1', order: 3, courseDraft: true },
    ],
  };
}
function renderCourse(repository) {
  render(<MemoryRouter initialEntries={['/library/courses/kursus-minu-abc123']}><AuthContext.Provider value={{ user }}><ConfirmHost /><Routes><Route path="/library/courses/:courseId" element={<CoursePage repository={repository} />} /><Route path="*" element={<Where />} /></Routes></AuthContext.Provider></MemoryRouter>);
}
const repo = (data = courseData()) => ({
  load: vi.fn().mockResolvedValue(data),
  addModule: vi.fn().mockResolvedValue([...data.course.modules, { id: 'm-3', title: 'Pood', order: 3 }]),
  updateModule: vi.fn().mockResolvedValue([]),
  moveModule: vi.fn().mockResolvedValue([]),
  addLesson: vi.fn().mockResolvedValue({ id: 'new' }),
  updateLesson: vi.fn().mockResolvedValue(),
  deleteLesson: vi.fn().mockResolvedValue(),
  confirmDraft: vi.fn().mockResolvedValue(),
  requestContinue: vi.fn().mockResolvedValue([]),
});

describe('CoursePage', () => {
  it('shows modules with counts and lessons with sheet links into the constructor', async () => {
    renderCourse(repo());
    expect(await screen.findByRole('heading', { name: 'Minu kursus' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /1\. Mina ja minu päev\s*1\/3/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /2\. Kodu ja linn\s*0\/0/ })).toBeInTheDocument();
    const first = screen.getByText('Tere, ma olen …').closest('li');
    expect(within(first).getByRole('link', { name: 'Avasta ✓' })).toHaveAttribute('href', '/library/lessons/kursus-minu-abc123-t1/worksheets/discover');
    const second = screen.getByText('Kus sa käid?').closest('li');
    expect(within(second).getByRole('link', { name: 'Kasuta' })).toHaveAttribute('href', '/library/lessons/kursus-minu-abc123-t2/worksheets/transfer');
    // a lesson with a sheet cannot be deleted, a draft without sheets can
    expect(within(second).queryByRole('button', { name: /Kustuta tund/ })).not.toBeInTheDocument();
    const draft = screen.getByText('Minu nädal').closest('li');
    expect(draft).toHaveClass('is-draft');
    expect(within(draft).getByText('abiline · mustand')).toBeInTheDocument();
    expect(within(draft).getByRole('link', { name: 'Vaata' })).toHaveAttribute('href', '/library/lessons/kursus-minu-abc123-t3/worksheets');
  });

  it('confirms an assistant draft and asks the assistant to continue', async () => {
    const repository = repo();
    renderCourse(repository);
    const draft = (await screen.findByText('Minu nädal')).closest('li');
    fireEvent.click(within(draft).getByRole('button', { name: 'Kinnita' }));
    await waitFor(() => expect(repository.confirmDraft).toHaveBeenCalledWith('kursus-minu-abc123-t3', { user }));
    fireEvent.click(screen.getByRole('button', { name: /Jätka minu näidise järgi/ }));
    await waitFor(() => expect(repository.requestContinue).toHaveBeenCalledWith(expect.objectContaining({ id: 'kursus-minu-abc123' }), 'm-1', { user }));
    expect(await screen.findByText('Palutud: abiline teeb järgmised tunnid mustandina.')).toBeInTheDocument();
  });

  it('shows a pending request and blocks a second one', async () => {
    const data = courseData();
    data.course.continueRequests = [{ moduleId: 'm-1', at: '2026-12-20T10:00:00.000Z', byUid: 'teacher-1', byName: 'Õpetaja', status: 'pending', count: 2 }];
    renderCourse(repo(data));
    expect(await screen.findByText(/Palutud: abiline teeb järgmised tunnid mustandina \(palus Õpetaja\)/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Jätka minu näidise järgi/ })).toBeDisabled();
  });

  it('needs a sample sheet before the assistant can continue a module', async () => {
    renderCourse(repo());
    fireEvent.click(await screen.findByRole('button', { name: /2\. Kodu ja linn/ }));
    expect(screen.getByRole('button', { name: /Jätka minu näidise järgi/ })).toBeDisabled();
  });

  it('adds a module and a lesson, moves and renames a module, deletes an empty lesson', async () => {
    const repository = repo();
    renderCourse(repository);
    fireEvent.click(await screen.findByRole('button', { name: /Lisa moodul/ }));
    fireEvent.change(screen.getByLabelText('Mooduli nimi'), { target: { value: 'Pood ja raha' } });
    fireEvent.change(screen.getByLabelText('Eesmärk (mida õppija oskab)'), { target: { value: 'ostan poes' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lisa moodul' }));
    await waitFor(() => expect(repository.addModule).toHaveBeenCalledWith(expect.objectContaining({ id: 'kursus-minu-abc123' }), { title: 'Pood ja raha', goal: 'ostan poes' }));

    fireEvent.click(await screen.findByRole('button', { name: /1\. Mina ja minu päev/ }));
    fireEvent.click(screen.getByRole('button', { name: /Lisa tund/ }));
    fireEvent.change(screen.getByLabelText('Tunni pealkiri'), { target: { value: 'Minu hommik' } });
    fireEvent.change(screen.getByLabelText('Teema · grammatika (lühidalt)'), { target: { value: 'kellaaeg' } });
    fireEvent.click(screen.getByRole('button', { name: 'Lisa tund' }));
    await waitFor(() => expect(repository.addLesson).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ id: 'm-1' }), expect.any(Array), { title: 'Minu hommik', topicLine: 'kellaaeg' }, { user }));

    fireEvent.click(screen.getByRole('button', { name: 'Moodul alla: Mina ja minu päev' }));
    await waitFor(() => expect(repository.moveModule).toHaveBeenCalledWith(expect.anything(), expect.any(Array), 'm-1', 1));

    fireEvent.click(screen.getByRole('button', { name: /Muuda moodulit/ }));
    fireEvent.change(screen.getByLabelText('Mooduli nimi'), { target: { value: 'Minu päev' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(repository.updateModule).toHaveBeenCalledWith(expect.anything(), expect.any(Array), 'm-1', { title: 'Minu päev', goal: 'räägin oma päevast' }));

    const draft = (await screen.findByText('Minu nädal')).closest('li');
    fireEvent.click(within(draft).getByRole('button', { name: 'Kustuta tund: Minu nädal' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Kustuta' }));
    await waitFor(() => expect(repository.deleteLesson).toHaveBeenCalledWith(expect.objectContaining({ id: 'kursus-minu-abc123-t3' })));
  });
});

describe('Õppevara → Loo uus → Kursus', () => {
  const library = {
    curriculumLessons: [{ id: 'kursus-minu-abc123-t1', type: 'lesson', title: 'Tere', level: 'Minu kursus', courseSubject: 'et', curriculumId: 'kursus-minu-abc123', roadmapManaged: true, roadmapModuleTitle: 'Mina', roadmapModuleNumber: 1, order: 1 }, { id: 'a2-001', title: 'Vana', level: 'A2' }],
    courses: [{ id: 'kursus-minu-abc123', type: 'course', title: 'Minu kursus', subject: 'et' }, { id: 'kursus-tuhi-xyz789', type: 'course', title: 'Tühi kursus', subject: 'ma' }],
    exercises: [],
  };
  const renderLibrary = (path, courseRepository) => render(<MemoryRouter initialEntries={[path]}><AuthContext.Provider value={{ user }}><Routes><Route path="/library" element={<LibraryPage repository={{ list: vi.fn().mockResolvedValue(library) }} studentRepository={{ list: vi.fn() }} groupRepository={{ list: vi.fn() }} courseRepository={courseRepository} />} /><Route path="*" element={<Where />} /></Routes></AuthContext.Provider></MemoryRouter>);

  it('opens the dialog from the menu and goes to the new course page', async () => {
    const courseRepository = { create: vi.fn().mockResolvedValue({ id: 'kursus-uus-abc123', title: 'Uus' }) };
    renderLibrary('/library?aine=et&tase=A2', courseRepository);
    fireEvent.click(await screen.findByRole('button', { name: /Kursus\s*moodulid → tunnid → 3 lehte/ }));
    fireEvent.change(screen.getByLabelText('Kursuse nimi'), { target: { value: 'Minu kursus' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo kursus' }));
    // the title is already a level in Õppevara
    expect(await screen.findByText(/juba olemas/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Kursuse nimi'), { target: { value: 'Uus kursus' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo kursus' }));
    expect(await screen.findByTestId('where')).toHaveTextContent('/library/courses/kursus-uus-abc123');
  });

  it('links the course level chip and the empty course to their pages', async () => {
    renderLibrary('/library?aine=et&tase=Minu%20kursus', { create: vi.fn() });
    expect(await screen.findByRole('link', { name: 'Ava kursuse leht →' })).toHaveAttribute('href', '/library/courses/kursus-minu-abc123');
    expect(screen.getByRole('button', { name: /^Minu kursus \d/, pressed: true })).toBeInTheDocument();
  });

  it('lists the courses of the subject when no course level is chosen', async () => {
    renderLibrary('/library?aine=et&tase=A2', { create: vi.fn() });
    const nav = await screen.findByRole('navigation', { name: 'Veebis loodud kursused' });
    expect(within(nav).getByRole('link', { name: 'Minu kursus' })).toHaveAttribute('href', '/library/courses/kursus-minu-abc123');
    expect(within(nav).getByRole('link', { name: 'Tühi kursus' })).toHaveAttribute('href', '/library/courses/kursus-tuhi-xyz789');
  });
});
