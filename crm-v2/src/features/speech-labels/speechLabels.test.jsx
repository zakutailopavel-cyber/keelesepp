import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import { errorKey } from '../lesson-recording/errorReview.js';
import SpeechLabelsPage from './SpeechLabelsPage.jsx';
import { buildQueue, clipLengthMs, highlight, labelDoc, labelStats, liveItems } from './speechLabels.js';

// invented lessons only (public repo): no real learners, teachers or sentences
const errA = { startMs: 61000, said: 'Ma lähen pood.', corrected: 'Ma lähen poodi.', kind: 'vorm', source: 'gec', audioCheck: { verdict: 'kinnitatud' } };
const errB = { startMs: 125000, said: 'Eile ma olen kodus.', corrected: 'Eile olin ma kodus.', kind: 'vorm', source: 'gec', unsure: true, audioCheck: { verdict: 'kontrolli' } };
const errTeacher = { startMs: 130000, said: 'Mina tahan.', corrected: 'Ma tahan.', source: 'teacher' };
const recA = {
  id: 'inv-x_1000', invitationId: 'inv-x', teacherUid: 't1', teacherName: 'Õpetaja Üks', language: 'et', status: 'done',
  startedAt: '2026-12-20T10:00:00.000Z', segments: [{ path: 'lessonRecordings/inv-x_1000/student-0.webm', track: 'student', startMs: 0, durationMs: 300000 }],
  analysis: { errors: [errB, errA, errTeacher] },
};
const recOld = { id: 'inv-y_2000', invitationId: 'inv-y', teacherUid: 't1', language: 'et', status: 'done', startedAt: '2026-12-10T10:00:00.000Z', segments: [], analysis: { errors: [{ startMs: 5000, said: 'Ta on kass.', corrected: 'Tal on kass.', source: 'gec' }] } };
const recEn = { id: 'inv-z_3000', invitationId: 'inv-z', teacherUid: 't1', language: 'en', startedAt: '2026-12-21T10:00:00.000Z', analysis: { errors: [{ startMs: 1, said: 'He go.', corrected: 'He goes.' }] } };
const liveDocs = [
  { seq: 7, startMs: 90000, text: 'Ma elan Tallinnas aastast kaks tuhat.', errors: [{ from: 3, to: 4, fix: 'aastast', kind: 'vorm' }], status: 'done', audio: 'live-000007-90000.webm', audioOffsetMs: 400 },
  { seq: 8, startMs: 95000, text: 'Ma lähen kino.', errors: [{ from: 2, to: 3, fix: 'kinno.' }], status: 'checking' },
];

describe('speech labels: the queue', () => {
  it('newest lesson first, in time order, teacher corrections and English lessons left out, labelled ones skipped', () => {
    const queue = buildQueue([recOld, recA, recEn], { 'inv-x_1000': liveDocs });
    expect(queue.map((i) => [i.recordingId, i.src, i.atMs])).toEqual([
      ['inv-x_1000', 'analysis', 61000], ['inv-x_1000', 'live', 90000], ['inv-x_1000', 'analysis', 125000], ['inv-y_2000', 'analysis', 5000],
    ]);
    expect(queue[0]).toMatchObject({ id: `inv-x_1000_${errorKey(errA)}`, errorKey: errorKey(errA), audioCheck: 'kinnitatud', fix: 'Ma lähen poodi.', teacherUid: 't1' });
    expect(queue[0].clip).toMatchObject({ ms: 61000, lead: 1000 });
    expect(queue[2]).toMatchObject({ unsure: true, audioCheck: 'kontrolli' });
    expect(queue[3].clip).toBeNull(); // no audio left: nothing to play, still labellable from text
    const done = buildQueue([recOld, recA], {}, { [queue[0].id]: { label: 'correct' } });
    expect(done.map((i) => i.atMs)).toEqual([125000, 5000]);
  });

  it('a live error plays its own short file from the speech start; the key is the live card\'s', () => {
    const [item] = liveItems(recA, liveDocs);
    expect(item).toMatchObject({ id: 'inv-x_1000_l7-0', errorKey: 'l7-0', said: 'aastast', fix: 'aastast', span: { from: 3, to: 4 } });
    expect(item.clip.segments[0]).toMatchObject({ path: 'lessonRecordings/inv-x_1000/live-000007-90000.webm', startMs: 89600 });
    expect(liveItems(recA, liveDocs)).toHaveLength(1); // the line still being checked is not offered
  });

  it('a clip is at least 5 s and grows with the sentence, at most 12 s', () => {
    expect(clipLengthMs('Ma lähen.')).toBe(5000);
    expect(clipLengthMs(Array(40).fill('sõna').join(' '))).toBe(12000);
  });

  it('marks the learner\'s changed words', () => {
    const [item] = buildQueue([recA]);
    expect(highlight(item).filter((w) => w.mark).map((w) => w.text)).toEqual(['pood.']);
    const [live] = liveItems(recA, liveDocs);
    expect(highlight(live).filter((w) => w.mark).map((w) => w.text)).toEqual(['aastast']);
  });
});

