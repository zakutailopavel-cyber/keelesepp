import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import LibraryPage from './LibraryPage.jsx';
import { sampleDocument } from '../worksheet-studio/engine/sample.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const data = {
  curriculumLessons: [
    { id: 'lesson-1', title: 'Pere tunnikava', description: 'Tund perest', subject: 'Eesti keel', level: 'A1', topic: 'Minu pere' },
    { id: 'worksheet-1', title: 'Pere tööleht', subject: 'Eesti keel', level: 'A1', topic: 'Minu pere', worksheetData: { blocks: [{ type: 'text', content: 'Loe juhis tähelepanelikult.' }, { type: 'fill', text: 'Minu [ema] nimi on Mari.' }] }, files: [{ name: 'Pere.pdf', url: 'https://files.example/Pere.pdf' }, { name: 'Perepilt.png', url: 'https://files.example/Perepilt.png' }] },
  ],
  exercises: [
    { id: 'exercise-1', title: 'Family match', subject: 'Inglise keel', level: 'A1', topic: 'My family', type: 'match' },
  ],
};

function renderPage(libraryData = data, path = '/library', worksheetRepository = undefined) {
  const repository = {
    list: vi.fn().mockResolvedValue(libraryData),
    assign: vi.fn().mockResolvedValue({ count: 1 }),
    saveMaterial: vi.fn().mockResolvedValue({ id: 'material-1', title: 'Uus materjal', created: true }),
    saveExercise: vi.fn().mockResolvedValue({ id: 'exercise-new', title: 'Uus harjutus', created: true }),
    uploadFile: vi.fn().mockResolvedValue({ name: 'Uus.pdf', url: 'https://files.example/Uus.pdf', size: 1200, type: 'application/pdf', storagePath: 'curriculum/Uus.pdf' }),
    deleteUploadedFile: vi.fn().mockResolvedValue(undefined),
  };
  const studentRepository = { list: vi.fn().mockResolvedValue({ items: [{ id: 'student-1', name: 'Mari', subject: 'Eesti keel', level: 'A1', group: 'A1 õhturühm', active: true }, { id: 'student-2', name: 'Jaan', subject: 'Eesti keel', level: 'A1', group: 'A1 õhturühm', active: true }] }) };
  const groupRepository = { list: vi.fn().mockResolvedValue([{ id: 'group-1', name: 'A1 õhturühm', students: ['student-1', 'student-2'] }]) };
  const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };
  render(<MemoryRouter initialEntries={[path]}><AuthContext.Provider value={{ user }}><LibraryPage repository={repository} studentRepository={studentRepository} groupRepository={groupRepository} {...(worksheetRepository ? { worksheetRepository } : {})} /></AuthContext.Provider></MemoryRouter>);
  return { repository, studentRepository, groupRepository, user };
}

