import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import CertificatesTab from './CertificatesTab.jsx';
import ResultsTab from './ResultsTab.jsx';
import { normalizeCertificate } from './certificateModel.js';

const admin = { uid: 'a1', roles: ['admin'], displayName: 'Admin' };
const student = { id: 's1', name: 'Õppija A', level: 'A2', targetLevel: 'B1' };
const stored = normalizeCertificate('c1', {
  studentId: 's1', studentName: 'Õppija A', exam: 'harno', level: 'B1', levelBefore: 'A2', examDate: '2026-11-14', certificateNo: 'B1-2026-000041',
  scores: { listening: 19, reading: 21, writing: 16, speaking: 18 }, verified: true, verifiedAt: '2026-12-03T10:00:00Z', verifiedByName: 'Admin',
  consent: { given: true, date: '2026-12-03', source: 'email' }, file: { path: 'student-certificates/s1/c1-1.pdf', name: 'b1.pdf', size: 100, uploadedAt: '2026-12-02T10:00:00Z' },
});

describe('CertificatesTab', () => {
  it('shows the certificates of the card with points, the Harno check and the consent', async () => {
    const repository = { listForStudent: vi.fn().mockResolvedValue([stored]) };
    render(<CertificatesTab student={student} user={admin} repository={repository} today="2026-12-18" />);
    expect(await screen.findByText('Eesti keele B1-taseme eksam · Harno')).toBeInTheDocument();
    const figures = screen.getByRole('region', { name: 'Tunnistuste kokkuvõte' });
    expect(figures).toHaveTextContent('Tunnistusi1');
    expect(figures).toHaveTextContent('Kõrgeim taseB1');
    expect(figures).toHaveTextContent('nõusolek 03.12.2026');
    expect(screen.getByText(/tunnistus nr B1-2026-••••41/)).toBeInTheDocument();
    expect(screen.queryByText(/000041/)).toBeNull();
    expect(screen.getByText('74')).toBeInTheDocument();
    expect(screen.getByText('✓ Kontrollitud Harno registrist')).toBeInTheDocument();
  });

  it('refuses a photo and saves a PDF with the points and the consent', async () => {
    const repository = { listForStudent: vi.fn().mockResolvedValue([]), save: vi.fn(async (values, file) => normalizeCertificate('new', { ...values, file: { path: 'p', name: file.name, size: file.size, uploadedAt: '2026-12-18T10:00:00Z' } })) };
    render(<CertificatesTab student={student} user={admin} repository={repository} today="2026-12-18" />);
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tunnistus/ }));
    const upload = screen.getByLabelText('Tunnistuse PDF-fail');
    fireEvent.change(upload, { target: { files: [new globalThis.File(['x'], 'foto.jpg', { type: 'image/jpeg' })] } });
    expect(screen.getByRole('alert')).toHaveTextContent('Ainult PDF');
    fireEvent.change(upload, { target: { files: [new globalThis.File(['%PDF-1.4'], 'b1.pdf', { type: 'application/pdf' })] } });
    expect(screen.queryByRole('alert')).toBeNull();
    const form = screen.getByRole('form', { name: 'Tunnistus' });
    expect(within(form).getByRole('button', { name: 'B1' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.change(screen.getByLabelText('Eksami kuupäev'), { target: { value: '2026-11-14' } });
    [['Kuulamine', '19'], ['Lugemine', '21'], ['Kirjutamine', '16'], ['Rääkimine', '18']].forEach(([label, value]) => fireEvent.change(screen.getByLabelText(label), { target: { value } }));
    expect(screen.getByText('Kokku 74 / 100 · arvutatakse ise')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Õppija on nõus/));
    fireEvent.click(within(screen.getByRole('group', { name: 'Nõusoleku allikas' })).getByRole('button', { name: 'WhatsApp' }));
    fireEvent.click(within(form).getByRole('button', { name: 'Salvesta' }));
    expect(await screen.findByText(/Salvestatud: Eesti keele B1-taseme eksam/)).toBeInTheDocument();
    const [values, file, user, existing] = repository.save.mock.calls[0];
    expect(file.name).toBe('b1.pdf');
    expect(user).toBe(admin);
    expect(existing).toBeNull();
    expect(values).toMatchObject({ studentId: 's1', level: 'B1', levelBefore: 'A2', examDate: '2026-11-14', total: '74', consent: { given: true, date: '2026-12-18', source: 'whatsapp' } });
  });
});

