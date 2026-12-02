import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, beforeAll, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import FinancePage from './FinancePage.jsx';

// Fixtures are dated around October 2026; pin the clock (Date only, real timers) so due/overdue logic stays stable.
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-10-01T09:00:00Z')); });
afterAll(() => { vi.useRealTimers(); });

// Several panels show a loading status while the success notice appears; wait for the notice with the given text.
async function findNotice(text) {
  let found = null;
  await waitFor(() => {
    found = screen.getAllByRole('status').find((element) => (text ? element.textContent.includes(text) : !element.classList.contains('state-view')));
    expect(found).toBeTruthy();
  }, { timeout: 4000 });
  return found;
}

const invoice = {
  id: 'invoice-1',
  num: 'KS-101',
  studentId: 'student-1',
  studentName: 'Sofia Tamm',
  payerName: 'Maarika Tamm',
  amountCents: 12000,
  paidAmountCents: 4000,
  balanceDueCents: 8000,
  date: '2026-08-01',
  due: '2026-08-10',
  lines: [{ lessonId: 'lesson-1', date: '2026-07-30', description: 'Keeletund 2026-07-30', amountCents: 12000 }],
};

function renderPage(financeRepository = { recordPayment: vi.fn().mockResolvedValue({}), createInvoiceFromLessons: vi.fn().mockResolvedValue({}), setLessonBillingDisposition: vi.fn().mockResolvedValue({}), creditInvoiceLessonLine: vi.fn().mockResolvedValue({}), allocateBankTransaction: vi.fn().mockResolvedValue({}), previewFinancialPeriod: vi.fn().mockResolvedValue({ snapshot: { month: '2026-07', canReview: true, summary: {}, issues: [] } }), reviewFinancialPeriod: vi.fn().mockResolvedValue({}), applyPayerCredit: vi.fn().mockResolvedValue({}), refundPayerCredit: vi.fn().mockResolvedValue({}), voidPayment: vi.fn().mockResolvedValue({}), resolveInvoiceOverpayment: vi.fn().mockResolvedValue({}), attachPaymentDocument: vi.fn().mockResolvedValue({}) }, deliveryRepository = { send: vi.fn().mockResolvedValue({}), remind: vi.fn().mockResolvedValue({}), pdf: vi.fn().mockResolvedValue({ filename: 'arve-KS-101.pdf', contentType: 'application/pdf', contentBase64: 'JVBERg==' }), creditNotePdf: vi.fn().mockResolvedValue({}), sendCreditNote: vi.fn().mockResolvedValue({}) }, options = {}) {
  const invoiceRepository = { list: vi.fn().mockResolvedValue(options.invoices || [invoice]) };
  const paymentRepository = { listByInvoice: vi.fn().mockResolvedValue(options.payments || [{ id: 'payment-1', amountCents: 4000, paidAt: '2026-08-03', method: 'bank', status: 'active' }]) };
  const planRepository = { list: vi.fn().mockResolvedValue([{ id: 'student-1', studentId: 'student-1', studentName: 'Sofia Tamm', lessonPriceCents: 2500, weeklyLessons: 2, active: true }]), save: vi.fn().mockResolvedValue({}) };
  const studentRepository = { list: vi.fn().mockResolvedValue({ items: [{ id: 'student-1', name: 'Sofia Tamm', lessonPrice: 25, weeklyLessons: 2, active: true }] }) };
  const lessonRepository = { listForBilling: vi.fn().mockResolvedValue([{ id: 'lesson-2', studentId: 'student-1', studentName: 'Sofia Tamm', date: '2026-08-02', status: 'Toimunud' }]) };
  const bankRepository = { list: vi.fn().mockResolvedValue([]) };
  const periodRepository = { list: vi.fn().mockResolvedValue([]) };
  const creditRepository = { list: vi.fn().mockResolvedValue(options.credits || []), listRefunds: vi.fn().mockResolvedValue(options.refunds || []) };
  const creditNoteRepository = { list: vi.fn().mockResolvedValue(options.creditNotes || []) };
  const auditRepository = { list: vi.fn().mockResolvedValue(options.auditEntries || []) };
  const documentRepository = { upload: vi.fn().mockResolvedValue({ payment: { id: 'payment-1', amountCents: 4000, paidAt: '2026-08-03', method: 'bank', status: 'active', documents: [] } }), getUrl: vi.fn().mockResolvedValue('blob:payment-document') };
  const user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
  render(<MemoryRouter><AuthContext.Provider value={{ user }}><FinancePage invoiceRepository={invoiceRepository} paymentRepository={paymentRepository} financeRepository={financeRepository} deliveryRepository={deliveryRepository} planRepository={planRepository} studentRepository={studentRepository} lessonRepository={lessonRepository} bankRepository={bankRepository} periodRepository={periodRepository} creditRepository={creditRepository} creditNoteRepository={creditNoteRepository} auditRepository={auditRepository} documentRepository={documentRepository} /></AuthContext.Provider></MemoryRouter>);
  return { financeRepository, deliveryRepository, invoiceRepository, paymentRepository, planRepository, studentRepository, lessonRepository, bankRepository, periodRepository, creditRepository, creditNoteRepository, auditRepository, documentRepository, user };
}

