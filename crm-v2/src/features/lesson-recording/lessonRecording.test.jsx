import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import RoomRecorder from './RoomRecorder.jsx';
import RecordingIndicator from './RecordingIndicator.jsx';
import StudentRecordingsPanel from './StudentRecordingsPanel.jsx';
import { recordingLanguage } from '../../services/firebase/lessonRecordings.js';

class FakeRecorder {
  static isTypeSupported() { return true; }
  static all = [];
  constructor(stream, opts) { this.stream = stream; this.opts = opts; this.mimeType = opts?.mimeType || 'audio/webm'; this.state = 'inactive'; FakeRecorder.all.push(this); }
  start() { this.state = 'recording'; }
  stop() { this.state = 'inactive'; this.ondataavailable?.({ data: new globalThis.Blob(['x'], { type: this.mimeType }) }); this.onstop?.(); }
}
const track = () => ({ kind: 'audio' });
const stream = () => ({ getAudioTracks: () => [track()] });
const invitation = { id: 'inv-1', studentId: 'st-1', studentUid: 'su', studentName: 'Mari', teacherName: 'Kati', title: 'Eesti keel' };
const user = { uid: 't1', displayName: 'Kati' };

beforeEach(() => {
  FakeRecorder.all = [];
  globalThis.MediaRecorder = FakeRecorder;
  globalThis.MediaStream = class { constructor(tracks) { this.tracks = tracks; } getAudioTracks() { return this.tracks; } };
});
afterEach(() => { delete globalThis.MediaRecorder; });

