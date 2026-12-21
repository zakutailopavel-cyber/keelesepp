import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import StudentBoard from './StudentBoard.jsx';
import { TEXT_MAX_WIDTH, TEXT_MIN_WIDTH, textBox, withTypedText } from './boardModel.js';
import { DRAFT_STALE_MS, TYPING_KEEPALIVE_MS, typingMessage } from './liveDrafts.js';

// owner 2026-12-21 (a live lesson): a text typed on the board reached the other screen 3 letters a line, running
// downwards, and then vanished until someone clicked on empty space

const user = { uid: 't-1', displayName: 'Õpetaja', roles: ['teacher'] };

function memoryService(elements = []) {
  let data = [...elements];
  let listener = null;
  return {
    subscribePages: (_s, onChange) => { onChange([]); return () => {}; },
    subscribeElements: (_s, _p, onChange) => { listener = onChange; onChange([...data]); return () => { listener = null; }; },
    add: vi.fn(async (_s, _p, element) => { const id = `el-${data.length + 1}`; data = [...data, { id, ...element }]; listener?.([...data]); return id; }),
    update: vi.fn(async (_s, _p, element, patch) => { data = data.map((item) => (item.id === element.id ? { ...item, ...patch } : item)); listener?.([...data]); }),
    remove: vi.fn(async () => {}),
    clear: vi.fn(async () => 0),
    addPage: vi.fn(async () => 'pg-1'),
    renamePage: vi.fn(async () => {}),
  };
}

// one end of a call: what the test sends arrives as the other side's message; what the board sends is kept
function fakeLive() {
  const listeners = new Set();
  const sent = [];
  return { peerName: 'Polina', sent, send: (message) => sent.push(message), subscribe: (fn) => { listeners.add(fn); return () => listeners.delete(fn); }, hear: (message) => listeners.forEach((fn) => fn(message)) };
}

afterEach(() => { vi.useRealTimers(); });

describe('withTypedText: the other side\'s text gets the size its editor has', () => {
  const fresh = { id: 'a', type: 'text', x: 0, y: 0, w: TEXT_MIN_WIDTH, h: 34, text: '', fontSize: 18 };
  it('a new text grows to the right on one line instead of wrapping after 3 letters', () => {
    const shown = withTypedText(fresh, { text: 'najkdlso tere päevast' });
    expect(shown.text).toBe('najkdlso tere päevast');
    expect(shown.w).toBe(textBox('najkdlso tere päevast', 18, TEXT_MIN_WIDTH).w);
    expect(shown.w).toBeGreaterThan(200);
    expect(shown.h).toBe(textBox('x', 18, TEXT_MIN_WIDTH).h);
  });
  it('a long text wraps only at TEXT_MAX_WIDTH; a dragged width stays', () => {
    const long = withTypedText(fresh, { text: 'sõna '.repeat(60) });
    expect(long.w).toBe(TEXT_MAX_WIDTH);
    expect(long.h).toBeGreaterThan(fresh.h);
    expect(withTypedText({ ...fresh, w: 500 }, { text: 'Tere' }).w).toBe(500);
  });
  it('rich text keeps its runs; a note keeps its own size', () => {
    const spans = [{ t: 'Tere', b: 1 }];
    expect(withTypedText(fresh, { text: 'Tere', spans }).spans).toEqual(spans);
    const note = { id: 'n', type: 'note', x: 0, y: 0, w: 180, h: 140, text: '' };
    expect(withTypedText(note, { text: 'Õpi sõnad' })).toMatchObject({ w: 180, h: 140, text: 'Õpi sõnad' });
  });
});

describe('the board on the other screen while a text is typed', () => {
  it('shows the letters on one line as wide as they need, with „… kirjutab”', async () => {
    const live = fakeLive();
    render(<StudentBoard studentId="s-1" user={user} staff service={memoryService([{ id: 'el-1', type: 'text', x: 40, y: 40, w: TEXT_MIN_WIDTH, h: 34, text: '', fontSize: 18 }])} live={live} />);
    await act(async () => { live.hear(typingMessage('', 'el-1', 'najkdlso tere päevast')); });
    const shown = document.querySelector('.sb-text[data-element-id="el-1"]');
    expect(shown).toHaveTextContent('najkdlso tere päevast');
    expect(Number(shown.parentElement.getAttribute('width'))).toBe(textBox('najkdlso tere päevast', 18, TEXT_MIN_WIDTH).w);
    expect(screen.getByTestId('remote-typing')).toHaveTextContent('Polina kirjutab…');
  });

  it('the writer\'s board repeats the open text while they pause, so the other screen never drops it', async () => {
    vi.useFakeTimers();
    const live = fakeLive();
    render(<StudentBoard studentId="s-1" user={user} staff service={memoryService()} live={live} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Tekst' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 80, clientY: 90, button: 0 }); });
    const editor = screen.getByRole('textbox', { name: 'Tekst' });
    editor.textContent = 'Tere';
    fireEvent.input(editor);
    await act(async () => { vi.advanceTimersByTime(200); });
    const typed = () => live.sent.filter((message) => message.t === 'typing' && message.text === 'Tere');
    const before = typed().length;
    expect(before).toBeGreaterThan(0);
    // a long pause, no letters: the text keeps going out, more often than the other side forgets it
    await act(async () => { vi.advanceTimersByTime(DRAFT_STALE_MS * 2); });
    expect(TYPING_KEEPALIVE_MS).toBeLessThan(DRAFT_STALE_MS / 2);
    expect(typed().length - before).toBeGreaterThanOrEqual(Math.floor((DRAFT_STALE_MS * 2) / TYPING_KEEPALIVE_MS) - 1);
    // closed: the end goes out and the repeating stops
    await act(async () => { fireEvent.blur(editor); });
    await act(async () => { vi.advanceTimersByTime(10); });
    const after = typed().length;
    await act(async () => { vi.advanceTimersByTime(TYPING_KEEPALIVE_MS * 3); });
    expect(typed().length).toBe(after);
    expect(live.sent.filter((message) => message.t === 'typing').at(-1).id).toBe('');
  });
});
