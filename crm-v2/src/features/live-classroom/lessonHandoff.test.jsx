import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import LessonEndPanel from './LessonEndPanel.jsx';
import { handoffTopic, saveLessonHandoff, takeLessonHandoff, unfinishedSheets } from './lessonHandoff.js';
import { heldParam, isLessonKey, looseLessonKey, parseHeld } from './lessonLink.js';

const memory = () => { const data = {}; return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = String(v); } }; };
const KEY = 'sched-1:2026-10-09|2026-10-09';

describe('lesson handoff', () => {
  it('is used once, only for a valid lesson key and only while fresh', () => {
    const store = memory();
    saveLessonHandoff(KEY, { notes: '  Tubli! ', lessonIds: ['a', 'a', '', 'b'] }, store, 1000);
    saveLessonHandoff('bogus', { notes: 'x' }, store, 1000);
    expect(takeLessonHandoff('bogus', store, 1000)).toBeNull();
    expect(takeLessonHandoff(KEY, store, 2000)).toEqual({ notes: 'Tubli!', lessonIds: ['a', 'b'], savedAt: 1000 });
    expect(takeLessonHandoff(KEY, store, 2000)).toBeNull();
    saveLessonHandoff(KEY, {}, store, 0);
    expect(takeLessonHandoff(KEY, store, 13 * 3600 * 1000)).toBeNull();
  });

  it('takes the topic from the first worksheet in the catalogue, else the suggestion', () => {
    const catalog = { byId: new Map([['b', { id: 'b', title: 'B' }]]) };
    expect(handoffTopic(catalog, { lessonIds: ['x', 'b'] }, { id: 's' }).id).toBe('b');
    expect(handoffTopic(catalog, { lessonIds: ['x'] }, { id: 's' }).id).toBe('s');
    expect(handoffTopic(null, null, null)).toBeNull();
    expect(unfinishedSheets([{ id: 1, status: 'done' }, { id: 2, status: 'in_progress' }, { id: 3, completedAt: 'x' }]).map((s) => s.id)).toEqual([2]);
  });
});

const NOTE = 'Tegime: partitiiv ja lugemine.';

