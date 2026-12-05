import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import BankCard from './BankCard.jsx';
import { accountWarning, whoFrom } from './bankLines.js';

const lines = [
  { id: 'firm-A1', scope: 'firm', date: '2026-11-03', amountCents: -65000, counterparty: 'Landlord OÜ', account: 'EE1', description: 'üür', reference: '', archiveId: 'A1' },
  { id: 'firm-A2', scope: 'firm', date: '2026-11-04', amountCents: -5990, counterparty: 'Unknown OÜ', account: 'EE2', description: 'Arve 9', reference: '', archiveId: 'A2' },
  { id: 'firm-A3', scope: 'firm', date: '2026-11-05', amountCents: 12000, counterparty: 'Some Payer', account: 'EE3', description: 'KS-1', reference: '', archiveId: 'A3' },
];

describe('BankCard', () => {
  it('shows the month on the bank and sends the owner’s category', async () => {
    const onCategory = vi.fn().mockResolvedValue();
    render(<BankCard scope="firm" month="2026-11" lines={lines} who={whoFrom({})} balanceCents={100000} balanceDate="2026-11-02" onImport={vi.fn()} onCategory={onCategory} onSaveBalance={vi.fn()} />);
    expect(screen.getByText('Pangas praegu').nextSibling.textContent).toMatch(/410,10/);
    expect(screen.getByText('Kontrolli (2)')).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Kategooria: Unknown OÜ'), { target: { value: 'goods' } });
    await waitFor(() => expect(onCategory).toHaveBeenCalledWith(expect.objectContaining({ id: 'firm-A2' }), 'goods'));
    // an outgoing line offers only the „out” categories
    expect([...screen.getByLabelText('Kategooria: Unknown OÜ').options].map((option) => option.value)).not.toContain('students');
  });

  it('explains how to get the CSV before the first upload', () => {
    render(<BankCard scope="personal" month="2026-11" lines={[]} who={{}} balanceCents={null} balanceDate="" onImport={vi.fn()} onCategory={vi.fn()} onSaveBalance={vi.fn()} />);
    expect(screen.getByText('Minu konto (LHV)')).toBeInTheDocument();
    expect(screen.getByText(/Laadi alla CSV/)).toBeInTheDocument();
  });

  it('stops the firm\'s file in the personal card', () => {
    globalThis.localStorage.setItem('keelesepp.bankAccount.firm', 'EE01');
    globalThis.localStorage.removeItem('keelesepp.bankAccount.personal');
    expect(accountWarning('personal', 'EE01')).toMatch(/firma/);
    expect(accountWarning('firm', 'EE01')).toBe('');
    expect(accountWarning('firm', 'EE02')).toMatch(/EE01/);
    expect(accountWarning('personal', 'EE02')).toBe('');
    globalThis.localStorage.removeItem('keelesepp.bankAccount.firm');
  });
});
