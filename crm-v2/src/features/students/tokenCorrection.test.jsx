import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LessonTokensCard from './LessonTokensCard.jsx';
import { uncountedLessons } from '../../services/firebase/lessonTokens.js';

const student = { id: 's1', name: 'Näidis Õpilane', subject: 'Eesti keel' };
const pack = { id: 'p1', status: 'active', issuedAt: '2026-12-05', createdAt: '2026-12-10T10:00:00Z', tokenSubject: 'Eesti keel', grantedCredits: 5, consumedCredits: 1, balanceCredits: 4, sourceInvoiceNum: 'KS-1' };
const lesson = (id, date, extra = {}) => ({ id, date, status: 'Toimunud', subject: 'Eesti keel', ...extra });
const setup = (props = {}) => {
  const service = { listByStudent: vi.fn().mockResolvedValue([pack]), ledgerByStudent: vi.fn().mockResolvedValue([]), owedByStudent: vi.fn().mockResolvedValue([]) };
  const api = { adjustStudentPackage: vi.fn().mockResolvedValue({}), takeLessonFromPackage: vi.fn().mockResolvedValue({ status: 'consumed' }) };
  render(<LessonTokensCard student={student} service={service} api={api} canEdit {...props} />);
  return { service, api };
};

describe('uncountedLessons', () => {
  it('lists the held lessons of the first package month that no package took', () => {
    const lessons = [
      lesson('nov', '2026-11-28'), lesson('missed', '2026-12-02'), lesson('taken', '2026-12-08'), lesson('back', '2026-12-09'), lesson('owed', '2026-12-10'),
      lesson('billed', '2026-12-03', { invoiceId: 'i1' }), lesson('cash', '2026-12-03', { cashPaid: { receiptId: 'r' } }), lesson('school', '2026-12-03', { billingStatus: 'school_covered' }),
      lesson('told', '2026-12-03', { status: 'Puudus_p' }), lesson('noshow', '2026-12-04', { status: 'Puudus_eta' }), lesson('waived', '2026-12-04', { status: 'Puudus_eta', billingWaived: true }),
      lesson('math', '2026-12-04', { subject: 'Matemaatika' }),
    ];
    const ledger = [{ lessonId: 'back', entryType: 'lesson_restoration' }, { lessonId: 'back', entryType: 'lesson_consumption' }, { lessonId: 'taken', entryType: 'lesson_consumption' }];
    const ids = (plan) => uncountedLessons({ lessons, packages: [pack], ledger, owed: [{ lessonId: 'owed' }], plan }).map((item) => item.id);
    expect(ids(null)).toEqual(['missed', 'noshow', 'back']);
    expect(ids({ chargeNoShow: false })).toEqual(['missed', 'back']);
    expect(uncountedLessons({ lessons, packages: [] })).toEqual([]);
    // a group package takes only group lessons
    expect(uncountedLessons({ lessons: [lesson('i', '2026-12-02'), lesson('g', '2026-12-02', { groupId: 'x' })], packages: [{ ...pack, tokenFormat: 'group' }] }).map((item) => item.id)).toEqual(['g']);
  });
});

describe('LessonTokensCard: manual correction', () => {
  it('takes a lesson off with a reason and never goes below zero', async () => {
    const { api, service } = setup();
    fireEvent.click(await screen.findByRole('button', { name: 'Paranda paketti KS-1' }));
    const save = screen.getByRole('button', { name: 'Salvesta' });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Põhjus'), { target: { value: '02.12 tund' } });
    fireEvent.change(screen.getByLabelText('Mitu tundi'), { target: { value: '5' } });
    expect(screen.getByRole('alert')).toHaveTextContent('alles ainult 4');
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Mitu tundi'), { target: { value: '1' } });
    fireEvent.click(save);
    await waitFor(() => expect(api.adjustStudentPackage).toHaveBeenCalledWith(expect.objectContaining({ studentPackageId: 'p1', creditsDelta: -1, reason: '02.12 tund' })));
    expect(await screen.findByText('Parandatud: −1 tund, alles 3.')).toBeInTheDocument();
    expect(service.listByStudent).toHaveBeenCalledTimes(2);
  });

  it('a retry after an error keeps the same request id', async () => {
    const { api } = setup();
    api.adjustStudentPackage.mockRejectedValueOnce(new Error('Võrk'));
    fireEvent.click(await screen.findByRole('button', { name: 'Paranda paketti KS-1' }));
    fireEvent.click(screen.getByRole('button', { name: '+ Lisa juurde' }));
    fireEvent.change(screen.getByLabelText('Põhjus'), { target: { value: 'viga' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    expect(await screen.findByText('Võrk')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(api.adjustStudentPackage).toHaveBeenCalledTimes(2));
    const [[first], [second]] = api.adjustStudentPackage.mock.calls;
    expect(first.creditsDelta).toBe(1);
    expect(second.requestId).toBe(first.requestId);
  });

  it('offers a lesson held before the package and takes it from the package', async () => {
    const { api } = setup({ lessons: [lesson('missed', '2026-12-02')] });
    fireEvent.click(await screen.findByRole('button', { name: 'Võta paketist' }));
    await waitFor(() => expect(api.takeLessonFromPackage).toHaveBeenCalledWith('missed'));
    expect(await screen.findByText('02.12.2026 tund võeti paketist maha.')).toBeInTheDocument();
  });

  it('without the administrator role there is nothing to correct', async () => {
    setup({ canEdit: false, lessons: [lesson('missed', '2026-12-02')] });
    expect(await screen.findByText('4 tundi alles')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('a card without a package shows what it already owes', async () => {
    const service = { listByStudent: vi.fn().mockResolvedValue([]), ledgerByStudent: vi.fn().mockResolvedValue([]), owedByStudent: vi.fn().mockResolvedValue([{ id: 'l', lessonDate: '2027-01-04', status: 'needs_attention', credits: 1 }]) };
    render(<LessonTokensCard student={student} service={service} canEdit />);
    expect(await screen.findByText(/Paketti veel pole: peetud 04\.01\.2027 — võlg 1 tund/)).toBeInTheDocument();
  });
});
