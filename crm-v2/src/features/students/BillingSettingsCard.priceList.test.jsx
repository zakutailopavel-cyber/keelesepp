import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import BillingSettingsCard from './BillingSettingsCard.jsx';
import { normalizePriceList } from '../finance/priceList.js';

// Hinnakiri 2027 on the student card (mockup 2). Invented people only.
const LIST = normalizePriceList(null);
const mari = { id: 'mari', name: 'Mari Kask', parentName: 'Lapsevanem Kask', linkedParentId: 'p1', subject: 'Eesti keel', enrollments: [{ subject: 'Eesti keel', level: 'B1' }, { subject: 'Matemaatika', level: '9. klass' }] };
const jaan = { id: 'jaan', name: 'Jaan Kask', linkedParentId: 'p1', subject: 'Eesti keel', level: 'A2' };
const plan2027 = { lessonPriceCents: 3000, lessonMinutes: 60, weeklyLessons: 2, billingMode: 'advance', chargeNoShow: true, priceTerms: 'general', hourlyRateCents: 3000, validFrom: '2099-01-01',
  subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } },
  priceHistory: [{ lessonPriceCents: 2000, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2099-01-01', priceTerms: 'discount', discountReason: 'Kaks last' }] };
// a list that starts in the far future / the past keeps the test independent of today's date
const FUTURE = { ...LIST, validFrom: '2099-01-01' };
const PAST = { ...LIST, validFrom: '2020-01-01' };
const payer = { cards: [jaan], plans: [{ studentId: 'jaan', lessonPriceCents: 2500, lessonMinutes: 60, priceTerms: 'general', validFrom: '2020-01-01' }] };
const save = () => act(async () => { fireEvent.click(screen.getByRole('button', { name: /Salvesta/ })); });

describe('BillingSettingsCard with the price list', () => {
  it('a price that starts with the list: „hinnakirjast”, the payer’s courses and the discount', () => {
    render(<BillingSettingsCard student={mari} plan={{ ...plan2027, validFrom: '2020-01-01', priceHistory: [] }} canEdit onSave={vi.fn()} priceList={PAST} payer={payer} />);
    expect(screen.getByText('hinnakirjast')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Hinnakirjast' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Erihind põhjusega' })).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: /Üldtingimused/ })).toBeNull();
    const note = screen.getByLabelText('Mitme kursuse soodustus');
    expect(note).toHaveTextContent('Mitme kursuse soodustus −20 %');
    expect(note).toHaveTextContent('Maksja: Lapsevanem Kask · 3 kursust');
    const cells = [...note.querySelectorAll('tbody tr')].map((row) => [...row.querySelectorAll('td')].map((cell) => cell.textContent));
    expect(cells).toEqual([['Mari · Eesti keel', '30 € / h', '24 € / h'], ['Mari · Matemaatika', '25 € / h', '20 € / h'], ['Jaan · Eesti keel', '25 € / h', '20 € / h']]);
    expect(document.querySelector('[data-billing-list="Eesti keel"]')).toHaveTextContent('B1 · B2 · 30 € / h');
  });

  it('a plan that starts later is edited from its own start day and says what is billed until then', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    render(<BillingSettingsCard student={mari} plan={plan2027} canEdit onSave={onSave} priceList={FUTURE} payer={payer} />);
    expect(document.querySelector('[data-billing-pending]')).toHaveTextContent('Uus hind kehtib alates 01.01.2099');
    expect(document.querySelector('[data-billing-pending]')).toHaveTextContent('20,00');
    expect(screen.getByLabelText('Kehtib alates')).toHaveValue('2099-01-01');
    expect(screen.getByLabelText('Mitme kursuse soodustus')).toHaveTextContent('alates 01.01.2099');
    await save();
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ priceTerms: 'general', hourlyRateCents: 3000, lessonPrice: '30', validFrom: '2099-01-01', subjectPrices: { Matemaatika: { lessonPrice: '25', lessonMinutes: '60' } } }));
  });

  it('before the list starts the card keeps the old terms and says when the list begins', () => {
    render(<BillingSettingsCard student={jaan} plan={{ lessonPriceCents: 2500, lessonMinutes: 60, weeklyLessons: 1 }} canEdit onSave={vi.fn()} priceList={FUTURE} payer={{ cards: [], plans: [] }} />);
    expect(screen.getByRole('radio', { name: /Üldtingimused · 25 € \/ h/ })).toBeChecked();
    expect(document.querySelector('[data-billing-oldterms]')).toHaveTextContent('Hinnakiri kehtib alates 01.01.2099');
    expect(screen.queryByLabelText('Mitme kursuse soodustus')).toBeNull();
    // moving „Kehtib alates” to the list's first day switches the terms
    fireEvent.change(screen.getByLabelText('Kehtib alates'), { target: { value: '2099-01-01' } });
    expect(screen.getByRole('radio', { name: 'Hinnakirjast' })).toBeChecked();
    expect(document.querySelector('[data-billing-list="Eesti keel"]')).toHaveTextContent('A1 · A2 · 25 € / h');
  });

  it('„Erihind põhjusega”: an own rate, a required reason, no fixed 20 / 15 / 12', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    render(<BillingSettingsCard student={jaan} plan={{ lessonPriceCents: 2500, lessonMinutes: 60, weeklyLessons: 1, priceTerms: 'general', validFrom: '2020-01-01' }} canEdit onSave={onSave} priceList={PAST} payer={{ cards: [], plans: [] }} />);
    fireEvent.click(screen.getByRole('radio', { name: 'Erihind põhjusega' }));
    expect(screen.queryByRole('radio', { name: /^20 € \/ h/ })).toBeNull();
    fireEvent.click(screen.getByRole('radio', { name: 'Muu' }));
    fireEvent.change(screen.getByLabelText('Erihind (€ / h)'), { target: { value: '18' } });
    await save();
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getByText(/Kirjuta erihinna põhjus/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Erihinna põhjus'), { target: { value: 'Töötaja laps' } });
    await save();
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ priceTerms: 'discount', hourlyRateCents: 1800, discountReason: 'Töötaja laps', lessonPrice: '18' }));
  });

  it('a level that changed since the price was saved is pointed out; a missing level stops „Hinnakirjast”', async () => {
    const onSave = vi.fn().mockResolvedValue({});
    const { unmount } = render(<BillingSettingsCard student={{ ...jaan, level: 'B1' }} plan={{ lessonPriceCents: 2500, lessonMinutes: 60, weeklyLessons: 1, priceTerms: 'general', validFrom: '2020-01-01' }} canEdit onSave={onSave} priceList={PAST} payer={{ cards: [], plans: [] }} />);
    expect(document.querySelector('[data-billing-offlist]')).toHaveTextContent('Eesti keel: tase on nüüd B1 · B2 — hinnakirjas 30 € / h, kaardil 25 € / h');
    await save();
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ priceTerms: 'general', hourlyRateCents: 3000, lessonPrice: '30' }));
    unmount();
    onSave.mockClear();
    render(<BillingSettingsCard student={{ ...jaan, level: '' }} plan={{ lessonPriceCents: 2500, lessonMinutes: 60, weeklyLessons: 1, priceTerms: 'general', validFrom: '2020-01-01' }} canEdit onSave={onSave} priceList={PAST} payer={{ cards: [], plans: [] }} />);
    await save();
    expect(onSave).not.toHaveBeenCalled();
    expect(screen.getAllByText(/puudub tase/).length).toBeGreaterThan(0);
  });
});
