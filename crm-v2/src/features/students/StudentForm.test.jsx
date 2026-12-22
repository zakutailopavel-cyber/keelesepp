import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StudentForm from './StudentForm.jsx';

const baseProps = { open: true, onClose: () => {}, onSubmit: async () => {} };

describe('student form business options', () => {
  it('uses the levels from the legacy CRM', () => {
    render(<StudentForm {...baseProps} canAssignTeacher />);
    const currentLevel = screen.getByLabelText('Praegune tase');
    const options = [...currentLevel.options].map((option) => option.value);
    expect(options).toContain('Eelkool');
    expect(options).not.toContain('C2');
  });

  it('does not let a teacher reassign a student', () => {
    render(<StudentForm {...baseProps} defaultTeacher="Pavel Zakutailo" />);
    expect(screen.getByLabelText('Õpetaja')).toBeDisabled();
    expect(screen.getByLabelText('Õpetaja')).toHaveValue('Pavel Zakutailo');
  });

  it('shows a teacher the parent e-mail of an existing card read-only (the administrator changes it)', () => {
    render(<StudentForm {...baseProps} student={{ id: 's1', name: 'Mari', parentEmail: 'vanem@example.com' }} />);
    expect(screen.getByLabelText('Lapsevanema e-post (arved)')).toHaveAttribute('readonly');
    expect(screen.getByText('Muudab administraator')).toBeInTheDocument();
  });

  it('lets an administrator, and a teacher adding a new student, type the parent e-mail', () => {
    const { unmount } = render(<StudentForm {...baseProps} canAssignTeacher student={{ id: 's1', name: 'Mari', parentEmail: 'vanem@example.com' }} />);
    expect(screen.getByLabelText('Lapsevanema e-post (arved)')).not.toHaveAttribute('readonly');
    unmount();
    render(<StudentForm {...baseProps} defaultTeacher="Õpetaja" />);
    expect(screen.getByLabelText('Lapsevanema e-post (arved)')).not.toHaveAttribute('readonly');
    expect(screen.queryByText('Muudab administraator')).not.toBeInTheDocument();
  });

  it('lets an administrator choose a teacher', () => {
    render(<StudentForm {...baseProps} canAssignTeacher teachers={['Pavel', 'Jelena']} />);
    expect(screen.getByLabelText('Õpetaja')).toBeEnabled();
    expect(screen.getByRole('option', { name: 'Jelena' })).toBeInTheDocument();
  });

  it('records by the contract: „Ei salvesta” is off by default, ticking it stops recording', async () => {
    const onSubmit = vi.fn(async () => {});
    render(<StudentForm {...baseProps} showConsent student={{ id: 's1', name: 'Mari' }} onSubmit={onSubmit} />);
    const box = screen.getByRole('checkbox', { name: 'Ei salvesta' });
    expect(box).not.toBeChecked();
    expect(screen.queryByText(/leping|60 päeva|5 aastat/)).toBeNull();
    fireEvent.click(box);
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ recordingConsent: false })));
  });

  it('a card marked „Ei salvesta” shows it ticked; unticking records again', async () => {
    const onSubmit = vi.fn(async () => {});
    render(<StudentForm {...baseProps} showConsent student={{ id: 's1', name: 'Mari', recordingConsent: false }} onSubmit={onSubmit} />);
    const box = screen.getByRole('checkbox', { name: 'Ei salvesta' });
    expect(box).toBeChecked();
    fireEvent.click(box);
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ recordingConsent: true })));
  });

  it('validates required and contact fields before submitting', async () => {
    const onSubmit = vi.fn();
    render(<StudentForm {...baseProps} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    expect(await screen.findByText('Nimi on kohustuslik.')).toBeInTheDocument();
    expect(screen.getByLabelText('Õpilase nimi *')).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText('Õpilase nimi *'), { target: { value: 'Mari' } });
    expect(screen.queryByText('Nimi on kohustuslik.')).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('E-post'), { target: { value: 'not-an-email' } });
    fireEvent.change(screen.getByLabelText('Telefon'), { target: { value: '123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    expect(await screen.findByText('Kontrolli e-posti aadressi.')).toBeInTheDocument();
    expect(screen.getByText('Kontrolli telefoninumbrit.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('blocks repeat submission and exposes a service error', async () => {
    let rejectSubmit;
    const onSubmit = vi.fn(() => new Promise((resolve, reject) => { rejectSubmit = reject; }));
    render(<StudentForm {...baseProps} onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText('Õpilase nimi *'), { target: { value: 'Mari' } });
    const submit = screen.getByRole('button', { name: 'Salvesta' });

    fireEvent.click(submit);
    await waitFor(() => expect(submit).toBeDisabled());
    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    rejectSubmit(new Error('Salvestamine ebaõnnestus'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Salvestamine ebaõnnestus');
    expect(submit).toBeEnabled();
  });

  it('warns before a second card for a child who already has one (Oleksiy 2026-10-24)', () => {
    const existing = [{ id: 'm1', name: 'Marek Kask', active: true, subject: 'Eesti keel', teacher: 'Pavel Zakutailo' }];
    render(<MemoryRouter><StudentForm {...baseProps} canAssignTeacher existingStudents={existing} /></MemoryRouter>);
    expect(screen.queryByText(/Sama nimega õpilane on juba olemas/)).toBeNull();
    fireEvent.change(screen.getByLabelText('Õpilase nimi *'), { target: { value: 'Marek' } });
    expect(screen.getByText(/Sama nimega õpilane on juba olemas/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Marek Kask' })).toHaveAttribute('href', '/students/m1?enrollments=1');
  });

  it('on a card with two subjects it says the form edits the main subject only', () => {
    const student = { id: 's1', name: 'Marek', subject: 'Eesti keel', teacher: 'Pavel Zakutailo', enrollments: [{ subject: 'Eesti keel', teacher: 'Pavel Zakutailo' }, { subject: 'Inglise keel', teacher: 'Anhelina Korotka' }] };
    render(<MemoryRouter><StudentForm {...baseProps} canAssignTeacher student={student} existingStudents={[{ id: 'x', name: 'Marek', active: true }]} /></MemoryRouter>);
    expect(screen.getByText(/Teised ained: Inglise keel – Anhelina Korotka/)).toBeInTheDocument();
    expect(screen.queryByText(/Sama nimega õpilane/)).toBeNull();
  });
});


describe('EHIS data on the student card (owner 2026-12-22): administrator only, saved apart from the card', () => {
  const code = '50001010006'; // made-up, checksum-valid
  const service = (saved = null) => ({ ehisOf: vi.fn(async () => saved), saveEhis: vi.fn(async () => ({})) });

  it('a teacher never sees the EHIS fields, and nothing is read', () => {
    const ehisService = service();
    render(<StudentForm {...baseProps} student={{ id: 's1', name: 'Mari' }} ehisService={ehisService} />);
    expect(screen.queryByLabelText('Isikukood')).not.toBeInTheDocument();
    expect(ehisService.ehisOf).not.toHaveBeenCalled();
  });

  it('an administrator types the code: the birth date follows, a wrong code is refused, the code never goes onto the card', async () => {
    const ehisService = service();
    const onSubmit = vi.fn(async () => {});
    render(<StudentForm {...baseProps} onSubmit={onSubmit} canAssignTeacher student={{ id: 's1', name: 'Mari' }} ehisService={ehisService} />);
    const input = await screen.findByLabelText('Isikukood');
    fireEvent.change(input, { target: { value: '50001010007' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    expect(await screen.findByText(/kontrollnumber/)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: code } });
    expect(screen.getByLabelText('Sünniaeg')).toHaveValue('2000-01-01');
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(ehisService.saveEhis).toHaveBeenCalledWith('s1', expect.objectContaining({ isikukood: code, birthDate: '2000-01-01' }), undefined);
    const cardValues = onSubmit.mock.calls[0][0];
    expect(cardValues).not.toHaveProperty('isikukood');
    expect(cardValues).not.toHaveProperty('birthDate');
  });

  it('unchanged EHIS data is not written again; the parent phone is on the form', async () => {
    const ehisService = service({ isikukood: code, birthDate: '2000-01-01' });
    const onSubmit = vi.fn(async () => {});
    render(<StudentForm {...baseProps} onSubmit={onSubmit} canAssignTeacher student={{ id: 's1', name: 'Mari', parentPhone: '5123 4567' }} ehisService={ehisService} />);
    expect(await screen.findByLabelText('Isikukood')).toHaveValue(code);
    expect(screen.getByLabelText('Lapsevanema telefon')).toHaveValue('5123 4567');
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(ehisService.saveEhis).not.toHaveBeenCalled();
    expect(onSubmit.mock.calls[0][0].parentPhone).toBe('5123 4567');
  });
});
