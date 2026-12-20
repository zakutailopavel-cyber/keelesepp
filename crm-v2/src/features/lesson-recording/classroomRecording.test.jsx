import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createClassroomRecorder, ROOM_AUDIO } from './classroomRecorder.js';
import { createRecordingState, IDLE } from './classroomRecordingState.js';
import ClassroomRecordButton from './ClassroomRecordButton.jsx';
import ClassroomRecordingPill from './ClassroomRecordingPill.jsx';
import { classroomRecordingId } from '../../services/firebase/lessonRecordings.js';
import { clipAt } from './recordingAudio.js';
import { lessonAnalysis } from './lessonTimeline.js';

class FakeRecorder {
  static isTypeSupported() { return true; }
  static all = [];
  constructor(stream, opts) { this.stream = stream; this.opts = opts; this.mimeType = opts?.mimeType || 'audio/webm'; this.state = 'inactive'; FakeRecorder.all.push(this); }
  start() { this.state = 'recording'; }
  stop() { this.state = 'inactive'; this.ondataavailable?.({ data: new globalThis.Blob(['x'], { type: this.mimeType }) }); this.onstop?.(); }
}

function setup({ wakeLock = 'ok', mic = 'ok', startFails = false } = {}) {
  const micTrack = { kind: 'audio', readyState: 'live', stop: vi.fn(), addEventListener: vi.fn() };
  const stream = { getAudioTracks: () => [micTrack], getTracks: () => [micTrack] };
  const lock = { release: vi.fn(async () => {}), addEventListener: vi.fn() };
  const media = { getUserMedia: vi.fn(async () => { if (mic !== 'ok') throw new Error('NotAllowedError'); return stream; }) };
  const doc = { visibilityState: 'visible', addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const win = { addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const service = {
    startClassroom: vi.fn(async ({ student }) => { if (startFails) throw new Error('Puudub luba.'); return { id: `class_${student.id}_1` }; }),
    uploadSegment: vi.fn(async () => ({})),
    finish: vi.fn(async () => ''),
  };
  const store = createRecordingState();
  const recorder = createClassroomRecorder({
    service, store, settleMs: 0,
    env: () => ({ media, wakeLock: wakeLock === 'ok' ? { request: vi.fn(async () => lock) } : wakeLock === 'refused' ? { request: vi.fn(async () => { throw new Error('denied'); }) } : null, doc, win }),
  });
  return { recorder, store, service, media, micTrack, lock, doc, win };
}

const student = { id: 'st-1', name: 'Mari Tamm', subject: 'Eesti keel', recordingConsent: true };
const item = { id: 'sch-1', occurrenceId: 'sch-1:2026-12-11', occurrenceDate: '2026-12-11', time: '10:00', subject: 'Eesti keel' };
const user = { uid: 't1', displayName: 'Kati' };

beforeEach(() => {
  FakeRecorder.all = [];
  globalThis.MediaRecorder = FakeRecorder;
  globalThis.MediaStream = class { constructor(tracks) { this.tracks = tracks; } getAudioTracks() { return this.tracks; } };
});
afterEach(() => { delete globalThis.MediaRecorder; vi.useRealTimers(); });

describe('classroom recorder (one button, one room track)', () => {
  it('records the room microphone as one `room` track and closes the files on stop', async () => {
    const { recorder, store, service, media, micTrack, lock, doc, win } = setup();
    expect(await recorder.start({ student, lesson: { scheduleId: 'sch-1', occurrenceDate: '2026-12-11', occurrenceId: item.occurrenceId }, user, subject: 'Eesti keel' })).toBe(true);
    expect(media.getUserMedia).toHaveBeenCalledWith({ audio: ROOM_AUDIO });
    expect(service.startClassroom).toHaveBeenCalledWith(expect.objectContaining({ student, user, lesson: expect.objectContaining({ scheduleId: 'sch-1', occurrenceDate: '2026-12-11' }) }));
    expect(store.get()).toMatchObject({ status: 'recording', recordingId: 'class_st-1_1', occurrenceId: item.occurrenceId, awake: true });
    expect(FakeRecorder.all).toHaveLength(1);
    expect(FakeRecorder.all[0].opts).toMatchObject({ audioBitsPerSecond: 32000 });
    expect(win.addEventListener).toHaveBeenCalledWith('beforeunload', expect.any(Function));
    expect(doc.addEventListener).toHaveBeenCalledWith('visibilitychange', expect.any(Function));

    expect(await recorder.start({ student, lesson: {}, user })).toBe(false); // one recording at a time

    expect(await recorder.stop()).toBe(true);
    expect(service.uploadSegment).toHaveBeenCalledWith(expect.objectContaining({ recordingId: 'class_st-1_1', track: 'room', seq: 0 }));
    expect(service.finish).toHaveBeenCalledWith('class_st-1_1');
    expect(micTrack.stop).toHaveBeenCalled();
    expect(lock.release).toHaveBeenCalled();
    expect(win.removeEventListener).toHaveBeenCalledWith('beforeunload', expect.any(Function));
    expect(store.get()).toMatchObject({ status: 'idle', recordingId: '', doneOccurrenceId: item.occurrenceId, error: '' });
  });

  it('without Wake Lock says „hoia ekraan sees” (awake false) and still records', async () => {
    const { recorder, store } = setup({ wakeLock: 'none' });
    await recorder.start({ student, lesson: {}, user });
    expect(store.get()).toMatchObject({ status: 'recording', awake: false });
    const refused = setup({ wakeLock: 'refused' });
    await refused.recorder.start({ student, lesson: {}, user });
    expect(refused.store.get()).toMatchObject({ status: 'recording', awake: false });
  });

  it('a refused microphone or a refused start leaves nothing running', async () => {
    const noMic = setup({ mic: 'denied' });
    expect(await noMic.recorder.start({ student, lesson: {}, user })).toBe(false);
    expect(noMic.service.startClassroom).not.toHaveBeenCalled();
    expect(noMic.store.get()).toMatchObject({ status: 'idle', error: expect.stringMatching(/Mikrofoni ei saanud/) });

    const refused = setup({ startFails: true });
    expect(await refused.recorder.start({ student, lesson: {}, user })).toBe(false);
    expect(refused.micTrack.stop).toHaveBeenCalled();
    expect(refused.store.get()).toMatchObject({ status: 'idle', error: 'Puudub luba.' });
  });

  it('ids never look like a Live recording id', () => {
    expect(classroomRecordingId('st-1', 1765440000000)).toBe('class_st-1_1765440000000');
  });
});

describe('ClassroomRecordButton on the lesson card', () => {
  it('one button starts; time and „Lõpeta” while it records; „Salvestatud” after', async () => {
    const { recorder, store } = setup();
    render(<ClassroomRecordButton item={item} student={student} user={user} recorder={recorder} store={store} />);
    expect(screen.getByText(/Õpilane ei pea midagi tegema/)).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Salvesta tund klassis/ })); });
    expect(await screen.findByText(/Salvestan klassis · 0:00/)).toBeInTheDocument();
    expect(screen.getByText(/Ekraan jääb sisse/)).toBeInTheDocument();
    expect(store.get().cardShown).toBe(1); // the shell pill stays away while the card shows the recording
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Lõpeta/ })); });
    expect(await screen.findByText(/Salvestatud/)).toBeInTheDocument();
  });

  it('records a card without an answer (the contract)', () => {
    const { recorder, store } = setup();
    const { recordingConsent, ...card } = student; // eslint-disable-line no-unused-vars
    render(<ClassroomRecordButton item={item} student={card} user={user} recorder={recorder} store={store} />);
    expect(screen.getByRole('button', { name: /Salvesta tund klassis/ })).toBeEnabled();
  });

  it('does not record a card marked „Ei salvesta”', () => {
    const { recorder, store } = setup();
    render(<ClassroomRecordButton item={item} student={{ ...student, recordingConsent: false }} user={user} recorder={recorder} store={store} />);
    expect(screen.getByRole('button', { name: /Salvesta tund klassis/ })).toBeDisabled();
    expect(screen.getByText(/Ei salvesta/)).toBeInTheDocument();
  });

  it('another lesson being recorded: says so and offers to stop it', () => {
    const store = createRecordingState({ ...IDLE, status: 'recording', occurrenceId: 'other:2026-12-11', studentName: 'Jaan Kask', t0: Date.now() });
    const recorder = { start: vi.fn(), stop: vi.fn() };
    render(<ClassroomRecordButton item={item} student={student} user={user} recorder={recorder} store={store} />);
    expect(screen.getByText(/Käib teise tunni salvestus \(Jaan Kask\)/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Lõpeta see salvestus/ }));
    expect(recorder.stop).toHaveBeenCalled();
  });

  it('warns to keep the screen on when it cannot be kept on', () => {
    const store = createRecordingState({ ...IDLE, status: 'recording', occurrenceId: item.occurrenceId, t0: Date.now(), awake: false });
    render(<ClassroomRecordButton item={item} student={student} user={user} recorder={{ start: vi.fn(), stop: vi.fn() }} store={store} />);
    expect(screen.getByText(/Hoia ekraan sees/)).toBeInTheDocument();
  });
});

