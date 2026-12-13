import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { ERROR_CLIP_MS, ERROR_LEAD_MS, canPlayAt, clipAt, playableSegments } from './recordingAudio.js';
import { applyErrorReview, confirmKey, confirmationEntry, errorKey, isActiveDismissal } from './errorReview.js';
import { countableErrors } from './countableErrors.js';
import { LessonAi } from './TranscriptView.jsx';

// fictional lesson (no real learner): two student files and one teacher file
const segments = [
  { track: 'student', path: 'lessonRecordings/r1/student_000.webm', startMs: 0, durationMs: 300000 },
  { track: 'student', path: 'lessonRecordings/r1/student_001.webm', startMs: 300000, durationMs: 300000 },
  { track: 'teacher', path: 'lessonRecordings/r1/teacher_000.webm', startMs: 0, durationMs: 700000 },
];
const sure = { startMs: 21000, said: 'ma pean juua teed', corrected: 'ma pean jooma teed', kind: 'vorm' };
const unsure = { startMs: 320000, said: 'Ma tahan broneerida aega.', corrected: 'Ma tahaksin aega broneerida.', kind: 'vorm', unsure: true, guard: 'sõna vahetus' };

describe('recordingAudio: where a clip plays', () => {
  it('no audio after the 60-day deletion or without files', () => {
    expect(playableSegments({ segments })).toHaveLength(3);
    expect(playableSegments({ segments, audioDeletedAt: '2026-12-10T00:00:00Z' })).toEqual([]);
    expect(playableSegments({ segments: [{ track: 'student' }] })).toEqual([]);
    expect(playableSegments(null)).toEqual([]);
    expect(canPlayAt(1000, segments)).toBe(true);
    expect(canPlayAt(undefined, segments)).toBe(false);
    expect(canPlayAt(1000, [])).toBe(false);
  });

  it('an error plays the student file from 2 s before it for 8 s', () => {
    const clip = clipAt(segments, 320000, { track: 'student', lead: ERROR_LEAD_MS, length: ERROR_CLIP_MS });
    expect(clip).toEqual({ path: 'lessonRecordings/r1/student_001.webm', offset: 18, at: 318000, track: 'student', until: 26 });
    // the start of the lesson does not go below zero
    expect(clipAt(segments, 500, { lead: ERROR_LEAD_MS, length: ERROR_CLIP_MS })).toMatchObject({ offset: 0, at: 0, until: 8 });
  });

  it('a moment keeps the old 3 s lead and no stop; without a student file it falls back to the teacher', () => {
    expect(clipAt(segments, 310000)).toMatchObject({ path: 'lessonRecordings/r1/student_001.webm', offset: 7, until: null });
    expect(clipAt(segments.filter((s) => s.track === 'teacher'), 50000, { track: 'student' })).toMatchObject({ track: 'teacher', offset: 47 });
    expect(clipAt([], 1000)).toBeNull();
  });
});

describe('errorReview: „Viga” confirms an unsure error', () => {
  const analysis = { errors: [sure, unsure], focus: [] };
  it('the confirmed error is no longer unsure and counts; it is never read as „Pole viga”', () => {
    expect(countableErrors(applyErrorReview(analysis, {}).errors)).toEqual([sure]);
    const entry = confirmationEntry({ user: { uid: 't1', displayName: 'Mari Tamm' }, at: '2026-12-11T10:00:00Z' });
    expect(entry).toEqual({ confirmedAt: '2026-12-11T10:00:00Z', byUid: 't1', byName: 'Mari Tamm' });
    expect(isActiveDismissal(entry)).toBe(false);
    const key = confirmKey(errorKey(unsure));
    expect(key).toMatch(/^ce[0-9a-z]+$/);
    const reviewed = applyErrorReview(analysis, { [key]: entry });
    expect(reviewed.errors).toHaveLength(2);
    expect(reviewed.errors[1]).toMatchObject({ said: unsure.said, unsure: false, confirmed: entry });
    expect(reviewed.errors[1].guard).toBeUndefined();
    expect(countableErrors(reviewed.errors)).toHaveLength(2);
    // „Pole viga” still wins
    const both = applyErrorReview(analysis, { [key]: entry, [errorKey(unsure)]: { said: unsure.said, corrected: unsure.corrected, at: '2026-12-11T11:00:00Z' } });
    expect(both.errors).toEqual([sure]);
  });
});

describe('LessonAi: „▶ Kuula” and „Viga” at the errors', () => {
  const recording = { id: 'r1', studentId: 'st-x', segments, analysis: { errors: [sure, unsure], focus: [] } };
  const service = () => ({
    audioUrl: vi.fn(async (path) => `https://files.example/${path}`),
    dismissError: vi.fn(), restoreError: vi.fn(),
    confirmError: vi.fn(async ({ error }) => ({ key: confirmKey(errorKey(error)), entry: confirmationEntry({ user: { uid: 't1' }, at: '2026-12-11T10:00:00Z' }) })),
  });
  const view = (rec, svc) => render(<MemoryRouter><AuthContext.Provider value={{ user: { uid: 't1', displayName: 'Õpetaja' } }}>
    <LessonAi analysis={rec.analysis} recording={rec} reviewService={svc} parts={['errors']} />
  </AuthContext.Provider></MemoryRouter>);

  it('each error with a time has „Kuula”; a click plays the student file, a second click stops', async () => {
    const svc = service();
    const { container } = view(recording, svc);
    fireEvent.click(screen.getByRole('button', { name: 'Kuula viga 5:20' }));
    await waitFor(() => expect(svc.audioUrl).toHaveBeenCalledWith('lessonRecordings/r1/student_001.webm'));
    const audio = container.querySelector('.lesson-ai audio');
    await waitFor(() => expect(audio.getAttribute('src')).toBe('https://files.example/lessonRecordings/r1/student_001.webm'));
    const stop = await screen.findByRole('button', { name: 'Peata 5:20' });
    fireEvent.click(stop);
    expect(screen.getByRole('button', { name: 'Kuula viga 5:20' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^Kuula viga/ })).toHaveLength(2);
  });

  it('an unsure error is tinted, „Viga” confirms it after listening', async () => {
    const svc = service();
    const { container } = view(recording, svc);
    const row = container.querySelector('li.is-unsure');
    expect(within(row).getByText('kontrolli salvestisest')).toBeInTheDocument();
    expect(container.querySelectorAll('li.is-unsure')).toHaveLength(1);
    // only the unsure one has „Viga”
    expect(screen.getAllByRole('button', { name: 'Viga' })).toHaveLength(1);
    fireEvent.click(within(row).getByRole('button', { name: 'Viga' }));
    await waitFor(() => expect(svc.confirmError).toHaveBeenCalledWith(expect.objectContaining({ recording, error: unsure })));
    await waitFor(() => expect(container.querySelector('li.is-unsure')).toBeNull());
    expect(screen.getByText('kuulatud')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Viga' })).toBeNull();
  });

  it('no „Kuula” after the audio is deleted (the text stays) or for an error without a time', () => {
    view({ ...recording, audioDeletedAt: '2026-12-10T00:00:00Z' }, service());
    expect(screen.queryByRole('button', { name: /^Kuula/ })).toBeNull();
    expect(screen.getByText('Õpilase vead (2)')).toBeInTheDocument();
    expect(screen.getByText('kontrolli salvestisest')).toBeInTheDocument();
  });

  it('an error without a time has no „Kuula”', () => {
    view({ ...recording, analysis: { errors: [{ ...sure, startMs: undefined }], focus: [] } }, service());
    expect(screen.queryByRole('button', { name: /^Kuula/ })).toBeNull();
  });
});
