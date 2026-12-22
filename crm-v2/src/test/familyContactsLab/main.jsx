import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import '../../styles/index.css';
import FamilyContactsPage from '../../features/family-contacts/FamilyContactsPage.jsx';
import FamilyContactsHomeCard from '../../features/family-contacts/FamilyContactsHomeCard.jsx';

// A page outside the app (vite dev only, not in the production build): „Puuduvad andmed” on FICTIONAL families, no
// sign-in, no Firebase. /puuduvad-andmed-lab.html (page) · ?v=home (the admin home card)
const s = (id, name, grade, teacher, extra = {}) => ({ id, name, grade, teacher, active: true, ...extra });
const students = [
  s('s1', 'Sofia Kask', '7. klass', 'Mari Tamm', { phone: '+372 5123 4567' }),
  s('s2', 'Artjom Lepp', '9. klass', 'Mari Tamm', { parentName: 'Irina Lepp', parentPhone: '+372 5234 8811' }),
  s('s3', 'Lisandra Mägi', '5. klass', 'Mari Tamm', { parentName: 'Kertu Mägi', linkedParentId: 'p3' }),
  s('s4', 'Daniel Vaher', '8. klass', 'Mari Tamm', { parentName: 'Olga Vaher', parentPhone: '+372 5345 2290' }),
  s('s5', 'Polina Rebane', '6. klass', 'Jaan Sepp', { parentName: 'Natalja Rebane', parentPhone: '+372 5456 7032', linkedParentId: 'p5' }),
  s('s6', 'Mark Ilves', 'Täiskasvanu', 'Jaan Sepp', { phone: '+372 5567 1144', linkedUserId: 'u6' }),
  s('s7', 'Eva Saar', '4. klass', 'Jaan Sepp', { parentName: 'Mihkel Saar' }),
  s('s8', 'Karl Põder', '10. klass', 'Anna Kuusk', {}),
  s('s9', 'Maria Org', 'Eelkool', 'Anna Kuusk', { parentName: 'Liis Org', parentPhone: '+372 5678 9012', parentEmail: 'liis@pere.example', linkedParentId: 'p9' }),
  s('s10', 'Timur Kallas', '11. klass', 'Anna Kuusk', { parentName: 'Svetlana Kallas', parentPhone: '+372 5789 0123', parentEmail: 'sveta@pere.example' }),
];
const log = [
  { studentId: 's2', kind: 'sent', template: 'email', language: 'ru', at: '2026-12-21T09:00:00.000Z' },
  { studentId: 's5', kind: 'sent', template: 'email', language: 'ru', at: '2026-12-20T09:00:00.000Z' },
  { studentId: 's4', kind: 'answered', at: '2026-12-18T09:00:00.000Z' },
];
const services = {
  students: { list: async () => ({ items: students }) },
  contacts: {
    ehisAll: async () => ({ s9: { isikukood: '50001010006' }, s5: { noIsikukood: true } }),
    log: async () => log,
    mark: async (input) => ({ id: String(Math.random()), ...input, at: new Date().toISOString() }),
  },
};
const v = new globalThis.URLSearchParams(globalThis.location.search).get('v');
createRoot(document.getElementById('root')).render(
  <MemoryRouter>
    <AuthContext.Provider value={{ user: { uid: 'lab', displayName: 'Aleksei Admin', roles: ['admin'] } }}>
      <div style={{ padding: v === 'home' ? 20 : 'clamp(12px, 3vw, 28px)', background: 'var(--app-bg)', minHeight: '100vh', maxWidth: v === 'home' ? 480 : 'none' }}>
        {v === 'home' ? <FamilyContactsHomeCard students={students} service={services.contacts} />
          : <FamilyContactsPage services={services} now={() => Date.parse('2026-12-22T12:00:00.000Z')} />}
      </div>
    </AuthContext.Provider>
  </MemoryRouter>,
);
