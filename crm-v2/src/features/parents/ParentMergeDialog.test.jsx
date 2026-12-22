import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ParentMergeDialog from './ParentMergeDialog.jsx';

const rows = [
  { parent: { id: 'vali', displayName: 'VALI', email: '', active: true }, children: [], archivedChildren: [{ id: 's1', name: 'Oskar T.' }] },
  { parent: { id: 'maria', displayName: 'Maria Tamm', email: 'm.tamm@example.com', active: true }, children: [{ id: 's2', name: 'Oskar Tamm' }], archivedChildren: [] },
  { parent: { id: 'liis', displayName: 'Liis Saar', email: 'liis@example.com', active: true }, children: [], archivedChildren: [] },
];

const preview = {
  applied: false,
  keep: { id: 'maria', displayName: 'Maria Tamm', email: 'm.tamm@example.com', hasLogin: true, childCount: 1 },
  source: { id: 'vali', displayName: 'VALI', email: '', hasLogin: false, childCount: 1 },
  move: { cards: [{ id: 's1', name: 'Oskar T.', active: false, becomesMain: true }], childNames: [], phone: '', notes: true },
  stays: { invoices: { count: 1, statuses: [{ label: 'Krediteeritud', count: 1 }] }, keepLogin: true, sourceLogin: false },
  alsoFound: { childPairs: [{ a: { id: 's1', name: 'Oskar T.' }, b: { id: 's2', name: 'Oskar Tamm' } }], namedLikeParent: [] },
  warnings: [],
};

function renderDialog(props = {}) {
  const service = { mergeParentCards: vi.fn(async (input) => (input.apply ? { ...preview, applied: true, keepName: 'Maria Tamm', sourceName: 'VALI', movedCards: [{ id: 's1', name: 'Oskar T.' }] } : preview)) };
  const onMerged = vi.fn();
  render(<MemoryRouter><ParentMergeDialog open rows={rows} parentId="vali" service={service} onClose={vi.fn()} onMerged={onMerged} {...props} /></MemoryRouter>);
  return { service, onMerged };
}

describe('ParentMergeDialog', () => {
  it('shows what moves and what stays, and merges only after the check mark', async () => {
    const { service, onMerged } = renderDialog({ otherId: 'maria', keepId: 'maria' });
    const dialog = screen.getByRole('dialog', { name: 'Ühenda lapsevanema kaardid' });
    await within(dialog).findByText('Liigub kaardile Maria Tamm');
    expect(service.mergeParentCards).toHaveBeenCalledWith({ keepId: 'maria', sourceId: 'vali' });
    expect(dialog).toHaveTextContent('Lapse seos: Oskar T. (arhiveeritud kaart)');
    expect(dialog).toHaveTextContent('1 arve · Krediteeritud');
    expect(dialog).toHaveTextContent('Maria sisselogimine ja parool');
    expect(dialog).toHaveTextContent('Oskar T. ja Oskar Tamm võivad olla üks laps');
    expect(within(dialog).getByRole('link', { name: 'Liida lapse kaardid →' })).toHaveAttribute('href', '/students/s2?liida=s1');
    const go = within(dialog).getByRole('button', { name: 'Ühenda kaardid' });
    expect(go).toBeDisabled();
    fireEvent.click(within(dialog).getByRole('checkbox'));
    fireEvent.click(go);
    await waitFor(() => expect(onMerged).toHaveBeenCalled());
    const call = service.mergeParentCards.mock.calls.at(-1)[0];
    expect(call).toMatchObject({ keepId: 'maria', sourceId: 'vali', apply: true, confirmed: true });
    expect(call.operationId).toMatch(/^parent-merge-vali-[a-z0-9]+$/);
  });

  it('opened from one card: search the other card, then swap which one stays', async () => {
    const { service } = renderDialog();
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText('Otsi teist lapsevanema kaarti'), { target: { value: 'oskar' } });
    fireEvent.click(within(dialog).getByRole('radio', { name: /Maria Tamm/ }));
    await waitFor(() => expect(service.mergeParentCards).toHaveBeenCalledWith({ keepId: 'maria', sourceId: 'vali' }));
    const choice = within(dialog).getByRole('radiogroup', { name: 'Kumb kaart jääb alles?' });
    fireEvent.click(within(choice).getAllByRole('radio')[1]);
    await waitFor(() => expect(service.mergeParentCards).toHaveBeenCalledWith({ keepId: 'vali', sourceId: 'maria' }));
  });
});
