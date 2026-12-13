import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';

const api = vi.hoisted(() => ({ listStudents: vi.fn(), create: vi.fn() }));
vi.mock('../../services/firebase/manualInvoiceApi.js', () => ({ manualInvoiceApi: api }));

import ManualInvoiceDialog from './ManualInvoiceDialog.jsx';

describe('ManualInvoiceDialog', () => {
  it('loads the students once the dialog opens and creates the invoice', async () => {
    api.listStudents.mockResolvedValue([{ id: 's2', name: 'Marek', payerEmail: 'marek@example.ee' }, { id: 's1', name: 'Anna', payerEmail: 'anna@example.ee' }]);
    api.create.mockResolvedValue({ invoice: { id: 'inv-1' } });
    const onCreated = vi.fn();
    const notesRepository = { save: vi.fn().mockResolvedValue({ id: 'inv-1', text: 'sisemine' }) };
    render(<ManualInvoiceDialog onCreated={onCreated} notesRepository={notesRepository} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    const select = await screen.findByLabelText('Õpilane');
    await waitFor(() => expect(screen.getByRole('option', { name: 'Marek' })).toBeInTheDocument());
    expect(select).not.toBeDisabled();
    expect(api.listStudents).toHaveBeenCalledTimes(1);
    fireEvent.change(screen.getByLabelText('Otsi õpilast'), { target: { value: 'mar' } });
    expect(screen.queryByRole('option', { name: 'Anna' })).not.toBeInTheDocument();
    expect(select).toHaveValue('Marek');
    fireEvent.change(screen.getByLabelText('Kirjeldus'), { target: { value: 'Õpik' } });
    fireEvent.change(screen.getByLabelText('Summa (€)'), { target: { value: '12.50' } });
    const preview = screen.getByLabelText('Arve eelvaade');
    expect(within(preview).getByText('Marek')).toBeInTheDocument();
    expect(within(preview).getByText('Õpik')).toBeInTheDocument();
    expect(within(preview).getAllByText(/12,50/)).toHaveLength(2);
    fireEvent.change(screen.getByLabelText('Sisemine märkus'), { target: { value: 'sisemine' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    // the internal note never travels with the invoice (the payer can read the invoice): it goes to invoiceNotes
    await waitFor(() => expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's2', description: 'Õpik', amount: '12.50', note: '' })));
    await waitFor(() => expect(notesRepository.save).toHaveBeenCalledWith('inv-1', 'sisemine'));
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ id: 'inv-1' }, { note: { id: 'inv-1', text: 'sisemine' } }));
  });

  it('warns before a school invoice to a student who pays the owner directly; a second press creates it anyway', async () => {
    api.listStudents.mockResolvedValue([{ id: 's1', name: 'Anna', payerEmail: 'anna@example.ee' }]);
    api.create.mockClear();
    api.create.mockResolvedValue({ invoice: { id: 'inv-own' } });
    const planRepository = { get: vi.fn(async () => ({ paysOwnerDirectly: true })) };
    render(<ManualInvoiceDialog planRepository={planRepository} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: 'Anna' });
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Anna' } });
    fireEvent.change(screen.getByLabelText('Kirjeldus'), { target: { value: 'Keeletunnid' } });
    fireEvent.change(screen.getByLabelText('Summa (€)'), { target: { value: '100' } });
    expect(await screen.findByTestId('manual-invoice-owner-direct')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    expect(await screen.findByText(/maksab otse omanikule \(kaardil/)).toBeInTheDocument();
    expect(api.create).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    await waitFor(() => expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's1' })));
  });

  it('creates the invoice and downloads the real generated PDF', async () => {
    api.listStudents.mockResolvedValue([{ id: 's1', name: 'Anna', payerEmail: 'anna@example.ee' }]);
    api.create.mockResolvedValue({ invoice: { id: 'inv-pdf' } });
    const deliveryApi = { pdf: vi.fn().mockResolvedValue({
      filename: 'arve-KS-2026-101.pdf', contentType: 'application/pdf', contentBase64: 'UERG',
    }) };
    const click = vi.spyOn(globalThis.HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:invoice') });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
    render(<ManualInvoiceDialog deliveryApi={deliveryApi} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: 'Anna' });
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Anna' } });
    fireEvent.change(screen.getByLabelText('Kirjeldus'), { target: { value: 'Keeletunnid' } });
    fireEvent.change(screen.getByLabelText('Summa (€)'), { target: { value: '100' } });
    fireEvent.click(screen.getByRole('button', { name: /Loo ja laadi PDF/ }));
    await waitFor(() => expect(deliveryApi.pdf).toHaveBeenCalledWith('inv-pdf'));
    expect(click).toHaveBeenCalledTimes(1);
    click.mockRestore();
  });

  it('says what is missing when „Loo arve” is pressed on an empty form', async () => {
    api.listStudents.mockResolvedValue([{ id: 's1', name: 'Anna' }]);
    api.create.mockClear();
    render(<ManualInvoiceDialog />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: 'Anna' });
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Vali õpilane.');
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Anna' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Lisa arve kirjeldus.');
    expect(api.create).not.toHaveBeenCalled();
  });

  it('takes the cards the finance page already has and asks the subject for a student with two cards', async () => {
    api.listStudents.mockClear();
    api.create.mockResolvedValue({ invoice: { id: 'inv-2' } });
    const cards = [
      { id: 'a-et', name: 'Artur Petrov', subject: 'Eesti keel', parentName: 'Jekaterina', parentEmail: 'jekaterina@example.ee' },
      { id: 'a-en', name: 'Artur Petrov', subject: 'Inglise keel', parentName: 'Jekaterina', parentEmail: 'jekaterina@example.ee' },
      { id: 'old', name: 'Vana', convertedToParent: true },
      { id: 'b', name: 'Anna', subject: 'Eesti keel' },
    ];
    render(<ManualInvoiceDialog studentCards={cards} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: 'Artur Petrov · 2 ainet' });
    expect(api.listStudents).not.toHaveBeenCalled();
    expect(screen.queryByRole('option', { name: /Vana/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Artur Petrov' } });
    fireEvent.change(screen.getByLabelText('Kirjeldus'), { target: { value: 'Õpik' } });
    fireEvent.change(screen.getByLabelText('Summa (€)'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Vali aine.');
    fireEvent.change(screen.getByLabelText('Aine'), { target: { value: 'a-en' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    await waitFor(() => expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 'a-en' })));
  });

  it('bills the card\'s subject by default, another subject on choice, and „Muu” with the description alone', async () => {
    api.create.mockClear();
    api.create.mockResolvedValue({ invoice: { id: 'inv-3' } });
    const cards = [
      { id: 't-en', name: 'Toomas Vaher', subject: 'Inglise keel' },
      { id: 'b', name: 'Anna', subject: 'Eesti keel' },
      { id: 'c', name: 'Mark', subject: 'Matemaatika' },
    ];
    render(<ManualInvoiceDialog studentCards={cards} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: /Toomas Vaher/ });
    expect(screen.queryByLabelText('Mille eest')).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Toomas Vaher' } });
    const choice = screen.getByLabelText('Mille eest');
    expect([...choice.options].map((option) => option.textContent)).toEqual(['Inglise keel (õpilase aine)', 'Eesti keel', 'Matemaatika', 'Muu — kirjutan ise']);
    fireEvent.change(screen.getByLabelText('Kirjeldus'), { target: { value: 'Õppematerjalid' } });
    expect(screen.getByText('Õppematerjalid · Inglise keel')).toBeInTheDocument();
    fireEvent.change(choice, { target: { value: 'Eesti keel' } });
    expect(screen.getByText('Õppematerjalid · Eesti keel')).toBeInTheDocument();

    fireEvent.change(choice, { target: { value: '__other__' } });
    fireEvent.change(screen.getByLabelText('Makse selgitus (läheb arvele)'), { target: { value: 'B1 eksami proovitest' } });
    expect(screen.getByText('B1 eksami proovitest')).toBeInTheDocument();
    expect(screen.queryByText(/proovitest · /)).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Summa (€)'), { target: { value: '30' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    if (screen.queryByRole('alert')) fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    await waitFor(() => expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 't-en', description: 'B1 eksami proovitest', noSubject: true, subject: '' })));
  });

  it('makes ONE invoice with a line per subject for a student with two subjects', async () => {
    api.create.mockReset();
    api.createCombined = vi.fn(async () => ({ invoice: { id: 'inv-combined' } }));
    const onCreated = vi.fn();
    const cards = [
      { id: 'a-et', name: 'Artur Petrov', subject: 'Eesti keel', parentName: 'Jekaterina', parentEmail: 'jekaterina@example.ee' },
      { id: 'a-en', name: 'Artur Petrov', subject: 'Inglise keel', parentName: 'Jekaterina', parentEmail: 'jekaterina@example.ee' },
    ];
    render(<ManualInvoiceDialog studentCards={cards} onCreated={onCreated} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: 'Artur Petrov · 2 ainet' });
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Artur Petrov' } });
    fireEvent.change(screen.getByLabelText('Aine'), { target: { value: '__all__' } });
    expect(screen.getByRole('option', { name: 'Kõik ained ühel arvel (2)' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Kirjeldus'), { target: { value: 'Keeletunnid, november' } });
    fireEvent.change(screen.getByLabelText('Summa — Eesti keel (€)'), { target: { value: '80' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Lisa summa igale ainele.');
    fireEvent.change(screen.getByLabelText('Summa — Inglise keel (€)'), { target: { value: '95' } });
    expect(within(screen.getByLabelText('Arve eelvaade')).getByText(/175,00/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    await waitFor(() => expect(api.createCombined).toHaveBeenCalledTimes(1));
    expect(api.createCombined.mock.calls[0][0].items).toEqual([{ studentId: 'a-et', amount: '80' }, { studentId: 'a-en', amount: '95' }]);
    expect(api.create).not.toHaveBeenCalled();
    await waitFor(() => expect(onCreated).toHaveBeenCalledWith({ id: 'inv-combined' }, {}));
  });
  it('warns „Arvel pole saaja e-posti” before creating, and a second press creates it anyway', async () => {
    api.create.mockReset();
    api.create.mockResolvedValue({ invoice: { id: 'inv-noemail' } });
    const cards = [{ id: 'j', name: 'Jekaterina', subject: 'Eesti keel', parentName: '', parentEmail: '', email: '' }];
    render(<ManualInvoiceDialog studentCards={cards} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: /Jekaterina/ });
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Jekaterina' } });
    expect(screen.getByTestId('manual-invoice-payer')).toHaveTextContent('Arvel pole saaja e-posti');
    // a single word on the card: probably a first name only
    expect(screen.getByTestId('manual-invoice-payer')).toHaveTextContent('Kaardil on ainult üks nimi');
    fireEvent.change(screen.getByLabelText('Kirjeldus'), { target: { value: 'Kursused' } });
    fireEvent.change(screen.getByLabelText('Summa (€)'), { target: { value: '270' } });
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Arvel pole saaja e-posti');
    expect(api.create).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Loo arve' }));
    await waitFor(() => expect(api.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 'j', amount: '270' })));
  });

  it('shows the payer and the e-mail the invoice will carry (parent e-mail, full card name)', async () => {
    const cards = [{ id: 'j', name: 'Jelena Lepikova', subject: 'Eesti keel', parentName: '', parentEmail: 'jelena.lepikova@example.com', email: '' }];
    render(<ManualInvoiceDialog studentCards={cards} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: /Jelena Lepikova/ });
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Jelena Lepikova' } });
    const payer = screen.getByTestId('manual-invoice-payer');
    expect(payer).toHaveTextContent('Maksja: Jelena Lepikova · jelena.lepikova@example.com');
    expect(payer).not.toHaveTextContent('Arvel pole saaja e-posti');
    expect(within(screen.getByLabelText('Arve eelvaade')).getByText('jelena.lepikova@example.com')).toBeInTheDocument();
  });

  it('no warning when the card has no e-mail but a linked parent account (the server uses its e-mail)', async () => {
    const cards = [{ id: 'm', name: 'Mia Kask', subject: 'Eesti keel', linkedParentId: 'p1' }];
    render(<ManualInvoiceDialog studentCards={cards} />);
    fireEvent.click(screen.getByRole('button', { name: /Lisa arve/ }));
    await screen.findByRole('option', { name: /Mia Kask/ });
    fireEvent.change(screen.getByLabelText('Õpilane'), { target: { value: 'Mia Kask' } });
    expect(screen.getByTestId('manual-invoice-payer')).toHaveTextContent('e-post lapsevanema kontolt');
    expect(screen.getByTestId('manual-invoice-payer')).not.toHaveTextContent('Arvel pole saaja e-posti');
  });
});