async function openFinanceSection(name) {
  fireEvent.click(await screen.findByRole('link', { name }));
}

describe('FinancePage', () => {
  it('opens invoice details and shows its payment history', async () => {
    const repositories = renderPage();
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    const dialog = await screen.findByRole('dialog', { name: 'Arve KS-101' });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText('Maarika Tamm')).toBeInTheDocument();
    expect((await within(dialog).findAllByText('40,00 €')).length).toBeGreaterThan(0);
    expect(repositories.paymentRepository.listByInvoice).toHaveBeenCalledWith('invoice-1');
  });

  it('links an invoice directly to the student profile without opening invoice details', async () => {
    renderPage();
    await openFinanceSection('Arved');
    const studentLinks = await screen.findAllByRole('link', { name: /Sofia Tamm|Ava õpilase profiil/ });
    const tableLink = studentLinks.find((link) => link.textContent.includes('Sofia Tamm'));
    const mobileLink = studentLinks.find((link) => link.textContent.includes('Ava õpilase profiil'));

    expect(tableLink).toHaveAttribute('href', '/students/student-1');
    expect(mobileLink).toHaveAttribute('href', '/students/student-1');
    fireEvent.click(tableLink);
    expect(screen.queryByRole('dialog', { name: 'Arve KS-101' })).not.toBeInTheDocument();
  });

  it('describes corrected invoice delivery without claiming an unsent notice', async () => {
    renderPage(undefined, undefined, {
      invoices: [{ ...invoice, num: 'KS-2026-042', previousInvoiceNumbers: ['KS-2026-013'] }],
    });
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-2026-042' }));
    const dialog = screen.getByRole('dialog', { name: 'Arve KS-2026-042' });
    expect(within(dialog).getByText(/Eelmine number KS-2026-013/)).toBeInTheDocument();
    expect(within(dialog).getByText('Saatmine polnud vajalik')).toBeInTheDocument();
    expect(within(dialog).queryByText('Teavitatud')).not.toBeInTheDocument();
  });

  it('sends a payment through the trusted finance repository', async () => {
    const financeRepository = { recordPayment: vi.fn().mockResolvedValue({}) };
    renderPage(financeRepository);
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    fireEvent.click(screen.getByRole('button', { name: /Registreeri makse/ }));
    fireEvent.change(screen.getByLabelText('Laekunud summa (€)'), { target: { value: '25,50' } });
    fireEvent.click(screen.getByRole('button', { name: /Kinnita makse/ }));
    await waitFor(() => expect(financeRepository.recordPayment).toHaveBeenCalledWith('invoice-1', expect.objectContaining({ amount: 25.5, method: 'bank' })));
    await findNotice();
  });

  it('asks before an overpayment and then moves the excess to an advance; the date field shows the due date', async () => {
    const refusal = Object.assign(new Error('Arve on juba makstud. Kas registreerida ülemakse ettemaksuna?'), { status: 409, details: { code: 'overpayment' } });
    const financeRepository = {
      recordPayment: vi.fn().mockRejectedValueOnce(refusal).mockResolvedValueOnce({ invoice: { overpaidAmountCents: 2550 } }),
      resolveInvoiceOverpayment: vi.fn().mockResolvedValue({}),
    };
    renderPage(financeRepository);
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    fireEvent.click(screen.getByRole('button', { name: /Registreeri makse/ }));
    expect(screen.getByText(/Maksetähtaeg 10\.08\.2026/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Kinnita makse/ }));
    const question = await screen.findByRole('alertdialog', { name: 'Ülemakse' });
    fireEvent.click(within(question).getByRole('button', { name: 'Jah, registreeri ettemaksuna' }));
    await waitFor(() => expect(financeRepository.resolveInvoiceOverpayment).toHaveBeenCalledWith('invoice-1', expect.any(String)));
    const [[, first], [, second]] = financeRepository.recordPayment.mock.calls;
    expect(second).toEqual(expect.objectContaining({ allowOverpayment: true, requestId: first.requestId }));
    expect(await screen.findByText(/ülejääk kanti maksja ettemaksuks/)).toBeInTheDocument();
  });

  it('lets an administrator set lesson price and weekly volume for the revenue forecast', async () => {
    const repositories = renderPage();
    await screen.findByText('Planeeritud tunnitulu');
    expect(screen.getAllByText(/216,67/)).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: /Seadista prognoos/ }));
    const dialog = screen.getByRole('dialog', { name: 'Õpilase tuluprognoos' });
    fireEvent.change(within(dialog).getByLabelText('Tunni hind (€)'), { target: { value: '30' } });
    fireEvent.change(within(dialog).getByLabelText('Tunde nädalas'), { target: { value: '3' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Salvesta prognoos' }));
    await waitFor(() => expect(repositories.planRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'student-1' }),
      expect.objectContaining({ lessonPrice: '30', weeklyLessons: '3' }),
      repositories.user,
      expect.objectContaining({ studentId: 'student-1', lessonPriceCents: 2500 }),
    ));
  });

  it('creates an invoice from selected completed lessons through the trusted API', async () => {
    const financeRepository = {
      recordPayment: vi.fn(),
      setLessonBillingDisposition: vi.fn(),
      createInvoiceFromLessons: vi.fn().mockResolvedValue({ invoice: { num: 'KS-2026-201', lessonCount: 1 } }),
    };
    renderPage(financeRepository);
    await screen.findByText('Arveldamata tunnid');
    const creator = screen.getByRole('heading', { name: 'Loo õpilasele arve' }).closest('section');
    await waitFor(() => expect(within(creator).getByRole('button', { name: 'Loo arve' })).toBeEnabled());
    fireEvent.click(within(creator).getByRole('button', { name: 'Loo arve' }));
    const dialog = screen.getByRole('dialog', { name: 'Loo arve: Sofia Tamm' });
    fireEvent.click(within(dialog).getByRole('button', { name: /Loo arve/ }));
    await waitFor(() => expect(financeRepository.createInvoiceFromLessons).toHaveBeenCalledWith(expect.objectContaining({
      studentId: 'student-1', lessonIds: ['lesson-2'], due: expect.stringMatching(/^\d{4}-\d{2}-10$/),
    })));
    await findNotice('KS-2026-201');
  });

  it('shows invoice lesson lines and sends the invoice through the delivery API', async () => {
    const repositories = renderPage();
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    const dialog = screen.getByRole('dialog', { name: 'Arve KS-101' });
    expect(within(dialog).getByText('Tunnid ja summad')).toBeInTheDocument();
    expect(within(dialog).getByText('Keeletund 2026-07-30')).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: /Saada arve/ }));
    await waitFor(() => expect(repositories.deliveryRepository.send).toHaveBeenCalledWith('invoice-1'));
    await findNotice('Arve saadeti');
  });

  it('opens the invoice PDF inside the CRM without downloading it first', async () => {
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:invoice-preview') });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
    const repositories = renderPage();
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    const invoiceDialog = screen.getByRole('dialog', { name: 'Arve KS-101' });
    fireEvent.click(within(invoiceDialog).getByRole('button', { name: /Eelvaade/ }));
    await waitFor(() => expect(repositories.deliveryRepository.pdf).toHaveBeenCalledWith('invoice-1'));
    expect(await screen.findByRole('dialog', { name: 'arve-KS-101.pdf' })).toBeInTheDocument();
  });

  it('uploads a payment confirmation through the protected document repository', async () => {
    const repositories = renderPage();
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    const dialog = screen.getByRole('dialog', { name: 'Arve KS-101' });
    const file = new globalThis.File(['payment'], 'maksekorraldus.pdf', { type: 'application/pdf' });
    fireEvent.change(await within(dialog).findByLabelText(/Lisa kinnitus/), { target: { files: [file] } });
    await waitFor(() => expect(repositories.documentRepository.upload).toHaveBeenCalledWith('payment-1', file, repositories.financeRepository));
    await findNotice('maksekorraldus.pdf');
  });

  it('shows immutable financial audit entries', async () => {
    renderPage(undefined, undefined, {
      auditEntries: [{
        id: 'audit-1',
        action: 'payment.created',
        invoiceNum: 'KS-101',
        studentName: 'Sofia Tamm',
        amountCents: 4000,
        createdAt: '2026-08-04T10:00:00.000Z',
        actor: { email: 'admin@example.com' },
      }],
    });
    expect(await screen.findByText('Finantstegevuste ajalugu')).toBeInTheDocument();
    expect(screen.getByText('Makse registreeriti')).toBeInTheDocument();
    expect(screen.getByText(/admin@example.com/)).toBeInTheDocument();
  });

  it('requires a reason before crediting an immutable invoice lesson line', async () => {
    const repositories = renderPage();
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    fireEvent.click(screen.getByRole('button', { name: /Krediteeri/ }));
    const dialog = screen.getByRole('dialog', { name: 'Krediteeri tunnirida' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Kinnita krediteerimine' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent('põhjus');
    fireEvent.change(within(dialog).getByLabelText('Põhjus *'), { target: { value: 'Tund sisestati ekslikult' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Kinnita krediteerimine' }));
    await waitFor(() => expect(repositories.financeRepository.creditInvoiceLessonLine).toHaveBeenCalledWith('invoice-1', 'lesson-1', 'Tund sisestati ekslikult'));
  });

  it('credits a whole unpaid invoice from its detail with a reason and a confirmation (owner 2026-10-23)', async () => {
    const unpaid = { ...invoice, id: 'invoice-2', num: 'KS-102', paidAmountCents: 0, balanceDueCents: 12000, lines: [{ description: 'Kuutasu', amountCents: 12000 }] };
    const repositories = renderPage(undefined, undefined, { invoices: [unpaid], payments: [] });
    repositories.financeRepository.creditInvoiceInFull = vi.fn().mockResolvedValue({ creditNote: { num: 'KN-2026-009' } });
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-102' }));
    expect(screen.getByRole('button', { name: 'Paranda summa või maksja' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Krediteeri kogu arve' }));
    const dialog = screen.getByRole('dialog', { name: 'Krediteeri kogu arve · KS-102' });
    fireEvent.change(within(dialog).getByLabelText('Põhjus'), { target: { value: 'Arve tehti topelt' } });
    fireEvent.click(within(dialog).getByRole('checkbox'));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Krediteeri kogu arve' }));
    await waitFor(() => expect(repositories.financeRepository.creditInvoiceInFull).toHaveBeenCalledWith('invoice-2', 'Arve tehti topelt', expect.stringMatching(/^credit_full-/)));
    expect(await findNotice('KN-2026-009')).toBeTruthy();
  });

  it('imports a bank CSV and allocates an automatically matched payment', async () => {
    const financeRepository = {
      recordPayment: vi.fn(),
      setLessonBillingDisposition: vi.fn(),
      createInvoiceFromLessons: vi.fn(),
      creditInvoiceLessonLine: vi.fn(),
      allocateBankTransaction: vi.fn().mockResolvedValue({ bankTransaction: { id: 'bank-1' } }),
    };
    renderPage(financeRepository);
    await openFinanceSection('Pangaühildus');
    await screen.findByText('Pangaväljavõtte võrdlus');
    const file = {
      name: 'lhv.csv',
      text: vi.fn().mockResolvedValue('Kuupäev;Maksja;Selgitus;Summa;Tehingu ID\n03.08.2026;Maarika Tamm;Arve KS-101;80,00;TX-101'),
    };
    fireEvent.change(document.querySelector('input[type="file"]'), { target: { files: [file] } });
    expect(await screen.findByText('arve number või viitenumber selgituses')).toBeInTheDocument();
    expect(screen.getAllByText(/^Kindel/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: /Seo valitud maksed/ }));
    await waitFor(() => expect(financeRepository.allocateBankTransaction).toHaveBeenCalledWith(expect.objectContaining({
      invoiceId: 'invoice-1', studentId: 'student-1', allocationCents: 8000, amountCents: 8000,
    })));
    await findNotice('edukalt seotud');
  });

  it('previews a reconciled month and records its financial review', async () => {
    const snapshot = {
      month: '2026-07',
      canReview: true,
      summary: {
        lessonCount: 4,
        unbilledLessonCount: 0,
        invoiceCount: 2,
        issuedCents: 10000,
        bankReceivedCents: 10000,
        bankTransactionCount: 2,
        blockingIssueCount: 0,
        warningCount: 0,
        bankAdvanceCents: 0,
      },
      issues: [],
    };
    const financeRepository = {
      previewFinancialPeriod: vi.fn().mockResolvedValue({ snapshot }),
      reviewFinancialPeriod: vi.fn().mockResolvedValue({ review: { month: '2026-07' } }),
    };
    renderPage(financeRepository);
    await openFinanceSection('Perioodid');
    await screen.findByText('Finantsperioodi võrdlus');
    fireEvent.click(screen.getByRole('button', { name: /Kontrolli kuu/ }));
    expect(await screen.findByText('Kuu andmed on omavahel kooskõlas')).toBeInTheDocument();
    expect(financeRepository.previewFinancialPeriod).toHaveBeenCalledWith(expect.stringMatching(/^\d{4}-\d{2}$/));
    fireEvent.click(screen.getByRole('button', { name: /Märgi kontrollituks/ }));
    await waitFor(() => expect(financeRepository.reviewFinancialPeriod).toHaveBeenCalled());
    await findNotice('kontrollituks märgitud');
  });

  it('shows who a financial-period issue belongs to instead of presenting only its internal ID', async () => {
    const financeRepository = {
      previewFinancialPeriod: vi.fn().mockResolvedValue({ snapshot: {
        month: '2026-07',
        canReview: false,
        summary: { lessonCount: 1, unbilledLessonCount: 1, blockingIssueCount: 1, warningCount: 0 },
        issues: [{
          severity: 'attention',
          type: 'unbilled_lesson',
          entityId: 'opaque-firestore-id',
          detail: 'Nicole Smirnova',
          entityLabel: 'Nicole Smirnova',
          entityDate: '2026-07-14',
          entityTime: '17:30',
          entityTeacher: 'Pavel Zakutailo',
        }],
      } }),
    };
    renderPage(financeRepository);
    await openFinanceSection('Perioodid');
    await screen.findByText('Finantsperioodi võrdlus');
    fireEvent.click(screen.getByRole('button', { name: /Kontrolli kuu/ }));
    expect(await screen.findByText('Nicole Smirnova')).toBeInTheDocument();
    expect(screen.getByText('14.07.2026 · 17:30 · Pavel Zakutailo')).toBeInTheDocument();
    expect(screen.getByText('ID: opaque-firestore-id')).toBeInTheDocument();
  });

  it('applies an available student advance to an open invoice', async () => {
    const financeRepository = { applyPayerCredit: vi.fn().mockResolvedValue({}) };
    renderPage(financeRepository, undefined, { credits: [{ id: 'credit-1', studentId: 'student-1', studentName: 'Sofia Tamm', payerName: 'Maarika Tamm', availableAmountCents: 3000, status: 'open', createdAt: '2026-08-03' }] });
    await openFinanceSection('Avansid');
    await screen.findByText('Õpilaste avansid');
    fireEvent.click(screen.getByRole('button', { name: /Kasuta arvel/ }));
    const dialog = screen.getByRole('dialog', { name: 'Kasuta avanssi arvel' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Rakenda avanss' }));
    await waitFor(() => expect(financeRepository.applyPayerCredit).toHaveBeenCalledWith('credit-1', 'invoice-1', 30, ''));
  });

  it('records a payer-credit refund with a mandatory reason', async () => {
    const financeRepository = { refundPayerCredit: vi.fn().mockResolvedValue({}) };
    renderPage(financeRepository, undefined, { credits: [{ id: 'credit-1', studentId: 'student-1', studentName: 'Sofia Tamm', payerName: 'Maarika Tamm', availableAmountCents: 3000, status: 'open', createdAt: '2026-08-03' }] });
    await openFinanceSection('Avansid');
    await screen.findByText('Õpilaste avansid');
    fireEvent.click(screen.getByRole('button', { name: /Tagasta/ }));
    const dialog = screen.getByRole('dialog', { name: 'Tagasta avanss' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Kinnita tagastus' }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent('põhjus');
    fireEvent.change(within(dialog).getByLabelText('Tagastuse põhjus *'), { target: { value: 'Kliendi soov' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Kinnita tagastus' }));
    await waitFor(() => expect(financeRepository.refundPayerCredit).toHaveBeenCalledWith('credit-1', expect.objectContaining({ amount: 30, reason: 'Kliendi soov' })));
  });

  it('voids an erroneous payment only after a reason is entered', async () => {
    const financeRepository = { voidPayment: vi.fn().mockResolvedValue({}) };
    renderPage(financeRepository);
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    const invoiceDialog = screen.getByRole('dialog', { name: 'Arve KS-101' });
    fireEvent.click(await within(invoiceDialog).findByRole('button', { name: /Tühista/ }));
    const dialog = screen.getByRole('dialog', { name: 'Tühista makse' });
    fireEvent.change(within(dialog).getByLabelText('Tühistamise põhjus *'), { target: { value: 'Makse sisestati kaks korda' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Tühista makse' }));
    await waitFor(() => expect(financeRepository.voidPayment).toHaveBeenCalledWith('payment-1', 'Makse sisestati kaks korda'));
  });

  it('moves an invoice overpayment into the student advance ledger', async () => {
    const financeRepository = { resolveInvoiceOverpayment: vi.fn().mockResolvedValue({}) };
    renderPage(financeRepository, undefined, { invoices: [{ ...invoice, paidAmountCents: 14000, balanceDueCents: 0, overpaidAmountCents: 2000 }] });
    await openFinanceSection('Arved');
    fireEvent.click(await screen.findByRole('button', { name: 'KS-101' }));
    fireEvent.click(screen.getByRole('button', { name: /Muuda avansiks/ }));
    const dialog = screen.getByRole('dialog', { name: 'Muuda ülemakse avansiks' });
    fireEvent.change(within(dialog).getByLabelText('Põhjus *'), { target: { value: 'Järgmise arve ettemaks' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Kinnita avanss' }));
    await waitFor(() => expect(financeRepository.resolveInvoiceOverpayment).toHaveBeenCalledWith('invoice-1', 'Järgmise arve ettemaks'));
  });

  it('lets finance view the limited forecast projection without loading student profiles', async () => {
    const user = { uid: 'finance-1', displayName: 'Finants', roles: ['finance'] };
    const invoiceRepository = { list: vi.fn().mockResolvedValue([]) };
    const planRepository = { list: vi.fn().mockResolvedValue([{ id: 'student-1', studentId: 'student-1', studentName: 'Sofia Tamm', lessonPriceCents: 2500, weeklyLessons: 2, active: true }]) };
    const studentRepository = { list: vi.fn() };
    const bankRepository = { list: vi.fn() };
    const periodRepository = { list: vi.fn() };
    const creditRepository = { list: vi.fn(), listRefunds: vi.fn() };
    const creditNoteRepository = { list: vi.fn() };
    const auditRepository = { list: vi.fn() };
    render(<MemoryRouter><AuthContext.Provider value={{ user }}><FinancePage invoiceRepository={invoiceRepository} paymentRepository={{}} financeRepository={{}} planRepository={planRepository} studentRepository={studentRepository} bankRepository={bankRepository} periodRepository={periodRepository} creditRepository={creditRepository} creditNoteRepository={creditNoteRepository} auditRepository={auditRepository} /></AuthContext.Provider></MemoryRouter>);

    expect(await screen.findByText('Planeeritud tunnitulu')).toBeInTheDocument();
    expect(screen.getByText('Sofia Tamm')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Seadista prognoos/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Muuda' })).not.toBeInTheDocument();
    expect(studentRepository.list).not.toHaveBeenCalled();
    expect(bankRepository.list).not.toHaveBeenCalled();
    expect(periodRepository.list).not.toHaveBeenCalled();
    expect(creditRepository.list).not.toHaveBeenCalled();
    expect(creditRepository.listRefunds).not.toHaveBeenCalled();
    expect(creditNoteRepository.list).not.toHaveBeenCalled();
    expect(auditRepository.list).not.toHaveBeenCalled();
  });
});