describe('speech labels: document and numbers', () => {
  it('writes only the rule\'s keys; the fix text only with „Parandus vale”', () => {
    const [item] = buildQueue([recA]);
    const d = labelDoc({ item, label: 'wrongFix', fixText: ' Ma lähen  poodi. ', user: { uid: 'u9' }, at: '2026-12-21T09:00:00Z' });
    expect(Object.keys(d).sort()).toEqual(['asrText', 'at', 'atMs', 'audio', 'audioCheck', 'audioFromMs', 'byUid', 'errorKey', 'fix', 'fixText', 'label', 'recordingId', 'said', 'src', 'teacherUid', 'unsure'].sort());
    expect(d).toMatchObject({ fixText: 'Ma lähen poodi.', byUid: 'u9', teacherUid: 't1', audio: '', audioCheck: 'kinnitatud' });
    expect(labelDoc({ item, label: 'correct', fixText: 'x', user: { uid: 'u9' } }).fixText).toBe('');
    expect(labelDoc({ item, label: 'maybe', user: { uid: 'u9' } })).toBeNull();
    const [live] = liveItems(recA, liveDocs);
    expect(labelDoc({ item: live, label: 'misheard', user: { uid: 'u9' } })).toMatchObject({ src: 'live', audio: 'lessonRecordings/inv-x_1000/live-000007-90000.webm', audioFromMs: 400 });
  });

  it('precision = ✓ / (✓ + parandus vale + valesti kuuldud), split by the audio check', () => {
    const s = labelStats([
      { label: 'correct', audioCheck: 'kinnitatud' }, { label: 'correct', audioCheck: 'kinnitatud' }, { label: 'misheard', audioCheck: 'kinnitatud' },
      { label: 'misheard', audioCheck: 'kontrolli' }, { label: 'wrongFix', audioCheck: '' }, { label: 'unclear', audioCheck: '' },
    ]);
    expect(s).toMatchObject({ n: 6, correct: 2, decided: 5, unclear: 1 });
    expect(s.precision).toBeCloseTo(0.4);
    expect(s.by.kinnitatud.precision).toBeCloseTo(2 / 3);
    expect(s.by.kontrolli.precision).toBe(0);
    expect(s.by.none).toMatchObject({ n: 2, decided: 1, precision: 0 });
    expect(labelStats([]).precision).toBeNull();
  });
});

describe('SpeechLabelsPage', () => {
  const service = (over = {}) => ({
    recentRecordings: vi.fn(async () => [recA]),
    list: vi.fn(async () => [{ id: 'old', label: 'correct', audioCheck: 'kinnitatud' }]),
    liveLines: vi.fn(async () => liveDocs),
    audioUrl: vi.fn(async (p) => `https://example.test/${p}`),
    save: vi.fn(async () => ({})),
    ...over,
  });
  const renderPage = (svc, user = { uid: 't1', roles: ['teacher'] }) => render(
    <AuthContext.Provider value={{ user }}><SpeechLabelsPage service={svc} now={() => Date.parse('2026-12-21T12:00:00Z')} /></AuthContext.Provider>,
  );

  it('keys 1–4 label and move on at once; „Parandus vale” asks for the right fix', async () => {
    const svc = service();
    renderPage(svc);
    const card = await screen.findByRole('region', { name: 'Märgitav viga' }).catch(() => screen.findByLabelText('Märgitav viga'));
    expect(svc.recentRecordings).toHaveBeenCalledWith({ user: expect.objectContaining({ uid: 't1' }), isAdmin: false });
    expect(screen.getByText('3 jäänud')).toBeInTheDocument();
    expect(within(card).getByLabelText('Masin kuulis')).toHaveTextContent('Ma lähen pood.');
    expect(card.querySelector('mark')).toHaveTextContent('pood.');

    fireEvent.keyDown(window, { key: '1' });
    expect(screen.getByText('2 jäänud')).toBeInTheDocument();
    await waitFor(() => expect(svc.save).toHaveBeenCalledTimes(1));
    expect(svc.save.mock.calls[0][0]).toMatchObject({ label: 'correct', item: { src: 'analysis', atMs: 61000 } });
    expect(screen.getByText('2', { selector: '.sl-stat b' })).toBeInTheDocument(); // 1 old + 1 new

    fireEvent.keyDown(window, { key: '2' });
    const input = screen.getByPlaceholderText('Kuidas oleks õige?');
    fireEvent.keyDown(input, { key: '3' }); // typing in the field is not an answer
    expect(svc.save).toHaveBeenCalledTimes(1);
    fireEvent.change(input, { target: { value: 'Ma elan Tallinnas aastast 2000.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(svc.save).toHaveBeenCalledTimes(2));
    expect(svc.save.mock.calls[1][0]).toMatchObject({ label: 'wrongFix', fixText: 'Ma elan Tallinnas aastast 2000.', item: { src: 'live' } });

    fireEvent.click(screen.getByRole('button', { name: /Valesti kuuldud/ }));
    await waitFor(() => expect(svc.save).toHaveBeenCalledTimes(3));
    expect(await screen.findByText('Kõik märgitud')).toBeInTheDocument();
  });

  it('a failed save brings the item back with a note', async () => {
    const svc = service({ save: vi.fn(async () => { throw new Error('õigused'); }) });
    renderPage(svc);
    await screen.findByText('3 jäänud');
    fireEvent.keyDown(window, { key: '4' });
    expect(await screen.findByRole('alert')).toHaveTextContent('jäi salvestamata (õigused)');
    expect(screen.getByText('3 jäänud')).toBeInTheDocument();
  });

  it('an admin loads the whole school\'s newest lessons', async () => {
    const svc = service();
    renderPage(svc, { uid: 'a1', roles: ['admin'] });
    await screen.findByText('3 jäänud');
    expect(svc.recentRecordings).toHaveBeenCalledWith({ user: expect.objectContaining({ uid: 'a1' }), isAdmin: true });
    expect(screen.getByText(/Õpetaja Üks/)).toBeInTheDocument();
  });
});
