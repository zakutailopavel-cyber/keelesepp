import { act, fireEvent, render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import PriceListSettings from './PriceListSettings.jsx';
import { DEFAULT_PRICE_LIST } from './priceList.js';

const apiOf = (result = { priceList: null, saved: false }) => ({ priceList: vi.fn().mockResolvedValue(result), savePriceList: vi.fn().mockResolvedValue({}) });
const open = async (api) => { await act(async () => { render(<PriceListSettings api={api} />); }); };

describe('Seaded → Hinnakiri', () => {
  it('shows the owner’s decided rates when nothing is stored yet', async () => {
    await open(apiOf());
    expect(screen.getByRole('heading', { name: 'Hinnakiri' })).toBeInTheDocument();
    expect(screen.getByLabelText('A1 · A2, € / 60 min')).toHaveValue('25,00');
    expect(screen.getByLabelText('B1 · B2, € / 60 min')).toHaveValue('30,00');
    expect(screen.getByLabelText('C1, € / 60 min')).toHaveValue('35,00');
    expect(screen.getByLabelText('Emakeel, € / 60 min')).toHaveValue('35,00');
    expect(screen.getByLabelText('Soodustus, 2 kursust (%)')).toHaveValue('10');
    expect(screen.getByLabelText('Soodustus, 3 ja rohkem kursust (%)')).toHaveValue('20');
    expect(screen.getByLabelText('Kehtib alates')).toHaveValue('2027-01-01');
    expect(screen.getByText(/20 \/ 15 \/ 12 € \/ h lõpevad/)).toBeInTheDocument();
  });

  it('saves whole cents and whole percents; a wrong value is refused before the server', async () => {
    const api = apiOf();
    await open(api);
    fireEvent.change(screen.getByLabelText('C1, € / 60 min'), { target: { value: '0' } });
    fireEvent.change(screen.getByLabelText('Soodustus, 2 kursust (%)'), { target: { value: '12,5' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvesta hinnakiri' })); });
    expect(api.savePriceList).not.toHaveBeenCalled();
    expect(screen.getByText(/C1: sisesta tunnihind/)).toBeInTheDocument();
    expect(screen.getByText(/2 kursust: sisesta soodustus/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('C1, € / 60 min'), { target: { value: '36,50' } });
    fireEvent.change(screen.getByLabelText('Soodustus, 2 kursust (%)'), { target: { value: '15' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvesta hinnakiri' })); });
    expect(api.savePriceList).toHaveBeenCalledWith({ validFrom: '2027-01-01', rates: { ...DEFAULT_PRICE_LIST.rates, c1: 3650 }, multiCourse: { two: 15, threePlus: 20 } });
  });

  it('a list that cannot be read falls back to the decided values and says so', async () => {
    await open({ priceList: vi.fn().mockRejectedValue(new Error('Võrguviga')), savePriceList: vi.fn() });
    expect(screen.getByRole('alert')).toHaveTextContent('Võrguviga');
    expect(screen.getByLabelText('B1 · B2, € / 60 min')).toHaveValue('30,00');
  });
});
