import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import WorksheetLinkDialog, { mailtoUrl, whatsappUrl } from './WorksheetLinkDialog.jsx';

const sheet = { worksheetDoc: { meta: { title: 'Linnas' }, blocks: [{ id: 'b1', type: 'truefalse', data: {} }] }, title: 'Linnas', subject: 'Eesti keel', level: 'A2', lessonId: 'lesson-1', phase: 'practice', sheetKey: 'lesson-1:practice' };
const URL = 'https://crm.epkoolitus.ee/leht/abcdefghijklmnopqrstuvwxyz12';

function setup({ user = { uid: 't1', roles: ['teacher'] }, links = [] } = {}) {
  const service = {
    create: vi.fn().mockResolvedValue({ id: 'h1', url: URL, expiresAt: Date.UTC(2026, 11, 13), assignmentId: '', title: 'Linnas' }),
    list: vi.fn().mockResolvedValue({ links }),
  };
  const students = { list: vi.fn().mockResolvedValue({ items: [{ id: 's2', name: 'Test Teine' }, { id: 's1', name: 'Test Esimene' }] }) };
  const onClose = vi.fn();
  render(<MemoryRouter><WorksheetLinkDialog open sheet={sheet} user={user} onClose={onClose} service={service} students={students} /></MemoryRouter>);
  return { service, students, onClose };
}

describe('WorksheetLinkDialog „Saada link”', () => {
  it('by default makes a link without a card (7 days); the teacher sees only own students; copy, WhatsApp and e-mail are offered', async () => {
    const { service, students } = setup();
    await waitFor(() => expect(students.list).toHaveBeenCalledWith(expect.objectContaining({ scopeTeacherUid: 't1', status: 'active' })));
    expect(service.list).toHaveBeenCalledWith({ sheetKey: 'lesson-1:practice' });
    expect(screen.getByLabelText('Õpilane').value).toBe('');
    expect(screen.getByRole('option', { name: 'Ilma kaardita (laps kirjutab oma nime)' })).toBeInTheDocument();
    expect(screen.getByLabelText('Kehtib kuni').value).toBe('7');
    fireEvent.change(screen.getByLabelText('Märkus õpilasele'), { target: { value: 'Tee see läbi' } });
    fireEvent.click(screen.getByRole('button', { name: /Loo link/ }));
    await waitFor(() => expect(service.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: '', days: 7, note: 'Tee see läbi', sheetKey: 'lesson-1:practice', title: 'Linnas' })));
    expect(await screen.findByDisplayValue(URL)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'WhatsApp' }).getAttribute('href')).toBe(whatsappUrl('Tee see läbi', URL));
    expect(screen.getByRole('link', { name: 'E-kiri' }).getAttribute('href')).toBe(mailtoUrl('Linnas', 'Tee see läbi', URL));
    expect(screen.getByRole('button', { name: 'Kopeeri' })).toBeInTheDocument();
    expect(screen.getByText('Kui laps vastused esitab, saad teavituse.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Vaata vastuseid' }).getAttribute('href')).toBe('/library/lingid/h1');
  });

  it('a card can be chosen with another lifetime; an admin sees all students; earlier links show their counts', async () => {
    const { service, students } = setup({ user: { uid: 'a1', roles: ['admin'] }, links: [{ id: 'old', studentName: '', state: 'active', expiresAt: Date.UTC(2026, 11, 10), attemptCount: 4, submittedCount: 3 }] });
    await waitFor(() => expect(students.list).toHaveBeenCalled());
    expect(students.list.mock.calls[0][0].scopeTeacherUid).toBeUndefined();
    expect(await screen.findByText(/avatud 4 · esitatud 3/)).toBeInTheDocument();
    await screen.findByRole('option', { name: 'Test Esimene' });
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 's1' } });
    fireEvent.change(screen.getByLabelText('Kehtib kuni'), { target: { value: '14' } });
    fireEvent.click(screen.getByRole('button', { name: /Loo link/ }));
    await waitFor(() => expect(service.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's1', days: 14 })));
  });

  it('share links carry the note and the url', () => {
    expect(whatsappUrl('Tere', URL)).toBe(`https://wa.me/?text=${encodeURIComponent(`Tere\n${URL}`)}`);
    expect(mailtoUrl('Linnas', '', URL)).toContain(`body=${encodeURIComponent(URL)}`);
  });
});
