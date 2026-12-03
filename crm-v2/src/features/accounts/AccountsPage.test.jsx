import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import AccountsPage from './AccountsPage.jsx';

const pending = [{ id: 'u1', displayName: 'Mari Maasikas', email: 'mari@example.ee', role: 'parent', childName: 'Kati', preferredTeacher: 'Jelena', createdAt: '2026-09-29', approvalStatus: 'pending' }];

function service(overrides = {}) {
  return {
    list: vi.fn(async (status) => (status === 'pending' ? pending : [])),
    decide: vi.fn(async () => ({ approvalStatus: 'approved', linkedStudentIds: ['s1'], createdStudentIds: [], mailed: true })),
    ...overrides,
  };
}

describe('new accounts page', () => {
  it('counts a newly created card once and says when it has no teacher', async () => {
    render(<AccountsPage service={service({ decide: vi.fn().mockResolvedValue({ approvalStatus: 'approved', linkedStudentIds: ['self_u1'], createdStudentIds: ['self_u1'], mailed: true }) })} />);
    fireEvent.click(await screen.findByRole('button', { name: /Kinnita/ }));
    const notice = await screen.findByRole('status');
    expect(notice).toHaveTextContent('Seotud õpilase kaarte: 1.');
    expect(notice).toHaveTextContent('Uuel kaardil pole õpetajat');
  });

  it('says when the new card may belong to an existing card', async () => {
    render(<AccountsPage service={service({ decide: vi.fn().mockResolvedValue({ approvalStatus: 'approved', linkedStudentIds: ['self_u1'], createdStudentIds: ['self_u1'], possibleExistingCount: 1, mailed: true }) })} />);
    fireEvent.click(await screen.findByRole('button', { name: /Kinnita/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('Uus kaart võib kuuluda olemasolevale kaardile');
  });

  it('lets the administrator assign the teacher when approving', async () => {
    const svc = service({ listTeachers: vi.fn(async () => [{ id: 't1', name: 'Mari Tamm' }, { id: 't2', name: 'Jaan Kask' }]) });
    render(<AccountsPage service={svc} />);
    const select = await screen.findByLabelText('Õpetaja (uuele õpilase kaardile)');
    await screen.findByRole('option', { name: 'Jaan Kask' });
    fireEvent.change(select, { target: { value: 't2' } });
    fireEvent.click(screen.getByRole('button', { name: /Kinnita/ }));
    await waitFor(() => expect(svc.decide).toHaveBeenCalledWith(expect.objectContaining({ uid: 'u1', decision: 'approve', teacherUid: 't2' })));
  });

  it('adds the approved child to the chosen group', async () => {
    const groups = { list: vi.fn(async () => [{ id: 'g1', name: 'Eelkool', teacher: 'Pavel' }]), setStudent: vi.fn(async () => {}) };
    const svc = service({ decide: vi.fn().mockResolvedValue({ approvalStatus: 'approved', linkedStudentIds: ['self_u1'], createdStudentIds: ['self_u1'], mailed: true }) });
    render(<AccountsPage service={svc} groups={groups} />);
    const select = await screen.findByLabelText('Grupp (valikuline)');
    fireEvent.change(select, { target: { value: 'g1' } });
    fireEvent.click(screen.getByRole('button', { name: /Kinnita/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('Lisatud gruppi „Eelkool”.');
    expect(groups.setStudent).toHaveBeenCalledWith(expect.objectContaining({ id: 'g1' }), { id: 'self_u1', name: 'Kati' }, true, undefined);
  });

  it('does not guess the group when approval left several cards or none', async () => {
    const groups = { list: vi.fn(async () => [{ id: 'g1', name: 'Eelkool' }]), setStudent: vi.fn() };
    render(<AccountsPage service={service({ decide: vi.fn().mockResolvedValue({ approvalStatus: 'approved', linkedStudentIds: ['s1', 's2'], mailed: true }) })} groups={groups} />);
    fireEvent.change(await screen.findByLabelText('Grupp (valikuline)'), { target: { value: 'g1' } });
    fireEvent.click(screen.getByRole('button', { name: /Kinnita/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('kontol on mitu õpilase kaarti');
    expect(groups.setStudent).not.toHaveBeenCalled();
  });

  it('shows the teacher a registered person asked for earlier only as a wish', async () => {
    render(<AccountsPage service={service()} />);
    expect(await screen.findByText('Soovitud õpetaja')).toBeInTheDocument();
  });

  it('reports a committed approval with a lost response as a notice, not an error', async () => {
    const svc = service({ decide: vi.fn().mockResolvedValue({ approvalStatus: 'approved', mailed: false, responseLost: true }) });
    render(<AccountsPage service={svc} />);
    fireEvent.click(await screen.findByRole('button', { name: /Kinnita/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('Konto kinnitati, kuid vastust ei saadud. E-kiri võis jääda saatmata.');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await waitFor(() => expect(svc.list).toHaveBeenCalledTimes(2));
    expect(screen.getByRole('status')).not.toHaveTextContent('automaatselt ei leitud');
  });

  it('does not claim an e-mail was sent while delivery is pending', async () => {
    render(<AccountsPage service={service({ decide: vi.fn().mockResolvedValue({ approvalStatus: 'approved', mailed: false, mailPending: true }) })} />);
    fireEvent.click(await screen.findByRole('button', { name: /Kinnita/ }));
    expect(await screen.findByRole('status')).toHaveTextContent('E-kirja saatmine ei ole veel kinnitatud.');
    expect(screen.getByRole('status')).not.toHaveTextContent('saadeti e-kiri');
  });

  it('keeps unresolved network failures as errors', async () => {
    render(<AccountsPage service={service({ decide: vi.fn().mockRejectedValue(new Error('Ühendus puudub')) })} />);
    fireEvent.click(await screen.findByRole('button', { name: /Kinnita/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ühendus puudub');
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
  it('lists waiting accounts with what they registered with', async () => {
    render(<AccountsPage service={service()} />);
    expect(await screen.findByText('Mari Maasikas')).toBeInTheDocument();
    expect(screen.getByText('mari@example.ee')).toBeInTheDocument();
    expect(screen.getByText('Kati')).toBeInTheDocument();
    expect(screen.getByText('Lapsevanem')).toBeInTheDocument();
  });

  it('approves through the server and reports the linked cards and e-mail', async () => {
    const svc = service();
    render(<AccountsPage service={svc} />);
    fireEvent.click(await screen.findByRole('button', { name: /Kinnita/ }));
    await waitFor(() => expect(svc.decide).toHaveBeenCalledWith({ uid: 'u1', decision: 'approve', reason: '' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Seotud õpilase kaarte: 1');
    expect(screen.getByRole('status')).toHaveTextContent('e-kiri');
  });

  it('asks for an optional reason when rejecting and can be cancelled', async () => {
    const svc = service();
    const prompt = vi.spyOn(globalThis, 'prompt').mockReturnValueOnce(null).mockReturnValueOnce('vale e-post');
    render(<AccountsPage service={svc} />);
    fireEvent.click(await screen.findByRole('button', { name: /Keeldu/ }));
    expect(svc.decide).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Keeldu/ }));
    await waitFor(() => expect(svc.decide).toHaveBeenCalledWith({ uid: 'u1', decision: 'reject', reason: 'vale e-post' }));
    prompt.mockRestore();
  });

  it('shows the rejected tab', async () => {
    const svc = service();
    render(<AccountsPage service={svc} />);
    await screen.findByText('Mari Maasikas');
    fireEvent.click(screen.getByRole('tab', { name: 'Keeldutud' }));
    await waitFor(() => expect(svc.list).toHaveBeenCalledWith('rejected'));
    expect(await screen.findByText('Keeldutud kontosid pole')).toBeInTheDocument();
  });
});

describe('AccountsPage: possible duplicates', () => {
  const review = {
    id: 'r1', uid: 'u-polina', displayName: 'Polina', email: 'polina@example.com', relationship: 'student', childName: '', approvalStatus: 'approved',
    reasonText: 'Sama e-postiga kaart on olemas, kuid konto e-post ei ole kinnitatud',
    candidates: [{ id: 'card-1', name: 'Polina Ivanova', email: 'polina@example.com', parentEmail: '' }],
  };

  it('shows the undecided registration and links it to the existing card', async () => {
    const svc = service({
      listReviews: vi.fn().mockResolvedValueOnce([review]).mockResolvedValue([]),
      linkToStudent: vi.fn().mockResolvedValue({}),
    });
    render(<AccountsPage service={svc} />);
    const item = await screen.findByRole('article', { name: 'Otsus: Polina' });
    expect(within(item).getByText(/e-post ei ole kinnitatud/)).toBeInTheDocument();
    fireEvent.click(within(item).getByRole('button', { name: /Seo selle kaardiga/ }));
    await waitFor(() => expect(svc.linkToStudent).toHaveBeenCalledWith({ uid: 'u-polina', studentId: 'card-1', relationship: 'student' }));
    expect(await screen.findByText('Polina on seotud kaardiga „Polina Ivanova”.')).toBeInTheDocument();
    expect(svc.listReviews).toHaveBeenCalledTimes(2);
  });

  it('creates a new card when the registration is a new person', async () => {
    const svc = service({ listReviews: vi.fn().mockResolvedValueOnce([review]).mockResolvedValue([]), createCardForReview: vi.fn().mockResolvedValue({ studentId: 'self_u-polina' }) });
    render(<AccountsPage service={svc} />);
    fireEvent.click(await screen.findByRole('button', { name: /Loo uus kaart/ }));
    await waitFor(() => expect(svc.createCardForReview).toHaveBeenCalledWith('r1'));
    expect(await screen.findByText('Polina: loodi uus õpilase kaart.')).toBeInTheDocument();
  });

  it('links a parent\'s account to the child\'s card as the parent', async () => {
    const childCase = { ...review, id: 'r2', uid: 'u-olena', displayName: 'Helena Kovalchuk', reason: 'email_on_child_card', reasonText: 'Sama e-post on lapse kaardil',
      candidates: [{ id: 'lana', name: 'Lena Kovalšuk', email: 'helena.kovalchuk@example.com', parentEmail: '' }] };
    const svc = service({ listReviews: vi.fn().mockResolvedValueOnce([childCase]).mockResolvedValue([]), linkToStudent: vi.fn().mockResolvedValue({}) });
    render(<AccountsPage service={svc} />);
    const item = await screen.findByRole('article', { name: 'Otsus: Helena Kovalchuk' });
    fireEvent.click(within(item).getByRole('button', { name: /Seo lapsevanemana/ }));
    await waitFor(() => expect(svc.linkToStudent).toHaveBeenCalledWith({ uid: 'u-olena', studentId: 'lana', relationship: 'parent' }));
    expect(await screen.findByText(/on nüüd „Lena Kovalšuk” lapsevanem/)).toBeInTheDocument();
  });

  it('offers „Seo lapsevanemana” only for a child\'s card', async () => {
    const svc = service({ listReviews: vi.fn().mockResolvedValue([review]) });
    render(<AccountsPage service={svc} />);
    const item = await screen.findByRole('article', { name: 'Otsus: Polina' });
    expect(within(item).queryByRole('button', { name: /Seo lapsevanemana/ })).toBeNull();
  });
});