describe('LibraryPage', () => {
  it('lets an admin add lesson plans to curriculum lessons that do not have one', async () => {
    const repository = { list: vi.fn().mockResolvedValue({ curriculumLessons: [{ id: 'a2b1-001', title: 'A2 lähtediagnostika', level: 'B1', roadmapManaged: true, description: '' }, { id: 'a2b1-002', title: 'Minu päev', level: 'B1', roadmapManaged: true, descriptionSource: 'lesson-plan-v1', description: 'Цель урока: …' }], exercises: [] }) };
    const curriculumInstaller = { installA2: vi.fn(), refreshLessonPlans: vi.fn().mockResolvedValue({ updated: 1, kept: 0, total: 2 }) };
    render(<MemoryRouter><AuthContext.Provider value={{ user: { uid: 'a', displayName: 'Admin', roles: ['admin'] } }}><LibraryPage repository={repository} studentRepository={{ list: vi.fn().mockResolvedValue({ items: [] }) }} groupRepository={{ list: vi.fn().mockResolvedValue([]) }} curriculumInstaller={curriculumInstaller} /></AuthContext.Provider></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tunniplaanid \(1\)/ }));
    expect(await screen.findByText(/Tunniplaanid lisati 1 tunnile/)).toBeInTheDocument();
    expect(curriculumInstaller.refreshLessonPlans).toHaveBeenCalledWith({ user: expect.objectContaining({ uid: 'a' }) });
  });

  it('shows the grammar topics of a level first, with the lesson and its Õpik sheet', async () => {
    const published = { status: 'published', version: 1, publishedVersion: 1 };
    const grammar = { curriculumLessons: [
      { id: 'a2-003', title: 'Olen, elan, räägin', level: 'A2', roadmapManaged: true, worksheetPhases: { discover: published, opik: published } },
      { id: 'a2-007', title: 'Kelle oma? Genitiiv', level: 'A2', roadmapManaged: true, worksheetPhases: { discover: published } },
    ], exercises: [] };
    renderPage(grammar, '/library?tase=A2');
    const block = (await screen.findByText('Grammatikateemad')).closest('.lib2-grammar');
    expect(within(block).getByText('Olema, olevik ja eitus')).toBeInTheDocument();
    expect(within(block).getByText('Omastav: kelle? kelle oma?')).toBeInTheDocument();
    expect(within(block).getAllByRole('button', { name: 'Õpik' })).toHaveLength(1);
    expect(within(block).queryByText('Käskiv kõneviis')).not.toBeInTheDocument();
  });

  it('shows no grammar block without a level', async () => {
    renderPage(data, '/library');
    await screen.findByText('Pere tunnikava');
    expect(screen.queryByText('Grammatikateemad')).not.toBeInTheDocument();
  });

  it('opens the assignment of a material straight from the constructor link (?assign=)', async () => {
    renderPage(data, '/library?assign=lesson-1');
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Pere tunnikava');
  });

  it('assigns the published Avasta / Harjuta / Kasuta sheet, not the lesson plan, from the sheet constructor (&leht=)', async () => {
    const sheet = sampleDocument();
    const worksheetRepository = { list: vi.fn().mockResolvedValue([{ worksheetId: 'discover', publishedWorksheetDoc: { blocks: [] } }, { worksheetId: 'practice', worksheetDocStatus: 'published', publishedWorksheetDoc: sheet }]) };
    const { repository } = renderPage(data, '/library?assign=lesson-1&leht=practice', worksheetRepository);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Pere tunnikava · Harjuta');
    expect(within(dialog).getByText(/Tööleht ilmub õpilase kabinetti/)).toBeInTheDocument();
    fireEvent.click(await within(dialog).findByText('Mari'));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Määra 1 õpilasele/ }));
    await waitFor(() => expect(repository.assign).toHaveBeenCalled());
    const { item } = repository.assign.mock.calls[0][0];
    expect(item).toMatchObject({ type: 'worksheet', phase: 'practice', sourceId: 'lesson-1', level: sheet.meta.level || 'A1' });
    expect(item.source.publishedWorksheetDoc).toBe(sheet);
    expect(worksheetRepository.list).toHaveBeenCalledWith('lesson-1');
  });

  it('„Kontrolltöö / eksam — avaneb kohe”: ticked for a mock exam, sent as alwaysOpen; unticked for a plain sheet (owner 2026-12-25)', async () => {
    const exam = { ...sampleDocument(), blocks: [{ id: 'h', type: 'exampart', data: { minutes: 50, lock: true } }, ...sampleDocument().blocks] };
    const examData = { ...data, curriculumLessons: [...data.curriculumLessons, { id: 'exam-1', title: '9. klassi proovieksam 1', subject: 'Eesti keel', level: 'Sorteerimata', topic: '' }] };
    const worksheetRepository = { list: vi.fn().mockResolvedValue([{ worksheetId: 'practice', worksheetDocStatus: 'published', publishedWorksheetDoc: exam }]) };
    const { repository } = renderPage(examData, '/library?assign=exam-1&leht=practice', worksheetRepository);
    const dialog = await screen.findByRole('dialog');
    const box = within(dialog).getByRole('checkbox', { name: /Kontrolltöö \/ eksam/ });
    expect(box).toBeChecked();
    fireEvent.click(await within(dialog).findByText('Mari'));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Määra 1 õpilasele/ }));
    await waitFor(() => expect(repository.assign).toHaveBeenCalledWith(expect.objectContaining({ alwaysOpen: true })));
  });

  it('a plain lesson sheet: the test box starts unticked and nothing extra is sent', async () => {
    const worksheetRepository = { list: vi.fn().mockResolvedValue([{ worksheetId: 'practice', worksheetDocStatus: 'published', publishedWorksheetDoc: sampleDocument() }]) };
    const { repository } = renderPage(data, '/library?assign=lesson-1&leht=practice', worksheetRepository);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByRole('checkbox', { name: /Kontrolltöö \/ eksam/ })).not.toBeChecked();
    fireEvent.click(await within(dialog).findByText('Mari'));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Määra 1 õpilasele/ }));
    await waitFor(() => expect(repository.assign).toHaveBeenCalled());
    expect(repository.assign.mock.calls[0][0]).not.toHaveProperty('alwaysOpen');
  });

  it('a sheet the student still has open: asks first, „Jätka olemasolevat” is the default, „Loo uus katse” is explicit (audit 05)', async () => {
    const { RepeatAssignmentError } = await import('../homework/assignmentRepeats.js');
    const sheet = sampleDocument();
    const worksheetRepository = { list: vi.fn().mockResolvedValue([{ worksheetId: 'practice', worksheetDocStatus: 'published', publishedWorksheetDoc: sheet }]) };
    const { repository } = renderPage(data, '/library?assign=lesson-1&leht=practice', worksheetRepository);
    const open = [{ studentId: 'student-1', studentName: 'Mari', lessonId: 'lesson-1', phase: 'practice', title: 'Pere tunnikava · Harjuta', existing: { id: 'old-1', assignedAt: '2026-11-12T10:00:00Z', answered: 2 } }];
    repository.assign.mockImplementation(async ({ repeats }) => {
      if (repeats === 'ask') throw new RepeatAssignmentError(open);
      return { count: 1, created: repeats === 'new' ? 1 : 0, continued: repeats === 'new' ? 0 : 1, assignments: [{ id: repeats === 'new' ? 'n1' : 'old-1', studentId: 'student-1' }] };
    });
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(await within(dialog).findByText('Mari'));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Määra 1 õpilasele/ }));
    const question = await within(dialog).findByRole('alertdialog', { name: 'Leht on juba antud' });
    expect(question).toHaveTextContent('See leht on õpilasel juba pooleli: Mari');
    const keep = within(question).getByRole('button', { name: 'Jätka olemasolevat' });
    expect(keep).toHaveFocus();
    expect(within(dialog).getByRole('button', { name: /^Määra 1 õpilasele/ })).toBeDisabled();
    fireEvent.click(keep);
    await waitFor(() => expect(repository.assign).toHaveBeenCalledTimes(2));
    expect(repository.assign.mock.calls.map(([call]) => call.repeats)).toEqual(['ask', 'continue']);
    expect(await screen.findByText(/olemasolevat jätkatakse 1/)).toBeInTheDocument();
  });

  it('„Loo uus katse” gives the sheet again', async () => {
    const { RepeatAssignmentError } = await import('../homework/assignmentRepeats.js');
    const sheet = sampleDocument();
    const worksheetRepository = { list: vi.fn().mockResolvedValue([{ worksheetId: 'practice', worksheetDocStatus: 'published', publishedWorksheetDoc: sheet }]) };
    const { repository } = renderPage(data, '/library?assign=lesson-1&leht=practice', worksheetRepository);
    repository.assign.mockImplementation(async ({ repeats }) => {
      if (repeats === 'ask') throw new RepeatAssignmentError([{ studentId: 'student-1', studentName: 'Mari', lessonId: 'lesson-1', phase: 'practice', existing: { id: 'old-1' } }]);
      return { count: 1, created: 1, continued: 0, assignments: [] };
    });
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(await within(dialog).findByText('Mari'));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Määra 1 õpilasele/ }));
    fireEvent.click(await within(dialog).findByRole('button', { name: 'Loo uus katse' }));
    await waitFor(() => expect(repository.assign.mock.calls.map(([call]) => call.repeats)).toEqual(['ask', 'new']));
    expect(await screen.findByText(/määrati 1 õpilasele/)).toBeInTheDocument();
  });

  it('assigns one task of the published sheet from the block bar (&plokk=)', async () => {
    const sheet = sampleDocument();
    const task = sheet.blocks.find((block) => block.data?.title);
    const worksheetRepository = { list: vi.fn().mockResolvedValue([{ worksheetId: 'practice', worksheetDocStatus: 'published', publishedWorksheetDoc: sheet }]) };
    const { repository } = renderPage(data, `/library?assign=lesson-1&leht=practice&plokk=${task.id}`, worksheetRepository);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent(`Pere tunnikava · Harjuta · ${task.data.title}`);
    fireEvent.click(await within(dialog).findByText('Mari'));
    fireEvent.click(within(dialog).getByRole('button', { name: /^Määra 1 õpilasele/ }));
    await waitFor(() => expect(repository.assign).toHaveBeenCalled());
    const { item } = repository.assign.mock.calls[0][0];
    expect(item).toMatchObject({ type: 'worksheet', phase: 'practice', block: task.id });
    expect(item.source.publishedWorksheetDoc.blocks).toEqual([task]);
    expect(item.source.publishedWorksheetDoc.meta).toBe(sheet.meta);
  });

  it('says so when the task is not on the published sheet', async () => {
    const worksheetRepository = { list: vi.fn().mockResolvedValue([{ worksheetId: 'practice', worksheetDocStatus: 'published', publishedWorksheetDoc: sampleDocument() }]) };
    renderPage(data, '/library?assign=lesson-1&leht=practice&plokk=missing', worksheetRepository);
    expect(await screen.findByText(/Seda ülesannet pole avaldatud lehel/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('says so when the chosen sheet has no published version', async () => {
    const worksheetRepository = { list: vi.fn().mockResolvedValue([{ worksheetId: 'transfer', worksheetDocStatus: 'draft', worksheetDoc: sampleDocument() }]) };
    renderPage(data, '/library?assign=lesson-1&leht=transfer', worksheetRepository);
    expect(await screen.findByText(/pole avaldatud versiooni/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows a never-published worksheet as Tööleht, labels its preview Mustand and offers publishing from assignment', async () => {
    const { repository } = renderPage({ curriculumLessons: [{ id: 'draft-1', title: 'Mustandi leht', worksheetDoc: sampleDocument(), worksheetDocStatus: 'draft' }], exercises: [] });
    const row = await screen.findByRole('button', { name: /^Mustandi leht/ });
    expect(screen.getAllByText('Tööleht').length).toBeGreaterThan(0);
    fireEvent.click(row);
    fireEvent.click(screen.getByRole('button', { name: 'Eelvaade' }));
    const preview = screen.getByRole('dialog', { name: 'Eelvaade: Mustandi leht' });
    expect(within(preview).getByText('Mustand')).toBeInTheDocument();
    fireEvent.click(within(preview).getByRole('button', { name: 'Sulge' }));
    fireEvent.click(screen.getByRole('button', { name: /^Mustandi leht/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Määra õpilastele' }));
    expect(screen.getByRole('link', { name: 'Ava konstruktoris ja avalda' })).toHaveAttribute('href', '/library/worksheets/draft-1');
    expect(screen.getByText(/sellel pole avaldatud versiooni/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Määra \d* õpilasele/ })).not.toBeInTheDocument();
    expect(repository.assign).not.toHaveBeenCalled();
  });
  it('shows every material at once as a table of contents with level and module filters', async () => {
    const { repository } = renderPage();
    expect(await screen.findByRole('button', { name: /^Pere tunnikava/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Pere tööleht/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Family match/ })).toBeInTheDocument();
    expect(screen.getByText(/^3 materjali/)).toBeInTheDocument();
    // one subject with one level: no subject tabs and no level row (owner 2026-10-28: less on the page)
    expect(screen.queryByRole('group', { name: 'Tase' })).toBeNull();
    const toc = within(screen.getByRole('complementary', { name: 'Moodulid' }));
    fireEvent.click(toc.getByRole('button', { name: /Minu pere/ }));
    expect(screen.getByText(/^2 materjali/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Family match/ })).not.toBeInTheDocument();
    expect(repository.list).toHaveBeenCalledOnce();
  });

  it('finds a worksheet by a word inside it and shows where it matched', async () => {
    renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.change(screen.getByLabelText('Otsi õppevara'), { target: { value: 'juhis tähelepanelikult' } });
    expect(screen.getByText(/^1 materjali/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Pere tööleht/ })).toHaveTextContent('Tööleht:');
    expect(screen.queryByRole('button', { name: /^Pere tunnikava/ })).not.toBeInTheDocument();
  });

  it('keeps favourites and filters by them', async () => {
    renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.click(screen.getByRole('button', { name: 'Lisa lemmikutesse: Pere tööleht' }));
    expect(screen.getByRole('button', { name: 'Eemalda lemmikutest: Pere tööleht' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /Lemmikud/ }));
    expect(screen.getByText(/^1 materjali/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Pere tööleht/ })).toBeInTheDocument();
  });

  it('searches across both Firebase collections and opens material details', async () => {
    renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.change(screen.getByLabelText('Otsi õppevara'), { target: { value: 'family' } });
    const exercise = screen.getByRole('button', { name: /^Family match/ });
    fireEvent.click(exercise);

    const dialog = screen.getByRole('dialog', { name: 'Family match' });
    expect(dialog).toBeInTheDocument();
    // the old v1 exercise tool is retired: an exercise is edited („Muuda”) and assigned in this CRM
    expect(screen.queryByRole('link', { name: /Ava töövahend/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Muuda' })).toBeInTheDocument();
  });

  it('assigns a material only to students in the teacher UID scope', async () => {
    const { repository, studentRepository, user } = renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.change(screen.getByLabelText('Otsi õppevara'), { target: { value: 'tööleht' } });
    fireEvent.click(screen.getByRole('button', { name: /^Pere tööleht/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Määra õpilastele' }));

    const checkbox = await screen.findByRole('checkbox', { name: /Mari/ });
    fireEvent.click(checkbox);
    fireEvent.change(screen.getByLabelText('Tähtaeg'), { target: { value: '2026-08-10' } });
    fireEvent.change(screen.getByLabelText('Märkus õpilasele'), { target: { value: 'Tee lõpuni' } });
    fireEvent.click(screen.getByRole('button', { name: /Määra 1 õpilasele/ }));

    expect(await screen.findByRole('status')).toHaveTextContent('määrati 1 õpilasele');
    expect(studentRepository.list).toHaveBeenCalledWith(expect.objectContaining({ scopeTeacherUid: 'teacher-1' }));
    expect(repository.assign).toHaveBeenCalledWith(expect.objectContaining({
      students: [expect.objectContaining({ id: 'student-1' })],
      dueDate: '2026-08-10',
      note: 'Tee lõpuni',
      user,
    }));
  });

  it('selects every student in a group when assigning a material', async () => {
    const { repository } = renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.change(screen.getByLabelText('Otsi õppevara'), { target: { value: 'tööleht' } });
    fireEvent.click(screen.getByRole('button', { name: /^Pere tööleht/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Määra õpilastele' }));

    fireEvent.change(await screen.findByLabelText('Vali terve grupp'), { target: { value: 'group-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Määra 2 õpilasele' }));

    await waitFor(() => expect(repository.assign).toHaveBeenCalledWith(expect.objectContaining({
      students: [expect.objectContaining({ id: 'student-1' }), expect.objectContaining({ id: 'student-2' })],
    })));
  });

  it('previews worksheet content and PDF without a download action', async () => {
    renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.change(screen.getByLabelText('Otsi õppevara'), { target: { value: 'tööleht' } });
    fireEvent.click(screen.getByRole('button', { name: /^Pere tööleht/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Eelvaade' }));

    expect(screen.getByRole('dialog', { name: 'Eelvaade: Pere tööleht' })).toHaveTextContent('Minu ema nimi on Mari.');
    expect(screen.getByRole('dialog', { name: 'Eelvaade: Pere tööleht' })).toHaveTextContent('Loe juhis tähelepanelikult.');
    expect(screen.getByTitle('PDF: Pere.pdf')).toHaveAttribute('src', 'https://files.example/Pere.pdf#toolbar=0&navpanes=0');
    expect(screen.getByRole('img', { name: 'Perepilt.png' })).toHaveAttribute('src', 'https://files.example/Perepilt.png');
    expect(screen.queryByText(/Laadi alla/i)).not.toBeInTheDocument();
  });

  it('creates a structured material in CRM v2 and reloads the library', async () => {
    const { repository, user } = renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.click(screen.getByRole('button', { name: 'Lisa materjal' }));
    const editor = within(screen.getByRole('dialog', { name: 'Loo õppematerjal' }));
    fireEvent.change(editor.getByLabelText('Pealkiri *'), { target: { value: 'Uus materjal' } });
    fireEvent.change(editor.getByLabelText('Materjali tüüp'), { target: { value: 'worksheet' } });
    fireEvent.change(editor.getByLabelText('Õppeaine *'), { target: { value: 'Eesti keel' } });
    fireEvent.change(editor.getByLabelText('Tase või vanus'), { target: { value: 'A2' } });
    fireEvent.change(editor.getByLabelText('Teema'), { target: { value: 'Igapäevaelu' } });
    fireEvent.click(editor.getByRole('button', { name: 'Lisa esimene ülesanne' }));
    fireEvent.change(editor.getByLabelText('Ülesande tüüp'), { target: { value: 'fill' } });
    fireEvent.change(editor.getByLabelText('Juhis või alapealkiri'), { target: { value: 'Täida lüngad' } });
    fireEvent.change(editor.getByLabelText('Tekst koos vastustega'), { target: { value: 'Hommikul ma [ärkan].' } });
    const pdf = new globalThis.File(['pdf'], 'Uus.pdf', { type: 'application/pdf' });
    fireEvent.change(editor.getByLabelText('Lisa materjali failid'), { target: { files: [pdf] } });
    await waitFor(() => expect(editor.getByText('Uus.pdf')).toBeInTheDocument());
    fireEvent.click(editor.getByRole('button', { name: 'Salvesta' }));

    expect(await screen.findByRole('status')).toHaveTextContent('„Uus materjal” loodi.');
    expect(repository.saveMaterial).toHaveBeenCalledWith(expect.objectContaining({
      item: null,
      user,
      values: expect.objectContaining({ title: 'Uus materjal', materialType: 'worksheet', subject: 'Eesti keel', blocks: [expect.objectContaining({ type: 'fill', text: 'Hommikul ma [ärkan].' })], files: [expect.objectContaining({ name: 'Uus.pdf', _new: true })] }),
    }));
    expect(repository.uploadFile).toHaveBeenCalledWith(expect.objectContaining({ file: pdf, user }));
    expect(repository.list).toHaveBeenCalledTimes(2);
  });

  it('opens existing curriculum material for editing while preserving its type', async () => {
    const { repository } = renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.change(screen.getByLabelText('Otsi õppevara'), { target: { value: 'tunnikava' } });
    fireEvent.click(screen.getByRole('button', { name: /^Pere tunnikava/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Muuda' }));
    const editor = within(screen.getByRole('dialog', { name: 'Muuda: Pere tunnikava' }));
    expect(editor.getByLabelText('Materjali tüüp')).toBeDisabled();
    fireEvent.change(editor.getByLabelText('Kirjeldus *'), { target: { value: 'Uuendatud tund perest' } });
    repository.saveMaterial.mockResolvedValueOnce({ id: 'lesson-1', title: 'Pere tunnikava', created: false });
    fireEvent.click(editor.getByRole('button', { name: 'Salvesta' }));
    expect(await screen.findByRole('status')).toHaveTextContent('„Pere tunnikava” salvestati.');
  });

  it('every row has a visible Muuda button: worksheets (also old image ones) open in the builder, other materials in the editor', async () => {
    const repository = { list: vi.fn().mockResolvedValue(data) };
    const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };
    function Location() { const location = useLocation(); return <output data-testid="location">{location.pathname}</output>; }
    render(<MemoryRouter initialEntries={['/library']}><AuthContext.Provider value={{ user }}><Routes><Route path="*" element={<><LibraryPage repository={repository} studentRepository={{ list: vi.fn() }} groupRepository={{ list: vi.fn() }} /><Location /></>} /></Routes></AuthContext.Provider></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Muuda: Pere tunnikava' }));
    expect(screen.getByRole('dialog', { name: 'Muuda: Pere tunnikava' })).toBeInTheDocument();
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Muuda: Pere tunnikava' })).getByRole('button', { name: 'Sulge' }));
    expect(screen.getByRole('button', { name: 'Muuda: Family match' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Muuda: Pere tööleht' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/library/worksheets/worksheet-1');
  });

  it('an old image-only worksheet from CRM v1 also opens in the builder', async () => {
    const repository = { list: vi.fn().mockResolvedValue({ curriculumLessons: [{ id: 'img-1', title: 'Toit pildil', type: 'worksheet', files: [{ name: 'toit.png', url: 'https://files.example/toit.png' }] }], exercises: [] }) };
    function Location() { const location = useLocation(); return <output data-testid="location">{location.pathname}</output>; }
    render(<MemoryRouter initialEntries={['/library']}><AuthContext.Provider value={{ user: { uid: 't', displayName: 'Õpetaja', roles: ['teacher'] } }}><Routes><Route path="*" element={<><LibraryPage repository={repository} studentRepository={{ list: vi.fn() }} groupRepository={{ list: vi.fn() }} /><Location /></>} /></Routes></AuthContext.Provider></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Muuda: Toit pildil' }));
    expect(screen.getByTestId('location')).toHaveTextContent('/library/worksheets/img-1');
  });

  it('a lesson plan without a worksheet offers Loo tööleht, one with a constructor worksheet shows it and offers Muuda töölehte', async () => {
    const repository = { list: vi.fn().mockResolvedValue({ curriculumLessons: [
      { id: 'plan-1', title: 'A2 lähtediagnostika', subject: 'Eesti keel', level: 'B1', topic: '01. A2 lähtepunkt' },
      { id: 'plan-2', title: 'Minu päev', subject: 'Eesti keel', level: 'A2', topic: '01. A2 lähtepunkt', worksheetDoc: sampleDocument() },
    ], exercises: [] }) };
    function Location() { const location = useLocation(); return <output data-testid="location">{location.pathname}</output>; }
    render(<MemoryRouter initialEntries={['/library']}><AuthContext.Provider value={{ user: { uid: 't', displayName: 'Õpetaja', roles: ['teacher'] } }}><Routes><Route path="*" element={<><LibraryPage repository={repository} studentRepository={{ list: vi.fn() }} groupRepository={{ list: vi.fn() }} /><Location /></>} /></Routes></AuthContext.Provider></MemoryRouter>);

    fireEvent.click(await screen.findByRole('button', { name: 'Vaata: Minu päev' }));
    const preview = screen.getByRole('dialog', { name: 'Eelvaade: Minu päev' });
    // the sheet preview downloads the worksheet blocks on first open (they are no longer part of the library page)
    expect((await within(preview).findAllByText('Minu päev ja kellaaeg', {}, { timeout: 8000 })).length).toBeGreaterThan(0);
    expect(within(preview).getByRole('region', { name: 'Tööleht' })).toBeInTheDocument();
    fireEvent.click(within(preview).getByRole('button', { name: /Muuda töölehte/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/library/worksheets/plan-2');
  });

  it('the eye on a roadmap lesson shows its sheets, one tab per phase, and the editor knows them', async () => {
    const repository = { list: vi.fn().mockResolvedValue({ curriculumLessons: [{
      id: 'a2b1-009', title: 'Koos veedetud aeg', subject: 'Eesti keel', level: 'B1', topic: '02. Pere', roadmapManaged: true, roadmapLessonNumber: 9,
      worksheetDoc: { schema: 'keelesepp.worksheet/2', meta: { title: 'Vana leht' }, blocks: [{ id: 'b', type: 'text', data: {} }] },
      worksheetPhases: { discover: { title: 'Koos veedetud aeg', status: 'published', version: 2, publishedVersion: 2, updatedAt: '2026-10-06T15:28:00.000Z' } },
    }], exercises: [] }) };
    const worksheetRepository = { load: vi.fn().mockResolvedValue({ id: 'discover', worksheetDocStatus: 'published', worksheetDoc: { schema: 'keelesepp.worksheet/2', meta: { title: 'Koos veedetud aeg' }, blocks: [{ id: 't1', type: 'text', data: { title: 'Sissejuhatus', text: 'Tere' } }] } }) };
    render(<MemoryRouter initialEntries={['/library']}><AuthContext.Provider value={{ user: { uid: 't', displayName: 'Õpetaja', roles: ['teacher'] } }}><LibraryPage repository={repository} studentRepository={{ list: vi.fn() }} groupRepository={{ list: vi.fn() }} worksheetRepository={worksheetRepository} /></AuthContext.Provider></MemoryRouter>);
    expect(await screen.findByRole('button', { name: 'Vaata: Koos veedetud aeg' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Töölehed: Koos veedetud aeg' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Vaata: Koos veedetud aeg' }));
    const tabs = within(await screen.findByRole('tablist', { name: 'Tunni etapid' }));
    expect(tabs.getByRole('tab', { name: /Avasta/ })).toHaveAttribute('aria-selected', 'true');
    expect(tabs.getByRole('tab', { name: /Harjuta.*puudub/ })).toBeInTheDocument();
    await waitFor(() => expect(worksheetRepository.load).toHaveBeenCalledWith('a2b1-009', 'discover'));
    fireEvent.click(tabs.getByRole('tab', { name: /Harjuta/ }));
    expect(await screen.findByText('Harjuta lehte pole veel')).toBeInTheDocument();
    expect(worksheetRepository.load).toHaveBeenCalledTimes(1);
  });

  it('counts Avasta / Harjuta / Kasuta per module and filters lessons by them', async () => {
    const lesson = (id, number, title, worksheetPhases) => ({ id, title, subject: 'Eesti keel', level: 'B1', topic: '01. A2 lähtepunkt', roadmapManaged: true, roadmapLessonNumber: number, ...(worksheetPhases ? { worksheetPhases } : {}) });
    const repository = { list: vi.fn().mockResolvedValue({ curriculumLessons: [
      lesson('a2b1-001', 1, 'A2 lähtediagnostika', {
        discover: { title: 'Avasta: minu eesti keel', status: 'published', version: 5, publishedVersion: 5, updatedAt: '2026-10-05T10:00:00.000Z' },
        practice: { title: 'Harjuta: kordus', status: 'draft', version: 1, publishedVersion: 0, updatedAt: '2026-10-05T11:00:00.000Z' },
      }),
      lesson('a2b1-002', 2, 'Minu päev ja kellaaeg'),
    ], exercises: [] }) };
    render(<MemoryRouter initialEntries={['/library']}><AuthContext.Provider value={{ user: { uid: 't', displayName: 'Õpetaja', roles: ['teacher'] } }}><LibraryPage repository={repository} studentRepository={{ list: vi.fn() }} groupRepository={{ list: vi.fn() }} /></AuthContext.Provider></MemoryRouter>);
    expect(await screen.findByText('Avasta 1/2 · Harjuta 0/2 · Kasuta 0/2')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Filtrid/ }));
    fireEvent.change(screen.getByRole('combobox', { name: 'Töölehtede olek' }), { target: { value: 'none' } });
    expect(screen.queryByRole('button', { name: 'Vaata: A2 lähtediagnostika' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Vaata: Minu päev ja kellaaeg' })).toBeInTheDocument();
    fireEvent.change(screen.getByRole('combobox', { name: 'Töölehtede olek' }), { target: { value: 'drafts' } });
    expect(screen.getByRole('button', { name: 'Vaata: A2 lähtediagnostika' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Vaata: Minu päev ja kellaaeg' })).not.toBeInTheDocument();
  });

  it('an admin prepares a whole module in one click and sees what was published', async () => {
    const lesson = (id, number, phases) => ({ id, title: `Tund ${number}`, level: 'A2', topic: '01. Algus', roadmapManaged: true, roadmapModuleNumber: 1, roadmapModuleTitle: '01. Algus', roadmapLessonNumber: number, ...(phases ? { worksheetPhases: phases } : {}) });
    const repository = { list: vi.fn().mockResolvedValue({ curriculumLessons: [lesson('a2-001', 1, { discover: { publishedVersion: 1 } }), lesson('a2-002', 2)], exercises: [] }) };
    // held until the busy button was seen (the confirm answers in a microtask, CI could miss a state that short)
    let finish;
    const prepareModule = vi.fn().mockImplementation(() => new Promise((resolve) => { finish = () => resolve({ drafts: { created: ['a2-002'], completed: ['a2-001'], existing: [], noProfile: [], failed: [] }, published: ['a', 'b', 'c', 'd', 'e'], pictured: ['a2-001:discover'], notReady: ['a2-002:transfer'], failed: [] }); }));
    vi.doMock('../worksheet-generator/ui/moduleDrafts.js', () => ({ prepareModule }));
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    render(<MemoryRouter initialEntries={['/library']}><AuthContext.Provider value={{ user: { uid: 'admin', displayName: 'Admin', roles: ['admin'] } }}><LibraryPage repository={repository} studentRepository={{ list: vi.fn() }} groupRepository={{ list: vi.fn() }} worksheetRepository={{ syncPhases: vi.fn() }} /></AuthContext.Provider></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Valmista moodul ette' }));
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining('kvaliteedikontrollis vigu ei ole'));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Laen generaatorit…' })).toBeDisabled());
    await waitFor(() => expect(prepareModule).toHaveBeenCalled());
    finish();
    expect(await screen.findByRole('status')).toHaveTextContent('lehed loodi 2 tunnile; avaldati 5 lehte, pilt lisati 1 avaldatud lehele; 1 lehte jäi kvaliteedivigade tõttu mustandiks.');
    expect(prepareModule).toHaveBeenCalledWith(expect.objectContaining({ lessons: [expect.objectContaining({ id: 'a2-001' }), expect.objectContaining({ id: 'a2-002' })] }));
    confirm.mockRestore();
    vi.doUnmock('../worksheet-generator/ui/moduleDrafts.js');
  });

  it('the material editor of a lesson plan without a worksheet has Loo tööleht', async () => {
    const repository = { list: vi.fn().mockResolvedValue({ curriculumLessons: [{ id: 'plan-1', title: 'A2 lähtediagnostika', subject: 'Eesti keel', level: 'B1', topic: '01. A2 lähtepunkt' }], exercises: [] }) };
    function Location() { const location = useLocation(); return <output data-testid="location">{location.pathname}</output>; }
    render(<MemoryRouter initialEntries={['/library']}><AuthContext.Provider value={{ user: { uid: 't', displayName: 'Õpetaja', roles: ['teacher'] } }}><Routes><Route path="*" element={<><LibraryPage repository={repository} studentRepository={{ list: vi.fn() }} groupRepository={{ list: vi.fn() }} /><Location /></>} /></Routes></AuthContext.Provider></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Muuda: A2 lähtediagnostika' }));
    const editor = within(screen.getByRole('dialog', { name: 'Muuda: A2 lähtediagnostika' }));
    expect(editor.getByText('Sellel materjalil pole veel töölehte.')).toBeInTheDocument();
    fireEvent.click(editor.getByRole('button', { name: /Loo tööleht/ }));
    expect(screen.getByTestId('location')).toHaveTextContent('/library/worksheets/plan-1');
  });

  it('opens an existing exercise in the correct editor', async () => {
    renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.change(screen.getByLabelText('Otsi õppevara'), { target: { value: 'family' } });
    fireEvent.click(screen.getByRole('button', { name: /^Family match/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Muuda' }));
    const editor = within(screen.getByRole('dialog', { name: 'Muuda harjutust: Family match' }));
    expect(editor.getByLabelText('Harjutuse tüüp')).toBeDisabled();
    expect(editor.getByRole('heading', { name: 'Sobita paarid' })).toBeInTheDocument();
  });

  it('builds an advanced worksheet block in the legacy schema', async () => {
    const { repository } = renderPage();
    await screen.findByRole('button', { name: /^Pere tunnikava/ });
    fireEvent.click(screen.getByRole('button', { name: 'Lisa materjal' }));
    const editor = within(screen.getByRole('dialog', { name: 'Loo õppematerjal' }));
    fireEvent.change(editor.getByLabelText('Pealkiri *'), { target: { value: 'Sõnapaarid' } });
    fireEvent.change(editor.getByLabelText('Materjali tüüp'), { target: { value: 'worksheet' } });
    fireEvent.change(editor.getByLabelText('Õppeaine *'), { target: { value: 'Inglise keel' } });
    fireEvent.click(editor.getByRole('button', { name: 'Lisa esimene ülesanne' }));
    fireEvent.change(editor.getByLabelText('Ülesande tüüp'), { target: { value: 'match' } });
    fireEvent.change(editor.getByLabelText('Paarid'), { target: { value: 'ema | mother\nisa | father' } });
    fireEvent.click(editor.getByRole('button', { name: 'Salvesta' }));

    await waitFor(() => expect(repository.saveMaterial).toHaveBeenCalledWith(expect.objectContaining({
      values: expect.objectContaining({ blocks: [expect.objectContaining({ type: 'match', pairs: [{ l: 'ema', r: 'mother' }, { l: 'isa', r: 'father' }] })] }),
    })));
  });

  it('installs the A2 curriculum from the current CRM v2 library', async () => {
    const repository = { list: vi.fn().mockResolvedValue({ curriculumLessons: [], exercises: [] }) };
    const curriculumInstaller = { installA2: vi.fn().mockResolvedValue({ curriculumId: 'est-a2-curriculum-v1', count: 100 }) };
    const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };

    render(
      <MemoryRouter>
        <AuthContext.Provider value={{ user }}>
          <LibraryPage
            repository={repository}
            studentRepository={{ list: vi.fn() }}
            groupRepository={{ list: vi.fn() }}
            curriculumInstaller={curriculumInstaller}
          />
        </AuthContext.Provider>
      </MemoryRouter>,
    );

    expect(await screen.findByText('A2 õppekava: 0/100 tundi paigaldatud. Paigaldus kasutab stabiilseid tunni-ID-sid ega loo duplikaate.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Paigalda A2 õppekava/ }));

    await waitFor(() => expect(curriculumInstaller.installA2).toHaveBeenCalledWith({ user }));
    expect(await screen.findByRole('status')).toHaveTextContent('A2 õppekava paigaldati: 100 tundi.');
    await waitFor(() => expect(repository.list).toHaveBeenCalledTimes(2));
  });

});

describe('assigning to a card without an account', () => {
  it('warns that the learner will not see the work', async () => {
    const { studentAccess } = await import('../../services/firebase/students.js');
    expect(studentAccess({ linkedUserId: 'u' })).toBe('student');
    expect(studentAccess({ linkedUserIds: ['u'] })).toBe('student');
    expect(studentAccess({ linkedParentId: 'p' })).toBe('parent');
    expect(studentAccess({})).toBe('none');
  });

  it('opens one subject and its first level; „Kõik tasemed” and the subject tabs switch', async () => {
    globalThis.localStorage?.removeItem?.('keelesepp.library.subject');
    const lessons = { curriculumLessons: [
      { id: 'x1', title: 'Esimene A2', subject: 'Eesti keel', level: 'A2', topic: 'Moodul A' },
      { id: 'x2', title: 'Teine B1', subject: 'Eesti keel', level: 'B1', topic: 'Moodul B' },
      { id: 'x3', title: 'Lapsed', subject: 'Eesti keel', level: 'Eelkool 5–6 a', topic: 'Moodul K' },
    ], exercises: [] };
    renderPage(lessons);
    expect(await screen.findByRole('button', { name: /^Esimene A2/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Teine B1/ })).toBeNull();
    expect(screen.queryByRole('tab', { name: /Kõik ained/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Kõik tasemed' }));
    expect(screen.getByRole('button', { name: /^Teine B1/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Lastele/ }));
    expect(screen.getByRole('button', { name: /^Lapsed/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Esimene A2/ })).toBeNull();
  });
});
