import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import { shiftDate, toIsoDate } from '../calendar/calendarView.js';
import StudentDashboardPage from './StudentDashboardPage.jsx';

const today = toIsoDate();
// a fictional course „A2” of one module, lessons 1–4 (the card below is A1 → A2)
const curriculum = [1, 2, 3, 4].map((n) => ({ id: `a2-00${n}`, type: 'lesson', level: 'A2', curriculumId: 'est-a2-roadmap-v1', subject: 'Eesti keel', roadmapManaged: true, roadmapLessonId: `a2-00${n}`,
  roadmapModuleId: 'a2-module-01', roadmapModuleNumber: 1, roadmapModuleTitle: 'Tere', topic: '01. Tere', roadmapLessonNumber: n, order: n, title: `Teema ${n}` }));
const sheet = (n, phase, status, pct) => ({ id: `s${n}${phase}`, studentId: 'student-1', lessonId: `a2-00${n}`, phase, status, completedAt: status === 'done' ? '2026-11-01T10:00:00Z' : '', score: pct === undefined ? null : { pct }, answers: {}, source: 'self_study' });
function repositories(students = [{ id: 'student-1', name: 'Mari', subject: 'Eesti keel', level: 'A1', targetLevel: 'A2', teacher: 'Õpetaja', recordingConsent: true }], extra = {}) {
  return {
    studentRepository: { listSelf: vi.fn().mockResolvedValue(students), getById: vi.fn().mockResolvedValue(students[0]) },
    homeworkRepository: {
      listByStudentIds: vi.fn().mockResolvedValue(students.length ? [{ id: 'homework-1', studentId: 'student-1', studentName: 'Mari', task: 'Õpi sõnad', due: shiftDate(today, 2), status: 'Ootel' }] : []),
      listSubmissionsByStudentIds: vi.fn().mockResolvedValue([]),
      listWorksheetAssignmentsByStudentIds: vi.fn().mockResolvedValue([]),
    },
    scheduleRepository: { listByStudent: vi.fn().mockResolvedValue([{ id: 'schedule-1', studentId: 'student-1', studentName: 'Mari', teacher: 'Õpetaja', date: shiftDate(today, 1), time: '16:00', duration: 60, status: 'Planeeritud' }]) },
    invoiceRepository: { listByStudent: vi.fn().mockResolvedValue([{ id: 'invoice-1', studentId: 'student-1', amount: 40, paidAmount: 10 }, { id: 'invoice-2', studentId: 'student-1', amount: 40, paidAmount: 40 }]) },
    lessonRepository: { listByStudent: vi.fn().mockResolvedValue([{ id: 'lesson-1', studentId: 'student-1', date: shiftDate(today, -1), time: '16:00', topic: 'Tervitused', status: 'Toimunud' }]) },
    petRepository: { get: vi.fn().mockResolvedValue(null) },
    changeRequests: { listForStudents: vi.fn().mockResolvedValue([]) },
    announcementService: { mine: vi.fn().mockResolvedValue({ pending: [], past: [] }) },
    paymentsApi: { config: vi.fn().mockResolvedValue({ enabled: false }) },
    wordsService: { subscribeForStudent: (id, onData) => { onData([]); return () => {}; } },
    monologueRepository: { listByStudent: vi.fn().mockResolvedValue([]) },
    practiceService: { saveToday: vi.fn(async () => null) },
    curriculumRepository: { listCurriculum: vi.fn().mockResolvedValue(curriculum) },
    ...extra,
  };
}

// the day's practice already done in this browser: the bar says „Tehtud”
const practiceDone = () => window.localStorage.setItem('ks-tana-user-1', JSON.stringify({ today: { date: today, done: ['words', 'sentences'], xp: 0 } }));

function renderPage(data, auth = {}) {
  const user = { uid: 'user-1', displayName: 'Mari Õpilane', roles: ['student'] };
  return render(<MemoryRouter><AuthContext.Provider value={{ user, ...auth }}><StudentDashboardPage {...data} /></AuthContext.Provider></MemoryRouter>);
}

