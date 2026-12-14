/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import AppShell from '../../components/layout/AppShell.jsx';
import { NewsArticlePage, NewsListPage } from '../../features/announcements/NewsPages.jsx';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Uudised” (owner 2026-12-13) in the real app
// shell with a FAKE parent and a fake announcements service — no sign-in, no Firebase writes. For screenshots:
//   /uudised-lab.html                    the home with the small news window („Loe kohe / Hiljem”)
//   /uudised-lab.html?path=/uudised      the menu item with the blue count + the list
//   /uudised-lab.html?path=/uudised/n1   the article as the parent sees it (opening marks it read in this fake only)
//   /uudised-lab.html?staff=1&path=/uudised/jaanuar-2027   the staff preview
const params = new URLSearchParams(globalThis.location.search);
const path = params.get('path') || '/';
const staff = params.get('staff') === '1';
const user = staff ? { uid: 'demo-admin', displayName: 'Admin', roles: ['admin'] } : { uid: 'demo-parent', displayName: 'Mari Tamm', roles: ['parent'] };
const item = {
  announcement: {
    id: 'n1', title: 'Muudatused 2027. aastal · Изменения в 2027 году',
    body: 'Uued hinnad alates 1. jaanuarist, soodustus mitme kursuse eest, maksmine ja puudumised, uus õpetaja ja rühmad.\nНовые цены с 1 января, скидка за несколько курсов, оплата и пропуски, новый преподаватель и группы.',
    responseType: 'read', articleId: 'jaanuar-2027', question: { mode: 'text', options: [], allowOther: false }, allowChange: false,
    activeFrom: '2026-12-13', activeTo: '', publishedAt: '2026-12-13T08:00:00.000Z',
  },
  target: { key: 'p_demo-parent', kind: 'parent', studentId: '', studentName: 'Jaan Kask' },
  response: null,
};
const announcements = { mine: async () => ({ pending: [item], past: [] }), respond: async () => ({ ok: true }) };
const missingData = { mine: async () => ({ items: [] }), get: async () => ({ items: [] }) };
const Home = () => (
  <div className="page-content" style={{ display: 'grid', gap: 12, maxWidth: 640 }}>
    {[['Järgmine tund', 'E 15.12 · 16:00 · Eesti keel'], ['Harjuta täna', '10 minutit'], ['Kodutöö', '1 leht ootab']].map(([title, text]) => (
      <div key={title} className="card" style={{ padding: 18 }}><strong>{title}</strong><p style={{ margin: '4px 0 0' }}>{text}</p></div>
    ))}
  </div>
);

createRoot(globalThis.document.getElementById('root')).render(
  <AuthContext.Provider value={{ user, signOut: () => {} }}>
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={<AppShell announcements={announcements} missingData={missingData} approvals={{}} messages={{}} unmarked={{}} cashPending={{}} ownCard={{}} />}>
          <Route path="uudised" element={<NewsListPage />} />
          <Route path="uudised/:id" element={<NewsArticlePage />} />
          <Route path="*" element={<Home />} />
        </Route>
      </Routes>
    </MemoryRouter>
  </AuthContext.Provider>,
);
