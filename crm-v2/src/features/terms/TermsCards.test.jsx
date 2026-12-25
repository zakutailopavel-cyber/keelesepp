import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TermsAcceptanceCard from './TermsAcceptanceCard.jsx';
import TermsEmailCard from './TermsEmailCard.jsx';
import { CURRENT_TERMS_VERSION, missingSince } from './termsVersions.js';

const rows = [
  { uid: 'p1', name: 'Näidisvanem', email: 'vanem@naide.test', role: 'parent', version: '2025-08-10', current: false, derived: false,
    history: [{ version: '2025-08-10', at: '2026-11-04T16:42:00.000Z', source: 'registration', label: 'registreerimine', announcementTitle: '', email: '' }] },
  { uid: 's1', name: 'Näidisõpilane', email: '', role: 'student', version: CURRENT_TERMS_VERSION, current: true, derived: false,
    history: [{ version: CURRENT_TERMS_VERSION, at: '2026-12-27T17:30:00.000Z', source: 'announcement', label: '„Nõustun” teates', announcementTitle: 'Tingimused 2027', email: 'sent' }] },
];

describe('TermsAcceptanceCard', () => {
  it('shows each account, its version and what an old version lacks', async () => {
    const service = { status: vi.fn().mockResolvedValue({ current: CURRENT_TERMS_VERSION, rows }) };
    render(<TermsAcceptanceCard studentId="card-1" service={service} />);
    expect(await screen.findByText('Lapsevanem · Näidisvanem')).toBeInTheDocument();
    expect(service.status).toHaveBeenCalledWith({ studentId: 'card-1' });
    expect(screen.getByText('vana versioon')).toBeInTheDocument();
    expect(screen.getByText('kehtiv versioon')).toBeInTheDocument();
    expect(screen.getByText('04.11.2026 18:42')).toBeInTheDocument();
    expect(screen.getByText(/Hiljem lisatut see konto veel kinnitanud ei ole: 22\.12\.2026: Lisati 24 tunni reegel/)).toBeInTheDocument();
    expect(document.querySelectorAll('.terms-card__hist li')[1].textContent).toMatch(/„Nõustun” teates „Tingimused 2027” · .+ · kinnitus saadetud e-postile/);
  });

  it('a parent account by uid; errors are shown', async () => {
    const service = { status: vi.fn().mockRejectedValue(new Error('Keelatud')) };
    render(<TermsAcceptanceCard uid="p1" service={service} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Keelatud');
    expect(service.status).toHaveBeenCalledWith({ uid: 'p1' });
    expect(screen.getByRole('heading', { level: 3, name: 'Kasutustingimused' })).toBeInTheDocument();
  });

  it('missingSince lists every later version', () => {
    expect(missingSince('2025-08-10')).toHaveLength(2);
    expect(missingSince(CURRENT_TERMS_VERSION)).toEqual([]);
    expect(missingSince('nope')).toEqual([]);
  });
});

describe('TermsEmailCard', () => {
  it('is off by default, switches on through the server and sends a test copy', async () => {
    const service = {
      getSettings: vi.fn().mockResolvedValue({ confirmationEnabled: false }),
      saveSettings: vi.fn().mockResolvedValue({ confirmationEnabled: true }),
      sendTest: vi.fn().mockResolvedValue({ sent: true }),
    };
    render(<TermsEmailCard user={{ email: 'admin@naide.test' }} service={service} />);
    const box = await screen.findByRole('checkbox', { name: 'Tingimuste kinnituskiri' });
    expect(box).not.toBeChecked();
    expect(screen.getByText('väljas')).toBeInTheDocument();
    fireEvent.click(box);
    await waitFor(() => expect(service.saveSettings).toHaveBeenCalledWith({ confirmationEnabled: true }));
    expect(await screen.findByText('sees')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Saada mulle proovikiri/ }));
    expect(await screen.findByText(/admin@naide\.test/)).toBeInTheDocument();
  });
});