describe('ClassroomRecordingPill in the shell', () => {
  it('nothing while idle; time + „Lõpeta” while recording', async () => {
    const store = createRecordingState();
    const stop = vi.fn();
    const { container } = render(<ClassroomRecordingPill store={store} stop={stop} />);
    expect(container).toBeEmptyDOMElement();
    act(() => store.set({ status: 'recording', t0: Date.now() - 65000, studentName: 'Mari Tamm' }));
    await waitFor(() => expect(screen.getByText(/Salvestan klassis · 1:0\d/)).toBeInTheDocument());
    expect(screen.getByText('Mari Tamm')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Lõpeta/ }));
    expect(stop).toHaveBeenCalled();
    act(() => store.set({ cardShown: 1 }));
    expect(screen.queryByText(/Salvestan klassis/)).toBeNull();
  });
});

describe('a room track in the lesson views', () => {
  it('plays the room file and leaves room lines out of the speaking share', () => {
    const segments = [{ track: 'room', seq: 0, path: 'lessonRecordings/class_st-1_1/room_000.webm', startMs: 0, durationMs: 300000 }];
    expect(clipAt(segments, 10000)).toMatchObject({ path: segments[0].path, track: 'room' });
    const a = lessonAnalysis([{ speaker: 'room', text: 'Tere, kuidas läheb?', startMs: 0, endMs: 2000 }]);
    expect(a.studentShare).toBe(0);
    expect(a.student.words).toBe(0);
  });
});