describe('RoomRecorder', () => {
  it('does not record when the card says „Ei salvesta”', () => {
    render(<RoomRecorder invitation={invitation} user={user} streams={{}} consent={false} />);
    expect(screen.getByText(/Ei salvesta/)).toBeInTheDocument();
  });

  it('records teacher and student tracks and uploads them when stopped', async () => {
    const service = {
      start: vi.fn(async () => ({ id: 'inv-1_1' })),
      uploadSegment: vi.fn(async () => ({})),
      finish: vi.fn(async () => ''),
    };
    const local = stream();
    const { rerender } = render(<RoomRecorder invitation={invitation} user={user} streams={{ local, remote: null }} consent subject="Eesti keel" service={service} />);
    fireEvent.click(screen.getByRole('button', { name: 'Alusta salvestamist' }));
    await screen.findByText(/Salvestan/);
    expect(service.start).toHaveBeenCalledWith({ invitation, user, subject: 'Eesti keel' });
    expect(screen.getByText(/ootan õpilase heli/)).toBeInTheDocument();
    rerender(<RoomRecorder invitation={invitation} user={user} streams={{ local, remote: stream() }} consent subject="Eesti keel" service={service} />);
    expect(screen.getByText(/õpetaja \+ õpilane/)).toBeInTheDocument();
    expect(FakeRecorder.all).toHaveLength(2);
    // the learner's incoming track gets more room than the teacher's microphone (it is coded twice)
    expect(FakeRecorder.all.map((r) => r.opts.audioBitsPerSecond)).toEqual([32000, 48000]);
    fireEvent.click(screen.getByRole('button', { name: /Lõpeta salvestamine/ }));
    await waitFor(() => expect(service.finish).toHaveBeenCalledWith('inv-1_1'), { timeout: 3000 });
    const tracks = service.uploadSegment.mock.calls.map(([seg]) => seg.track).sort();
    expect(tracks).toEqual(['student', 'teacher']);
    expect(service.uploadSegment.mock.calls[0][0]).toMatchObject({ recordingId: 'inv-1_1', seq: 0 });
    expect(await screen.findByRole('button', { name: 'Alusta salvestamist' })).toBeInTheDocument();
  });

  it('a new file takes the microphone as it is now; a refused start retries with defaults, then says the recording stopped', async () => {
    const service = { start: vi.fn(async () => ({ id: 'inv-1_9' })), uploadSegment: vi.fn(async () => ({})), finish: vi.fn(async () => ''), requestText: vi.fn(async () => '2026-12-05T00:00:00.000Z'), subscribeRecording: vi.fn(() => () => {}) };
    let tracks = [{ kind: 'audio', readyState: 'live', id: 'mic-1' }];
    const local = { getAudioTracks: () => tracks };
    render(<RoomRecorder invitation={invitation} user={user} streams={{ local, remote: null }} consent service={service} />);
    fireEvent.click(screen.getByRole('button', { name: 'Alusta salvestamist' }));
    await screen.findByText(/Salvestan/);
    // the microphone is switched: the next file records the new track, not the ended one
    tracks = [{ kind: 'audio', readyState: 'live', id: 'mic-2' }];
    fireEvent.click(screen.getByRole('button', { name: /Tekst kohe/ }));
    expect(FakeRecorder.all.at(-1).stream.getAudioTracks()[0].id).toBe('mic-2');
    // the browser refuses the tuned options once: the plain recorder is used
    const start = FakeRecorder.prototype.start;
    let refusals = 1;
    FakeRecorder.prototype.start = function startOnce() { if (this.opts && refusals > 0) { refusals -= 1; throw new Error('NotSupportedError'); } return start.call(this); };
    fireEvent.click(screen.getByRole('button', { name: /Tekst kohe/ }));
    expect(FakeRecorder.all.at(-1).opts).toBeUndefined();
    expect(FakeRecorder.all.at(-1).state).toBe('recording');
    // no live microphone any more: the room says so (no throw from the timer)
    FakeRecorder.prototype.start = start;
    tracks = [{ kind: 'audio', readyState: 'ended', id: 'mic-2' }];
    fireEvent.click(screen.getByRole('button', { name: /Tekst kohe/ }));
    expect(await screen.findByText(/Salvestus katkes/)).toBeInTheDocument();
  });

  it('„Tekst kohe” closes the files at once, asks the Mac for text and shows it as it comes; speech at 32 kbit/s', async () => {
    let push = () => {};
    const service = {
      start: vi.fn(async () => ({ id: 'inv-1_2' })),
      uploadSegment: vi.fn(async () => ({})),
      finish: vi.fn(async () => ''),
      requestText: vi.fn(async () => '2026-10-09T16:00:00.000Z'),
      subscribeRecording: vi.fn((_id, onData) => { push = onData; onData({ id: 'inv-1_2', transcript: [] }); return () => {}; }),
    };
    render(<RoomRecorder invitation={invitation} user={user} streams={{ local: stream(), remote: null }} consent subject="Eesti keel" service={service} />);
    fireEvent.click(screen.getByRole('button', { name: 'Alusta salvestamist' }));
    await screen.findByText(/Salvestan/);
    expect(FakeRecorder.all[0].opts.audioBitsPerSecond).toBe(32000);
    fireEvent.click(screen.getByRole('button', { name: /Tekst kohe/ }));
    await waitFor(() => expect(service.requestText).toHaveBeenCalledWith('inv-1_2'));
    expect(service.uploadSegment).toHaveBeenCalledWith(expect.objectContaining({ track: 'teacher', seq: 0 }));
    expect(await screen.findByText(/Teen teksti/)).toBeInTheDocument();
    act(() => push({ id: 'inv-1_2', language: 'et', textDoneAt: '2026-10-09T16:00:30.000Z', transcript: [{ speaker: 'teacher', startMs: 0, text: 'Räägi oma päevast.', lang: 'et' }] }));
    expect(await screen.findByText('Räägi oma päevast.')).toBeInTheDocument();
    expect(screen.queryByText(/Teen teksti/)).toBeNull();
  });

  it('auto: starts with the call, closes the files when the call ends and starts again on the next call', async () => {
    const service = { start: vi.fn(async () => ({ id: `inv-1_${service.start.mock.calls.length}` })), uploadSegment: vi.fn(async () => ({})), finish: vi.fn(async () => '') };
    const onStateChange = vi.fn();
    const { rerender } = render(<RoomRecorder invitation={invitation} user={user} streams={{ local: null }} consent auto onStateChange={onStateChange} service={service} />);
    expect(screen.getByText('Salvestamine algab koos kõnega.')).toBeInTheDocument();
    expect(service.start).not.toHaveBeenCalled();
    rerender(<RoomRecorder invitation={invitation} user={user} streams={{ local: stream(), remote: null }} consent auto onStateChange={onStateChange} service={service} />);
    await screen.findByText(/Salvestan/);
    expect(service.start).toHaveBeenCalledTimes(1);
    // the parent hears about the recording from an effect after the text is shown: wait for it (slow CI)
    await waitFor(() => expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ recording: true, error: '' })));
    rerender(<RoomRecorder invitation={invitation} user={user} streams={{ local: null }} consent auto onStateChange={onStateChange} service={service} />);
    await waitFor(() => expect(service.finish).toHaveBeenCalledWith('inv-1_1'), { timeout: 3000 });
    await waitFor(() => expect(onStateChange).toHaveBeenLastCalledWith(expect.objectContaining({ recording: false, error: '' })));
    rerender(<RoomRecorder invitation={invitation} user={user} streams={{ local: stream(), remote: null }} consent auto onStateChange={onStateChange} service={service} />);
    await waitFor(() => expect(service.start).toHaveBeenCalledTimes(2));
  });

  it('auto: a manual stop is respected for the rest of the call', async () => {
    const service = { start: vi.fn(async () => ({ id: 'inv-1_1' })), uploadSegment: vi.fn(async () => ({})), finish: vi.fn(async () => '') };
    const local = stream();
    render(<RoomRecorder invitation={invitation} user={user} streams={{ local, remote: null }} consent auto service={service} />);
    fireEvent.click(await screen.findByRole('button', { name: /Lõpeta salvestamine/ }));
    await waitFor(() => expect(service.finish).toHaveBeenCalled(), { timeout: 3000 });
    expect(await screen.findByRole('button', { name: 'Alusta salvestamist' })).toBeInTheDocument();
    expect(service.start).toHaveBeenCalledTimes(1);
  });

  it('auto: never records a card marked „Ei salvesta”', async () => {
    const service = { start: vi.fn(), uploadSegment: vi.fn(), finish: vi.fn() };
    render(<RoomRecorder invitation={invitation} user={user} streams={{ local: stream() }} consent={false} auto service={service} />);
    await new Promise((resolve) => { globalThis.setTimeout(resolve, 20); });
    expect(service.start).not.toHaveBeenCalled();
  });

  it('auto: leaving the room mid-recording hands the recording to the transcriber', async () => {
    const service = { start: vi.fn(async () => ({ id: 'inv-1_1' })), uploadSegment: vi.fn(async () => ({})), finish: vi.fn(async () => '') };
    const { unmount } = render(<RoomRecorder invitation={invitation} user={user} streams={{ local: stream(), remote: null }} consent auto service={service} />);
    await screen.findByText(/Salvestan/);
    unmount();
    await waitFor(() => expect(service.finish).toHaveBeenCalledWith('inv-1_1'), { timeout: 3000 });
    expect(service.uploadSegment).toHaveBeenCalledWith(expect.objectContaining({ track: 'teacher' }));
  });

  it('never reuses a file number when the student reconnects or the teacher switches the microphone', async () => {
    const service = { start: vi.fn(async () => ({ id: 'inv-1_1' })), uploadSegment: vi.fn(async () => ({})), finish: vi.fn(async () => '') };
    const local1 = stream();
    const { rerender } = render(<RoomRecorder invitation={invitation} user={user} streams={{ local: local1, remote: stream() }} consent auto service={service} />);
    await screen.findByText(/Salvestan/);
    rerender(<RoomRecorder invitation={invitation} user={user} streams={{ local: local1, remote: stream() }} consent auto service={service} />);
    const local2 = stream();
    rerender(<RoomRecorder invitation={invitation} user={user} streams={{ local: local2, remote: stream() }} consent auto service={service} />);
    fireEvent.click(screen.getByRole('button', { name: /Lõpeta salvestamine/ }));
    await waitFor(() => expect(service.finish).toHaveBeenCalled(), { timeout: 3000 });
    const numbers = (name) => service.uploadSegment.mock.calls.map(([seg]) => seg).filter((seg) => seg.track === name).map((seg) => seg.seq).sort();
    expect(numbers('student')).toEqual([0, 1, 2]);
    expect(numbers('teacher')).toEqual([0, 1]);
  });

  it('asks to start the camera and microphone first', async () => {
    render(<RoomRecorder invitation={invitation} user={user} streams={{ local: null }} consent service={{ start: vi.fn() }} />);
    fireEvent.click(screen.getByRole('button', { name: 'Alusta salvestamist' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Käivita enne video ja mikrofon.');
  });
});

describe('RecordingIndicator', () => {
  it('shows the student when the lesson is recorded', () => {
    let push;
    const service = { subscribeForStudent: vi.fn((_q, onData) => { push = onData; return () => {}; }) };
    render(<RecordingIndicator invitation={invitation} user={{ uid: 'su' }} service={service} />);
    expect(screen.queryByRole('status')).toBeNull();
    act(() => push([{ status: 'recording' }]));
    expect(screen.getByRole('status')).toHaveTextContent('Tundi salvestatakse');
    act(() => push([{ status: 'uploaded' }]));
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('keeps the learner\'s own microphone in files only while the indicator shows the recording', async () => {
    let push;
    const service = {
      subscribeForStudent: vi.fn((_q, onData) => { push = onData; return () => {}; }),
      uploadStudentLocal: vi.fn(async () => 'ok'),
    };
    const mic = stream();
    render(<RecordingIndicator invitation={invitation} user={{ uid: 'su' }} stream={mic} service={service} />);
    expect(FakeRecorder.all).toHaveLength(0); // nothing recorded before the teacher's recording runs
    const startedAt = new Date(Date.now() - 2000).toISOString();
    act(() => push([{ id: 'inv-1_7', status: 'recording', startedAt }]));
    expect(screen.getByRole('status')).toHaveTextContent('Tundi salvestatakse');
    expect(FakeRecorder.all).toHaveLength(1);
    expect(FakeRecorder.all[0].opts.audioBitsPerSecond).toBe(64000);
    act(() => push([{ id: 'inv-1_7', status: 'recording', startedAt, transcript: [] }]));
    expect(FakeRecorder.all).toHaveLength(1); // a new snapshot of the same recording does not restart it
    act(() => push([]));
    expect(screen.queryByRole('status')).toBeNull();
    await waitFor(() => expect(service.uploadStudentLocal).toHaveBeenCalledTimes(1));
    expect(service.uploadStudentLocal.mock.calls[0][0]).toMatchObject({ recordingId: 'inv-1_7' });
    expect(service.uploadStudentLocal.mock.calls[0][0].startMs).toBeGreaterThanOrEqual(1500);
  });
});

describe('StudentRecordingsPanel', () => {
  it('says recording needs consent (set in the student form) and opens the dialogue of a transcribed lesson', async () => {
    const service = {
      listForStudent: vi.fn().mockResolvedValue([{ id: 'r1', status: 'done', startedAt: '2026-09-29T10:00:00Z', title: 'Eesti keel', teacherName: 'Kati', segments: [{}, {}], transcript: [
        { speaker: 'teacher', startMs: 0, text: 'Tere! Mis kell sa ärkad?' },
        { speaker: 'student', startMs: 4000, text: 'Ma ärkan kell seitse.' },
      ] }]),
      setConsent: vi.fn(async ({ value }) => ({ recordingConsent: value })),
    };
    const boardService = { subscribePages: vi.fn((_id, onChange) => { onChange([{ id: 'p-29', title: 'Tund 29.09.2026', createdAt: new Date('2026-09-29T10:05:00Z') }]); return vi.fn(); }) };
    render(<MemoryRouter><StudentRecordingsPanel student={{ id: 'st-1', recordingConsent: false }} user={user} service={service} boardService={boardService} /></MemoryRouter>);
    expect(screen.queryByText(/salvesta/i)).toBeNull(); // no notice on the card (owner 2026-12-21)
    expect(screen.queryByRole('button', { name: 'Märgi nõusolek saadud' })).toBeNull();
    expect(await screen.findByRole('link', { name: /Tahvel/ })).toHaveAttribute('href', '/board/st-1?page=p-29');
    // „Areng tundide kaupa” above the lessons, from the same recordings
    expect(screen.getByRole('heading', { name: /Areng tundide kaupa/ })).toBeInTheDocument();
    fireEvent.click(await screen.findByRole('button', { name: /Tunni analüüs/ }));
    expect(screen.getByText('Õpilase osa kõnest', { selector: 'dt' })).toBeInTheDocument();
    expect(screen.getByText('Ma ärkan kell seitse.')).toBeInTheDocument();
    expect(screen.getByText('Õpilane ütles 4 sõna')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Õpilane' }));
    expect(screen.queryByText('Tere! Mis kell sa ärkad?')).toBeNull();
  });

  it('shows no recording notice for a card without an answer', async () => {
    const service = { listForStudent: vi.fn().mockResolvedValue([]), setConsent: vi.fn() };
    render(<MemoryRouter><StudentRecordingsPanel student={{ id: 'st-1' }} user={user} service={service} boardService={{ subscribePages: vi.fn(() => vi.fn()) }} /></MemoryRouter>);
    await waitFor(() => expect(service.listForStudent).toHaveBeenCalled());
    expect(screen.queryByText(/leping|60 päeva|5 aastat|nõusolek/)).toBeNull();
  });

  it('says the text is on its way while the school computer has not transcribed it yet', async () => {
    const service = { listForStudent: vi.fn().mockResolvedValue([{ id: 'r2', status: 'uploaded', startedAt: '2026-10-04T15:00:00Z', title: 'Tund', segments: [], transcript: [] }]), setConsent: vi.fn() };
    render(<MemoryRouter><StudentRecordingsPanel student={{ id: 'st-1', recordingConsent: true }} user={user} service={service} boardService={{ subscribePages: vi.fn(() => vi.fn()) }} /></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /Tunni analüüs/ }));
    expect(screen.getByText(/Tekst ilmub siia/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Tahvel/ })).toHaveAttribute('href', '/board/st-1');
  });

  it('uses English for English learners', () => {
    expect(recordingLanguage('Inglise keel')).toBe('en');
    expect(recordingLanguage('Eesti keel')).toBe('et');
  });
});
