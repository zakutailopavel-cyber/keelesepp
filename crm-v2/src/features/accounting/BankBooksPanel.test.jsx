import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import BankBooksPanel from './BankBooksPanel.jsx';

const month = new Date().toISOString().slice(0, 7);
const accounts = [
  { code: '1010', name: 'Pangakonto' },
  { code: '3530', name: 'Saadud dotatsioonid, toetused' },
  { code: '4320', name: 'IT teenused, arvutitarvikud' },
];
const lines = [
  { id: 'lhv_1', state: 'review', date: `${month}-09`, direction: 'C', amountCents: 5000, counterpartyName: 'MARI NÄIDIS', explanation: 'tunnid', match: { kind: 'allocate', confidence: 'likely', reason: 'maksja nimi ja summa = avatud arve', allocations: [{ invoiceId: 'i3', invoiceNum: 'KS-2026-803', amountCents: 5000 }] } },
  { id: 'lhv_2', state: 'unmatched', date: `${month}-10`, direction: 'C', amountCents: 88452, counterpartyName: 'EESTI TÖÖTUKASSA', counterpartyAccount: 'EE000000000000000401', explanation: 'Juhendamistasu' },
  { id: 'lhv_3', state: 'categorized', date: `${month}-11`, direction: 'D', amountCents: 549, counterpartyName: 'APPLE.COM/BILL', category: { account: '4320', label: 'IT' }, entryKeys: ['bank-line:lhv_3'] },
];
const repo = (overrides = {}) => ({
  loadBank: vi.fn().mockResolvedValue({ lines, rules: [{ id: 'r1', direction: 'D', counterpartyName: 'APPLE', account: '4320', label: 'IT', active: true }], balances: {}, bankBooksSince: '2026-11-01', imports: [] }),
  importBankStatement: vi.fn().mockResolvedValue({ lines: 5, imported: 5, duplicates: 0, matched: 2, review: 1, categorized: 0, unmatched: 2, errors: [] }),
  confirmBankLine: vi.fn().mockResolvedValue({}),
  dismissBankLine: vi.fn().mockResolvedValue({}),
  categorizeBankLine: vi.fn().mockResolvedValue({ rule: { id: 'r2' }, appliedToOthers: 1 }),
  uncategorizeBankLine: vi.fn().mockResolvedValue({}),
  setBankBooks: vi.fn().mockResolvedValue({ bankBooks: { since: '2026-11-01' } }),
  setBankClosingBalance: vi.fn().mockResolvedValue({}),
  saveBankRule: vi.fn().mockResolvedValue({}),
  rematchBankLines: vi.fn().mockResolvedValue({ matched: 0, review: 0, categorized: 0 }),
  bankBooksReview: vi.fn().mockResolvedValue({ withoutBank: [], dateDiffers: [], salesWithoutMoney: [] }),
  ...overrides,
});
const entries = [{ id: 'auto_bank-line_lhv_3', sourceKey: 'bank-line:lhv_3', date: `${month}-11`, number: '2026-0100', origin: 'auto', lines: [{ account: '4320', debitCents: 549, creditCents: 0 }, { account: '1010', debitCents: 0, creditCents: 549 }] }];

