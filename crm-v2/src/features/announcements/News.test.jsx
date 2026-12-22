import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import AppShell from '../../components/layout/AppShell.jsx';
import AnnouncementGate from './AnnouncementGate.jsx';
import { NewsArticlePage, NewsListPage } from './NewsPages.jsx';
import { emptyForm, formErrors, formOf, typeOf } from './announcementModel.js';
import { articleOf } from './articles/index.js';
import { discountFor, familyTotal } from './articles/familyDiscount.js';
import Jaanuar2027 from './articles/jaanuar2027.jsx';

// „Uudised” (owner 2026-12-13): a news item = a „Loetud” announcement with an article; never a full-screen stop
const parent = { uid: 'par1', displayName: 'Mari Tamm', roles: ['parent'] };
const news = (id, title, extra = {}, response = null) => ({
  announcement: { id, title, body: 'Uued hinnad alates 1. jaanuarist.\nНовые цены с 1 января.', responseType: 'read', articleId: 'jaanuar-2027', question: { mode: 'text', options: [], allowOther: false }, allowChange: false, activeFrom: '2026-12-13', activeTo: '', publishedAt: '2026-12-13T08:00:00.000Z', ...extra },
  target: { key: 'p_par1', kind: 'parent', studentId: '', studentName: 'Jaan Kask' },
  response,
});
const notice = { ...news('t1', 'Tavaline teade', { articleId: '' }), target: { key: 'p_par1', kind: 'parent', studentId: '', studentName: 'Jaan Kask' } };
const serviceWith = (pending, past = []) => ({ mine: vi.fn().mockResolvedValue({ pending, past }), respond: vi.fn().mockResolvedValue({ ok: true }) });