// „Salvesta Meet-tund” (owner 2026-12-15): own microphone + the Meet tab's sound as two tracks
function meetSetup({ tabAudio = true, share = 'ok' } = {}) {
  const micTrack = { kind: 'audio', readyState: 'live', stop: vi.fn(), addEventListener: vi.fn() };
  const tabTrack = { kind: 'audio', readyState: 'live', stop: vi.fn(), addEventListener: vi.fn() };
  const videoTrack = { kind: 'video', readyState: 'live', stop: vi.fn() };
  const mic = { getAudioTracks: () => [micTrack], getTracks: () => [micTrack] };
  const display = { getAudioTracks: () => (tabAudio ? [tabTrack] : []), getTracks: () => (tabAudio ? [videoTrack, tabTrack] : [videoTrack]) };
  const media = {
    getUserMedia: vi.fn(async () => mic),
    getDisplayMedia: vi.fn(async () => { if (share !== 'ok') throw new Error('NotAllowedError'); return display; }),
  };
  const service = {
    startClassroom: vi.fn(async ({ student }) => ({ id: `class_${student.id}_1` })),
    uploadSegment: vi.fn(async () => ({})),
    finish: vi.fn(async () => ''),
  };
  const store = createRecordingState();
  const recorder = createClassroomRecorder({
    service, store, settleMs: 0,
    env: () => ({ media, wakeLock: null, doc: null, win: null, AudioContext: null }),
  });
  return { recorder, store, service, media, micTrack, tabTrack, videoTrack };
}