describe('LessonEndPanel: closing the lesson', () => {
  const invitation = { id: 'inv-1', studentId: 's1', studentName: 'Mari' };
  const base = (extra = {}) => ({
    invitation, user: { uid: 't1' }, onEnd: vi.fn(),
    summaryService: { save: vi.fn(async () => ({})) },
    wordsService: { subscribeForStudent: vi.fn(() => () => {}) },
    homeworkService: { listForLesson: vi.fn(async () => []), createFromLesson: vi.fn(async ({ task, worksheet }) => ({ id: 'h1', task, worksheetAssignmentId: worksheet.id })) },
    saveHandoff: vi.fn(),
    boardCopies: { save: vi.fn(async () => []) },
    ...extra,
  });

  it('gives an unfinished worksheet as homework and hands the note and topics to the calendar', async () => {
    const props = base({ lessonKey: KEY, sheets: [{ id: 'w1', title: 'Minu päev', status: 'in_progress', lessonId: 'b1-1' }, { id: 'w2', title: 'Sagedus', status: 'done', lessonId: 'b1-2' }] });
    render(<LessonEndPanel {...props} />);
    expect(screen.getByText('Esitatud')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Anna kodutööks' }));
    await waitFor(() => expect(props.homeworkService.createFromLesson).toHaveBeenCalledWith(expect.objectContaining({ task: 'Lõpeta tööleht „Minu päev”', worksheet: { id: 'w1', title: 'Minu päev' }, due: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) })));
    expect(await screen.findByText('Kodutööks antud ✓')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /Märgi tund kalendris toimunuks/ })).toBeChecked();
    // a held mark needs the note (owner 2026-12-13): without it the lesson does not end
    fireEvent.change(screen.getByLabelText(/sõnum õpilasele/i), { target: { value: 'Tubli!' } });
    fireEvent.click(screen.getByRole('button', { name: 'Saada kokkuvõte ja lõpeta tund' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Märkus on kohustuslik.');
    expect(props.onEnd).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/sõnum õpilasele/i), { target: { value: 'Tubli! Kodus harjuta sagedust.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Saada kokkuvõte ja lõpeta tund' }));
    await waitFor(() => expect(props.onEnd).toHaveBeenCalled());
    // „Mis oli raske?” untouched: an empty list goes along (the chips were shown)
    expect(props.saveHandoff).toHaveBeenCalledWith(KEY, { notes: 'Tubli! Kodus harjuta sagedust.', lessonIds: ['b1-1', 'b1-2'], difficulties: [] });
  });

  it('does not mark the lesson when the teacher unticks it or the room did not start from the calendar', async () => {
    const props = base({ lessonKey: KEY });
    const { unmount } = render(<LessonEndPanel {...props} />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Märgi tund kalendris toimunuks/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Lõpeta ilma kokkuvõtteta' }));
    expect(props.onEnd).toHaveBeenCalled();
    expect(props.saveHandoff).not.toHaveBeenCalled();
    unmount();
    const loose = base({ lessonKey: '' });
    render(<LessonEndPanel {...loose} />);
    expect(screen.getByRole('checkbox', { name: /Tund ei olnud kalendris/ })).toBeChecked();
    fireEvent.change(screen.getByLabelText(/sõnum õpilasele/i), { target: { value: NOTE } });
    fireEvent.click(screen.getByRole('button', { name: 'Lõpeta ilma kokkuvõtteta' }));
    expect(loose.saveHandoff).toHaveBeenCalledWith(expect.stringMatching(/^student:s1\|\d{4}-\d{2}-\d{2}$/), expect.anything());
  });

  it('a lesson without a calendar lesson: its day, start and length travel to the calendar', () => {
    const start = new Date(2026, 9, 9, 18, 18).getTime();
    expect(heldParam(start, start + 47 * 60000)).toBe('2026-10-09|18:18|45');
    expect(heldParam(start, start + 2 * 60000)).toBe('2026-10-09|18:18|15');
    expect(heldParam(0)).toBe('');
    expect(parseHeld('2026-10-09|18:18|45')).toEqual({ date: '2026-10-09', time: '18:18', duration: 45 });
    expect(parseHeld('bogus')).toBeNull();
    expect(isLessonKey(looseLessonKey('s1', '2026-10-09'))).toBe(true);
  });

  it('keeps a read-only copy of the lesson board for the student; a failed copy stops the summary path until unticked', async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error('Võrk puudub')).mockResolvedValue(['lb-inv-1-1']);
    const props = base({ lessonKey: KEY, pages: [{ id: 'p1', title: 'Tund 4.11' }, { id: 'ws-0a1b2c3d', title: 'Tööleht: Minu päev' }], boardCopies: { save } });
    render(<LessonEndPanel {...props} />);
    const keep = screen.getByRole('checkbox', { name: /Jäta õpilasele tunni tahvel \(Tund 4\.11\)/ });
    expect(keep).toBeChecked();
    fireEvent.change(screen.getByLabelText(/sõnum õpilasele/i), { target: { value: NOTE } });
    fireEvent.click(screen.getByRole('button', { name: 'Saada kokkuvõte ja lõpeta tund' }));
    expect(await screen.findByText(/tahvli koopiat ei saanud salvestada \(Võrk puudub\)/)).toBeInTheDocument();
    expect(props.onEnd).not.toHaveBeenCalled();
    // only the lesson page: a worksheet's page is the worksheet itself
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's1', lessonKey: 'inv-1', pages: [{ id: 'p1', title: 'Tund 4.11' }] }));
    fireEvent.click(screen.getByRole('button', { name: 'Saada kokkuvõte ja lõpeta tund' }));
    await waitFor(() => expect(props.onEnd).toHaveBeenCalled());
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('ending without a summary still copies the board in the background and never waits for it', () => {
    const save = vi.fn(() => new Promise(() => {}));
    const props = base({ lessonKey: KEY, boardCopies: { save } });
    render(<LessonEndPanel {...props} />);
    fireEvent.click(screen.getByRole('checkbox', { name: /Jäta õpilasele tunni tahvel \(Tahvel\)/ }));
    fireEvent.change(screen.getByLabelText(/sõnum õpilasele/i), { target: { value: NOTE } });
    fireEvent.click(screen.getByRole('button', { name: 'Lõpeta ilma kokkuvõtteta' }));
    expect(props.onEnd).toHaveBeenCalled();
    expect(save).not.toHaveBeenCalled();
  });
});
