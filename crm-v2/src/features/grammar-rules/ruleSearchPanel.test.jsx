/* global setTimeout */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StudentBoard from '../board/StudentBoard.jsx';

globalThis.PointerEvent = globalThis.PointerEvent || class PointerEvent extends globalThis.MouseEvent {};
globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

function fakeService(initial = {}) {
  const listeners = new Map();
  const data = { board: [], pages: initial.pages || [], ...Object.fromEntries(Object.entries(initial).filter(([key]) => key.startsWith('page:'))) };
  const keyOf = (pageId) => (pageId ? `page:${pageId}` : 'board');
  const emit = (key) => listeners.get(key)?.([...(data[key] || [])]);
  return {
    data, root: 'whiteboards',
    subscribePages: vi.fn((_s, onChange) => { onChange(data.pages); return () => {}; }),
    subscribeElements: vi.fn((_s, pageId, onChange) => { listeners.set(keyOf(pageId), onChange); onChange([...(data[keyOf(pageId)] || [])]); return () => listeners.delete(keyOf(pageId)); }),
    add: vi.fn(async (_s, pageId, element) => { const id = `new-${(data[keyOf(pageId)] || []).length + 1}`; data[keyOf(pageId)] = [...(data[keyOf(pageId)] || []), { id, ...element }]; emit(keyOf(pageId)); return id; }),
    update: vi.fn(async () => {}), remove: vi.fn(async () => {}), clear: vi.fn(async () => 0),
    addPage: vi.fn(async () => 'pg-x'), renamePage: vi.fn(async () => {}),
  };
}
const teacher = { uid: 't1', displayName: 'Õpetaja', roles: ['teacher'] };
const student = { uid: 'stud-1', displayName: 'Õpilane', roles: ['student'] };
const sheet = <div className="ws-page"><section data-block="t1"><h3>1. Külastan muuseumi</h3><p>Kirjuta lause.</p></section><section data-block="t2"><h3>2. Kellaajad</h3></section></div>;
const sheetPage = { pages: [{ id: 'pg-a', title: 'Tööleht: Avasta' }] };
const flush = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)));
const templatesOf = (list = []) => ({ list: vi.fn(async () => list), create: vi.fn(async (record) => ({ id: 'tpl-new', ...record })) });

const open = async (props) => {
  render(<StudentBoard studentId="s-1" variant="room" worksheets={[{ id: 'as-1', title: 'Avasta', content: sheet }]} initialPageId="pg-a" {...props} />);
  await screen.findByText('2. Kellaajad');
};

describe('„📘 Reegel” on the Live board', () => {
  it('only the teacher has the button', async () => {
    await open({ user: student, service: fakeService(sheetPage), noteService: { add: vi.fn(), update: vi.fn() }, ruleTemplates: templatesOf() });
    expect(screen.queryByRole('button', { name: 'Grammatikareegel' })).toBeNull();
  });

  it('a verb → the rule chip with „Mis mõjutab?” next to the task the teacher pressed, and in „Minu vead”', async () => {
    const service = fakeService(sheetPage);
    const noteService = { add: vi.fn(async () => 'note-1'), update: vi.fn(async () => {}) };
    await open({ user: teacher, staff: true, service, noteService, ruleTemplates: templatesOf() });
    fireEvent.pointerDown(screen.getByText('2. Kellaajad'));
    fireEvent.click(screen.getByRole('button', { name: 'Grammatikareegel' }));
    expect(await screen.findByText('2. Kellaajad', { selector: 'b' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Otsi reeglit'), { target: { value: 'külastama' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /külastama \+ mida\? → osastav/ })); });
    const gov = { verb: 'külastama', question: 'mida?', case: 'osastav' };
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', 'pg-a', expect.objectContaining({ bookmark: true, rule: expect.objectContaining({ id: expect.any(String) }), gov, w: 240, h: 64 }), teacher));
    expect(service.add.mock.calls[0][2]).not.toHaveProperty('anchor');
    expect(noteService.add).toHaveBeenCalledWith(expect.objectContaining({ gov }));
    await waitFor(() => expect(screen.queryByRole('complementary', { name: 'Reegel tahvlile' })).toBeNull());
  });

  it('„Minu reeglid”: listed from one’s own templates; a new own rule is saved as a „Märka!” template and placed', async () => {
    const service = fakeService(sheetPage);
    const ruleTemplates = templatesOf([
      { id: 'a', ownerUid: 't1', title: 'Kellaajad', block: { type: 'notice', data: { title: 'Kellaajad', lines: 'kell kolm = 15.00', ownRule: true } } },
      { id: 'b', ownerUid: 'other', title: 'Võõras', block: { type: 'notice', data: { title: 'Võõras', lines: 'x', ownRule: true } } },
    ]);
    await open({ user: teacher, staff: true, service, noteService: { add: vi.fn(async () => 'n'), update: vi.fn() }, ruleTemplates });
    fireEvent.click(screen.getByRole('button', { name: 'Grammatikareegel' }));
    expect(await screen.findByRole('region', { name: 'Minu reeglid' })).toHaveTextContent('Kellaajad');
    expect(screen.queryByText('Võõras')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Uus oma reegel/ }));
    fireEvent.change(screen.getByLabelText('Reegli pealkiri'), { target: { value: 'Ma-tegevusnimi' } });
    fireEvent.change(screen.getByLabelText('Reegli tekst'), { target: { value: 'Ma lähen ujuma.' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Lisa tahvlile' })); });
    expect(ruleTemplates.create).toHaveBeenCalledWith(expect.objectContaining({ title: 'Ma-tegevusnimi', block: { type: 'notice', data: { title: 'Ma-tegevusnimi', lines: 'Ma lähen ujuma.', ownRule: true } } }));
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', 'pg-a', expect.objectContaining({ rule: { id: 'oma', title: 'Ma-tegevusnimi', text: 'Ma lähen ujuma.' } }), teacher));
    await flush();
  });
});
