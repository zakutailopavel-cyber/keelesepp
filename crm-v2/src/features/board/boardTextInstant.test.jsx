import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import StudentBoard from './StudentBoard.jsx';
import RichTextEditor from './RichTextEditor.jsx';
import { noteBox } from './boardModel.js';
import { caretOffsetAt, isTypingKey, textOffset } from './textInput.js';

// tahvel audit 2026-12-20: a new text opens at once (T1), board keys never take typed letters (T1), the caret goes
// where the text was clicked (T3), undo inside the editor (T2), notes grow (T5)

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}

// a board service whose `add` answers only when the test says so (a slow server)
function slowService({ ownIds = false } = {}) {
  const listeners = new Map();
  const data = { board: [] };
  const emit = () => listeners.get('board')?.([...data.board]);
  const waiting = [];
  let next = 0;
  const service = {
    data,
    waiting,
    subscribePages: vi.fn((_s, onChange) => { onChange([]); return () => {}; }),
    subscribeElements: vi.fn((_s, _p, onChange) => { listeners.set('board', onChange); onChange([...data.board]); return () => listeners.delete('board'); }),
    add: vi.fn((_s, _p, element, _user, options = {}) => {
      const answer = deferred();
      waiting.push({ element, options, answer });
      return answer.promise.then((serverId) => {
        const id = options.id || serverId;
        data.board = [...data.board, { id, ...element, revision: 1 }];
        emit();
        return id;
      });
    }),
    update: vi.fn(async (_s, _p, element, patch) => { data.board = data.board.map((item) => (item.id === element.id ? { ...item, ...patch } : item)); emit(); }),
    remove: vi.fn(async (_s, _p, id) => { data.board = data.board.filter((item) => item.id !== id); emit(); }),
    clear: vi.fn(async () => 0),
    addPage: vi.fn(async () => 'pg-1'),
    renamePage: vi.fn(async () => {}),
  };
  if (ownIds) service.newElementId = vi.fn(() => { next += 1; return `own-${next}`; });
  return service;
}

const user = { uid: 't-1', displayName: 'Õpetaja', roles: ['teacher'] };
const pressed = (name) => screen.getByRole('button', { name }).getAttribute('aria-pressed');

describe('a new text opens for typing at once', () => {
  it('the editor is there before the server answers; letters go into it, not to the board keys; the id is swapped', async () => {
    const service = slowService();
    render(<StudentBoard studentId="s-1" user={user} staff service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Tekst' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 80, clientY: 90, button: 0 }); });
    // no answer from the server yet, the editor is open and focused
    expect(service.add).toHaveBeenCalledTimes(1);
    const editor = screen.getByRole('textbox', { name: 'Tekst' });
    expect(document.activeElement).toBe(editor);
    // „e” is the eraser's key, „t” the text tool's: typed into the text they change no tool
    fireEvent.keyDown(editor, { key: 'e' });
    fireEvent.keyDown(editor, { key: 't' });
    fireEvent.keyDown(editor, { key: ' ' });
    expect(pressed('Kustutaja')).toBe('false');
    editor.textContent = 'Tere';
    fireEvent.input(editor);
    // the server answers with its own id: the editor stays open with the text
    await act(async () => { service.waiting[0].answer.resolve('srv-1'); });
    expect(screen.getByRole('textbox', { name: 'Tekst' })).toBe(editor);
    expect(editor.textContent).toBe('Tere');
    fireEvent.blur(editor);
    await waitFor(() => expect(service.update).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ id: 'srv-1' }), expect.objectContaining({ text: 'Tere' }), user));
  });

  it('a save before the server has answered waits for the id; a service with its own ids keeps it', async () => {
    const service = slowService({ ownIds: true });
    render(<StudentBoard studentId="s-1" user={user} staff service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Märkmepaber' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 40, clientY: 50, button: 0 }); });
    expect(service.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ type: 'note', text: '' }), user, { id: 'own-1' });
    const note = screen.getByLabelText('Märkmepaberi tekst');
    // the note is written on its own paper, not in a white field
    expect(note.className).toContain('sb-editor--note');
    expect(note.style.background).not.toBe('');
    fireEvent.change(note, { target: { value: 'Õpi sõnad' } });
    fireEvent.blur(note);
    expect(service.update).not.toHaveBeenCalled();
    await act(async () => { service.waiting[0].answer.resolve(); });
    await waitFor(() => expect(service.update).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ id: 'own-1' }), { text: 'Õpi sõnad' }, user));
  });

  it('a refused create takes the new text away and says so', async () => {
    const service = slowService();
    render(<StudentBoard studentId="s-1" user={user} staff service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Tekst' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 80, clientY: 90, button: 0 }); });
    expect(screen.getByRole('textbox', { name: 'Tekst' })).toBeInTheDocument();
    await act(async () => { service.waiting[0].answer.reject(new Error('permission-denied')); });
    expect(screen.queryByRole('textbox', { name: 'Tekst' })).toBeNull();
    expect(screen.getByRole('alert')).toHaveTextContent('permission-denied');
    expect(document.querySelectorAll('[data-element-id]').length).toBe(0);
  });

  it('board keys still work when nothing is being typed', () => {
    render(<StudentBoard studentId="s-1" user={user} staff service={slowService()} />);
    fireEvent.keyDown(window, { key: 'e' });
    expect(pressed('Kustutaja')).toBe('true');
  });
});