describe('Meet recorder (own microphone + the Meet tab)', () => {
  it('records `teacher` and `student` tracks, never the video, and stops everything', async () => {
    const { recorder, store, service, media, micTrack, tabTrack, videoTrack } = meetSetup();
    expect(await recorder.startMeet({ student, lesson: { scheduleId: 'sch-1', occurrenceDate: '2026-12-11', occurrenceId: item.occurrenceId, title: 'Eesti keel · 10:00' }, user, subject: 'Eesti keel' })).toBe(true);
    expect(media.getDisplayMedia).toHaveBeenCalledWith(expect.objectContaining({ audio: expect.any(Object) }));
    expect(service.startClassroom).toHaveBeenCalledWith(expect.objectContaining({ mode: 'meet', lesson: expect.objectContaining({ title: 'Eesti keel · 10:00 · Meet' }) }));
    expect(store.get()).toMatchObject({ status: 'recording', mode: 'meet', recordingId: 'class_st-1_1' });
    expect(FakeRecorder.all).toHaveLength(2);
    expect(FakeRecorder.all.every((r) => r.stream.getAudioTracks().every((t) => t.kind === 'audio'))).toBe(true);

    expect(await recorder.stop()).toBe(true);
    const tracks = service.uploadSegment.mock.calls.map(([seg]) => seg.track).sort();
    expect(tracks).toEqual(['student', 'teacher']);
    expect(micTrack.stop).toHaveBeenCalled();
    expect(tabTrack.stop).toHaveBeenCalled();
    expect(videoTrack.stop).toHaveBeenCalled();
    expect(store.get()).toMatchObject({ status: 'idle', mode: 'meet', doneOccurrenceId: item.occurrenceId });
  });

  it('without the tab sound nothing starts and the teacher is told what to tick', async () => {
    const { recorder, store, service, videoTrack } = meetSetup({ tabAudio: false });
    expect(await recorder.startMeet({ student, lesson: {}, user })).toBe(false);
    expect(service.startClassroom).not.toHaveBeenCalled();
    expect(videoTrack.stop).toHaveBeenCalled();
    expect(store.get()).toMatchObject({ status: 'idle', error: expect.stringContaining('Jaga ka vahelehe heli') });
  });

  it('a cancelled share dialog leaves no recording', async () => {
    const { recorder, store, service } = meetSetup({ share: 'no' });
    expect(await recorder.startMeet({ student, lesson: {}, user })).toBe(false);
    expect(service.startClassroom).not.toHaveBeenCalled();
    expect(store.get().status).toBe('idle');
  });

  it('the card shows „Salvesta Meet-tund” only where the browser can share a tab', () => {
    const store = createRecordingState();
    const startMeet = vi.fn();
    const { rerender } = render(<ClassroomRecordButton item={item} student={student} user={user} store={store} recorder={{ start: vi.fn(), startMeet, stop: vi.fn() }} meetSupported />);
    fireEvent.click(screen.getByRole('button', { name: /Salvesta Meet-tund/ }));
    expect(startMeet).toHaveBeenCalledWith(expect.objectContaining({ student, user }));
    rerender(<ClassroomRecordButton item={item} student={student} user={user} store={store} recorder={{ start: vi.fn(), startMeet, stop: vi.fn() }} meetSupported={false} />);
    expect(screen.queryByRole('button', { name: /Salvesta Meet-tund/ })).toBeNull();
  });

  it('while a Meet lesson records the card shows both loudness bars and the quiet warning', () => {
    const store = createRecordingState({ ...IDLE, status: 'recording', mode: 'meet', occurrenceId: item.occurrenceId, t0: Date.now(), levels: { teacher: 0.5, student: 0 }, studentQuiet: true });
    render(<ClassroomRecordButton item={item} student={student} user={user} store={store} recorder={{ start: vi.fn(), startMeet: vi.fn(), stop: vi.fn() }} meetSupported />);
    expect(screen.getAllByText(/Salvestan Meet-tundi/).length).toBeGreaterThan(0);
    expect(screen.getByRole('meter', { name: 'Sina (mikrofon)' })).toBeTruthy();
    expect(screen.getByRole('meter', { name: 'Õpilane (Meet)' })).toBeTruthy();
    expect(screen.getByText(/Meetist ei tule heli/)).toBeTruthy();
  });
});

describe('Meet recorder — stopping safely (Astra review)', () => {
  it('„Katkesta” while the microphone prompt is open releases the shared tab and records nothing', async () => {
    const { recorder, store, service, media, tabTrack } = meetSetup();
    let allowMic;
    media.getUserMedia = vi.fn(() => new Promise((resolve) => { allowMic = resolve; }));
    const started = recorder.startMeet({ student, lesson: {}, user });
    await waitFor(() => expect(media.getUserMedia).toHaveBeenCalled());
    expect(store.get().status).toBe('starting');
    await recorder.stop();
    expect(tabTrack.stop).toHaveBeenCalled();
    const micTrack = { stop: vi.fn() };
    allowMic({ getAudioTracks: () => [micTrack], getTracks: () => [micTrack] });
    expect(await started).toBe(false);
    expect(micTrack.stop).toHaveBeenCalled();
    expect(service.startClassroom).not.toHaveBeenCalled();
    expect(store.get().status).toBe('idle');
  });

  it('a late last file of one lesson goes to that lesson, and the devices are released before the uploads end', async () => {
    const { recorder, service, micTrack } = meetSetup();
    const held = [];
    service.uploadSegment = vi.fn(() => new Promise((resolve) => { held.push(resolve); }));
    await recorder.startMeet({ student, lesson: {}, user });
    const stopping = recorder.stop();
    await waitFor(() => expect(micTrack.stop).toHaveBeenCalled());
    expect(service.finish).not.toHaveBeenCalled();
    held.forEach((resolve) => resolve({}));
    await stopping;
    expect(service.uploadSegment.mock.calls.every(([seg]) => seg.recordingId === 'class_st-1_1')).toBe(true);
  });

  it('the shell pill shows a recording problem', () => {
    const store = createRecordingState({ ...IDLE, status: 'recording', mode: 'meet', t0: Date.now(), error: 'Meeti jagamine lõppes — õpilase heli enam ei salvestu. Vajuta „Lõpeta”.' });
    render(<ClassroomRecordingPill store={store} stop={vi.fn()} />);
    expect(screen.getByRole('alert').textContent).toMatch(/Meeti jagamine lõppes/);
  });
});
