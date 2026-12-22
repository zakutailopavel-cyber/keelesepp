import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import LiveClassroomPage from './LiveClassroomPage.jsx';
import { beforeAll as preloadBeforeAll } from 'vitest';
import { preloadLiveClassroomParts } from './lazyParts.testkit.js';
import { clientErrors } from '../client-errors/clientErrorReporter.js';

// the room's views and panels are lazy: load them once, so the tests wait for behaviour, not for module loading
preloadBeforeAll(() => preloadLiveClassroomParts(), 60000);

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}{location.search}</div>;
}

// drops the room's id from the address, as the 2026-12-07 reports showed („route lost ?invitation”)
function DropRoute() {
  const navigate = useNavigate();
  return <button type="button" onClick={() => navigate('/live-classroom', { replace: true })}>drop route</button>;
}

function groupFake(room = null) {
  return {
    create: vi.fn(async () => ({ id: 'room-1', invitations: [] })),
    subscribeTeacherOpen: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }),
    subscribe: vi.fn((id, onChange) => { onChange(room || { id, teacherUid: 'teacher-1', teacherName: 'Pavel', title: 'Grupitund', status: 'open', members: [{ studentUid: 'student-user-1', studentName: 'Mari' }, { studentUid: 'student-user-2', studentName: 'Jaan' }] }); return vi.fn(); }),
    subscribeSignals: vi.fn(() => vi.fn()), sendSignal: vi.fn(async () => {}),
    heartbeat: vi.fn(async () => {}), subscribePresence: vi.fn((id, onChange) => { onChange([]); return vi.fn(); }),
    close: vi.fn(async () => {}),
    subscribeMessages: vi.fn((id, onChange) => { onChange([{ id: 'm1', fromUid: 'student-user-2', fromName: 'Jaan', text: 'Tere kõigile!', createdAtIso: '2026-10-04T10:00:00Z' }]); return vi.fn(); }),
    sendMessage: vi.fn(async () => ({ id: 'm2' })),
  };
}

function renderPage({ user, invitationService, studentRepository, path = '/live-classroom', callSignalService, groupService = groupFake(), guestService, extra = null }) {
  const signals = callSignalService || { subscribe: vi.fn(() => vi.fn()), send: vi.fn().mockResolvedValue(undefined) };
  const presence = {
    heartbeat: vi.fn().mockResolvedValue(undefined),
    markOffline: vi.fn().mockResolvedValue(undefined),
    subscribe: vi.fn((id, onChange) => { onChange([]); return vi.fn(); }),
  };
  const board = {
    subscribePages: vi.fn((studentId, onChange) => { onChange([]); return vi.fn(); }),
    subscribeElements: vi.fn((studentId, pageId, onChange) => { onChange([]); return vi.fn(); }),
    add: vi.fn().mockResolvedValue('el-1'), update: vi.fn().mockResolvedValue(undefined), remove: vi.fn().mockResolvedValue(undefined),
    clear: vi.fn().mockResolvedValue(0), addPage: vi.fn().mockResolvedValue('page-1'),
  };
  const messages = { subscribeByStudent: vi.fn((studentId, onChange) => { onChange([]); return vi.fn(); }), send: vi.fn().mockResolvedValue({}) };
  const library = { list: vi.fn().mockResolvedValue({ curriculumLessons: [] }), assign: vi.fn() };
  const homework = { subscribeRoomWorksheets: vi.fn((query, onChange) => { onChange([]); return vi.fn(); }) };
  const recording = { subscribeForStudent: vi.fn(() => vi.fn()), subscribeForInvitation: vi.fn(() => vi.fn()) };
  return render(<AuthContext.Provider value={{ user }}><MemoryRouter initialEntries={[path]}><LiveClassroomPage invitationService={invitationService} studentRepository={studentRepository} callSignalService={signals} callPresenceService={presence} boardService={board} messagesRepository={messages} libraryRepository={library} worksheetHomework={homework} worksheetLibrary={library} recordingService={recording} groupService={groupService} groupBoard={board} {...(guestService ? { guestService } : {})} /><LocationProbe />{extra}</MemoryRouter></AuthContext.Provider>);
}

