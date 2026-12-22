import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import ParentsPage from './ParentsPage.jsx';

const parents = [
  { id: 'parent-1', role: 'parent', displayName: 'Mari Ema', email: 'ema@example.com', phone: '555', childName: 'Mari', parentReviewStatus: 'checked', parentReviewKey: 'mari', parentContactStatus: 'active', parentContactChannel: 'phone', parentContactNotes: 'Helistada õhtul.' },
  { id: 'parent-2', role: 'parent', displayName: 'Teine Vanem', email: 'teine@example.com', phone: '', childName: 'Karl', parentReviewStatus: 'new', parentReviewKey: '', parentContactStatus: 'new' },
];
const students = [
  { id: 'student-1', name: 'Mari', linkedParentId: 'parent-1', parentUid: 'parent-1', level: 'A1', subject: 'Eesti keel', teacher: 'Õpetaja', active: true },
  { id: 'student-2', name: 'Jaan', level: 'A1', subject: 'Eesti keel', teacher: 'Õpetaja', active: true },
];

function repositories() {
  return {
    repository: {
      list: vi.fn().mockResolvedValue(parents),
      updateCrm: vi.fn().mockResolvedValue(undefined),
      markReviewed: vi.fn().mockResolvedValue(undefined),
      linkStudent: vi.fn().mockResolvedValue({ linkedRecordCount: 1 }),
      createMissingStudent: vi.fn().mockResolvedValue(undefined),
      mergeDuplicates: vi.fn().mockResolvedValue({ duplicateCount: 1, reassignedStudentCount: 0 }),
    },
    studentRepository: { list: vi.fn().mockResolvedValue({ items: students }) },
    invoiceRepository: { list: vi.fn().mockResolvedValue([{ id: 'invoice-1', studentId: 'student-1', amount: 40, paidAmount: 10 }]) },
    teacherRepository: { list: vi.fn().mockResolvedValue([{ id: 'teacher-1', name: 'Õpetaja' }]) },
  };
}

function renderPage(user, data) {
  render(<MemoryRouter><AuthContext.Provider value={{ user }}><ParentsPage {...data} /></AuthContext.Provider></MemoryRouter>);
}