function shell(service, { user = parent, path = '/' } = {}) {
  return render(
    <AuthContext.Provider value={{ user, signOut: vi.fn() }}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="*" element={<AppShell announcements={service} approvals={{}} messages={{}} missingData={{ mine: vi.fn().mockResolvedValue({ items: [] }) }} />}>
            <Route path="uudised" element={<NewsListPage />} />
            <Route path="uudised/:id" element={<NewsArticlePage />} />
            <Route path="*" element={<p>Avaleht</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

beforeEach(() => { globalThis.sessionStorage.clear(); globalThis.localStorage.clear(); });

describe('„Uudised”', () => {
  it('a news item does not block: the home opens with a small window „Loe kohe / Hiljem”', async () => {
    shell(serviceWith([news('n1', 'Muudatused 2027. aastal')]));
    expect(await screen.findByText('Avaleht')).toBeInTheDocument();
    const dialog = await screen.findByRole('dialog', { name: 'Muudatused 2027. aastal' });
    expect(dialog).toHaveAttribute('aria-modal', 'false');
    expect(within(dialog).getByRole('button', { name: /Loe kohe/ })).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /Hiljem/ })).toBeInTheDocument();
  });

  it('an ordinary announcement still stops first; the news window comes after it', async () => {
    const service = serviceWith([notice, news('n1', 'Muudatused 2027. aastal')]);
    shell(service);
    expect(await screen.findByRole('heading', { name: 'Tavaline teade' })).toBeInTheDocument();
    expect(screen.queryByText('Avaleht')).toBeNull();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Sain aru/ })); });
    expect(await screen.findByRole('dialog', { name: 'Muudatused 2027. aastal' })).toBeInTheDocument();
  });

  it('„Hiljem” hides the window for this login; logging out brings it back next time', async () => {
    const service = serviceWith([news('n1', 'Muudatused 2027. aastal')]);
    const first = shell(service);
    fireEvent.click(await screen.findByRole('button', { name: /Hiljem/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(service.respond).not.toHaveBeenCalled();
    first.unmount(); // logging out unmounts the shell
    shell(service);
    expect(await screen.findByRole('dialog', { name: 'Muudatused 2027. aastal' })).toBeInTheDocument();
  });

  it('„Hiljem” survives a page reload in the same login', async () => {
    globalThis.sessionStorage.setItem('keelesepp.news.later.par1', '1');
    shell(serviceWith([news('n1', 'Muudatused 2027. aastal')]));
    expect(await screen.findByText('Avaleht')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('link', { name: /Uudised/ })).toBeInTheDocument());
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('„Loe kohe” opens the article and opening it marks it read (the same „Loetud” answer)', async () => {
    const service = serviceWith([news('n1', 'Muudatused 2027. aastal')]);
    shell(service);
    const read = await screen.findByRole('button', { name: /Loe kohe/ });
    await act(async () => { fireEvent.click(read); });
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    await waitFor(() => expect(service.respond).toHaveBeenCalledWith({ announcementId: 'n1', targetKey: 'p_par1', answer: {} }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(await screen.findByRole('button', { name: /Loetud|Прочитано/ })).toBeDisabled();
  });

  it('menu: „Uudised” right above „Seaded” with the unread count; the list shows every news item', async () => {
    const service = serviceWith([news('n2', 'Uus uudis', { activeFrom: '2026-12-14' })], [news('n1', 'Vana uudis', {}, { answeredAt: '2026-12-13T10:00:00.000Z' })]);
    shell(service, { path: '/uudised' });
    const link = await screen.findByRole('link', { name: /Uudised/ });
    expect(within(link).getByLabelText('1 lugemata uudist')).toHaveTextContent('1');
    const footerLinks = within(link.closest('.sidebar-footer')).getAllByRole('link').map((item) => item.textContent);
    expect(footerLinks.indexOf('Seaded')).toBe(footerLinks.findIndex((text) => text.startsWith('Uudised')) + 1);
    const rows = await screen.findAllByRole('link', { name: /uudis/i });
    expect(rows.map((row) => row.textContent).filter((text) => /Uus uudis|Vana uudis/.test(text))).toHaveLength(2);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('a learner cannot open a news item that was not sent to them', async () => {
    shell(serviceWith([news('n1', 'Muudatused 2027. aastal')]), { path: '/uudised/jaanuar-2027' });
    expect(await screen.findByText(/Uudist ei leitud/)).toBeInTheDocument();
  });

  it('staff see the article as a preview by its id, without marking anything', async () => {
    const service = serviceWith([]);
    shell(service, { user: { uid: 'adm', displayName: 'Admin', roles: ['admin'] }, path: '/uudised/jaanuar-2027' });
    expect(await screen.findByText(/^(Eelvaade töötajale|Предпросмотр для сотрудников)/)).toBeInTheDocument();
    expect(service.mine).not.toHaveBeenCalled();
    expect(service.respond).not.toHaveBeenCalled();
    expect(screen.queryByRole('link', { name: /^Uudised\b.*lugemata/ })).toBeNull();
  });
});

describe('„Mis muutub jaanuarist 2027”', () => {
  it('family discount: 2 courses −10 %, 3+ −20 %, 4 lessons a month each', () => {
    expect([1, 2, 3, 4].map(discountFor)).toEqual([0, 10, 20, 20]);
    expect(familyTotal([{ on: true, price: 30 }, { on: true, price: 25 }, { on: false, price: 25 }])).toEqual({ count: 2, full: 220, discount: 10, total: 198, saved: 22 });
    expect(familyTotal([{ on: true, price: 30 }, { on: true, price: 25 }, { on: true, price: 35 }]).total).toBe(288);
    expect(familyTotal([{ on: true, price: 25 }]).discount).toBe(0);
  });

  it('both languages, an interactive calculator, and no pay-per-lesson cash option', () => {
    const { rerender, container } = render(<Jaanuar2027 lang="ru" read={{ available: true }} onRead={vi.fn()} />);
    expect(screen.getByText(/Новые цены за 60 минут/)).toBeInTheDocument();
    expect(screen.getByText('198 €')).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Курс 3'));
    expect(screen.getByText('256 €')).toBeInTheDocument(); // (30 + 25 + 25) × 4 − 20 %
    fireEvent.click(screen.getByRole('button', { name: /Не предупредили или поздно/ }));
    expect(screen.getByText(/В следующий раз предупредите за 24 часа/)).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/наличн|оплат[а-я]* после каждого урока|sularaha/i);
    expect(container.textContent).toMatch(/до 10-го числа/);
    rerender(<Jaanuar2027 lang="et" read={{ available: true }} onRead={vi.fn()} />);
    expect(screen.getByText(/Uued hinnad 60 minuti eest/)).toBeInTheDocument();
    expect(container.textContent).toMatch(/maksetähtaeg on kuu 10\. kuupäev/);
    expect(container.textContent).not.toMatch(/sularaha|наличн/i);
    expect(container.querySelector('a[href^="tel:"]')).not.toBeNull();
  });

  it('the article registry and the admin form: a news item needs an article and is stored as „Loetud”', () => {
    expect(articleOf('jaanuar-2027').title.et).toBe('Mis muutub jaanuarist 2027');
    expect(articleOf('constructor')).toBeNull();
    const form = { ...emptyForm('2026-12-13'), title: 'Muudatused 2027. aastal', body: 'Lühike tekst', responseType: 'news' };
    expect(formErrors(form).articleId).toBeTruthy();
    expect(formErrors({ ...form, articleId: 'jaanuar-2027' })).toEqual({});
    const stored = { ...form, responseType: 'read', articleId: 'jaanuar-2027', subjects: [], levels: [], studentIds: [], question: { mode: 'text', options: [], allowOther: false }, allowChange: false };
    expect(typeOf(stored)).toBe('news');
    expect(formOf(stored)).toMatchObject({ responseType: 'news', articleId: 'jaanuar-2027' });
  });
});
