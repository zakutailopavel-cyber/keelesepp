import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LiveSpeechCard from './LiveSpeechCard.jsx';
import { agoLabel, correctedSentence, errorMomentLabel, hintAsError, hintQueue, hintTokens, homeworkTask, isLagging, lessonClock, lineTokens, liveHintsOf, liveLines, liveStatus, liveSummary, sentenceAt } from './liveSpeech.js';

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

const hint = (over = {}) => ({ id: 'h-eitus', lineSeq: 2, startMs: 72000, atMs: 72000, sentence: 'Nad ei tahavad töötada.', from: 2, to: 3, said: 'tahavad', fix: 'taha', context: 'ei', kind: 'eitus', label: 'Eitus', prompt: '„Nad tahavad töötada”. Aga eitavalt?', count: 3, ...over });

describe('Abiline v2 helpers', () => {
  it('reads hints and summary; an old file without them gives none', () => {
    expect(liveHintsOf({})).toEqual([]);
    expect(liveHintsOf({ hints: [hint(), { id: 'x', kind: 'nonsense', sentence: 'a', from: 0, to: 0 }, null] }).map((h) => h.id)).toEqual(['h-eitus']);
    expect(liveSummary({}, docs)).toEqual({ total: 3, selfCorrected: 0, reading: false, lagMs: 0, waiting: 0 });
    expect(liveSummary({ summary: { total: 42, selfCorrected: 4, reading: true, lagMs: 25000, waiting: 6 } })).toEqual({ total: 42, selfCorrected: 4, reading: true, lagMs: 25000, waiting: 6 });
    expect(isLagging({ lagMs: 25000 })).toBe(true);
    expect(isLagging({ lagMs: 4000, waiting: 1 })).toBe(false);
  });

  it('queue: handled out, a stale hint gives way to a newer one, the last one stays', () => {
    const a = hint({ id: 'a', atMs: 0 }); const b = hint({ id: 'b', atMs: 200000 }); const c = hint({ id: 'c', atMs: 400000 });
    expect(hintQueue([a, b, c], {}, 410000).map((h) => h.id)).toEqual(['b', 'c']);
    expect(hintQueue([a, b, c], { b: 'said' }, 410000).map((h) => h.id)).toEqual(['c']);
    expect(hintQueue([a], {}, 900000).map((h) => h.id)).toEqual(['a']);
  });

  it('sentence pieces: struck word with its comma outside, a missing word as a gap; time ago; the action shape', () => {
    expect(hintTokens(hint())).toEqual([{ text: 'Nad ei' }, { said: 'tahavad' }, { text: 'töötada.' }]);
    expect(hintTokens(hint({ sentence: 'Palju korda, aga sõpradega.', from: 1, to: 2 }))).toEqual([{ text: 'Palju' }, { said: 'korda' }, { text: ',', glue: true }, { text: 'aga sõpradega.' }]);
    expect(hintTokens(hint({ sentence: 'Ja see väga raske.', from: 2, to: 2 }))).toEqual([{ text: 'Ja see' }, { gap: true }, { text: 'väga raske.' }]);
    expect(agoLabel(72000, 100000)).toBe('praegu');
    expect(agoLabel(0, 130000)).toBe('2 min tagasi');
    const { line, error } = hintAsError(hint());
    expect(errorMomentLabel(error)).toBe('Viga: tahavad → taha');
    expect(line.startMs).toBe(72000);
  });
});

