import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const report = vi.fn();
vi.mock('../client-errors/clientErrorReporter.js', async (orig) => ({ ...(await orig()), clientErrors: { report: (...args) => report(...args) } }));
const { useLiveCall, STUDENT_LOST_REPORT_MS } = await import('./useLiveCall.js');

const track = (kind) => ({ kind, enabled: true, stop: vi.fn(), getSettings: () => ({}) });
const streamOf = (...tracks) => ({ getTracks: () => tracks, getAudioTracks: () => tracks.filter((t) => t.kind === 'audio'), getVideoTracks: () => tracks.filter((t) => t.kind === 'video') });
function setup() {
  const peers = [];
  let push = null;
  const peerFactory = () => {
    const peer = { connectionState: 'new', iceConnectionState: 'disconnected', addTrack: vi.fn(), getSenders: () => [], setRemoteDescription: vi.fn().mockResolvedValue(), createAnswer: vi.fn().mockResolvedValue({ type: 'answer', sdp: 'y' }), setLocalDescription: vi.fn().mockResolvedValue(), addIceCandidate: vi.fn().mockResolvedValue(), close: vi.fn() };
    peers.push(peer);
    return peer;
  };
  const signalService = { subscribe: vi.fn((id, onSignal) => { push = onSignal; return vi.fn(); }), send: vi.fn().mockResolvedValue() };
  const mediaDevices = { getUserMedia: vi.fn(async () => streamOf(track('audio'), track('video'))), enumerateDevices: vi.fn().mockResolvedValue([]), addEventListener: vi.fn(), removeEventListener: vi.fn() };
  const hook = renderHook(() => useLiveCall({
    invitation: { id: 'inv-1', teacherName: 'Kati', studentName: 'Mari', status: 'accepted' }, role: 'student', user: { uid: 's1' },
    peerFactory, signalService, mediaDevices, turnService: null, autoAnswer: true,
    presenceService: { heartbeat: vi.fn().mockResolvedValue(), markOffline: vi.fn().mockResolvedValue(), subscribe: vi.fn(() => vi.fn()) },
  }));
  const offer = (id) => act(async () => { push({ id, type: 'offer', senderUid: 't1', sessionId: `sess-${id}`, payload: JSON.stringify({ type: 'offer', sdp: 'x' }) }); });
  const state = (peer, value) => act(() => { peer.connectionState = value; peer.onconnectionstatechange(); });
  return { ...hook, peers, offer, state, signalService };
}

afterEach(() => { vi.useRealTimers(); report.mockClear(); });

describe('student call drops (2026-12-03)', () => {
  it('a drop the teacher’s re-offer fixes is not reported', async () => {
    const { peers, offer, state, signalService } = setup();
    await offer('o1');
    await waitFor(() => expect(signalService.send).toHaveBeenCalled());
    vi.useFakeTimers();
    await state(peers[0], 'connected');
    await state(peers[0], 'failed');
    expect(report).not.toHaveBeenCalled();
    vi.useRealTimers();
    await offer('o2');
    await waitFor(() => expect(peers.length).toBe(2));
    vi.useFakeTimers();
    await state(peers[1], 'connected');
    act(() => { vi.advanceTimersByTime(STUDENT_LOST_REPORT_MS + 1000); });
    expect(report).not.toHaveBeenCalled();
  });

  it('a call that stays lost for a minute is reported once', async () => {
    const { peers, offer, state, signalService } = setup();
    await offer('o1');
    await waitFor(() => expect(signalService.send).toHaveBeenCalled());
    vi.useFakeTimers();
    await state(peers[0], 'failed');
    act(() => { vi.advanceTimersByTime(STUDENT_LOST_REPORT_MS + 1000); });
    expect(report).toHaveBeenCalledTimes(1);
    expect(report).toHaveBeenCalledWith('call', '1:1 call not recovered in 60 s (disconnected, student)');
  });
});
