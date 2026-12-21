import { describe, expect, it } from 'vitest';
import { analysisLoopId, loopRecord, loopStats, loopStatus, newLoopId, nextMorning, transferPair } from './errorLoop.js';
import { ownSentenceItems, ownSentencePairs } from './ownSentences.js';
import { recordOwn } from './ownSchedule.js';
import { checkItem, inputOf } from './items.js';
import { loopFromLine } from '../../live-classroom/liveSpeech.js';

const LOOP = {
  id: 'vabc123', studentId: 's1', teacherUid: 't1', said: 'Ma lähen poes.', corrected: 'Ma lähen poodi.',
  span: { said: [2, 3], corrected: [2, 3] }, kind: 'vorm', date: '2026-12-21', visibleFrom: '2026-12-22T06:00:00.000Z', createdAt: '2026-12-21T10:00:00.000Z',
};
const formsOf = () => ['pood', 'poe', 'poodi', 'poes', 'poest'];
const DAY2 = Date.parse('2026-12-22T09:00:00.000Z');

describe('„Vea ring” — the confirmed error', () => {
  it('a live error → the learner\'s sentence, the right one and the changed words', () => {
    const line = { text: 'Tere. Ma lähen poes homme.', errors: [] };
    const got = loopFromLine(line, { from: 3, to: 4, fix: 'poodi' });
    expect(got).toEqual({ said: 'Ma lähen poes homme.', corrected: 'Ma lähen poodi homme.', span: { said: [2, 3], corrected: [2, 3] } });
  });

  it('the record keeps only valid sets; word order gets its rule card', () => {
    const base = { studentId: 's1', teacherUid: 't1', said: 'Täna ma lähen kooli.', corrected: 'Täna lähen ma kooli.', span: { said: [1, 3], corrected: [1, 3] }, date: '2026-12-21', visibleFrom: 'x' };
    expect(loopRecord({ ...base, kind: 'sõnajärg' }).rule).toBe('word-order');
    expect(loopRecord({ ...base, corrected: base.said })).toBeNull();
    expect(loopRecord({ ...base, span: { said: [1, 9], corrected: [1, 3] } })).toBeNull();
    expect(loopRecord({ ...base, date: '21.12.2026' })).toBeNull();
  });

  it('ids are valid own-sentence keys; the next morning is the next Tallinn day', () => {
    expect(newLoopId(() => 0.5)).toMatch(/^v[a-z0-9]{19}$/);
    expect(analysisLoopId('k7x')).toBe('ak7x');
    expect(analysisLoopId('Bad Key')).toBe('');
    expect(nextMorning(Date.parse('2026-12-21T22:30:00.000Z'))).toBe('2026-12-23T06:00:00.000Z'); // 00:30 Tallinn on the 22nd
    expect(nextMorning(Date.parse('2026-12-21T10:00:00.000Z'))).toBe('2026-12-22T06:00:00.000Z');
  });
});

