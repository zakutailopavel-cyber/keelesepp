import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StudentLeaveWizard from './StudentLeaveWizard.jsx';

const card = (id, name, extra = {}) => ({ id, name, active: true, linkedParentId: 'parent-1', subject: 'Eesti keel', enrollments: [{ id: `${id}-e`, subject: 'Eesti keel', active: true }], ...extra });
const first = card('a', 'Laps Üks', { studentUid: 'kid-a' });
const second = card('b', 'Laps Kaks');
const other = card('c', 'Teine Pere', { linkedParentId: 'parent-2' });

function apis() {
  const pkg = { id: 'tokens_inv1_0', studentId: 'a', status: 'active', tokenSubject: 'Eesti keel', grantedCredits: 8, consumedCredits: 6, balanceCredits: 2, lessonPriceCents: 2500, priceCents: 20000, sourceInvoiceId: 'inv1', sourceInvoiceNum: 'KS-2026-310', issuedAt: '2026-12-01T09:00:00.000Z' };
  return {
    studentApi: { list: vi.fn(async () => ({ items: [first, second, other] })), setPersonActive: vi.fn(async () => ({})) },
    lessonApi: { listByStudent: vi.fn(async (id) => (id === 'a' ? [{ studentId: 'a', scheduleId: 's1', date: '2026-12-07', status: 'Toimunud', subject: 'Eesti keel' }, { studentId: 'a', scheduleId: 's1', date: '2026-12-14', status: 'Toimunud', subject: 'Eesti keel' }, { studentId: 'a', scheduleId: 's1', date: '2026-12-21', status: 'Puudus_p', subject: 'Eesti keel' }] : [])) },
    scheduleApi: { listByStudent: vi.fn(async (id) => (id === 'a' ? [{ id: 's1', studentId: 'a', recurring: true, startDate: '2026-12-07', day: 'Mon', time: '15:00', subject: 'Eesti keel', teacher: 'Õpetaja A' }] : [])), patch: vi.fn(async () => ({})), cancel: vi.fn(async () => ({})) },
    invoiceApi: { listByStudent: vi.fn(async () => [{ id: 'inv1', num: 'KS-2026-310', amountCents: 20000, studentId: 'a' }]) },
    planApi: { get: vi.fn(async () => null) },
    tokensApi: { listByStudent: vi.fn(async (id) => (id === 'a' ? [pkg] : [])), owedByStudent: vi.fn(async () => []) },
    groupApi: { list: vi.fn(async () => []) },
    financeApi: {
      settleStudentLeave: vi.fn(async () => ({ settlementId: 'x', items: [{ index: 0, creditNoteNum: 'KN-2026-009', credits: 2 }], credits: [{ creditId: 'cr1', amountCents: 5000 }], totalCents: 5000, advanceCents: 5000 })),
      refundPayerCredit: vi.fn(async () => ({})),
    },
    accountApi: { setAccountDisabled: vi.fn(async () => ({})) },
    leaveApi: { endScheduleEntry: vi.fn(async () => ({ changed: true })), log: vi.fn(async () => {}) },
  };
}

