import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import FamilyContactsPage from './FamilyContactsPage.jsx';
import FamilyContactsHomeCard from './FamilyContactsHomeCard.jsx';

// made-up families (no real people)
const students = [
  { id: 's1', name: 'Sofia Kask', grade: '7. klass', teacher: 'Mari Tamm', phone: '+372 5123 4567', active: true },
  { id: 's2', name: 'Artjom Lepp', grade: '9. klass', teacher: 'Mari Tamm', parentName: 'Irina Lepp', parentPhone: '+372 5234 8811', active: true },
  { id: 's3', name: 'Eva Saar', grade: '4. klass', teacher: 'Jaan Sepp', parentName: 'Mihkel Saar', active: true },
  { id: 's4', name: 'Mark Ilves', grade: 'Täiskasvanu', teacher: 'Jaan Sepp', phone: '+372 5567 1144', linkedUserId: 'u4', active: true },
  { id: 's5', name: 'Valmis Laps', grade: '5. klass', teacher: 'Jaan Sepp', parentName: 'Ema Valmis', parentPhone: '5000 0000', parentEmail: 'ema@pere.ee', linkedParentId: 'p5', active: true },
];
const admin = { uid: 'a1', displayName: 'Aleksei Admin', roles: ['admin'] };

function services(log = []) {
  return {
    students: { list: vi.fn(async () => ({ items: students })) },
    contacts: {
      ehisAll: vi.fn(async () => ({ s5: { isikukood: '50001010006' } })),
      log: vi.fn(async () => log),
      mark: vi.fn(async (input, user) => ({ id: 'e1', ...input, at: '2026-12-22T10:00:00.000Z', byUid: user.uid })),
    },
  };
}
const renderPage = (svc) => render(<MemoryRouter><AuthContext.Provider value={{ user: admin }}><FamilyContactsPage services={svc} now={() => Date.parse('2026-12-22T12:00:00.000Z')} /></AuthContext.Provider></MemoryRouter>);

describe('Puuduvad andmed page', () => {
  it('shows the counters, groups by teacher and lists what is missing', async () => {
    renderPage(services());
    expect(await screen.findByText('Sofia Kask')).toBeInTheDocument();
    const kpis = screen.getByRole('region', { name: 'Mis puudub' });
    // e-mail: s1 s2 s3 (children without a parent e-mail) + s4 (adult without own) = 4
    expect(within(kpis).getByRole('button', { name: /4\s*ilma e-postita/ })).toHaveAttribute('aria-pressed', 'true');
    expect(within(kpis).getByRole('button', { name: /4\s*EHIS andmed puudu/ })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Mari Tamm' })).toHaveTextContent('2 õpilast · 2 saatmata');
    expect(screen.getByText('? telefon õpilase väljal')).toBeInTheDocument();
    expect(screen.getByText('? täiskasvanu — vanemat pole vaja')).toBeInTheDocument();
    expect(screen.queryByText('Valmis Laps')).not.toBeInTheDocument();
    expect(screen.queryByText(/Saada õpetajale nimekiri/)).not.toBeInTheDocument();
  });

  it('opens WhatsApp with the template text and disables the button without a phone', async () => {
    renderPage(services());
    const row = (await screen.findByText('Artjom Lepp')).closest('article');
    const link = within(row).getByRole('link', { name: /WhatsApp/ });
    expect(link).toHaveAttribute('target', '_blank');
    expect(link.getAttribute('href')).toMatch(/^https:\/\/wa\.me\/37252348811\?text=/);
    expect(decodeURIComponent(link.getAttribute('href').split('text=')[1])).toMatch(/^Здравствуйте, Irina! .*ученик: Artjom.* — Aleksei, KeeleSepp$/);
    const eva = screen.getByText('Eva Saar').closest('article');
    expect(within(eva).getByRole('button', { name: 'Telefon puudub' })).toBeDisabled();
    // the template and the language change the text
    fireEvent.click(screen.getByRole('button', { name: 'Uued tingimused 2027' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Keel' })).getByRole('button', { name: 'EE' }));
    expect(decodeURIComponent(within(row).getByRole('link', { name: /WhatsApp/ }).getAttribute('href'))).toContain('https://www.epkoolitus.ee/info/2027-r8t4.html');
    fireEvent.click(within(row).getByRole('button', { name: /Artjom Lepp/ }));
    expect(screen.getByTestId('fc-preview')).toHaveTextContent('Tere, Irina! Kirjutab keelekool KeeleSepp');
  });

  it('„Märgi saadetuks” writes a log entry; the row moves to „Ootab vastust”', async () => {
    const svc = services();
    renderPage(svc);
    const row = (await screen.findByText('Sofia Kask')).closest('article');
    fireEvent.click(within(row).getByRole('button', { name: 'Märgi saadetuks' }));
    await waitFor(() => expect(svc.contacts.mark).toHaveBeenCalledWith({ studentId: 's1', kind: 'sent', template: 'email', language: 'ru' }, admin));
    await waitFor(() => expect(screen.queryByText('Sofia Kask')).not.toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Ootab vastust 1' }));
    const moved = screen.getByText('Sofia Kask').closest('article');
    expect(moved).toHaveTextContent('Saadetud 22.12 · RU');
    expect(within(moved).getByRole('button', { name: 'Uuesti' })).toBeInTheDocument();
    fireEvent.click(within(moved).getByRole('button', { name: 'Vastas' }));
    await waitFor(() => expect(svc.contacts.mark).toHaveBeenLastCalledWith(expect.objectContaining({ studentId: 's1', kind: 'answered' }), admin));
  });

  it('a counter filters by kind and picks the matching template', async () => {
    renderPage(services());
    await screen.findByText('Sofia Kask');
    fireEvent.click(screen.getByRole('button', { name: /EHIS andmed puudu/ }));
    expect(screen.getByRole('button', { name: 'EHIS: isikukood ✓' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /ilma vanema nimeta/ }));
    expect(screen.getByText('Sofia Kask')).toBeInTheDocument();
    expect(screen.queryByText('Artjom Lepp')).not.toBeInTheDocument();
  });
});

describe('admin home card', () => {
  it('counts the families without any contact and links to the page', async () => {
    const service = { log: vi.fn(async () => [{ studentId: 's2', kind: 'sent', at: '2026-12-21T10:00:00.000Z' }]) };
    render(<MemoryRouter><FamilyContactsHomeCard students={students} service={service} /></MemoryRouter>);
    expect(screen.getByText('5 õpilast')).toBeInTheDocument();
    expect(screen.getByText('pere ilma kontaktita').parentElement).toHaveTextContent('1 pere ilma kontaktita');
    expect(screen.getByText('Eva Saar · 4. klass')).toBeInTheDocument();
    expect(await screen.findByText('1 ootab vastust')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ava Puuduvad andmed →' })).toHaveAttribute('href', '/puuduvad-andmed');
  });
});
