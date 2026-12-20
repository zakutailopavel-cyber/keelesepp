import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { Transcript } from './TranscriptView.jsx';
import { joinRecordingParts } from './lessonTimeline.js';

const user = { uid: 't1', displayName: 'Õpetaja A' };
const recording = {
  id: 'inv_1', teacherUid: 't1', language: 'et',
  segments: [{ path: 'lessonRecordings/inv_1/student_000.webm', track: 'student', startMs: 0, durationMs: 300000 }],
  transcript: [
    { speaker: 'teacher', lang: 'et', startMs: 4000, endMs: 6000, text: 'Kuhu sa eile läksid?' },
    { speaker: 'student', lang: 'et', startMs: 9000, text: 'Ma tolge pisud väsinud.' },
    { speaker: 'student', lang: 'et', startMs: 17000, endMs: 19000, text: 'Ma käisin maksimaa ketas.' },
  ],
};

function fakeService(found = {}) {
  return {
    listForLesson: vi.fn(async () => found),
    save: vi.fn(async ({ recording: rec, lineIdx, text, keepSame }) => ({ recordingId: rec.id, lineIdx, original: rec.transcript[lineIdx].text, corrected: text, keepSame })),
  };
}
const show = (props = {}, who = user) => render(<MemoryRouter><AuthContext.Provider value={{ user: who }}>
  <Transcript recording={recording} editable {...props} /></AuthContext.Provider></MemoryRouter>);

