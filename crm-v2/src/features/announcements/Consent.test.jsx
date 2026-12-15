import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import AppShell from '../../components/layout/AppShell.jsx';
import { NewsArticlePage, NewsListPage } from './NewsPages.jsx';
import { answerText, emptyForm, formOf } from './announcementModel.js';

// „Tingimused 2027” (owner 2026-12-15): the payer agrees to the new terms at the end of the news item
const parent = { uid: 'par1', displayName: 'Mari Tamm', roles: ['parent'] };
const item = (consent, response = null) => ({
  announcement: { id: 'n1', title: 'Muudatused 2027', body: 'Uued tingimused.', responseType: 'read', articleId: 'jaanuar-2027', consent: true, question: { mode: 'text', options: [], allowOther: false }, allowChange: false, activeFrom: '2026-12-15', activeTo: '2026-12-31', publishedAt: '2026-12-15T08:00:00.000Z' },
  target: { key: 'p_par1', kind: 'parent', studentId: '', studentName: 'Jaan', consent },
  response,
});
const serviceWith = (pending) => ({ mine: vi.fn().mockResolvedValue({ pending, past: [] }), respond: vi.fn().mockResolvedValue({ ok: true }) });

function shell(service, path = '/') {
  return render(
    <AuthContext.Provider value={{ user: parent, signOut: vi.fn() }}>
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

beforeEach(() => { globalThis.sessionStorage.clear(); globalThis.localStorage.setItem('keelesepp.news.lang', 'ru'); });

describe('„Tingimused 2027”', () => {
  it('the window asks the payer to read and agree', async () => {
    shell(serviceWith([item(true)]));
    const dialog = await screen.findByRole('dialog', { name: 'Muudatused 2027' });
    expect(within(dialog).getByRole('button', { name: /Loe ja nõustu/ })).toBeInTheDocument();
  });

  it('opening the article does not count as read; „Согласен” needs the tick, then it is stored', async () => {
    const service = serviceWith([item(true)]);
    shell(service, '/uudised/n1');
    const agree = await screen.findByRole('button', { name: 'Согласен(на)' }, { timeout: 4000 });
    expect(service.respond).not.toHaveBeenCalled();
    expect(agree).toBeDisabled();
    fireEvent.click(screen.getByRole('checkbox', { name: /прочитал/ }));
    await act(async () => { fireEvent.click(agree); });
    expect(service.respond).toHaveBeenCalledWith({ announcementId: 'n1', targetKey: 'p_par1', answer: { consent: 'agree', confirmed: true } });
    expect(await screen.findByText(/Вы согласились/)).toBeInTheDocument();
  });

  it('a question goes to the administrator and „Согласен” stays possible', async () => {
    const service = serviceWith([item(true)]);
    shell(service, '/uudised/n1');
    fireEvent.click(await screen.findByRole('button', { name: 'У меня вопрос' }, { timeout: 4000 }));
    fireEvent.change(screen.getByRole('textbox', { name: /Ваш вопрос/ }), { target: { value: 'Скидка на брата?' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Отправить вопрос' })); });
    expect(service.respond).toHaveBeenCalledWith({ announcementId: 'n1', targetKey: 'p_par1', answer: { consent: 'question', text: 'Скидка на брата?' } });
    expect(await screen.findByText(/Ваш вопрос отправлен/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Согласен(на)' })).toBeInTheDocument();
  });

  it('a child (not the payer) reads as before: no agreement box, opening marks it read', async () => {
    const service = serviceWith([item(false)]);
    shell(service, '/uudised/n1');
    await waitFor(() => expect(service.respond).toHaveBeenCalledWith({ announcementId: 'n1', targetKey: 'p_par1', answer: {} }));
    expect(screen.queryByRole('button', { name: 'Согласен(на)' })).toBeNull();
    expect(screen.queryByText('Согласны ли вы с новыми условиями?')).toBeNull();
  });

  it('the form keeps the consent flag; the answers read as text', () => {
    expect(emptyForm('2026-12-15').consent).toBe(false);
    expect(formOf({ ...emptyForm('2026-12-15'), subjects: [], levels: [], studentIds: [], articleId: 'jaanuar-2027', consent: true, question: { mode: 'text', options: [] } }).consent).toBe(true);
    expect(answerText('read', { answered: true, answer: { consent: 'agree' } })).toBe('Nõustus');
    expect(answerText('read', { answered: true, answer: { consent: 'question', text: 'Hind?' } })).toBe('Küsimus: Hind?');
  });
});
