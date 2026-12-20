import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AssistantCard } from './LessonLayer.jsx';
import LiveAudioButton from './LiveAudioButton.jsx';
import { LIVE_AGAIN_MS, assistantHints, speechErrorGroups, speechTopic } from './liveLayers.js';
import { liveAudioPath, liveLines } from './liveSpeech.js';
import { useLiveErrorActions } from './useLiveSpeech.js';

// invented live lines (public repo): the learner says „poes” for „poodi” twice, one word-order slip, one unsure form
const docs = [
  { seq: 1, startMs: 60000, text: 'Eile ma läksin poes.', errors: [{ from: 3, to: 4, fix: 'poodi.', kind: 'vorm' }], status: 'done', audio: 'live-000001-60000.webm', audioOffsetMs: 350 },
  { seq: 2, startMs: 70000, text: 'Täna ma olen väsinud.', errors: [{ from: 0, to: 3, fix: 'Täna olen ma', kind: 'sõnajärg' }], status: 'done' },
  { seq: 3, startMs: 80000, text: 'Homme ma lähen jälle poes.', errors: [{ from: 4, to: 5, fix: 'poodi.', kind: 'vorm' }], status: 'done' },
  { seq: 4, startMs: 90000, text: 'Ma tahan süüa leib.', errors: [{ from: 3, to: 4, fix: 'leiba.', kind: 'vorm', unsure: true }], status: 'done' },
  { seq: 5, startMs: 95000, text: 'Ma lähen kino.', errors: [{ from: 2, to: 3, fix: 'kinno.', kind: 'vorm' }], status: 'checking' },
];
const lines = liveLines(docs).lines;
const empty = { marks: [], tasks: [] };

describe('Abiline from live speech: grouping', () => {
  it('names the error type from the kind and the changed word', () => {
    expect(speechTopic({ kind: 'vorm', said: 'poes.', fix: 'poodi.' })).toBe('cases');
    expect(speechTopic({ kind: 'sõnajärg', said: 'Täna ma olen', fix: 'Täna olen ma' })).toBe('order');
    expect(speechTopic({ kind: 'vorm', said: '', fix: 'on' })).toBe('missing');
    expect(speechTopic({ kind: 'vorm', said: 'jooksma.', fix: 'joosta' })).toBe('verb');
  });

  it('groups by type, repeated first, leaves out lines still being checked and single unsure errors', () => {
    const groups = speechErrorGroups(lines);
    expect(groups.map((g) => [g.topic, g.count])).toEqual([['cases', 2], ['order', 1]]);
    expect(groups[0]).toMatchObject({ label: 'kääne', count: 2, unsure: false });
    expect(groups[0].error.said).toBe('poes.');
    expect(groups[0].line.seq).toBe(3); // the newest one is shown and acted on
    expect(groups[0].examples[0].right).toBe('Homme ma lähen jälle poodi.');
  });
});

describe('Abiline from live speech: order and „Järgmine”', () => {
  const today = { marks: [{ key: 'a:m1', sheet: 'Leht', said: 'lähen', corrected: 'läksin', why: 'Eile.' }], tasks: [{ key: 'a:t1', sheet: 'Leht', num: 2, title: 'Lünk', wrong: 1 }] };

  it('sheet marks first, then a repeated live type, then tasks, then single live errors', () => {
    const hints = assistantHints({ today, live: lines, at: 0 });
    expect(hints.map((h) => h.kind)).toEqual(['mark', 'speech', 'task', 'speech']);
    expect(hints[1]).toMatchObject({ source: 'speech', title: '2× kääne', said: 'poes', fix: 'poodi', where: 'võimalik viga' });
    expect(hints[0].source).toBe('sheet');
  });

  it('a live hint the teacher moved past comes back only after a new repeat and 3 minutes', () => {
    const at = 1_000_000;
    const dismissed = { 'live:cases:2': at };
    expect(assistantHints({ today: empty, live: lines, dismissed, at: at + 10 }).some((h) => h.pin === 'live:cases')).toBe(false);
    const more = liveLines([...docs, { seq: 6, startMs: 99000, text: 'Ma käisin poes.', errors: [{ from: 2, to: 3, fix: 'poodi.', kind: 'vorm' }], status: 'done' }]).lines;
    expect(assistantHints({ today: empty, live: more, dismissed, at: at + 10 }).some((h) => h.pin === 'live:cases')).toBe(false);
    expect(assistantHints({ today: empty, live: more, dismissed, at: at + LIVE_AGAIN_MS }).find((h) => h.pin === 'live:cases')).toMatchObject({ title: '3× kääne' });
  });
});

function Card({ live, moments, homework, labels = { save: vi.fn() } }) {
  const invitation = { id: 'inv-1', studentId: 's-1' };
  const user = { uid: 't1' };
  const liveActions = useLiveErrorActions({ invitation, user, recording: { id: 'inv-1_1000', t0: 1000 }, moments, homework, labels });
  return <AssistantCard invitation={invitation} user={user} today={empty} now={{}} talk={null} live={live} liveActions={liveActions} listening homework={homework} />;
}

