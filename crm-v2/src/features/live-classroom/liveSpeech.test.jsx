import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LiveSpeechCard from './LiveSpeechCard.jsx';
import { correctedSentence, errorMomentLabel, homeworkTask, lessonClock, lineTokens, liveLines, liveStatus, sentenceAt } from './liveSpeech.js';

const docs = [
  { id: '000002', seq: 2, startMs: 72000, text: 'Treener ütles, et mul on vaja rohkem jooksma.', errors: [{ from: 7, to: 8, fix: 'joosta', kind: 'vorm' }], status: 'done' },
  { id: '000001', seq: 1, startMs: 65000, text: 'Eile ma lähen trenni pärast kooli.', errors: [{ from: 1, to: 1, fix: 'läksin' }, { from: 2, to: 3, fix: '' }], status: 'done' },
  { id: '000003', seq: 3, startMs: 80000, text: 'Ma tahan järgmisel aastal osaleda.', errors: [], status: 'checking' },
  { id: '000004', seq: 4, startMs: 90000, text: '', status: 'skipped' },
];

describe('liveSpeech helpers', () => {
  it('orders lines, keeps the newest at the bottom and counts late skips', () => {
    const { lines, skipped } = liveLines(docs);
    expect(lines.map((l) => l.seq)).toEqual([1, 2, 3]);
    expect(lines[2].checking).toBe(true);
    expect(skipped).toBe(1);
    expect(lessonClock(65000)).toBe('1:05');
  });

  it('turns errors into tokens: a missing word, an extra word, a wrong form', () => {
    const [first, second] = liveLines(docs).lines;
    expect(lineTokens(first).map((t) => (t.error ? (t.insert ? `+${t.insert}` : `[${t.text}→${t.error.fix}]`) : t.text))).toEqual(['Eile', '+läksin', 'ma', '[lähen→]', 'trenni pärast kooli.']);
    expect(lineTokens(second).filter((t) => t.error).map((t) => t.text)).toEqual(['jooksma.']);
    // overlapping / broken errors are dropped, never crash
    expect(lineTokens({ text: 'a b c', errors: [{ from: 0, to: 2, fix: 'x' }, { from: 1, to: 2, fix: 'y' }] }).map((t) => t.text || t.insert)).toEqual(['a b', 'c']);
  });

  it('builds the moment label, the homework task and the corrected sentence', () => {
    expect(errorMomentLabel({ said: 'jooksma.', fix: 'joosta' })).toBe('Viga: jooksma. → joosta');
    expect(errorMomentLabel({ said: 'x'.repeat(100), fix: 'y' }).length).toBe(80);
    expect(sentenceAt('Tere. Ma lähen kool. Jah', 3)).toBe('Ma lähen kool.');
    expect(homeworkTask('Ma lähen kool.')).toBe('Paranda oma lause tunnist: „Ma lähen kool.”');
    expect(correctedSentence('Tere. Ma lähen kool.', { from: 3, to: 4, fix: 'kooli.' })).toBe('Ma lähen kooli.');
  });

  it('status: consent, Mac offline, waiting, live loop off, listening', () => {
    expect(liveStatus({ consent: false })).toBe('consent');
    expect(liveStatus({ recording: true, transcriber: { known: true, online: false } })).toBe('offline');
    expect(liveStatus({ recording: false, transcriber: { known: true, online: true, live: true } })).toBe('waiting');
    expect(liveStatus({ recording: true, transcriber: { known: true, online: true, live: false } })).toBe('off');
    expect(liveStatus({ recording: true, transcriber: { known: true, online: true, live: true } })).toBe('listening');
  });
});

describe('LiveSpeechCard', () => {
  const invitation = { id: 'inv-1', studentId: 'st-1', teacherUid: 't1', studentName: 'Õpilane' };
  const user = { uid: 't1', displayName: 'Õpetaja' };
  const recording = { id: 'inv-1_1000', t0: 1000 };
  const transcriber = { known: true, online: true, live: true };

  it('shows the lines with errors and lets the teacher mark one and give it as homework', async () => {
    const service = { subscribeLiveLines: vi.fn((id, onData) => { onData(docs); return () => {}; }) };
    const moments = { add: vi.fn(async (r) => r) };
    const homework = { createFromLesson: vi.fn(async () => ({ id: 'h1' })) };
    render(<LiveSpeechCard invitation={invitation} user={user} recording={recording} consent transcriber={transcriber} service={service} moments={moments} homework={homework} />);
    expect(service.subscribeLiveLines).toHaveBeenCalledWith('inv-1_1000', expect.any(Function), expect.any(Function));
    expect(screen.getByRole('status').textContent).toContain('kuulab');
    expect(screen.getByText('Ma tahan järgmisel aastal osaleda.', { exact: false })).toBeTruthy();
    expect(screen.getByText(/1 lõiku jäi vahele/)).toBeTruthy();

    fireEvent.click(screen.getByText('jooksma.').closest('button'));
    fireEvent.click(screen.getByRole('button', { name: /Vigade hulka/ }));
    await waitFor(() => expect(moments.add).toHaveBeenCalledTimes(1));
    const mark = moments.add.mock.calls[0][0];
    expect(mark).toMatchObject({ invitationId: 'inv-1', recordingId: 'inv-1_1000', atMs: 72000, label: 'Viga: jooksma. → joosta', studentId: 'st-1' });
    expect(await screen.findByRole('button', { name: /Vigade hulgas/ })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Lisa kodutöösse/ }));
    await waitFor(() => expect(homework.createFromLesson).toHaveBeenCalledTimes(1));
    expect(homework.createFromLesson.mock.calls[0][0]).toMatchObject({ invitation, task: 'Paranda oma lause tunnist: „Treener ütles, et mul on vaja rohkem jooksma.”' });
  });

  it('says when the Mac is not there and subscribes to nothing without a recording', () => {
    const service = { subscribeLiveLines: vi.fn(() => () => {}) };
    render(<LiveSpeechCard invitation={invitation} user={user} recording={null} consent transcriber={{ known: true, online: false }} service={service} />);
    expect(service.subscribeLiveLines).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toContain('Mac pole kättesaadav');
  });
});