describe('typing keys are not board keys', () => {
  it('a key for a field, the focused field or a composition', () => {
    const area = document.createElement('textarea');
    const box = document.createElement('div');
    box.setAttribute('contenteditable', 'true');
    document.body.append(area, box);
    expect(isTypingKey({ target: area, key: 'e' })).toBe(true);
    expect(isTypingKey({ target: box.appendChild(document.createTextNode('x')), key: 'e' })).toBe(true);
    expect(isTypingKey({ target: document.body, key: 'e', isComposing: true })).toBe(true);
    expect(isTypingKey({ target: document.body, key: 'e', keyCode: 229 })).toBe(true);
    area.focus();
    expect(isTypingKey({ target: document.body, key: 'e' })).toBe(true);
    area.blur();
    expect(isTypingKey({ target: document.body, key: 'e' })).toBe(false);
    area.remove(); box.remove();
  });
});

describe('the caret goes where the text was clicked', () => {
  it('counts the plain text before a DOM position', () => {
    const host = document.createElement('div');
    host.innerHTML = '<span>Tere </span><span>hommikust</span>';
    const second = host.childNodes[1].firstChild;
    expect(textOffset(host, second, 3)).toBe(8);
    expect(textOffset(host, host, 1)).toBe(5);
    expect(textOffset(host, document.body, 0)).toBeNull();
  });

  it('reads the point through the browser (caretRangeFromPoint)', () => {
    const host = document.createElement('div');
    host.textContent = 'Tere hommikust';
    document.body.append(host);
    const before = document.caretRangeFromPoint;
    document.caretRangeFromPoint = () => ({ startContainer: host.firstChild, startOffset: 6 });
    try {
      expect(caretOffsetAt(host, 10, 10)).toBe(6);
    } finally {
      document.caretRangeFromPoint = before;
      host.remove();
    }
  });

  it('a double click on a text opens its editor with the caret at the clicked letter', async () => {
    const service = slowService();
    service.data.board = [{ id: 't1', type: 'text', x: 100, y: 100, w: 260, h: 44, text: 'Tere hommikust', color: '#111', fontSize: 18, revision: 1 }];
    render(<StudentBoard studentId="s-1" user={user} staff service={service} />);
    const shown = document.querySelector('.sb-text[data-element-id="t1"]');
    const before = document.caretRangeFromPoint;
    document.caretRangeFromPoint = () => ({ startContainer: shown.firstChild, startOffset: 3 });
    try {
      fireEvent.doubleClick(shown, { clientX: 130, clientY: 110 });
      const editor = await screen.findByRole('textbox', { name: 'Tekst' });
      const range = window.getSelection().getRangeAt(0);
      const pre = document.createRange();
      pre.selectNodeContents(editor);
      pre.setEnd(range.startContainer, range.startOffset);
      expect(pre.toString().length).toBe(3);
    } finally {
      document.caretRangeFromPoint = before;
    }
  });
});

describe('undo inside the text editor', () => {
  it('typing, Enter and formatting are steps of their own; Cmd+Z / Shift+Cmd+Z go through them', () => {
    const changes = [];
    render(<RichTextEditor initialSpans={[]} onChange={(spans) => changes.push(spans.map((span) => span.t).join(''))} />);
    const editor = screen.getByRole('textbox', { name: 'Tekst' });
    // the browser leaves the caret after the typed letter
    const type = (value) => { editor.textContent = value; window.getSelection().collapse(editor.firstChild, value.length); fireEvent.input(editor); };
    type('T'); type('Te'); type('Tere');
    fireEvent.keyDown(editor, { key: 'Enter' });
    expect(editor.textContent).toBe('Tere\n');
    fireEvent.keyDown(editor, { key: 'z', metaKey: true });
    expect(editor.textContent).toBe('Tere');
    fireEvent.keyDown(editor, { key: 'z', metaKey: true });
    // the word typed in one go is one step
    expect(editor.textContent).toBe('');
    fireEvent.keyDown(editor, { key: 'z', metaKey: true, shiftKey: true });
    expect(editor.textContent).toBe('Tere');
    fireEvent.keyDown(editor, { key: 'y', ctrlKey: true });
    expect(editor.textContent).toBe('Tere\n');
    expect(changes.at(-1)).toBe('Tere\n');
  });

  it('Enter during a composition (IME) is no new line', () => {
    render(<RichTextEditor initialSpans={[{ t: 'abc' }]} />);
    const editor = screen.getByRole('textbox', { name: 'Tekst' });
    fireEvent.keyDown(editor, { key: 'Enter', keyCode: 229 });
    expect(editor.textContent).toBe('abc');
  });
});

describe('a sticky note grows with its text', () => {
  it('keeps its size for a short text and grows taller for a long one', () => {
    expect(noteBox({ w: 180, h: 140 }, 'Õpi sõnad')).toEqual({ w: 180, h: 140 });
    expect(noteBox({ w: 180, h: 140 }, 'sõna '.repeat(60)).h).toBeGreaterThan(140);
  });
});