describe('AssistantCard with live speech', () => {
  it('shows the repeated type as a possible error, explains, marks and gives homework only on click', async () => {
    const moments = { add: vi.fn(async (r) => r) };
    const homework = { createFromLesson: vi.fn(async () => ({ id: 'h1' })) };
    render(<Card live={lines} moments={moments} homework={homework} />);
    const card = screen.getByRole('region', { name: 'Abiline' });
    expect(card).toHaveTextContent('otse kõne');
    expect(card).toHaveTextContent('võimalik viga');
    expect(card).toHaveTextContent('2× kääne');
    expect(card).toHaveTextContent('poes → poodi');
    expect(homework.createFromLesson).not.toHaveBeenCalled();
    expect(moments.add).not.toHaveBeenCalled();

    fireEvent.click(within(card).getByRole('button', { name: 'Selgita' }));
    expect(card).toHaveTextContent('Õige lause: „Homme ma lähen jälle poodi.”');

    fireEvent.click(within(card).getByRole('button', { name: /Vigade hulka/ }));
    await waitFor(() => expect(moments.add).toHaveBeenCalledTimes(1));
    expect(moments.add.mock.calls[0][0]).toMatchObject({ recordingId: 'inv-1_1000', atMs: 80000, label: 'Viga: poes. → poodi.' });
    expect(await within(card).findByRole('button', { name: /Vigade hulgas/ })).toBeDisabled();

    fireEvent.click(within(card).getByRole('button', { name: /Lisa kodutöösse/ }));
    await waitFor(() => expect(homework.createFromLesson).toHaveBeenCalledTimes(1));
    expect(homework.createFromLesson.mock.calls[0][0]).toMatchObject({ task: 'Paranda oma lause tunnist: „Homme ma lähen jälle poes.”' });

    fireEvent.click(within(card).getByRole('button', { name: 'Järgmine' }));
    expect(card).toHaveTextContent('sõnajärg');
  });

  it('„Valesti kuuldud” writes a speech label for the gold set (the same document as /margistus), only on click', async () => {
    const labels = { save: vi.fn(async () => ({})) };
    render(<Card live={lines} moments={{ add: vi.fn() }} homework={{ createFromLesson: vi.fn() }} labels={labels} />);
    const card = screen.getByRole('region', { name: 'Abiline' });
    expect(labels.save).not.toHaveBeenCalled();
    fireEvent.click(within(card).getByRole('button', { name: /Valesti kuuldud/ }));
    await waitFor(() => expect(labels.save).toHaveBeenCalledTimes(1));
    const { item, label, user } = labels.save.mock.calls[0][0];
    expect(label).toBe('misheard');
    expect(user.uid).toBe('t1');
    expect(item).toMatchObject({ id: 'inv-1_1000_l3-0', recordingId: 'inv-1_1000', errorKey: 'l3-0', src: 'live', atMs: 80000, teacherUid: 't1', said: 'poes.', fix: 'poodi.' });
    expect(await within(card).findByRole('button', { name: /Märgitud/ })).toBeDisabled();
  });

  it('a new live error does not push away the hint the teacher is reading', () => {
    const first = liveLines(docs.slice(1, 2)).lines; // only the word-order slip
    const props = { moments: { add: vi.fn() }, homework: { createFromLesson: vi.fn() } };
    const { rerender } = render(<Card live={first} {...props} />);
    const card = screen.getByRole('region', { name: 'Abiline' });
    expect(card).toHaveTextContent('sõnajärg');
    act(() => { rerender(<Card live={lines} {...props} />); });
    expect(card).toHaveTextContent('sõnajärg');
    expect(card).toHaveTextContent('2 / 2');
    fireEvent.click(within(card).getByRole('button', { name: 'Järgmine' }));
    expect(card).toHaveTextContent('2× kääne');
  });
});

describe('▶ the learner\'s kept short file', () => {
  it('a line keeps its file name and offset; odd names are never played', () => {
    expect(lines[0]).toMatchObject({ audio: 'live-000001-60000.webm', audioOffsetMs: 350 });
    expect(liveAudioPath('inv-1_1000', lines[0])).toBe('lessonRecordings/inv-1_1000/live-000001-60000.webm');
    expect(liveLines([{ seq: 1, text: 'Tere', audio: '../secret.webm', status: 'done' }]).lines[0].audio).toBe('');
    expect(liveAudioPath('inv-1_1000', { audio: '../x.webm' })).toBe('');
  });

  it('asks for the URL only on the press and plays from the speech start', async () => {
    const played = [];
    const original = globalThis.Audio;
    globalThis.Audio = class { constructor(src) { this.src = src; this.currentTime = 0; } addEventListener() {} pause() {} async play() { played.push([this.src, this.currentTime]); } };
    try {
      const audioUrl = vi.fn(async () => 'https://example.invalid/a.webm');
      render(<LiveAudioButton line={lines[0]} audioUrl={audioUrl} />);
      expect(audioUrl).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Kuula õpilase heli' }));
      await waitFor(() => expect(played).toEqual([['https://example.invalid/a.webm', 0.35]]));
      expect(await screen.findByRole('button', { name: 'Peata õpilase heli' })).toBeTruthy();
    } finally { globalThis.Audio = original; }
  });

  it('a line without a file has no ▶', () => {
    const { container } = render(<LiveAudioButton line={lines[1]} audioUrl={vi.fn()} />);
    expect(container.innerHTML).toBe('');
  });
});