describe('BankBooksPanel', () => {
  it('shows the start of the bank rule and confirms a suggestion in one click', async () => {
    const repository = repo();
    const onBooksChanged = vi.fn();
    render(<BankBooksPanel repository={repository} entries={entries} accounts={accounts} onBooksChanged={onBooksChanged} />);
    const review = await screen.findByRole('region', { name: 'Kinnita vasted' });
    expect(screen.getByText(/lähevad raamatupidamisse ainult arved ja maksed/)).toBeInTheDocument();
    expect(within(review).getByText(/KS-2026-803/)).toBeInTheDocument();
    expect(within(review).getByText(/maksja nimi ja summa/)).toBeInTheDocument();
    fireEvent.click(within(review).getByRole('button', { name: /Kinnita/ }));
    await waitFor(() => expect(repository.confirmBankLine).toHaveBeenCalledWith('lhv_1'));
    await waitFor(() => expect(onBooksChanged).toHaveBeenCalled());
    fireEvent.click(within(review).getByRole('button', { name: 'Pole see' }));
    await waitFor(() => expect(repository.dismissBankLine).toHaveBeenCalledWith('lhv_1'));
  });

  it('one transfer for several invoices: picks one of the offered combinations; links existing payments in one click', async () => {
    const choose = { id: 'lhv_8', state: 'review', date: `${month}-12`, direction: 'C', amountCents: 10800, counterpartyName: 'VANEM NÄIDIS', explanation: 'Näidis dets', match: { kind: 'choose', confidence: 'likely', reason: 'sama maksja õpilastel on 2 sobivat kombinatsiooni — vali õige', options: [
      { type: 'payments', label: 'Seo olemasolevate maksetega: KS-2099-101 60,00 € + KS-2099-102 48,00 €', paymentIds: ['h1', 'h2'] },
      { type: 'invoices', label: 'Uus makse arvetele: KS-2099-103 60,00 € + KS-2099-104 48,00 €', allocations: [{ invoiceId: 'e2', invoiceNum: 'KS-2099-103', studentId: 'kidM', amountCents: 6000 }, { invoiceId: 'g2', invoiceNum: 'KS-2099-104', studentId: 'kidM', amountCents: 4800 }] },
    ] } };
    const existing = { id: 'lhv_9', state: 'review', date: `${month}-13`, direction: 'C', amountCents: 10800, counterpartyName: 'VANEM TEINE', explanation: 'B Teine', match: { kind: 'payments', confidence: 'likely', linkExisting: true, reason: 'seo olemasolevate maksetega: KS-2099-201 60,00 € + KS-2099-202 48,00 €', paymentIds: ['q1', 'q2'] } };
    const repository = repo({ loadBank: vi.fn().mockResolvedValue({ lines: [choose, existing], rules: [], balances: {}, bankBooksSince: '2026-11-01', imports: [] }) });
    render(<BankBooksPanel repository={repository} entries={[]} accounts={accounts} />);
    const review = await screen.findByRole('region', { name: 'Kinnita vasted' });
    const options = within(review).getByRole('list', { name: 'Variandid lhv_8' });
    expect(within(review).getByText('2 varianti')).toBeInTheDocument();
    expect(within(options).getAllByRole('listitem')).toHaveLength(2);
    // a line with several combinations has no one-click „Kinnita”
    const chooseRow = options.closest('tr');
    expect(within(chooseRow).queryByRole('button', { name: /Kinnita/ })).toBeNull();
    fireEvent.click(within(options).getAllByRole('button', { name: 'Vali' })[1]);
    await waitFor(() => expect(repository.confirmBankLine).toHaveBeenCalledWith('lhv_8', { allocations: choose.match.options[1].allocations }));
    fireEvent.click(within(options).getAllByRole('button', { name: 'Vali' })[0]);
    await waitFor(() => expect(repository.confirmBankLine).toHaveBeenCalledWith('lhv_8', { paymentIds: ['h1', 'h2'] }));
    expect(await screen.findByText(/uusi makseid ei tehtud/)).toBeInTheDocument();
    fireEvent.click(within(review).getByRole('button', { name: 'Seo olemasolevate maksetega' }));
    await waitFor(() => expect(repository.confirmBankLine).toHaveBeenCalledWith('lhv_9'));
  });

  it('categorises a line without a document and saves a rule by the counterparty account', async () => {
    const repository = repo();
    render(<BankBooksPanel repository={repository} entries={entries} accounts={accounts} />);
    const open = await screen.findByRole('region', { name: 'Ilma dokumendita read' });
    expect(within(open).getByText('EESTI TÖÖTUKASSA')).toBeInTheDocument();
    const button = within(open).getByRole('button', { name: 'Kirjenda' });
    expect(button).toBeDisabled();
    fireEvent.change(within(open).getByLabelText('Kategooria lhv_2'), { target: { value: '3530' } });
    fireEvent.click(within(open).getByLabelText(/Reegel/));
    expect(within(open).getByLabelText('Reegli alus lhv_2').value).toBe('account');
    fireEvent.click(button);
    await waitFor(() => expect(repository.categorizeBankLine).toHaveBeenCalledWith('lhv_2', { account: '3530', label: 'Toetus (Töötukassa jm)', rule: { counterpartyAccount: 'EE000000000000000401' } }));
    expect(await screen.findByText(/rakendati veel 1 reale/)).toBeInTheDocument();
  });

  it('refuses the bank account itself as a category and shows the month check against 1010', async () => {
    render(<BankBooksPanel repository={repo()} entries={entries} accounts={accounts} />);
    const open = await screen.findByRole('region', { name: 'Ilma dokumendita read' });
    fireEvent.change(within(open).getByLabelText('Konto lhv_2'), { target: { value: '1010' } });
    expect(within(open).getByRole('button', { name: 'Kirjenda' })).toBeDisabled();
    const check = screen.getByRole('region', { name: 'Kuu kontroll' });
    const notBooked = within(check).getByRole('table', { name: 'Pangaread, mis ei klapi' });
    expect(within(notBooked).getAllByText('Otsus puudub')).toHaveLength(2);
    expect(within(notBooked).queryByText('APPLE.COM/BILL')).toBeNull();
  });

  it('read-only: lists without buttons', async () => {
    render(<BankBooksPanel repository={repo()} entries={entries} accounts={accounts} readOnly />);
    await screen.findByRole('region', { name: 'Kinnita vasted' });
    expect(screen.queryByRole('button', { name: /Kinnita/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Impordi LHV/ })).toBeNull();
  });

  it('imports a statement file and reports what happened to its lines', async () => {
    const repository = repo();
    render(<BankBooksPanel repository={repository} entries={entries} accounts={accounts} />);
    const input = await screen.findByLabelText('LHV väljavõtte fail');
    const file = new globalThis.File(['"Счёт клиента","Дата","Сумма"\n'], 'okt.csv', { type: 'text/csv' });
    fireEvent.change(input, { target: { files: [file] } });
    await waitFor(() => expect(repository.importBankStatement).toHaveBeenCalledWith(expect.stringContaining('Счёт клиента'), 'okt.csv'));
    expect(await screen.findByText(/okt.csv: 5 rida \(5 uut, 0 juba olemas\) · seotud 2 · kinnitada 1/)).toBeInTheDocument();
  });

  // „Seo arve/maksega” (owner 2026-12-20), invented names and amounts
  const waiting = { invoices: 2, payments: [
    { id: 'pa', invoiceNum: 'KS-2099-001', paidAt: `${month}-10`, amountCents: 8200, method: 'bank', payerName: 'Jaan', names: ['Jaan', 'Mari Test'], studentName: 'Mari Test' },
    { id: 'pb', invoiceNum: 'KS-2099-002', paidAt: `${month}-12`, amountCents: 4100, method: 'bank', payerName: '', names: ['Mari Test'], studentName: 'Mari Test' },
    { id: 'pc', invoiceNum: 'KS-2099-003', paidAt: `${month}-09`, amountCents: 7000, method: 'bank', payerName: 'Kati Teine', names: ['Kati Teine'] },
  ] };
  const linkLines = [
    { id: 'lhv_7', state: 'unmatched', date: `${month}-09`, direction: 'C', amountCents: 12300, counterpartyName: 'JAAN NÄIDE', explanation: 'Mari Test' },
    { id: 'lhv_8', state: 'categorized', date: `${month}-08`, direction: 'C', amountCents: 12300, counterpartyName: 'JAAN NÄIDE', explanation: 'detsember', category: { account: '1200', label: 'Nõuded ostjate vastu' }, entryKeys: ['bank-line:lhv_8'] },
  ];
  const linkRepo = () => repo({ loadBank: vi.fn().mockResolvedValue({ lines: linkLines, rules: [], balances: {}, bankBooksSince: '2026-11-01', imports: [] }) });

  it('links an unmatched line to the payer\'s waiting payments: two payments add up to the line', async () => {
    const repository = linkRepo();
    render(<BankBooksPanel repository={repository} entries={[]} accounts={accounts} waiting={waiting} />);
    const open = await screen.findByRole('region', { name: 'Ilma dokumendita read' });
    fireEvent.click(within(open).getByRole('button', { name: /Seo arve\/maksega/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Seo pangarida arve maksetega' });
    const payer = within(dialog).getByRole('table', { name: 'Selle maksja maksed' });
    expect(within(payer).getByText('KS-2099-001')).toBeInTheDocument();
    expect(within(payer).queryByText('KS-2099-003')).toBeNull();
    const submit = within(dialog).getByRole('button', { name: /Seo \d+ makse/ });
    expect(submit).toBeDisabled();
    fireEvent.click(within(payer).getByLabelText(/Vali makse KS-2099-001/));
    expect(within(dialog).getByText(/Puudu 41,00/)).toBeInTheDocument();
    expect(submit).toBeDisabled();
    fireEvent.click(within(payer).getByLabelText(/Vali makse KS-2099-002/));
    expect(within(dialog).getByText('Summa klapib')).toBeInTheDocument();
    // another payer's payment by search; adding it makes the sum too big
    fireEvent.change(within(dialog).getByLabelText(/Otsi teisi makseid/), { target: { value: '70' } });
    const others = within(dialog).getByRole('table', { name: 'Teised ootavad maksed' });
    fireEvent.click(within(others).getByLabelText(/Vali makse KS-2099-003/));
    expect(within(dialog).getByText(/Üle 70,00/)).toBeInTheDocument();
    fireEvent.click(within(others).getByLabelText(/Vali makse KS-2099-003/));
    fireEvent.click(within(dialog).getByRole('button', { name: 'Seo 2 makset' }));
    await waitFor(() => expect(repository.confirmBankLine).toHaveBeenCalledWith('lhv_7', { paymentIds: ['pa', 'pb'] }));
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  });

  it('warns about a line on 1200 with the payer\'s payments waiting and fixes it: Tühista first, then the dialog', async () => {
    const repository = linkRepo();
    render(<BankBooksPanel repository={repository} entries={[]} accounts={accounts} waiting={waiting} />);
    const alert = await screen.findByRole('region', { name: '1200 ja ootavad maksed' });
    expect(alert).toHaveTextContent(/1 makse · 82,00 €/);
    fireEvent.click(within(alert).getByRole('button', { name: /Seo arve\/maksega/ }));
    fireEvent.click(within(alert).getByRole('button', { name: 'Tühista ja seo' }));
    await waitFor(() => expect(repository.uncategorizeBankLine).toHaveBeenCalledWith('lhv_8', 'Seotakse arve maksega'));
    const dialog = await screen.findByRole('dialog', { name: 'Seo pangarida arve maksetega' });
    expect(within(dialog).getByText('detsember')).toBeInTheDocument();
  });

  it('warns before a line is categorised to 1200 while the payer\'s payments wait for the bank', async () => {
    render(<BankBooksPanel repository={linkRepo()} entries={[]} accounts={[...accounts, { code: '1200', name: 'Nõuded ostjate vastu' }]} waiting={waiting} />);
    const open = await screen.findByRole('region', { name: 'Ilma dokumendita read' });
    fireEvent.change(within(open).getByLabelText('Konto lhv_7'), { target: { value: '1200' } });
    expect(within(open).getByRole('alert')).toHaveTextContent(/2 makset „Ootab panka”/);
  });
});
