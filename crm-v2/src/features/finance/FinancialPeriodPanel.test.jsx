import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import FinancialPeriodPanel from './FinancialPeriodPanel.jsx';

// 2026-12-25: „Sulge kuu” shows „Märkimata tunnid: N” per teacher; closing needs 0 or „Sulgen ikkagi” + a reason
const preview = () => ({
  snapshot: { month: '2031-09', canReview: true, issues: [], summary: { lessonCount: 10, unbilledLessonCount: 0, issuedCents: 0, invoiceCount: 0, paymentsCents: 0, paymentCount: 0, bankReceivedCents: 0, bankTransactionCount: 0, blockingIssueCount: 0, warningCount: 0, bankAdvanceCents: 0 } },
  closeSnapshot: { status: 'open', canClose: true, canGenerateExport: false, exportMatches: true, checklist: [], summary: { payrollPayCents: 0, payrollApprovedCount: 0, expenseAmountCents: 0, correctionAmountCents: 0, expenseVatCents: 0, correctionVatCents: 0, closingReceivablesCents: 0, openingReceivablesCents: 0, closingPayerCreditsCents: 0, openingPayerCreditsCents: 0 } },
  latestExport: null,
});

async function openClose(unmarkedRepository, onClose = vi.fn().mockResolvedValue({})) {
  render(<MemoryRouter><FinancialPeriodPanel periods={[]} onPreview={vi.fn().mockResolvedValue(preview())} onReview={vi.fn()} onExport={vi.fn()} onClose={onClose} onCorrection={vi.fn()} onReload={vi.fn()} unmarkedRepository={unmarkedRepository} /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Kontrollitav kuu'), { target: { value: '2031-09' } });
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Kontrolli kuu/ })); });
  fireEvent.click(await screen.findByRole('button', { name: /Sulge kuu/ }));
  return { onClose, dialog: await screen.findByRole('dialog') };
}

describe('FinancialPeriodPanel — „Märkimata tunnid” before „Sulge kuu”', () => {
  it('blocks the close until „Sulgen ikkagi” + a reason; the check goes with the close', async () => {
    const unmarkedRepository = { forRange: vi.fn().mockResolvedValue({ total: 2, byTeacher: [{ teacherUid: 't1', teacher: 'Õpetaja A', count: 2, group: 0, oldest: '2031-09-08' }] }) };
    const { onClose, dialog } = await openClose(unmarkedRepository);
    expect(unmarkedRepository.forRange).toHaveBeenCalledWith(expect.objectContaining({ from: '2031-09-01', to: '2031-09-30' }));
    expect(await within(dialog).findByText('Märkimata tunnid: 2')).toBeInTheDocument();
    const submit = within(dialog).getByRole('button', { name: /Sulge ja lukusta/ });
    expect(submit).toBeDisabled();
    fireEvent.change(within(dialog).getByLabelText('Sulgemise märkus'), { target: { value: 'Kuu kontrollitud' } });
    fireEvent.click(within(dialog).getByLabelText('Sulgen ikkagi'));
    fireEvent.change(within(dialog).getByLabelText(/Põhjus, miks/), { target: { value: 'Õpetaja haige, märgib hiljem' } });
    await waitFor(() => expect(submit).not.toBeDisabled());
    await act(async () => { fireEvent.click(submit); });
    expect(onClose).toHaveBeenCalledWith('2031-09', 'Kuu kontrollitud', expect.objectContaining({ count: 2, override: true, overrideReason: 'Õpetaja haige, märgib hiljem', teachers: [{ teacherUid: 't1', teacher: 'Õpetaja A', count: 2 }] }));
  });

  it('0 unmarked: closes with the check (no override)', async () => {
    const unmarkedRepository = { forRange: vi.fn().mockResolvedValue({ total: 0, byTeacher: [] }) };
    const { onClose, dialog } = await openClose(unmarkedRepository);
    expect(await within(dialog).findByText('Märkimata tunde pole')).toBeInTheDocument();
    fireEvent.change(within(dialog).getByLabelText('Sulgemise märkus'), { target: { value: 'Kuu kontrollitud' } });
    const submit = within(dialog).getByRole('button', { name: /Sulge ja lukusta/ });
    await waitFor(() => expect(submit).not.toBeDisabled());
    await act(async () => { fireEvent.click(submit); });
    expect(onClose).toHaveBeenCalledWith('2031-09', 'Kuu kontrollitud', expect.objectContaining({ count: 0, override: false }));
  });
});
