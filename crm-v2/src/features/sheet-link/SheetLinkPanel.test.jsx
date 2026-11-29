import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import SheetLinkPanel from './SheetLinkPanel.jsx';

const phases = [
  { id: 'discover', label: 'Avasta', state: 'published' },
  { id: 'practice', label: 'Harjuta', state: 'draft' },
  { id: 'transfer', label: 'Kasuta', state: 'published' },
  { id: 'opik', label: 'Õpik', state: 'published', extra: true },
];
const URL = 'https://crm.epkoolitus.ee/l/abcdefghijklmnopqrstuvwxyz12';

function setup(result = {}) {
  const service = {
    create: vi.fn().mockResolvedValue({ phase: 'transfer', phaseLabel: 'Kasuta', url: URL, expiresAt: Date.UTC(2026, 11, 29), state: 'active', workCount: 0, reused: false, ...result }),
    cancel: vi.fn().mockResolvedValue({ cancelled: true }),
  };
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
  render(<SheetLinkPanel lessonId="b1-m01-l02" phases={phases} service={service} />);
  return { service, writeText };
}

describe('SheetLinkPanel „Link õpilasele”', () => {
  it('offers only the published core sheets, makes the link, copies it and says how long it lives', async () => {
    const { service, writeText } = setup();
    fireEvent.click(screen.getByRole('button', { name: /Link õpilasele/ }));
    expect(screen.getByRole('button', { name: 'Avasta' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kasuta' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Harjuta' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Õpik' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Kasuta' }));
    await waitFor(() => expect(service.create).toHaveBeenCalledWith({ lessonId: 'b1-m01-l02', phase: 'transfer' }));
    expect(await screen.findByDisplayValue(URL)).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledWith(URL);
    expect(screen.getByText('Kopeeritud. Kehtib 30 päeva')).toBeInTheDocument();
  });

  it('a second click shows the same link with its end date; „Tühista” ends it', async () => {
    const { service } = setup({ reused: true, workCount: 3 });
    fireEvent.click(screen.getByRole('button', { name: /Link õpilasele/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Kasuta' }));
    expect(await screen.findByText(/^Kopeeritud\. Kehtib kuni .*töid: 3$/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Tühista' }));
    await waitFor(() => expect(service.cancel).toHaveBeenCalledWith({ lessonId: 'b1-m01-l02', phase: 'transfer' }));
    expect(await screen.findByRole('button', { name: /Link õpilasele/ })).toBeInTheDocument();
    expect(screen.queryByDisplayValue(URL)).toBeNull();
  });

  it('a server refusal is shown; a lesson without a published sheet has no button', async () => {
    const service = { create: vi.fn().mockRejectedValue(new Error('Kasuta lehte pole veel avaldatud.')), cancel: vi.fn() };
    const { unmount } = render(<SheetLinkPanel lessonId="L1" phases={phases} service={service} />);
    fireEvent.click(screen.getByRole('button', { name: /Link õpilasele/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Kasuta' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Kasuta lehte pole veel avaldatud.');
    unmount();
    render(<SheetLinkPanel lessonId="L1" phases={phases.map((p) => ({ ...p, state: 'draft' }))} service={service} />);
    expect(screen.queryByRole('button', { name: /Link õpilasele/ })).toBeNull();
  });
});
