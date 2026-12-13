import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import PriceTransitionPanel, { PriceTransitionSection } from './PriceTransitionPanel.jsx';
import { DEFAULT_PRICE_LIST } from './priceList.js';

// invented cards only
const card = (id, name, extra = {}) => ({ id, name, subject: 'Eesti keel', active: true, parentEmail: `${id}@example.com`, ...extra });
const plan = (id, hourly, extra = {}) => ({ id, studentId: id, studentName: id, lessonPriceCents: hourly, lessonMinutes: 60, weeklyLessons: 2, priceTerms: 'general', hourlyRateCents: hourly, discountReason: '', validFrom: '2026-09-01', priceHistory: [], updatedAt: '2026-12-01T10:00:00.000Z', ...extra });
const students = [
  card('a', 'Õpilane A', { level: 'B1' }),
  card('b', 'Õpilane B', { linkedParentId: 'p1', enrollments: [{ subject: 'Eesti keel', level: 'A2', active: true }, { subject: 'Matemaatika', level: '9. klass', active: true }] }),
  card('c', 'Õpilane C', { level: 'C1' }),
  card('d', 'Õpilane D'),
  card('e', 'Õpilane E', { level: 'B2' }),
];
const plans = [
  plan('a', 2500),
  plan('b', 2000, { priceTerms: 'discount', discountReason: 'Kaks kursust' }),
  plan('c', 1500, { priceTerms: 'discount', discountReason: 'Vana kokkulepe' }),
  plan('d', 2500),
  plan('e', 1800, { priceTerms: 'discount', discountReason: 'Kooli kulul' }),
];
const admin = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
const setup = (props = {}) => {
  const service = { apply: vi.fn(async ({ rows }) => rows.map((row) => ({ studentId: row.studentId, studentName: row.studentName, status: 'applied', message: 'rakendatud' }))) };
  const download = vi.fn();
  render(<PriceTransitionPanel students={students} plans={plans} priceList={DEFAULT_PRICE_LIST} user={admin} service={service} download={download} {...props} />);
  return { service, download };
};
const rowOf = (name) => screen.getByRole('rowheader', { name: new RegExp(name) }).closest('tr');

it('shows every card with its price now, from 1.01 and the chips of the mockup', () => {
  setup();
  expect(screen.getByRole('heading', { name: 'Uued hinnad 1. jaanuarist' })).toBeInTheDocument();
  expect(screen.getByText('õpilast').previousSibling).toHaveTextContent('5');
  expect(screen.getByText('vajab otsust').previousSibling).toHaveTextContent('2');
  expect(rowOf('Õpilane A · B1')).toHaveTextContent('25 €30 €hinnakiri');
  expect(rowOf('Õpilane B · A2 \\+ matem.')).toHaveTextContent('20 €soodus22,50 €hinnakiri−10 %');
  expect(rowOf('Õpilane C · C1')).toHaveTextContent('15 €soodus35 €hinnakiri+20 € · vaata üle');
  expect(rowOf('Õpilane D · tase puudu')).toHaveTextContent('25 €?lisa tase');
  expect(rowOf('Õpilane E · B2')).toHaveTextContent('18 €erihind—Erihind jääb');
  expect(screen.getByText(/Detsembri tunnid jäävad vana hinnaga\./)).toBeInTheDocument();
});

it('a big jump is unticked from the start; blocked and „Erihind” rows have no box', () => {
  setup();
  expect(screen.getByRole('checkbox', { name: 'Rakenda: Õpilane A' })).toBeChecked();
  expect(screen.getByRole('checkbox', { name: 'Rakenda: Õpilane C' })).not.toBeChecked();
  expect(screen.queryByRole('checkbox', { name: 'Rakenda: Õpilane D' })).toBeNull();
  expect(screen.queryByRole('checkbox', { name: 'Rakenda: Õpilane E' })).toBeNull();
});

it('applies only after the Excel backup and a confirm that says how many plans are written', async () => {
  const { service, download } = setup();
  fireEvent.click(screen.getByRole('checkbox', { name: 'Rakenda: Õpilane C' }));
  fireEvent.click(screen.getByRole('button', { name: 'Rakenda alates 1.01.2027' }));
  const confirm = screen.getByRole('group', { name: 'Kinnita rakendamine' });
  expect(confirm).toHaveTextContent('Kirjutatakse 3 plaani');
  expect(confirm).toHaveTextContent('Tee enne varukoopia: laadi Excel alla.');
  const go = within(confirm).getByRole('button', { name: 'Kinnita ja rakenda (3)' });
  expect(go).toBeDisabled();
  expect(service.apply).not.toHaveBeenCalled();

  fireEvent.click(within(confirm).getByRole('button', { name: 'Laadi Excel' }));
  expect(download).toHaveBeenCalledWith(expect.stringContaining('<Worksheet ss:Name="Varukoopia">'), 'hinnad-uleminek-2027-01-01.xls');
  expect(go).toBeEnabled();
  fireEvent.click(go);
  await waitFor(() => expect(screen.getByText('Rakendatud 3 / 3')).toBeInTheDocument());
  const [{ rows, priceList }, user] = service.apply.mock.calls[0];
  expect(rows.map((row) => row.studentId)).toEqual(['a', 'b', 'c']);
  expect(priceList.validFrom).toBe('2027-01-01');
  expect(user).toBe(admin);
});

it('a non-admin can look and download, never apply', () => {
  setup({ user: { uid: 'f', roles: ['finance'] } });
  expect(screen.getByRole('button', { name: 'Rakenda alates 1.01.2027' })).toBeDisabled();
  expect(screen.getByRole('button', { name: 'Laadi Excel' })).toBeEnabled();
});

it('the section loads the cards, the plans and the price list and reads the plans again after applying', async () => {
  const repository = { students: vi.fn(async () => students), plans: vi.fn(async () => plans), priceList: vi.fn(async () => null) };
  const service = { apply: vi.fn(async () => []) };
  render(<AuthContext.Provider value={{ user: admin }}><PriceTransitionSection repository={repository} service={service} download={vi.fn()} /></AuthContext.Provider>);
  expect(await screen.findByRole('heading', { name: 'Uued hinnad 1. jaanuarist' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Laadi Excel' }));
  fireEvent.click(screen.getByRole('button', { name: 'Rakenda alates 1.01.2027' }));
  fireEvent.click(screen.getByRole('button', { name: /Kinnita ja rakenda/ }));
  await waitFor(() => expect(repository.plans).toHaveBeenCalledTimes(2));
});