describe('StudentLeaveWizard', () => {
  it('walks a family through calendar, settlement, refund and archive without sending anything', async () => {
    const api = apis();
    const onDone = vi.fn();
    render(<StudentLeaveWizard open student={first} user={{ uid: 'admin', displayName: 'Admin' }} onClose={() => {}} onDone={onDone} today="2026-12-24" {...api} />);
    // step 1: the other card of the same payer is offered and ticked, another family is not
    expect(await screen.findByLabelText('Laps Kaks')).toBeChecked();
    expect(screen.queryByLabelText('Teine Pere')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    // step 2: the weekly series ends on the last day
    expect(await screen.findByText(/E 15:00 · iganädalane/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Lõpeta tunnid kalendris' }));
    await waitFor(() => expect(api.leaveApi.endScheduleEntry).toHaveBeenCalledWith(expect.objectContaining({ kind: 'end' }), '2026-12-24', expect.anything(), api.scheduleApi));
    expect(api.leaveApi.log).toHaveBeenCalledWith(expect.objectContaining({ type: 'students.leave_schedule_ended' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    // step 3: two lessons left in the package come back
    expect(await screen.findByText('tagastus 50,00')).toBeInTheDocument();
    expect(screen.getByLabelText('Kokkuvõte perele').textContent).toContain('Laps · Eesti keel: makstud 8, toimunud 2, teatatud puudumine 1 (ei arvestata), alles 2 → tagastame 50,00 €');
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    // step 4: credit notes + advance, then the refund recorded
    fireEvent.click(screen.getByRole('button', { name: 'Koosta krediitarved ja ettemaks' }));
    await waitFor(() => expect(api.financeApi.settleStudentLeave).toHaveBeenCalled());
    const call = api.financeApi.settleStudentLeave.mock.calls[0][0];
    expect(call).toMatchObject({ studentIds: ['a', 'b'], lastDay: '2026-12-24', reason: 'Õppe lõpetamine 24.12.2026' });
    expect(call.items).toEqual([{ invoiceId: 'inv1', studentId: 'a', subject: 'Eesti keel', studentPackageId: 'tokens_inv1_0', credits: 2, lessons: 2, amountCents: 5000 }]);
    fireEvent.click(await screen.findByRole('button', { name: 'Kirjuta tagastus' }));
    await waitFor(() => expect(api.financeApi.refundPayerCredit).toHaveBeenCalledWith('cr1', expect.objectContaining({ amount: 50, refundedAt: '2026-12-24', method: 'bank' })));
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    // step 5: archive both cards, switch off the child's and the parent's login
    fireEvent.click(screen.getByRole('button', { name: 'Kinnita' }));
    await waitFor(() => expect(api.studentApi.setPersonActive).toHaveBeenCalledWith(['a', 'b'], false));
    expect(api.accountApi.setAccountDisabled.mock.calls.map(([value]) => value.uid)).toEqual(['kid-a', 'parent-1']);
    expect(onDone).toHaveBeenCalled();
  });

  it('stops at the settlement while a lesson is unmarked', async () => {
    const api = apis();
    api.lessonApi.listByStudent = vi.fn(async () => []);
    render(<StudentLeaveWizard open student={first} user={{ uid: 'admin' }} onClose={() => {}} today="2026-12-24" {...api} />);
    await screen.findByLabelText('Laps Kaks');
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    await screen.findByText(/E 15:00 · iganädalane/);
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    expect(await screen.findByText(/3 märkimata tundi — märgi enne kalendris/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edasi' })).toBeDisabled();
  });

  it('a card settled before: the server refuses, „Tasaarvelda uuesti” asks again on purpose', async () => {
    const api = apis();
    api.financeApi.settleStudentLeave = vi.fn()
      .mockRejectedValueOnce(new Error('Õpe on juba lõpetatud (Laps Üks, 2026-12-20).'))
      .mockResolvedValueOnce({ settlementId: 'y', items: [], credits: [], totalCents: 5000, advanceCents: 0 });
    render(<StudentLeaveWizard open student={first} user={{ uid: 'admin' }} onClose={() => {}} today="2026-12-24" {...api} />);
    await screen.findByLabelText('Laps Kaks');
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    await screen.findByText(/E 15:00 · iganädalane/);
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    await screen.findByText('tagastus 50,00');
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    fireEvent.click(screen.getByRole('button', { name: 'Koosta krediitarved ja ettemaks' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Tasaarvelda uuesti' }));
    await waitFor(() => expect(api.financeApi.settleStudentLeave).toHaveBeenCalledTimes(2));
    expect(api.financeApi.settleStudentLeave.mock.calls[0][0].again).toBe(false);
    expect(api.financeApi.settleStudentLeave.mock.calls[1][0].again).toBe(true);
  });
});