describe('ResultsTab', () => {
  const course = { id: 'k1', title: 'A2→B1 õhtune rühm', curriculum: 'B1', status: 'finished', startDate: '2026-02-01', endDate: '2026-06-20', participants: [{ studentId: 's1', name: 'Õppija A' }, { studentId: 's2', name: 'Õppija Bee' }] };
  const students = [{ id: 's1', name: 'Anna Kask' }, { id: 's2', name: 'Õppija Bee', active: true }];

  it('lists the passed learners masked, counts them and asks the missing one for the certificate with the exact text', async () => {
    const repository = { list: vi.fn().mockResolvedValue([stored]), markRequested: vi.fn(async (who) => normalizeCertificate('r1', { studentId: who.id, requestedAt: '2026-12-18T09:00:00Z' })) };
    const lessonsOf = vi.fn().mockResolvedValue([{ studentId: 's1', date: '2026-03-01', status: 'Toimunud', duration: 90 }]);
    const writeText = vi.fn().mockResolvedValue();
    Object.assign(navigator, { clipboard: { writeText } });
    render(<ResultsTab courses={[course]} students={students} today="2026-12-18" user={admin} repository={repository} lessonsOf={lessonsOf} />);
    expect(await screen.findByText('Anna K.')).toBeInTheDocument();
    expect(lessonsOf).toHaveBeenCalledWith(['s1']);
    expect(screen.queryByText('Anna Kask')).toBeNull();
    expect(screen.getByRole('region', { name: 'Tulemuste arvud' })).toHaveTextContent('Sooritatud eksameid 20261');
    expect(screen.getByRole('table', { name: 'Aasta ja tase' })).toHaveTextContent('2026010001');
    fireEvent.click(screen.getByRole('button', { name: 'Palu tunnistust' }));
    const panel = screen.getByLabelText('Sõnum: Õppija Bee');
    expect(panel).toHaveTextContent('PDF-failina (mitte foto)');
    expect(panel).toHaveTextContent('info@epkoolitus.ee');
    fireEvent.click(within(panel).getByRole('button', { name: /Kopeeri tekst/ }));
    expect(await within(panel).findByText(/Tekst kopeeritud/)).toBeInTheDocument();
    expect(writeText.mock.calls[0][0]).toContain('«Согласен»');
    fireEvent.click(within(panel).getByRole('button', { name: /Märgi: palutud 18.12.2026/ }));
    expect(await within(panel).findByText('Märgitud: palutud 18.12.2026.')).toBeInTheDocument();
    expect(repository.markRequested).toHaveBeenCalledWith({ id: 's2', name: 'Õppija Bee', level: 'B1' }, admin, null);
    expect(screen.getByText(/palutud 18.12.2026/, { selector: 'span' })).toBeInTheDocument();
  });

  it('exports a PDF summary and a ZIP of the consented certificate files', async () => {
    const repository = { list: vi.fn().mockResolvedValue([stored, normalizeCertificate('c2', { ...stored, studentId: 's9', consent: {} })]), fileBytes: vi.fn().mockResolvedValue(new Uint8Array([37, 80, 68, 70])) };
    render(<ResultsTab courses={[course]} students={students} today="2026-12-18" user={admin} repository={repository} lessonsOf={vi.fn().mockResolvedValue([])} />);
    fireEvent.click(await screen.findByRole('button', { name: /Ekspordi Töötukassale/ }));
    const ready = await screen.findByLabelText('Eksport valmis');
    expect(ready).toHaveTextContent('1 tunnistust');
    expect(repository.fileBytes).toHaveBeenCalledTimes(1);
    expect(within(ready).getByRole('button', { name: /Kokkuvõte \(PDF\)/ })).toBeInTheDocument();
    expect(within(ready).getByRole('button', { name: /Tunnistused \(ZIP\)/ })).toBeInTheDocument();
  });
});
