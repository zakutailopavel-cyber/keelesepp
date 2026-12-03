import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PackageInvoicePanel from './PackageInvoicePanel.jsx';
import { packageDue } from './packageBilling.js';

const weekly = (studentId) => ({ id: `w-${studentId}`, studentId, recurring: true, day: 'Wed', startDate: '2031-01-01', duration: 60, subject: 'Eesti keel' });
const card = (id, extra = {}) => ({ id, name: `Laps ${id}`, subject: 'Eesti keel', parentName: 'Lapsevanem', parentEmail: 'pere@example.test', ...extra });
const plan = (studentId) => ({ studentId, billingMode: 'package', lessonPriceCents: 2500, lessonMinutes: 60 });

function setup({ packages = [], invoices = [] } = {}) {
  const invoiceApi = { createTokens: vi.fn().mockResolvedValue({ invoice: { id: 'x' } }), createTokensCombined: vi.fn().mockResolvedValue({ invoice: { id: 'y' } }) };
  const onChanged = vi.fn();
  render(
    <PackageInvoicePanel
      month="2031-12"
      today="2031-12-01"
      students={[card('a'), card('b'), card('c', { parentName: '', parentEmail: 'c@example.test' })]}
      plans={[plan('a'), plan('b'), plan('c')]}
      invoices={invoices}
      scheduleRepository={{ list: async () => [weekly('a'), weekly('b'), weekly('c')] }}
      groupRepository={{ list: async () => [] }}
      parentRepository={{ list: async () => [] }}
      tokensRepository={{ listCountedPackages: async () => packages, listOwed: async () => [] }}
      invoiceApi={invoiceApi}
      onChanged={onChanged}
    />,
  );
  return { invoiceApi, onChanged };
}

describe('PackageInvoicePanel', () => {
  it('one invoice per payer: two children of one parent on one combined invoice', async () => {
    const { invoiceApi, onChanged } = setup({ packages: [{ id: 'p', studentId: 'c', status: 'active', balanceCredits: 3 }] });
    const button = await screen.findByRole('button', { name: /Koosta 2 arvet/ });
    fireEvent.click(button);
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(invoiceApi.createTokensCombined).toHaveBeenCalledWith({ due: '2031-12-05', items: [{ studentId: 'a', lessons: 5, subject: 'Eesti keel' }, { studentId: 'b', lessons: 5, subject: 'Eesti keel' }] });
    expect(invoiceApi.createTokens).toHaveBeenCalledWith({ studentId: 'c', lessons: 2, subject: 'Eesti keel', due: '2031-12-05' });
    expect(await screen.findByRole('status')).toHaveTextContent('Valmis: 2 arvet');
  });

  it('a line switched off or changed is respected; a covered card is not offered', async () => {
    const pending = { id: 'i', num: 'KS-9', billingMode: 'lesson_tokens_v1', tokenStatus: 'pending', status: 'Ootel', studentId: 'c', subject: 'Eesti keel', tokenCredits: 5 };
    const { invoiceApi, onChanged } = setup({ invoices: [pending] });
    expect(await screen.findByTestId('package-summary')).toHaveTextContent('Tunde piisab, arvet pole vaja1');
    expect(screen.queryByLabelText('Vali Laps c Eesti keel')).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Vali Laps b Eesti keel'));
    fireEvent.change(screen.getByLabelText('Tunde arvele: Laps a Eesti keel'), { target: { value: '4' } });
    fireEvent.click(screen.getByRole('button', { name: /Koosta 1 arvet · 100,00/ }));
    await waitFor(() => expect(onChanged).toHaveBeenCalled());
    expect(invoiceApi.createTokens).toHaveBeenCalledWith({ studentId: 'a', lessons: 4, subject: 'Eesti keel', due: '2031-12-05' });
    expect(invoiceApi.createTokensCombined).not.toHaveBeenCalled();
  });
});

describe('packageDue', () => {
  it('the month due day, or a week ahead when it has passed', () => {
    expect(packageDue('2031-12', '2031-12-01')).toBe('2031-12-05');
    expect(packageDue('2031-12', '2031-12-15')).toBe('2031-12-22');
  });
});