describe('StudentDashboardPage', () => {
  beforeEach(() => window.localStorage.clear());
  it('while the first data loads: placeholder cards (no spinner) under one busy label, then the page', async () => {
    const data = repositories();
    let release;
    data.studentRepository.listSelf = vi.fn(() => new Promise((resolve) => { release = () => resolve([{ id: 'student-1', name: 'Mari', subject: 'Eesti keel', recordingConsent: true }]); }));
    const { container } = renderPage(data);
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByText('Laen sinu õpinguid…')).toBeInTheDocument();
    expect(container.querySelector('.state-spinner')).toBeNull();
    expect(screen.getAllByTestId('skeleton').length).toBeGreaterThan(2);
    release();
    expect(await screen.findByRole('heading', { name: 'Tere, Mari!' })).toBeInTheDocument();
    expect(screen.queryByText('Laen sinu õpinguid…')).not.toBeInTheDocument();
  });

  it('the first screen of mockup B: pills, the teacher\'s task above the path, the practice bar; progress has moved away', async () => {
    const data = repositories();
    renderPage(data);
    expect(await screen.findByRole('heading', { name: 'Tere, Mari!' })).toBeInTheDocument();
    const pills = screen.getByRole('list', { name: 'Minu seis' });
    expect(within(pills).getByText(/XP$/)).toBeInTheDocument();
    // the teacher's task: one row, „Ava” opens that very task („Õpi sõnad” is a word task → its cards in „Harjuta”)
    const task = screen.getByRole('region', { name: 'Õpetaja ülesanne' });
    expect(within(task).getByText(/Õpetaja ülesanne · tähtaeg/)).toBeInTheDocument();
    expect(within(task).getByText('Õpi sõnad')).toBeInTheDocument();
    expect(within(task).getByRole('link', { name: 'Ava' })).toHaveAttribute('href', '/student/harjuta?kaardid=homework-1');
    expect(within(task).queryByText(/veel/)).toBeNull();
    // the day's practice is the bar, with the week's days
    const bar = screen.getByRole('region', { name: 'Tänane harjutus' });
    expect(bar).toHaveTextContent(/\d+ min · 0\/5 päeva sel nädalal/);
    expect(within(bar).getByRole('link', { name: /Alusta/ })).toHaveAttribute('href', '/student/harjuta?alusta=1');
    expect(screen.getByText(/Järgmine tund:/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ei saa tulla?' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Minu areng/ })).toHaveAttribute('href', '/student/areng');
    expect(screen.queryByRole('region', { name: 'Minu areng' })).not.toBeInTheDocument();
    expect(screen.queryByText('Viimased tulemused')).not.toBeInTheDocument();
    expect(screen.queryByText('Millal sulle tund sobib?')).not.toBeInTheDocument();
  });

  it('several open tasks: the first one and „+N veel” to „Ülesanded”; practice done today → „Tehtud ✓ · homme jälle”', async () => {
    const data = repositories();
    data.homeworkRepository.listByStudentIds.mockResolvedValue([1, 2, 3].map((n) => ({ id: `hw-${n}`, studentId: 'student-1', task: `Kirjuta ${n} lauset`, due: shiftDate(today, n), status: 'Ootel' })));
    practiceDone();
    renderPage(data);
    const task = await screen.findByRole('region', { name: 'Õpetaja ülesanne' });
    expect(within(task).getByRole('link', { name: /\+2 veel/ })).toHaveAttribute('href', '/homework');
    const bar = screen.getByRole('region', { name: 'Tänane harjutus' });
    expect(bar).toHaveTextContent('Tehtud ✓ · homme jälle');
    expect(within(bar).queryByRole('link')).toBeNull();
  });

  it('„Rada” of a student with a teacher: passed lessons, the next one „Avaneb tunnis” with the lesson\'s time, nothing after it', async () => {
    const data = repositories();
    data.lessonRepository.listByStudent.mockResolvedValue([1, 2].map((n) => ({ id: `l${n}`, studentId: 'student-1', topicLessonId: `a2-00${n}`, date: shiftDate(today, -n), time: '16:00', status: 'Toimunud' })));
    renderPage(data);
    const path = await screen.findByRole('region', { name: 'Minu kursus' });
    const next = await within(path).findByRole('link', { name: /3\. Teema 3 — järgmine tund/ });
    expect(next).toHaveAttribute('href', '/student/kursus?tund=a2-003');
    expect(next).toHaveTextContent(/Avaneb tunnis · откроется на уроке · \S+ 16:00/);
    expect(within(path).getByRole('link', { name: /2\. Teema 2 — tehtud/ })).toBeInTheDocument();
    expect(within(path).queryByText(/Teema 4/)).toBeNull();
    expect(path.querySelector('.is-locked')).toBeNull();
    expect(within(path).getByRole('link', { name: /Kogu kursus/ })).toHaveAttribute('href', '/student/kursus');
    expect(screen.getByRole('link', { name: 'A2 · tund 3/4' })).toHaveAttribute('href', '/student/kursus');
  });

  it('„Rada” of a self-learner: the done lesson with its result, the open one, the next locked (the rule of „Minu kursus”)', async () => {
    const data = repositories([{ id: 'student-1', name: 'Mari', subject: 'Eesti keel', level: 'A1', targetLevel: 'A2', isSelfStudent: true, recordingConsent: true }]);
    data.homeworkRepository.listByStudentIds.mockResolvedValue([]);
    data.homeworkRepository.listWorksheetAssignmentsByStudentIds.mockResolvedValue([sheet(1, 'discover', 'done', 90), sheet(1, 'practice', 'done', 80), sheet(1, 'transfer', 'done'), sheet(2, 'discover', 'done', 75)]);
    renderPage(data);
    const path = await screen.findByRole('region', { name: 'Minu kursus' });
    expect(within(path).getByRole('link', { name: /1\. Teema 1 — tehtud/ })).toHaveTextContent('tehtud · 85 %');
    const current = within(path).getByRole('link', { name: /2\. Teema 2 — praegune tund/ });
    expect(current).toHaveTextContent('Jätka · veel 2 lehte');
    expect(current).toHaveAttribute('href', '/student/kursus?tund=a2-002');
    expect(within(path).getByRole('link', { name: /3\. Teema 3 — lukus/ })).toHaveTextContent('avaneb pärast eelmist tundi · ≥ 70 %');
    expect(screen.queryByRole('region', { name: 'Õpetaja ülesanne' })).toBeNull();
  });

  it('the course cannot be read: the page stays whole and the path is one link to „Minu kursus”', async () => {
    const data = repositories(undefined, { curriculumRepository: { listCurriculum: vi.fn().mockRejectedValue(new Error('offline')) } });
    renderPage(data);
    const path = await screen.findByRole('region', { name: 'Minu kursus' });
    await waitFor(() => expect(path).not.toHaveAttribute('aria-busy'));
    expect(within(path).getByRole('link', { name: /Kogu kursus/ })).toHaveAttribute('href', '/student/kursus');
    expect(screen.getByRole('region', { name: 'Tänane harjutus' })).toBeInTheDocument();
  });

  it('below the first screen: one short row per section with a small count, and the timetable with „Ei saa tulla?”', async () => {
    const data = repositories(undefined, { wordsService: { subscribeForStudent: (id, onData) => { onData([{ id: 's', word: 'Ma lähen koju.', translation: 'Sinu lause: x', box: 0, reviews: 1 }]); return () => {}; } } });
    renderPage(data);
    const sections = await screen.findByRole('region', { name: 'Minu õppimine' });
    const row = (name) => within(sections).getByRole('link', { name });
    await waitFor(() => expect(row(/Minu vead/)).toHaveTextContent('1'));
    expect(row(/Ülesanded/)).toHaveAttribute('href', '/homework');
    expect(row(/Ülesanded/)).toHaveTextContent('1');
    expect(row(/Sõnad/)).toHaveAttribute('href', '/student/sonavara');
    expect(row(/Minu vead/)).toHaveAttribute('href', '/student/vead');
    expect(row(/Tunni tahvlid/)).toHaveAttribute('href', '/board');
    expect(row(/Minu areng/)).toHaveAttribute('href', '/student/areng');
    expect(within(sections).queryByText(/Mängi|sõber/)).not.toBeInTheDocument();
    expect(sections.closest('details.sh-more')).not.toBeNull();
    const rows = screen.getByRole('region', { name: 'Tunnid õpetajaga' });
    expect(within(rows).getByText(/Järgmine tund:/)).toBeInTheDocument();
    expect(within(rows).getByRole('button', { name: 'Ei saa tulla?' })).toBeInTheDocument();
    expect(within(rows).getByRole('link', { name: /Kontrolli seadet/ })).toHaveAttribute('href', '/kontroll');
    expect(screen.getByRole('region', { name: 'See nädal' })).toHaveTextContent('eesmärk: 5 päeva');
    expect(document.getElementById('tunniplaan')).not.toBeNull();
  });

  it('the blue box is the pet with ONE request of the day and „Kõht”; the whole box opens „Lemmik” (owner 2026-11-28, mockup B)', async () => {
    const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();
    const words = ['koer', 'kass', 'maja'].map((id) => ({ id, word: id, translation: `t-${id}`, box: 1, reviews: 2, dueAt: ago(1), reviewedAt: ago(4) }));
    const data = repositories(undefined, {
      petRepository: { get: vi.fn().mockResolvedValue({ kind: 'siil', name: 'Okki', playedAt: ago(5) }), lessonStats: vi.fn().mockResolvedValue([]), update: vi.fn(), publish: vi.fn().mockResolvedValue() },
      wordsService: { subscribeForStudent: (id, onData) => { onData(words); return () => {}; } },
    });
    const { container } = renderPage(data);
    const pet = await screen.findByRole('region', { name: 'Okki' });
    expect(pet.closest('.kb-hero')).not.toBeNull();
    // the order of the first screen: the pet's box, the teacher's task, the path
    expect([...container.querySelector('.kb-main').children].map((node) => node.className.split(' ')[0])).toEqual(['kb-hero', 'kb-task', 'kb-path']);
    // the request is the day's practice itself (3 due words), never a task of its own; the belly is not full yet
    await waitFor(() => expect(within(pet).getByText('Mul on kõht tühi. Korda minuga 3 sõna!')).toBeInTheDocument());
    expect(Number(within(pet).getByRole('meter', { name: 'Kõht' }).getAttribute('aria-valuenow'))).toBeLessThan(100);
    expect(within(pet).queryByText(/Tuju:/)).toBeNull();
    expect(within(pet).getByRole('link', { name: 'Ava Okki' })).toHaveAttribute('href', '/student/lemmik');
    expect(within(screen.getByRole('region', { name: 'Tänane harjutus' })).getByRole('link', { name: /Alusta/ })).toHaveAttribute('href', '/student/harjuta?alusta=1');
  });

  it('a lesson about to start is the one interrupt on top: „Ava tund”', async () => {
    const data = repositories(undefined, {
      scheduleRepository: { listByStudent: vi.fn().mockResolvedValue([{ id: 'schedule-1', studentId: 'student-1', teacher: 'Tiina', date: today, time: '10:15', duration: 60, status: 'Planeeritud' }]) },
    });
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date(`${today}T10:00:00`));
    try {
      renderPage(data);
      const live = await screen.findByRole('link', { name: /Tund algab kell 10:15/ });
      expect(live).toHaveAttribute('href', '/live-classroom');
      expect(live).toHaveTextContent('Ava tund');
    } finally { vi.useRealTimers(); }
  });

  it('a child with a parent linked to the card does not see or even read the family\'s invoices; an adult sees only what is unpaid', async () => {
    const adult = repositories();
    const { unmount } = renderPage(adult);
    expect(await screen.findByText(/Tasumata arve: 30,00/)).toBeInTheDocument();
    unmount();
    const child = repositories([{ id: 'student-1', name: 'Mari', subject: 'Eesti keel', level: 'A1', linkedParentIds: ['parent-1'] }]);
    renderPage(child);
    await screen.findByRole('region', { name: 'Tänane harjutus' });
    expect(screen.queryByText(/Tasumata/)).not.toBeInTheDocument();
    expect(child.invoiceRepository.listByStudent).not.toHaveBeenCalled();
  });

  it('shows no empty blocks: without news there are no lines, and a section with nothing waiting has no count', async () => {
    const data = repositories(undefined, { invoiceRepository: { listByStudent: vi.fn().mockResolvedValue([]) } });
    data.homeworkRepository.listByStudentIds.mockResolvedValue([]);
    const { container } = renderPage(data);
    await screen.findByRole('region', { name: 'Tänane harjutus' });
    expect(screen.queryByRole('list', { name: 'Sulle on uudiseid' })).not.toBeInTheDocument();
    expect(container.querySelectorAll('.sh-sections li em')).toHaveLength(0);
    // nothing given by the teacher: no task row; the bar is the day's practice in „Harjuta”
    expect(screen.queryByRole('region', { name: 'Õpetaja ülesanne' })).toBeNull();
    const bar = screen.getByRole('region', { name: 'Tänane harjutus' });
    expect(within(bar).getByRole('link', { name: /Alusta/ })).toHaveAttribute('href', '/student/harjuta?alusta=1');
  });

  it('new teacher feedback and an open announcement get one line each; the teacher\'s text is not repeated or made up', async () => {
    const now = new Date().toISOString();
    const data = repositories(undefined, {
      invoiceRepository: { listByStudent: vi.fn().mockResolvedValue([]) },
      announcementService: { mine: vi.fn().mockResolvedValue({ pending: [{ announcement: { title: 'Vaheaeg', responseType: 'read' } }] }) },
    });
    data.homeworkRepository.listSubmissionsByStudentIds.mockResolvedValue([{ id: 'x', submissionKind: 'worksheet', studentId: 'student-1', title: 'Minu pere', reviewStatus: 'reviewed', teacherGrade: 5, teacherFeedback: 'Väga tubli!', reviewedAt: now }]);
    renderPage(data);
    expect(await screen.findByRole('link', { name: /Õpetaja vaatas üle: Minu pere/ })).toHaveAttribute('href', '/homework#vaadatud');
    expect(await screen.findByRole('link', { name: /Uus teade: Vaheaeg/ })).toHaveAttribute('href', '/student/areng#teated');
    expect(screen.queryByText('Väga tubli!')).not.toBeInTheDocument();
  });

  it('the first screen does not wait for the course: it is read after the page is drawn, once, and no lesson stats', async () => {
    const data = repositories();
    let release;
    data.curriculumRepository.listCurriculum = vi.fn(() => new Promise((resolve) => { release = () => resolve(curriculum); }));
    data.petRepository.lessonStats = vi.fn();
    const first = renderPage(data);
    await screen.findByRole('region', { name: 'Minu õppimine' });
    expect(screen.getByRole('region', { name: 'Minu kursus' })).toHaveAttribute('aria-busy', 'true');
    release();
    expect(await screen.findByRole('link', { name: /1\. Teema 1/ })).toBeInTheDocument();
    expect(data.petRepository.lessonStats).not.toHaveBeenCalled();
    // the next opening in this browser reads the kept course map, not Õppevara again
    first.unmount();
    renderPage(data);
    expect(await screen.findByRole('link', { name: /1\. Teema 1/ })).toBeInTheDocument();
    expect(data.curriculumRepository.listCurriculum).toHaveBeenCalledTimes(1);
  });

  it('home works without a pet when the learner switched it off, and offers the choice when none was chosen', async () => {
    const off = repositories(undefined, { petRepository: { get: vi.fn().mockResolvedValue({ optedOut: true }) } });
    const { unmount } = renderPage(off);
    await screen.findByRole('region', { name: 'Tänane harjutus' });
    expect(screen.queryByText('Vali endale sõber')).not.toBeInTheDocument();
    unmount();
    renderPage(repositories());
    expect(await screen.findByText('Vali endale sõber')).toBeInTheDocument();
  });

  it('several subjects keep their switcher; staff preview reads the card and offers no reschedule or pet choice', async () => {
    const two = [{ id: 'student-1', name: 'Mari', recordingConsent: true, enrollments: [{ subject: 'Eesti keel', active: true }, { subject: 'Matemaatika', active: true }] }];
    const { unmount } = renderPage(repositories(two));
    expect(await screen.findByRole('tablist', { name: 'Minu õppeained' })).toBeInTheDocument();
    unmount();
    const data = repositories();
    renderPage(data, { preview: { studentId: 'student-1', readOnly: true } });
    await screen.findByRole('region', { name: 'Tänane harjutus' });
    expect(data.studentRepository.getById).toHaveBeenCalledWith('student-1');
    expect(screen.queryByRole('button', { name: 'Ei saa tulla?' })).not.toBeInTheDocument();
    expect(screen.queryByText('Vali endale sõber')).not.toBeInTheDocument();
    expect(data.announcementService.mine).not.toHaveBeenCalled();
  });

  it('shows a safe linking instruction when no self-owned profile exists', async () => {
    const data = repositories([]);
    renderPage(data);
    expect(await screen.findByText('Õpilase profiil ei ole kontoga seotud')).toBeInTheDocument();
    expect(screen.getByText(/Nime või e-posti põhjal profiili automaatselt ei seostata/)).toBeInTheDocument();
    expect(data.scheduleRepository.listByStudent).not.toHaveBeenCalled();
    expect(data.invoiceRepository.listByStudent).not.toHaveBeenCalled();
  });

  it('the monthly monologue is the task row when nothing else is given (bug: home never passed it to the decider)', async () => {
    const data = repositories([{ id: 'student-1', name: 'Mari', subject: 'Eesti keel', level: 'A2', recordingConsent: true }], { invoiceRepository: { listByStudent: vi.fn().mockResolvedValue([]) } });
    data.homeworkRepository.listByStudentIds.mockResolvedValue([]);
    renderPage(data);
    const task = await screen.findByRole('region', { name: 'Õpetaja ülesanne' });
    expect(data.monologueRepository.listByStudent).toHaveBeenCalledWith('student-1');
    expect(within(task).getByText(/Kuu monoloog/)).toBeInTheDocument();
    expect(within(task).getByRole('link', { name: 'Ava' })).toHaveAttribute('href', '/student/monoloog');
  });

  it('due words: the bar starts „Harjuta”, and the words row leads there too', async () => {
    const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();
    const words = ['koer', 'kass'].map((id) => ({ id, word: id, translation: 't-' + id, box: 1, reviews: 2, dueAt: ago(1), reviewedAt: ago(4) }));
    const data = repositories(undefined, { wordsService: { subscribeForStudent: (id, onData) => { onData(words); return () => {}; } } });
    data.homeworkRepository.listByStudentIds.mockResolvedValue([]);
    renderPage(data);
    const bar = await screen.findByRole('region', { name: 'Tänane harjutus' });
    expect(within(bar).getByRole('link', { name: /Alusta/ })).toHaveAttribute('href', '/student/harjuta?alusta=1');
    const sections = screen.getByRole('region', { name: 'Minu õppimine' });
    await waitFor(() => expect(within(sections).getByRole('link', { name: /Sõnad/ })).toHaveAttribute('href', '/student/harjuta'));
  });
});