describe('Tunni tekst: teacher corrections', () => {
  it('starts on the student lines, shows a saved correction with the struck original', async () => {
    const corrections = fakeService({ inv_1_2: { recordingId: 'inv_1', lineIdx: 2, original: 'Ma käisin maksimaa ketas.', corrected: 'Ma käisin Maksimarketis.' } });
    const { container } = show({ corrections });
    expect(screen.getByRole('button', { name: 'Õpilane' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByText('Kuhu sa eile läksid?')).toBeNull();
    await waitFor(() => expect(screen.getByText('parandatud')).toBeInTheDocument());
    expect(corrections.listForLesson).toHaveBeenCalledWith({ ids: ['inv_1'], user, isAdmin: false });
    expect(screen.getByText(/Ma käisin Maksimarketis\./)).toBeInTheDocument();
    expect(container.querySelector('.transcript__was s').textContent).toBe('Ma käisin maksimaa ketas.');
    fireEvent.click(screen.getByRole('button', { name: 'Kõik' }));
    expect(screen.getByText('Kuhu sa eile läksid?')).toBeInTheDocument();
  });

  it('✎ edits a line: Salvesta writes the correction, Tühista closes, „Rida oli müra” saves it empty', async () => {
    const corrections = fakeService();
    show({ corrections, level: 'A2' });
    await waitFor(() => expect(corrections.listForLesson).toHaveBeenCalled());
    fireEvent.click(screen.getByRole('button', { name: 'Paranda rida 0:09' }));
    expect(screen.getByText('Kirjuta nii, nagu õpilane päriselt ütles — ka vigadega.')).toBeInTheDocument();
    const box = screen.getByRole('textbox', { name: 'Parandatud rida' });
    expect(box).toHaveValue('Ma tolge pisud väsinud.');
    fireEvent.click(screen.getByRole('button', { name: 'Tühista' }));
    expect(screen.queryByRole('textbox', { name: 'Parandatud rida' })).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Paranda rida 0:09' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Parandatud rida' }), { target: { value: 'Ma olin pisut väsinud.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(screen.getByText('parandatud')).toBeInTheDocument());
    const call = corrections.save.mock.calls[0][0];
    expect(call).toMatchObject({ lineIdx: 1, text: 'Ma olin pisut väsinud.', user, level: 'A2', keepSame: false });
    expect(call.recording).toMatchObject({ id: 'inv_1', teacherUid: 't1' });
    expect(call.recording.transcript[1].text).toBe('Ma tolge pisud väsinud.');

    fireEvent.click(screen.getByRole('button', { name: 'Paranda rida 0:17' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rida oli müra' }));
    await waitFor(() => expect(screen.getByText('rida oli müra')).toBeInTheDocument());
    expect(corrections.save.mock.calls[1][0]).toMatchObject({ lineIdx: 2, text: '' });
  });

  it('a joined lesson stores the correction on the part and its own line index', async () => {
    const parts = [
      { id: 'inv_1', teacherUid: 't1', startedAt: '2026-12-01T10:00:00Z', status: 'done', transcript: [{ speaker: 'student', startMs: 1000, endMs: 2000, text: 'Esimene.' }] },
      { id: 'inv_2', teacherUid: 't1', startedAt: '2026-12-01T10:10:00Z', status: 'done', transcript: [{ speaker: 'student', startMs: 500, endMs: 900, text: 'Teine lause.' }] },
    ];
    const joined = joinRecordingParts(parts);
    const corrections = fakeService();
    render(<MemoryRouter><AuthContext.Provider value={{ user }}><Transcript recording={joined} editable corrections={corrections} /></AuthContext.Provider></MemoryRouter>);
    await waitFor(() => expect(corrections.listForLesson).toHaveBeenCalledWith(expect.objectContaining({ ids: ['inv_1', 'inv_2'] })));
    fireEvent.click(screen.getByRole('button', { name: 'Paranda rida 10:00' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Parandatud rida' }), { target: { value: 'Teine lause on.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(corrections.save).toHaveBeenCalled());
    const call = corrections.save.mock.calls[0][0];
    expect(call.lineIdx).toBe(0);
    expect(call.recording.id).toBe('inv_2');
    expect(call.recording.transcript[0]).toMatchObject({ text: 'Teine lause.', startMs: 500 });
  });

  it('▶ plays the line from 1 s before to 1 s after (no endMs: until the next line)', async () => {
    const audio = { audioUrl: vi.fn(async (path) => `https://files.example/${path}`) };
    const { container } = show({ corrections: fakeService(), audio });
    const play = screen.getByRole('button', { name: 'Kuula rida 0:09' });
    fireEvent.click(play);
    await waitFor(() => expect(audio.audioUrl).toHaveBeenCalledWith('lessonRecordings/inv_1/student_000.webm'));
    expect(container.querySelector('audio').getAttribute('src')).toBe('https://files.example/lessonRecordings/inv_1/student_000.webm');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Peata 0:09' })).toHaveAttribute('aria-pressed', 'true'));
  });

  it('an admin sees the corrections of another teacher\'s lesson read-only (the rules let only its teacher write)', async () => {
    const corrections = fakeService({ inv_1_1: { recordingId: 'inv_1', lineIdx: 1, original: 'Ma tolge pisud väsinud.', corrected: 'Ma olin pisut väsinud.' } });
    show({ corrections, isAdmin: true }, { uid: 'boss' });
    await waitFor(() => expect(screen.getByText('parandatud')).toBeInTheDocument());
    expect(corrections.listForLesson).toHaveBeenCalledWith(expect.objectContaining({ isAdmin: true }));
    expect(screen.queryByRole('button', { name: /Paranda rida/ })).toBeNull();
  });

  it('another teacher (not admin) sees no ✎; the live view stays read-only', () => {
    const corrections = fakeService();
    show({ corrections }, { uid: 'other' });
    expect(screen.queryByRole('button', { name: /Paranda rida/ })).toBeNull();
    expect(corrections.listForLesson).not.toHaveBeenCalled();
    const live = render(<MemoryRouter><AuthContext.Provider value={{ user }}><Transcript recording={recording} newestFirst corrections={corrections} /></AuthContext.Provider></MemoryRouter>);
    expect(within(live.container).queryByRole('button', { name: /Paranda rida|Kuula rida/ })).toBeNull();
  });
});