describe('LiveSpeechCard (Abiline v2)', () => {
  const invitation = { id: 'inv-1', studentId: 'st-1', teacherUid: 't1', studentName: 'Õpilane' };
  const user = { uid: 't1', displayName: 'Õpetaja' };
  const recording = { id: 'inv-1_1000', t0: 1000 };
  const transcriber = { known: true, online: true, live: true };
  const file = (over = {}) => ({ hints: [hint(), hint({ id: 'h-olema', kind: 'olema', label: 'Verb „on”', sentence: 'Ja see väga raske.', from: 2, to: 2, said: '', fix: 'on', context: '', count: 1, atMs: 80000, prompt: '„Ja see … väga raske.” — mis sõna puudub?' })], summary: { total: 42, selfCorrected: 4, reading: false, lagMs: 3000, waiting: 0 }, ...over });
  const serviceWith = (data) => ({ subscribeLiveLines: vi.fn((id, onData) => { onData(docs, data); return () => {}; }), dismissError: vi.fn(async () => ({})) });
  beforeEach(() => { globalThis.localStorage?.clear(); });

  it('shows one hint with the question; „✓ Ütlesin” saves a Hetk and shows the next; „Pole viga” marks it', async () => {
    const service = serviceWith(file());
    const moments = { add: vi.fn(async (r) => r) };
    const homework = { createFromLesson: vi.fn(async () => ({ id: 'h1' })) };
    render(<LiveSpeechCard invitation={invitation} user={user} recording={recording} consent transcriber={transcriber} service={service} moments={moments} homework={homework} />);
    expect(screen.getByRole('status').textContent).toContain('kuulab');
    expect(screen.getByText('1 / 2')).toBeTruthy();
    expect(screen.getByText('tahavad').tagName).toBe('S');
    expect(screen.getByText('3× tunnis')).toBeTruthy();
    expect(screen.getByText('„Nad tahavad töötada”. Aga eitavalt?')).toBeTruthy();
    expect(screen.getByText('Kõik read (42)', { exact: false })).toBeTruthy();
    expect(screen.getByText('Ise parandas 4×')).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: /Ütlesin/ }));
    await waitFor(() => expect(moments.add).toHaveBeenCalledTimes(1));
    expect(moments.add.mock.calls[0][0]).toMatchObject({ recordingId: 'inv-1_1000', atMs: 72000, label: 'Viga: tahavad → taha' });
    expect(await screen.findByText('„Ja see … väga raske.” — mis sõna puudub?')).toBeTruthy();
    expect(screen.queryByText('1 / 2')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Pole viga' }));
    await waitFor(() => expect(service.dismissError).toHaveBeenCalledTimes(1));
    expect(service.dismissError.mock.calls[0][0]).toMatchObject({ recording, reason: 'Otse tunnis (Abiline)', error: { said: 'Ja see väga raske.', corrected: 'Ja see on väga raske.', startMs: 72000 } });
    expect(await screen.findByText('Kõik korras.')).toBeTruthy();
    // remembered in this browser: a reload does not bring them back
    expect(JSON.parse(globalThis.localStorage.getItem('ks-abiline:inv-1_1000'))).toEqual({ 'h-eitus': 'said', 'h-olema': 'dismissed' });
  });

  it('„Kodutöösse” gives the learner\'s sentence as homework', async () => {
    const homework = { createFromLesson: vi.fn(async () => ({ id: 'h1' })) };
    render(<LiveSpeechCard invitation={invitation} user={user} recording={recording} consent transcriber={transcriber} service={serviceWith(file())} moments={{ add: vi.fn() }} homework={homework} />);
    fireEvent.click(screen.getByRole('button', { name: 'Kodutöösse' }));
    await waitFor(() => expect(homework.createFromLesson).toHaveBeenCalledTimes(1));
    expect(homework.createFromLesson.mock.calls[0][0]).toMatchObject({ task: 'Paranda oma lause tunnist: „Nad ei tahavad töötada.”' });
  });

  it('states: reading, Mac behind, all fine; an old file without hints; „Kõik read” folds open in grey', () => {
    const { unmount } = render(<LiveSpeechCard invitation={invitation} user={user} recording={recording} consent transcriber={transcriber} service={serviceWith(file({ hints: [], summary: { total: 5, reading: true } }))} />);
    expect(screen.getByText('Loeb lehelt — ei kontrolli')).toBeTruthy();
    unmount();
    const lag = render(<LiveSpeechCard invitation={invitation} user={user} recording={recording} consent transcriber={transcriber} service={serviceWith(file({ hints: [], summary: { total: 31, lagMs: 25000, waiting: 6 } }))} />);
    expect(screen.getByText('Mac jääb maha')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toContain('~25 s hiljem');
    expect(screen.getByText('6 lõiku ootab')).toBeTruthy();
    lag.unmount();
    render(<LiveSpeechCard invitation={invitation} user={user} recording={recording} consent transcriber={transcriber} service={serviceWith({ v: 1, lines: docs })} />);
    expect(screen.getByText('Kõik korras.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Kõik read \(3\)/ }));
    expect(screen.getByText('Ma tahan järgmisel aastal osaleda.', { exact: false })).toBeTruthy();
    expect(screen.getByText('→ joosta')).toBeTruthy();
  });

  it('says when the Mac is not there and subscribes to nothing without a recording', () => {
    const service = { subscribeLiveLines: vi.fn(() => () => {}) };
    render(<LiveSpeechCard invitation={invitation} user={user} recording={null} consent transcriber={{ known: true, online: false }} service={service} />);
    expect(service.subscribeLiveLines).not.toHaveBeenCalled();
    expect(screen.getByRole('status').textContent).toContain('Mac pole kättesaadav');
  });
});