describe('ParentsPage', () => {
  it('lets an administrator edit CRM contact fields without changing account roles', async () => {
    const data = repositories();
    const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    renderPage(user, data);
    await screen.findByText('Mari Ema');
    expect(screen.getByText('kõik kuud · seotud laste arved')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Lapsevanemate kokkuvõte' })).toHaveTextContent('Lapsevanemaid2');
    fireEvent.click(screen.getAllByRole('button', { name: /Muuda/ })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Muuda: Mari Ema' });
    fireEvent.change(within(dialog).getByLabelText('Kontakti staatus'), { target: { value: 'called' } });
    fireEvent.change(within(dialog).getByLabelText('Lapsevanema märkmed'), { target: { value: 'Kõne tehtud.' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Salvesta' }));

    await waitFor(() => expect(data.repository.updateCrm).toHaveBeenCalledWith(parents[0], expect.objectContaining({ parentContactStatus: 'called', parentContactNotes: 'Kõne tehtud.' }), user));
    expect(await screen.findByRole('status')).toHaveTextContent('salvestati');
  });

  it('an administrator changes a parent\'s name and e-mail: the account and the children\'s cards follow', async () => {
    const data = repositories();
    data.accountApi = { updateParentProfile: vi.fn().mockResolvedValue({ uid: 'parent-1', displayName: 'Mari Tamm', email: 'mari.tamm@example.com', phone: '555', loginEmailChanged: true, cards: [{ id: 'student-1', name: 'Mari', fields: ['parentName', 'parentEmail'] }] }) };
    const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    renderPage(user, data);
    await screen.findByText('Mari Ema');
    fireEvent.click(screen.getAllByRole('button', { name: /Muuda/ })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Muuda: Mari Ema' });
    fireEvent.change(within(dialog).getByLabelText('Nimi'), { target: { value: 'Mari Tamm' } });
    fireEvent.change(within(dialog).getByLabelText('E-post (ka sisselogimiseks)'), { target: { value: 'mari.tamm@example.com' } });
    expect(within(dialog).getByText(/parool jääb samaks/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(data.accountApi.updateParentProfile).toHaveBeenCalledWith({ uid: 'parent-1', displayName: 'Mari Tamm', email: 'mari.tamm@example.com', phone: '555', applyToCards: true }));
    // the CRM fields still go through the old path, without the identity fields
    await waitFor(() => expect(data.repository.updateCrm).toHaveBeenCalledWith(expect.objectContaining({ displayName: 'Mari Tamm' }), expect.not.objectContaining({ email: expect.anything() }), user));
    const status = await screen.findByRole('status');
    expect(status).toHaveTextContent('Sisselogimise e-post on nüüd mari.tamm@example.com');
    expect(status).toHaveTextContent('Uuendatud laste kaardid: Mari');
  });

  it('an e-mail of another parent card: the edit names that card and offers „Ühenda kaardid…”', async () => {
    const data = repositories();
    const taken = Object.assign(new Error('See e-post on juba teisel lapsevanema kontol: Teine Vanem.'), { details: { code: 'email_taken', other: { uid: 'parent-2', displayName: 'Teine Vanem', isParent: true, role: 'parent', childCount: 0, createdAt: '2026-08-20T10:00:00Z', lastSignInAt: '2026-11-24T10:00:00Z' } } });
    data.accountApi = {
      updateParentProfile: vi.fn().mockRejectedValue(taken),
      mergeParentCards: vi.fn().mockResolvedValue({ applied: false, keep: { id: 'parent-2', displayName: 'Teine Vanem', hasLogin: true }, source: { id: 'parent-1', displayName: 'Mari Ema', hasLogin: true }, move: { cards: [{ id: 'student-1', name: 'Mari', active: true, becomesMain: true }], childNames: ['Mari'] }, stays: { invoices: { count: 0, statuses: [] } }, alsoFound: {}, warnings: ['both_have_login'] }),
    };
    renderPage({ uid: 'admin-1', displayName: 'Admin', roles: ['admin'] }, data);
    await screen.findByText('Mari Ema');
    fireEvent.click(screen.getAllByRole('button', { name: /Muuda/ })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Muuda: Mari Ema' });
    fireEvent.change(within(dialog).getByLabelText('E-post (ka sisselogimiseks)'), { target: { value: 'teine@example.com' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Salvesta' }));
    const box = await within(dialog).findByText('See e-post on juba teisel lapsevanema kontol: Teine Vanem.');
    expect(box.closest('.parent-email-taken')).toHaveTextContent('0 last · konto loodud 20.08 · viimati sisse logitud 24.11');
    expect(within(dialog).getByRole('link', { name: 'Ava teine konto' })).toHaveAttribute('href', '/parents?parent=parent-2');
    fireEvent.click(within(dialog).getByRole('button', { name: /Ühenda kaardid/ }));
    const merge = await screen.findByRole('dialog', { name: 'Ühenda lapsevanema kaardid' });
    await waitFor(() => expect(data.accountApi.mergeParentCards).toHaveBeenCalledWith({ keepId: 'parent-2', sourceId: 'parent-1' }));
    expect(merge).toHaveTextContent('Mõlemal kaardil on sisselogimiskonto');
  });

  it('the duplicates queue proposes two cards of one person; „Pole sama” hides the pair', async () => {
    const data = repositories();
    data.repository.list = vi.fn().mockResolvedValue([...parents, { id: 'parent-3', role: 'parent', displayName: 'Mari Ema', email: '', phone: '555', parentContactStatus: 'new' }]);
    data.accountApi = { markParentsNotDuplicate: vi.fn().mockResolvedValue({ dismissed: true }) };
    renderPage({ uid: 'admin-1', displayName: 'Admin', roles: ['admin'] }, data);
    const queue = await screen.findByRole('region', { name: 'Võimalikud topeltkaardid' });
    expect(queue).toHaveTextContent('Võimalikud topeltkaardid · 1');
    expect(queue).toHaveTextContent('Sama nimi');
    fireEvent.click(within(queue).getByRole('button', { name: 'Pole sama' }));
    await waitFor(() => expect(data.accountApi.markParentsNotDuplicate).toHaveBeenCalledWith({ aId: 'parent-3', bId: 'parent-1' }));
    expect(screen.getAllByText('Võimalik topeltkaart').length).toBeGreaterThan(0);
  });

  it('an administrator turns a parent account that is really the learner into the learner\'s own login', async () => {
    const data = repositories();
    data.accountApi = { convertParentToStudent: vi.fn().mockResolvedValue({ keepParent: false }) };
    renderPage({ uid: 'admin-1', displayName: 'Admin', roles: ['admin'] }, data);
    await screen.findByText('Mari Ema');
    fireEvent.click(screen.getByRole('button', { name: /See on õpilane/ }));
    const dialog = screen.getByRole('dialog', { name: 'See on õpilane: Mari Ema' });
    expect(within(dialog).getByLabelText('Mari')).toBeChecked();
    fireEvent.click(within(dialog).getByRole('button', { name: /Muuda õpilaseks/ }));
    await waitFor(() => expect(data.accountApi.convertParentToStudent).toHaveBeenCalledWith({ uid: 'parent-1', studentId: 'student-1' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Mari Ema on nüüd õpilane kaardil „Mari”.');
  });

  it('only CRM fields changed: the account is not touched', async () => {
    const data = repositories();
    data.accountApi = { updateParentProfile: vi.fn() };
    const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    renderPage(user, data);
    await screen.findByText('Mari Ema');
    fireEvent.click(screen.getAllByRole('button', { name: /Muuda/ })[0]);
    const dialog = screen.getByRole('dialog', { name: 'Muuda: Mari Ema' });
    fireEvent.change(within(dialog).getByLabelText('Lapsevanema märkmed'), { target: { value: 'Helistada reedel.' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(data.repository.updateCrm).toHaveBeenCalled());
    expect(data.accountApi.updateParentProfile).not.toHaveBeenCalled();
  });

  it('shows linked children and lets an administrator add several children without closing the manager', async () => {
    const data = repositories();
    const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    renderPage(user, data);
    await screen.findByText('Mari Ema');
    const card = screen.getByText('Mari Ema').closest('.parent-card');
    fireEvent.click(within(card).getByRole('button', { name: /Lisa laps/ }));
    const dialog = screen.getByRole('dialog', { name: 'Lisa laps: Mari Ema' });
    expect(within(dialog).getByText('Juba lisatud lapsed')).toBeInTheDocument();
    expect(within(dialog).getAllByText('Mari').length).toBeGreaterThan(0);
    const jaanRow = within(dialog).getByText('Jaan').closest('section');
    fireEvent.click(within(jaanRow).getByRole('button', { name: 'Lisa' }));

    await waitFor(() => expect(data.repository.linkStudent).toHaveBeenCalledWith(parents[0], students[1], user, expect.objectContaining({ force: false, relatedStudents: students })));
    expect(screen.getByRole('dialog', { name: 'Lisa laps: Mari Ema' })).toBeInTheDocument();
    expect(await screen.findByRole('status')).toHaveTextContent('seoti lapsevanemaga');
  });

  it('can create a new child from any parent even when the name was not in registration', async () => {
    const data = repositories();
    const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    renderPage(user, data);
    await screen.findByText('Mari Ema');
    const card = screen.getByText('Mari Ema').closest('.parent-card');
    fireEvent.click(within(card).getByRole('button', { name: /Lisa laps/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Lisa laps: Mari Ema' })).getByRole('button', { name: /Loo uus lapse kaart/ }));
    const dialog = screen.getByRole('dialog', { name: 'Loo õpilase kaart: Mari Ema' });
    fireEvent.change(within(dialog).getByLabelText('Lapse nimi'), { target: { value: 'Kati' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Loo ja seo' }));
    await waitFor(() => expect(data.repository.createMissingStudent).toHaveBeenCalledWith(
      parents[0],
      expect.objectContaining({ name: 'Kati', teacherUid: 'teacher-1', teacher: 'Õpetaja' }),
      students,
      user,
    ));
  });

  it('creates a missing requested child only after an administrator selects a directory teacher', async () => {
    const data = repositories();
    const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    renderPage(user, data);
    await screen.findAllByText('Teine Vanem');
    const queue = screen.getByText('Uued registreeringud').closest('.parent-review-queue');
    fireEvent.click(within(queue).getByRole('button', { name: 'Loo kaart' }));
    const dialog = screen.getByRole('dialog', { name: 'Loo õpilase kaart: Teine Vanem' });
    expect(within(dialog).getByLabelText('Lapse nimi')).toHaveValue('Karl');
    expect(within(dialog).getByLabelText('Õpetaja')).toHaveValue('teacher-1');
    fireEvent.change(within(dialog).getByLabelText('Sihttase'), { target: { value: 'A2' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Loo ja seo' }));
    await waitFor(() => expect(data.repository.createMissingStudent).toHaveBeenCalledWith(
      parents[1],
      expect.objectContaining({ name: 'Karl', teacherUid: 'teacher-1', teacher: 'Õpetaja', targetLevel: 'A2' }),
      students,
      user,
    ));
  });

  it('shows a teacher only parents linked to teacher-scoped students and no finance or admin actions', async () => {
    const data = repositories();
    data.repository.listForStudents = vi.fn().mockResolvedValue(parents.filter((parent) => parent.id === 'parent-1'));
    renderPage({ uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] }, data);
    expect(await screen.findByText('Mari Ema')).toBeInTheDocument();
    // never every account: only the parents of the teacher's own cards (2026-12-18)
    expect(data.repository.list).not.toHaveBeenCalled();
    expect(data.repository.listForStudents).toHaveBeenCalledWith(students);
    expect(screen.queryByText('Teine Vanem')).not.toBeInTheDocument();
    expect(data.studentRepository.list).toHaveBeenCalledWith(expect.objectContaining({ scopeTeacherUid: 'teacher-1' }));
    expect(data.invoiceRepository.list).not.toHaveBeenCalled();
    expect(data.teacherRepository.list).not.toHaveBeenCalled();
    expect(screen.queryByText('Tasumata jääk')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Muuda/ })).not.toBeInTheDocument();
  });

  it('opened from a student\'s card (/parents?parent=<id>) it shows that parent only, with a way back to all', async () => {
    const data = repositories();
    render(<MemoryRouter initialEntries={['/parents?parent=parent-1']}><AuthContext.Provider value={{ user: { uid: 'a', roles: ['admin'] } }}><ParentsPage {...data} /></AuthContext.Provider></MemoryRouter>);
    expect(await screen.findByText('Mari Ema')).toBeInTheDocument();
    expect([...document.querySelectorAll('.parent-card h2')].map((h) => h.textContent)).toEqual(['Mari Ema']);
    fireEvent.click(screen.getByRole('button', { name: 'Näita kõiki' }));
    await waitFor(() => expect(document.querySelectorAll('.parent-card').length).toBe(2));
  });

  it('opened from a card linked only by the parent\'s e-mail (/parents?student=<id>) it shows that child\'s parent (Oleksiy 2026-10-24)', async () => {
    const data = repositories();
    data.studentRepository.list.mockResolvedValue({ items: [...students, { id: 'student-3', name: 'Karl', parentEmail: 'TEINE@example.com', level: 'A2', subject: 'Matemaatika', teacher: 'Õpetaja', active: true }] });
    render(<MemoryRouter initialEntries={['/parents?student=student-3']}><AuthContext.Provider value={{ user: { uid: 'a', roles: ['admin'] } }}><ParentsPage {...data} /></AuthContext.Provider></MemoryRouter>);
    expect(await screen.findByText(/Näitan selle õpilase lapsevanemat/)).toBeInTheDocument();
    expect([...document.querySelectorAll('.parent-card h2')].map((h) => h.textContent)).toEqual(['Teine Vanem']);
  });

  it('a card matched only by the parent\'s e-mail is a suggestion with a way to link it, not an added child', async () => {
    const data = repositories();
    const karl = { id: 'student-3', name: 'Karl', parentEmail: 'TEINE@example.com', level: 'A2', subject: 'Eesti keel', teacher: 'Õpetaja', active: true };
    data.studentRepository.list.mockResolvedValue({ items: [...students, karl] });
    renderPage({ uid: 'admin-1', displayName: 'Admin', roles: ['admin'] }, data);
    const card = (await screen.findByRole('heading', { name: 'Teine Vanem' })).closest('.parent-card');
    expect(within(card).getByText('Sidumata')).toBeInTheDocument();
    expect(card).toHaveTextContent('Lapsevanem ei näe neid enne sidumist');
    expect(document.querySelector('.parent-review-queue')).toHaveTextContent('Sidumata, sobib e-posti järgi: Karl');
    fireEvent.click(within(card).getByRole('button', { name: /Lisa laps/ }));
    const row = within(screen.getByRole('dialog', { name: /Lisa laps: Teine Vanem/ })).getByText('Karl').closest('section');
    expect(within(row).queryByText('Lisatud')).not.toBeInTheDocument();
    fireEvent.click(within(row).getByRole('button', { name: 'Lisa' }));
    await waitFor(() => expect(data.repository.linkStudent).toHaveBeenCalledWith(parents[1], expect.objectContaining({ id: 'student-3' }), expect.anything(), expect.anything()));
  });

  it('a card with no parent account: the page says so instead of an empty list', async () => {
    const data = repositories();
    render(<MemoryRouter initialEntries={['/parents?student=student-2']}><AuthContext.Provider value={{ user: { uid: 'a', roles: ['admin'] } }}><ParentsPage {...data} /></AuthContext.Provider></MemoryRouter>);
    expect(await screen.findByText(/pole ühtegi lapsevanema kontot seotud/)).toBeInTheDocument();
    expect(document.querySelectorAll('.parent-card').length).toBe(0);
  });
  it('„Lisa laps” lists archived cards under „Arhiveeritud”, searches both, asks before linking, never shows the trash (Oleksiy 2026-11-06)', async () => {
    const data = repositories();
    const archived = { id: 'student-3', name: 'Liisa Vana', email: 'liisa@example.com', phone: '+372 5123 4567', parentName: 'Mari Ema', level: 'A2', subject: 'Eesti keel', teacher: 'Õpetaja', active: false };
    const trashed = { id: 'student-4', name: 'Liisa Prügi', active: false, deletedAt: '2026-11-05T10:00:00Z' };
    const merged = { id: 'student-5', name: 'Liisa Liidetud', active: false, mergedInto: 'student-3' };
    const all = [...students, archived, trashed, merged];
    data.studentRepository.list.mockResolvedValue({ items: all });
    const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    renderPage(user, data);
    await screen.findByText('Mari Ema');
    expect(data.studentRepository.list).toHaveBeenCalledWith(expect.objectContaining({ status: 'all' }));
    const card = screen.getByText('Mari Ema').closest('.parent-card');
    fireEvent.click(within(card).getByRole('button', { name: /Lisa laps/ }));
    const dialog = screen.getByRole('dialog', { name: 'Lisa laps: Mari Ema' });
    const activeGroup = within(dialog).getByRole('group', { name: 'Aktiivsed õpilased' });
    const archivedGroup = within(dialog).getByRole('group', { name: 'Arhiveeritud' });
    expect(within(activeGroup).getByText('Jaan')).toBeInTheDocument();
    expect(within(activeGroup).queryByText('Liisa Vana')).not.toBeInTheDocument();
    expect(within(archivedGroup).getByText('Liisa Vana')).toBeInTheDocument();
    expect(within(dialog).queryByText('Liisa Prügi')).not.toBeInTheDocument();
    expect(within(dialog).queryByText('Liisa Liidetud')).not.toBeInTheDocument();

    // one search over name, e-mail, phone and parent, for both lists
    const search = within(dialog).getByLabelText('Otsi õpilast lisamiseks');
    fireEvent.change(search, { target: { value: 'liisa@example' } });
    expect(within(dialog).getByText('Liisa Vana')).toBeInTheDocument();
    expect(within(dialog).queryByText('Jaan')).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: '5123 4567' } });
    expect(within(dialog).getByText('Liisa Vana')).toBeInTheDocument();
    fireEvent.change(search, { target: { value: 'prügi' } });
    expect(within(dialog).getByText('Õpilasi ei leitud')).toBeInTheDocument();
    fireEvent.change(search, { target: { value: '' } });

    const row = within(dialog).getByText('Liisa Vana').closest('section');
    fireEvent.click(within(row).getByRole('button', { name: 'Lisa' }));
    expect(data.repository.linkStudent).not.toHaveBeenCalled();
    const ask = within(row).getByRole('group', { name: 'Arhiveeritud õpilane' });
    expect(ask).toHaveTextContent('Õpilane on arhiveeritud — kas taastada aktiivseks?');
    fireEvent.click(within(ask).getByRole('button', { name: 'Taasta ja seo' }));
    await waitFor(() => expect(data.repository.linkStudent).toHaveBeenCalledWith(parents[0], archived, user, expect.objectContaining({ restore: true, relatedStudents: expect.arrayContaining([archived]) })));
    expect(await screen.findByRole('status')).toHaveTextContent('Kaart taastati arhiivist.');
  });

  it('„Seo arhiveerituna” links without restoring; a linked archived child shows with „Arhiveeritud” on the parent card', async () => {
    const data = repositories();
    const archived = { id: 'student-3', name: 'Liisa Vana', subject: 'Eesti keel', teacher: 'Õpetaja', active: false };
    const linkedArchived = { id: 'student-6', name: 'Oskar Endine', subject: 'Inglise keel', teacher: 'Õpetaja', active: false, linkedParentId: 'parent-1', parentUid: 'parent-1' };
    data.studentRepository.list.mockResolvedValue({ items: [...students, archived, linkedArchived] });
    const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    renderPage(user, data);
    await screen.findByText('Mari Ema');
    const card = screen.getByText('Mari Ema').closest('.parent-card');
    expect(within(within(card).getByText('Oskar Endine').closest('a')).getByText('Arhiveeritud')).toBeInTheDocument();
    fireEvent.click(within(card).getByRole('button', { name: /Lisa laps/ }));
    const dialog = screen.getByRole('dialog', { name: 'Lisa laps: Mari Ema' });
    expect(within(within(dialog).getByRole('group', { name: 'Arhiveeritud' })).getByText('Oskar Endine').closest('section')).toHaveTextContent('Lisatud');
    const row = within(dialog).getByText('Liisa Vana').closest('section');
    fireEvent.click(within(row).getByRole('button', { name: 'Lisa' }));
    fireEvent.click(within(row).getByRole('button', { name: 'Seo arhiveerituna' }));
    await waitFor(() => expect(data.repository.linkStudent).toHaveBeenCalled());
    expect(data.repository.linkStudent.mock.calls[0][3]).not.toHaveProperty('restore');
    expect(await screen.findByRole('status')).toHaveTextContent('Kaart jääb arhiivi.');
  });
});