describe('Live Classroom invitation lifecycle', () => {
  it('lets a teacher select a linked student and send an invitation', async () => {
    const invitationService = {
      subscribeOutgoing: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }),
      create: vi.fn().mockResolvedValue({ id: 'invite-1' }),
    };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [{ id: 'student-1', name: 'Mari', active: true, studentUid: 'student-user-1', subject: 'Eesti keel', level: 'A2' }] }) };
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository });
    fireEvent.change(await screen.findByLabelText('Õpilane'), { target: { value: 'Mar' } });
    fireEvent.mouseDown(screen.getByRole('option', { name: /Mari/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Kutsu õpilane tundi' }));
    await waitFor(() => expect(invitationService.create).toHaveBeenCalledWith(expect.objectContaining({ student: expect.objectContaining({ id: 'student-1' }), title: 'Eesti keel' }), expect.objectContaining({ uid: 'teacher-1' })));
  });

  it('opens as the teacher workspace: choosing a student opens their board to prepare the lesson before inviting', async () => {
    const invitationService = {
      subscribeOutgoing: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }),
      create: vi.fn().mockResolvedValue({ id: 'invite-1' }),
    };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [{ id: 'student-1', name: 'Mari', active: true, studentUid: 'student-user-1', subject: 'Eesti keel', level: 'A2' }] }) };
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository });
    expect(await screen.findByRole('region', { name: 'Tööruum' })).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Õpilase tahvel' })).not.toBeInTheDocument();
    fireEvent.change(await screen.findByLabelText('Õpilane'), { target: { value: 'Mar' } });
    fireEvent.mouseDown(screen.getByRole('option', { name: /Mari/ }));
    expect(await screen.findByRole('img', { name: 'Õpilase tahvel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Materjalid/ })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Tahvel' })).toBeInTheDocument();
  });

  it('invites a group of students into one group room with a group board', async () => {
    const invitationService = { subscribeOutgoing: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }) };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [
      { id: 'student-1', name: 'Mari', active: true, studentUid: 'student-user-1', subject: 'Eesti keel', level: 'A2' },
      { id: 'student-2', name: 'Jaan', active: true, studentUid: 'student-user-2', subject: 'Eesti keel', level: 'A2' },
      { id: 'student-3', name: 'Liis', active: true, studentUid: 'student-user-3', subject: 'Eesti keel', level: 'B1' },
    ] }) };
    const groupService = groupFake();
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository, groupService });
    fireEvent.click(await screen.findByRole('button', { name: /Grupitund/ }));
    fireEvent.click(await screen.findByRole('checkbox', { name: /Mari/ }));
    fireEvent.click(screen.getByRole('checkbox', { name: /Jaan/ }));
    fireEvent.click(screen.getByRole('button', { name: /Kutsu grupp tundi \(2\/8\)/ }));
    await waitFor(() => expect(groupService.create).toHaveBeenCalled());
    expect(groupService.create.mock.calls[0][0].students.map((item) => item.id).sort()).toEqual(['student-1', 'student-2']);
    expect(groupService.create.mock.calls[0][1]).toEqual(expect.objectContaining({ uid: 'teacher-1' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('group=room-1'));
    expect(await screen.findByRole('region', { name: 'Grupitund' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Õpilase tahvel' })).toBeInTheDocument();
    expect(await screen.findByText('Mari')).toBeInTheDocument();
    expect(await screen.findByText('Jaan')).toBeInTheDocument();
  });

  it('group lesson chat: everyone in the room reads and writes', async () => {
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([{ id: 'invite-g1', roomKey: 'room-9', teacherName: 'Pavel', studentName: 'Mari', studentId: 's-1', title: 'Grupitund', status: 'accepted', expiresAt: new Date(Date.now() - 60_000).toISOString() }]); return vi.fn(); }) };
    const groupService = groupFake();
    renderPage({ user: { uid: 'student-user-1', displayName: 'Mari', roles: ['student'] }, invitationService, studentRepository: {}, path: '/live-classroom?invitation=invite-g1', groupService });
    fireEvent.click(await screen.findByRole('button', { name: 'Vestlus' }));
    expect(screen.getByText('Tere kõigile!')).toBeInTheDocument();
    fireEvent.change(screen.getByRole('textbox', { name: 'Sõnum' }), { target: { value: 'Tere, Jaan!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Saada' }));
    await waitFor(() => expect(groupService.sendMessage).toHaveBeenCalledWith('room-9', expect.objectContaining({ text: 'Tere, Jaan!', name: 'Mari' })));
  });

  it('a student who accepted a group invitation lands in the group room', async () => {
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([{ id: 'invite-g1', roomKey: 'room-9', teacherName: 'Pavel', studentName: 'Mari', studentId: 's-1', title: 'Grupitund', status: 'accepted', expiresAt: new Date(Date.now() - 60_000).toISOString() }]); return vi.fn(); }) };
    const groupService = groupFake();
    renderPage({ user: { uid: 'student-user-1', displayName: 'Mari', roles: ['student'] }, invitationService, studentRepository: {}, path: '/live-classroom?invitation=invite-g1', groupService });
    expect(await screen.findByRole('region', { name: 'Grupitund' })).toBeInTheDocument();
    expect(groupService.subscribe).toHaveBeenCalledWith('room-9', expect.any(Function), expect.any(Function));
    expect(screen.getByRole('button', { name: /Liitu kõnega/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Lõpeta tund' })).not.toBeInTheDocument();
  });

  it('a child without a login but with a parent: the invitation goes through the parent (owner 2026-12-22)', async () => {
    const invitationService = { subscribeOutgoing: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }) };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [{ id: 'student-1', name: 'Mari', active: true, linkedParentId: 'parent-only' }] }) };
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository });
    const picker = await screen.findByRole('combobox', { name: 'Õpilane' });
    fireEvent.focus(picker);
    expect(screen.getByRole('option', { name: /Mari.*vanema konto kaudu/ })).toBeInTheDocument();
    fireEvent.mouseDown(screen.getByRole('option', { name: /Mari/ }));
    expect(screen.queryByRole('button', { name: /Kutsu õpilane tundi/ })).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /Kutsu tundi \(vanema kaudu\)/ })).toBeInTheDocument();
  });

  it('makes a lesson link for a student without a login and shows it to copy while waiting', async () => {
    let push;
    const invitationService = { subscribeOutgoing: vi.fn((uid, onChange) => { push = onChange; onChange([]); return vi.fn(); }), cancel: vi.fn() };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [{ id: 'student-1', name: 'Mikk', active: true, subject: 'Eesti keel', level: 'A1' }] }) };
    const guestService = { createLink: vi.fn().mockResolvedValue({ invitationId: 'inv-g', url: 'https://crm.epkoolitus.ee/tund/abc' }) };
    renderPage({ user: { uid: 'teacher-1', displayName: 'Anhelina', roles: ['teacher'] }, invitationService, studentRepository, guestService });
    fireEvent.focus(await screen.findByRole('combobox', { name: 'Õpilane' }));
    fireEvent.mouseDown(screen.getByRole('option', { name: /Mikk/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Loo tunnilink/ }));
    await waitFor(() => expect(guestService.createLink).toHaveBeenCalledWith({ studentId: 'student-1', title: 'Eesti keel' }));
    push([{ id: 'inv-g', teacherUid: 'teacher-1', studentId: 'student-1', studentUid: '', studentName: 'Mikk', title: 'Eesti keel', status: 'pending', roomKey: 'inv-g', expiresAt: new Date(Date.now() + 3600_000).toISOString(), guestLink: true, guestUrl: 'https://crm.epkoolitus.ee/tund/abc' }]);
    expect(await screen.findByLabelText('Tunnilink')).toHaveValue('https://crm.epkoolitus.ee/tund/abc');
    expect(screen.getByRole('button', { name: /Kopeeri link/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tühista kutse/ })).toBeInTheDocument();
  });

  it('says where to fix it when the teacher has no students at all', async () => {
    const invitationService = { subscribeOutgoing: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }) };
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository: { list: vi.fn().mockResolvedValue({ items: [] }) } });
    expect(await screen.findByText('Sulle määratud õpilasi ei leitud')).toBeInTheDocument();
  });

  it('opens the full-screen lesson room for the student with the board and opt-in call', async () => {
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([{ id: 'invite-1', teacherName: 'Pavel', studentName: 'Mari', studentId: 's-1', title: 'Eesti keel', status: 'accepted', expiresAt: new Date(Date.now() - 60_000).toISOString() }]); return vi.fn(); }) };
    renderPage({ user: { uid: 'student-user-1', displayName: 'Mari', roles: ['student'] }, invitationService, studentRepository: {}, path: '/live-classroom?invitation=invite-1' });
    expect(await screen.findByRole('region', { name: 'Tunniruum' })).toBeInTheDocument();
    expect(screen.getByText('Ootan, kuni õpetaja alustab kõnet…')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Liitu kõnega/ })).not.toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Õpilase tahvel' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Materjalid/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Lahku tunniruumist' }));
    expect(await screen.findByRole('region', { name: 'Tund' })).toBeInTheDocument();
  });

  it('a parent joins the lesson of a child without a login: the same learner room, as the child (owner 2026-12-22)', async () => {
    const invitation = { id: 'invite-p', teacherName: 'Pavel', studentName: 'Nikita', studentId: 'child-1', studentUid: 'parent-1', title: 'Inglise keel', status: 'accepted', viaParent: true, createdAt: new Date().toISOString() };
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([invitation]); return vi.fn(); }) };
    renderPage({ user: { uid: 'parent-1', displayName: 'Ema', roles: ['parent'] }, invitationService, studentRepository: {}, path: '/live-classroom?invitation=invite-p' });
    expect(await screen.findByRole('region', { name: 'Tunniruum' })).toBeInTheDocument();
    expect(invitationService.subscribeIncoming).toHaveBeenCalledWith('parent-1', expect.any(Function), expect.any(Function));
    expect(screen.queryByRole('button', { name: /Materjalid/ })).not.toBeInTheDocument();
    expect(screen.queryByText('Tööruum: vali õpilane, valmista tund ette ja kutsu')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Lahku tunniruumist' }));
    expect(await screen.findByRole('heading', { name: 'Tund käib: Nikita' })).toBeInTheDocument();
  });

  it('a parent without an open lesson sees where the button will be, not the student workspace', async () => {
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }) };
    renderPage({ user: { uid: 'parent-1', displayName: 'Ema', roles: ['parent'] }, invitationService, studentRepository: {} });
    expect(await screen.findByRole('heading', { name: 'Tund ei ole veel alanud' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Avalehele' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/parent'));
  });

  it('a failing invitation listener does not throw the student out of the room: it is opened again', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const calls = [];
    const invitation = { id: 'invite-1', teacherName: 'Pavel', studentName: 'Mari', studentId: 's-1', title: 'Eesti keel', status: 'accepted', expiresAt: new Date(Date.now() - 60_000).toISOString() };
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange, onError) => { calls.push({ onChange, onError }); onChange([invitation]); return vi.fn(); }) };
    renderPage({ user: { uid: 'student-user-1', displayName: 'Mari', roles: ['student'] }, invitationService, studentRepository: {}, path: '/live-classroom?invitation=invite-1' });
    expect(await screen.findByRole('region', { name: 'Tunniruum' })).toBeInTheDocument();
    act(() => { calls[0].onError(Object.assign(new Error('offline'), { code: 'unavailable' })); });
    expect(screen.getByRole('region', { name: 'Tunniruum' })).toBeInTheDocument();
    await act(async () => { vi.advanceTimersByTime(2100); });
    await waitFor(() => expect(invitationService.subscribeIncoming).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('region', { name: 'Tunniruum' })).toBeInTheDocument();
    vi.useRealTimers();
  });

  it('a student whose address lost the room id is taken back into the running lesson; her own „Lahku” is kept', async () => {
    const invitation = { id: 'invite-1', teacherName: 'Pavel', studentName: 'Mari', studentId: 's-1', title: 'Eesti keel', status: 'accepted', respondedAt: new Date().toISOString(), expiresAt: new Date(Date.now() - 60_000).toISOString() };
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([invitation]); return vi.fn(); }) };
    renderPage({ user: { uid: 'student-user-1', displayName: 'Mari', roles: ['student'] }, invitationService, studentRepository: { listSelf: vi.fn().mockResolvedValue([]) }, path: '/live-classroom?invitation=invite-1', extra: <DropRoute /> });
    expect(await screen.findByRole('region', { name: 'Tunniruum' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'drop route' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/live-classroom?invitation=invite-1'));
    expect(await screen.findByRole('region', { name: 'Tunniruum' })).toBeInTheDocument();
    const report = vi.spyOn(clientErrors, 'report');
    fireEvent.click(screen.getByRole('button', { name: 'Lahku tunniruumist' }));
    expect(await screen.findByRole('region', { name: 'Tund' })).toBeInTheDocument();
    await new Promise((r) => { globalThis.setTimeout(r, 50); });
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/live-classroom$/);
    // her own button is not reported as a lost room (2026-12-15: it was 11 false alarms a week)
    expect(report.mock.calls.filter(([, message]) => /student room closed/.test(message))).toEqual([]);
    report.mockRestore();
  });

  it('without a lesson „Tund” says the lesson has not started; the own board opens with one button', async () => {
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }) };
    const studentRepository = { listSelf: vi.fn().mockResolvedValue([{ id: 's-1', name: 'Mari', subject: 'Eesti keel' }]) };
    renderPage({ user: { uid: 'student-user-1', displayName: 'Mari', roles: ['student'] }, invitationService, studentRepository });
    expect(await screen.findByRole('region', { name: 'Tund' })).toBeInTheDocument();
    expect(await screen.findByText('Tund ei ole veel alanud')).toBeInTheDocument();
    expect(screen.queryByRole('img', { name: 'Õpilase tahvel' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Ava minu tahvel/ }));
    expect(await screen.findByRole('region', { name: 'Minu tahvel' })).toBeInTheDocument();
    expect(await screen.findByRole('img', { name: 'Õpilase tahvel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Uus leht' })).toBeInTheDocument();
    expect(studentRepository.listSelf).toHaveBeenCalledWith('student-user-1');
  });

  it('does not select an old accepted invitation as the teacher default room', async () => {
    const invitationService = { subscribeOutgoing: vi.fn((uid, onChange) => { onChange([{ id: 'accepted-old', studentName: 'Mari', title: 'Eesti keel', status: 'accepted', expiresAt: new Date(Date.now() - 60_000).toISOString() }]); return vi.fn(); }) };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [] }) };
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository });
    expect(await screen.findByRole('region', { name: 'Tööruum' })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Tunniruum' })).not.toBeInTheDocument();
  });

  it('clears a declined invitation id so the teacher can immediately start another lesson', async () => {
    const invitationService = { subscribeOutgoing: vi.fn((uid, onChange) => { onChange([{ id: 'declined-1', studentName: 'Mari', title: 'Eesti keel', status: 'declined', expiresAt: new Date(Date.now() + 60_000).toISOString() }]); return vi.fn(); }) };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [] }) };
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository, path: '/live-classroom?invitation=declined-1' });
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/live-classroom'));
    expect(screen.getByTestId('location')).not.toHaveTextContent('invitation=');
    expect(screen.getByRole('region', { name: 'Tööruum' })).toBeInTheDocument();
  });

  it('ends the lesson from the room menu and releases the teacher for a new invitation', async () => {
    const invitationService = {
      subscribeOutgoing: vi.fn((uid, onChange) => { onChange([{ id: 'accepted-1', studentName: 'Mari', studentId: 's-1', teacherName: 'Pavel', title: 'Eesti keel', status: 'accepted', expiresAt: new Date(Date.now() - 60_000).toISOString() }]); return vi.fn(); }),
      close: vi.fn().mockResolvedValue(undefined),
    };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [] }), getById: vi.fn().mockResolvedValue({ id: 's-1', subject: 'Eesti keel', recordingConsent: false }) };
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository, path: '/live-classroom?invitation=accepted-1' });
    expect(await screen.findByRole('region', { name: 'Tunniruum' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Alusta kõnet/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Materjalid/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Rohkem' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Lõpeta tund' }));
    fireEvent.click(await within(screen.getByRole('region', { name: 'Tunni lõpp' })).findByRole('button', { name: 'Lõpeta ilma kokkuvõtteta' }));
    // the end panel tells the server whether to mark the calendar lesson: here the room's attendance has the student
    // as not joined („Puudub”), so 'skip' — an absence is never written by the server
    await waitFor(() => expect(invitationService.close).toHaveBeenCalledWith('accepted-1', expect.objectContaining({ uid: 'teacher-1' }), { endMark: 'skip' }));
    await waitFor(() => expect(screen.getByTestId('location')).not.toHaveTextContent('invitation='));
    // no calendar link for this room: the calendar opens filtered to the student to mark the lesson
    expect(screen.getByTestId('location')).toHaveTextContent('/calendar?student=s-1');
    globalThis.confirm.mockRestore();
  });

  it('after ending a room started from the calendar, opens that lesson to mark it held', async () => {
    globalThis.localStorage.setItem('keelesepp.liveLessonLinks', JSON.stringify({ 'accepted-2': 'sch-1:2026-10-04|2026-10-04' }));
    const invitationService = {
      subscribeOutgoing: vi.fn((uid, onChange) => { onChange([{ id: 'accepted-2', studentName: 'Mari', studentId: 's-1', teacherName: 'Pavel', title: 'Eesti keel', status: 'accepted', expiresAt: new Date(Date.now() - 60_000).toISOString() }]); return vi.fn(); }),
      close: vi.fn().mockResolvedValue(undefined),
    };
    const studentRepository = { list: vi.fn().mockResolvedValue({ items: [] }), getById: vi.fn().mockResolvedValue({ id: 's-1' }) };
    vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    renderPage({ user: { uid: 'teacher-1', displayName: 'Pavel', roles: ['teacher'] }, invitationService, studentRepository, path: '/live-classroom?invitation=accepted-2' });
    fireEvent.click(await screen.findByRole('button', { name: 'Rohkem' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Lõpeta tund' }));
    fireEvent.click(await within(screen.getByRole('region', { name: 'Tunni lõpp' })).findByRole('button', { name: 'Lõpeta ilma kokkuvõtteta' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(`/calendar?lesson=${encodeURIComponent('sch-1:2026-10-04|2026-10-04')}`));
    globalThis.confirm.mockRestore();
    globalThis.localStorage.clear();
  });
});