describe('„Vea ring” — the three cards', () => {
  const pairs = (schedule = {}, now = DAY2) => ownSentencePairs({ stats: loopStats([LOOP]), schedule, today: '2026-12-22', now });

  it('not before the next morning', () => {
    expect(ownSentencePairs({ stats: loopStats([LOOP]), now: Date.parse('2026-12-21T20:00:00.000Z') })).toEqual([]);
    expect(pairs()).toHaveLength(1);
  });

  it('choose · say aloud · the same form in a new sentence he has had', () => {
    const sentences = ['Ema läheb poodi.', 'See on suur maja.', 'Ma lähen poodi.'];
    const items = ownSentenceItems(pairs(), { formsOf, sentences, seed: 't' });
    expect(items.map((i) => i.loopStep)).toEqual(['vali', 'ütle', 'uus']);
    const [choose, say, transfer] = items;
    expect(choose.type).toBe('form');
    expect(choose.options).toContain('poodi');
    expect(choose.options).toContain('poes');
    expect(choose.ownGaps).toEqual([7, 21]);
    expect(choose.nextDays).toBe(7);
    expect(inputOf(say)).toBe('voice');
    expect(say.sentence).toBe('Ma lähen poodi.');
    expect(transfer.sentence).toBe('Ema läheb poodi.');
    expect(transfer.before).toBe('Ema läheb');
    expect(transfer.options).toEqual(expect.arrayContaining(['poodi', 'poes']));
    expect(new Set(items.map((i) => i.ownKey))).toEqual(new Set(['vabc123']));
  });

  it('no sentence with that form → two cards, nothing invented', () => {
    const items = ownSentenceItems(pairs(), { formsOf, sentences: ['See on suur maja.'] });
    expect(items.map((i) => i.loopStep)).toEqual(['vali', 'ütle']);
    expect(transferPair(pairs()[0], ['Ma lähen poodi.'])).toBeNull(); // his own sentence is not a new one
  });

  it('the voice card is never graded: sent → said, skipped → skipped', () => {
    const say = ownSentenceItems(pairs(), { formsOf })[1];
    expect(checkItem(say, { voice: 'homework/s1/vearing_vabc123_1.webm' })).toMatchObject({ verdict: 'said', voice: 'homework/s1/vearing_vabc123_1.webm' });
    expect(checkItem(say, { skip: true }).verdict).toBe('skipped');
  });
});

describe('„Vea ring” — schedule +1 → +7 → +21 and the proof', () => {
  const items = ownSentenceItems(ownSentencePairs({ stats: loopStats([LOOP]), now: DAY2 }), { formsOf, sentences: ['Ema läheb poodi.'] });
  const voice = 'homework/s1/vearing_vabc123_1766400000000.webm';
  const run = (stored, date, wrong = false) => recordOwn(stored, [
    { item: items[0], verdict: 'correct' }, { item: items[1], verdict: 'said', voice }, { item: items[2], verdict: wrong ? 'wrong' : 'correct' },
  ], { date });

  it('one move per set; any wrong graded card → again tomorrow; the voice is kept', () => {
    const day1 = run({}, '2026-12-22');
    expect(day1.vabc123).toEqual({ step: 1, next: '2026-12-29', at: '2026-12-22', voice });
    const day8 = run(day1, '2026-12-29');
    expect(day8.vabc123).toMatchObject({ step: 2, next: '2027-01-19' });
    const missed = run(day8, '2027-01-19', true);
    expect(missed.vabc123).toMatchObject({ step: 0, next: '2027-01-20', voice });
    const day29 = run(day8, '2027-01-19');
    expect(day29.vabc123).toMatchObject({ step: 3, done: true });
  });

  it('Parandatud ✓ after day 21 unless a later lesson has the same error; Kordub when it has', () => {
    const own = { vabc123: { step: 3, done: true, at: '2027-01-19' } };
    expect(loopStatus(LOOP, own, []).state).toBe('fixed');
    expect(loopStatus(LOOP, own, []).label).toBe('Parandatud ✓');
    const later = [{ startedAt: '2027-01-10T10:00:00Z', analysis: { errors: [{ said: 'Me läksime poes.', corrected: 'Me läksime poodi.' }] } }];
    expect(loopStatus(LOOP, own, later)).toMatchObject({ state: 'recurs', label: 'Kordub', again: { date: '2027-01-10' } });
    const before = [{ startedAt: '2026-12-01T10:00:00Z', analysis: { errors: [{ said: 'Ta läks poes.', corrected: 'Ta läks poodi.' }] } }];
    expect(loopStatus(LOOP, own, before).state).toBe('fixed');
    expect(loopStatus(LOOP, {}, []).state).toBe('waiting');
    expect(loopStatus(LOOP, { vabc123: { step: 1, next: '2026-12-29' } }, []).label).toBe('Harjutab · 1/3 kordust');
  });
});
