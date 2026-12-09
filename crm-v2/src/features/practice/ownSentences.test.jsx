import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import PracticeLesson from './PracticeLesson.jsx';
import { formsFinder, needsForms, ownSentenceItems, ownSentencePairs, ownTaskKind, visibleNow } from './engine/ownSentences.js';
import { addDays, cleanOwn, nextGap, ownDue, recordOwn } from './engine/ownSchedule.js';
import { checkItem, fullSentence } from './engine/items.js';
import { lexemes } from '../worksheet-generator/lexicon/index.js';

// made-up sentences only (public repo)
const NOW = Date.parse('2026-12-10T09:00:00Z');
const choicePair = { said: 'Ma pean minna arsti juurde.', corrected: 'Ma pean minema arsti juurde.', key: 'ek1', kind: 'vorm', topic: 'verb', rule: 'infinitives', startMs: 81000, span: { said: [2, 3], corrected: [2, 3] } };
const longPair = { said: 'Arst ütles et ma pean juua iga päev palju teed.', corrected: 'Arst ütles et ma pean jooma iga päev palju teed.', key: 'ek2', kind: 'vorm', topic: 'verb', rule: '', startMs: 21000, span: { said: [5, 6], corrected: [5, 6] } };
const orderPair = { said: 'Laupäeval me sõitsime Tartu.', corrected: 'Laupäeval sõitsime me Tartusse.', key: 'ek3', kind: 'sõnajärg, vorm', topic: 'order', rule: 'word-order', startMs: 134000, span: { said: [1, 4], corrected: [1, 4] } };
const stat = (extra = {}) => ({ id: 'rec1', date: '2026-12-09T15:00:00Z', visibleFrom: '2026-12-10T06:00:00.000Z', teacherUid: 't1', practice: [choicePair, longPair, orderPair], ...extra });

describe('own lesson sentences: which come', () => {
  it('waits for visibleFrom; an old document without it comes at once', () => {
    expect(visibleNow(stat(), Date.parse('2026-12-10T05:59:00Z'))).toBe(false);
    expect(visibleNow(stat(), NOW)).toBe(true);
    expect(visibleNow({ practice: [] }, 0)).toBe(true);
    expect(ownSentencePairs({ stats: [stat()], now: Date.parse('2026-12-09T20:00:00Z') })).toEqual([]);
    expect(ownSentencePairs({ stats: [stat()], now: NOW }).map((p) => p.key)).toEqual(['ek1', 'ek2', 'ek3']);
  });

  it('leaves out what the teacher turned off and what is not due on its schedule', () => {
    const pairs = ownSentencePairs({ stats: [stat({ hidden: { ek2: { byUid: 't1', at: 'x' } } })], now: NOW, schedule: { ek3: { step: 1, next: '2026-12-12', at: '2026-12-09' } }, today: '2026-12-10' });
    expect(pairs.map((p) => p.key)).toEqual(['ek1']);
    // „Minu vead” and the pet have no schedule: hidden still stays out
    expect(ownSentencePairs({ stats: [stat({ hidden: { ek2: {} } })], now: NOW }).map((p) => p.key)).toEqual(['ek1', 'ek3']);
  });

  it('an old { said, corrected } item works as before', () => {
    const [pair] = ownSentencePairs({ stats: [{ practice: [{ said: 'Ma lähen pood täna.', corrected: 'Ma lähen poodi täna.' }] }] });
    expect(pair).toEqual({ said: 'Ma lähen pood täna.', corrected: 'Ma lähen poodi täna.', source: 'lesson' });
    const [item] = ownSentenceItems([pair], { seed: 's' });
    expect(item).toMatchObject({ type: 'transform', fix: true, input: 'tiles', explain: { et: 'See on sinu lause tunnist. Nii on õige.' } });
    expect(item.ownKey).toBeUndefined();
  });
});

describe('own lesson sentences: the task', () => {
  it('one word in a short sentence → a choice of 3 with a lexicon form; a long one → type the word; more words → tiles', () => {
    expect(ownTaskKind(choicePair)).toBe('choice');
    expect(ownTaskKind(longPair)).toBe('word');
    expect(ownTaskKind(orderPair)).toBe('tiles');
    const pairs = ownSentencePairs({ stats: [stat()], now: NOW });
    expect(needsForms(pairs)).toBe(true);
    const [choice, word, tiles] = ownSentenceItems(pairs, { seed: 's', formsOf: formsFinder(lexemes()) });
    expect(choice).toMatchObject({ type: 'form', before: 'Ma pean', after: 'arsti juurde.', answers: ['minema'], ownKey: 'ek1', rule: 'infinitives', saidSpan: [2, 3], nextDays: 3 });
    expect(choice.options).toHaveLength(3);
    expect(choice.options).toEqual(expect.arrayContaining(['minema', 'minna']));
    expect(fullSentence(choice)).toBe('Ma pean minema arsti juurde.');
    expect(checkItem(choice, { option: 'minema' }).verdict).toBe('correct');
    expect(checkItem(choice, { option: 'minna' }).verdict).toBe('wrong');
    expect(word).toMatchObject({ type: 'form', options: null, answers: ['jooma'], rule: '' });
    expect(checkItem(word, { text: 'jooma' }).verdict).toBe('correct');
    expect(tiles).toMatchObject({ type: 'transform', input: 'tiles', ownKey: 'ek3', rule: 'word-order' });
    // without the lexicon the choice has his word and the right one
    expect(ownSentenceItems(pairs, { seed: 's' })[0].options.sort()).toEqual(['minema', 'minna']);
  });
});

describe('own lesson sentences: 1 → 3 → 7 days', () => {
  it('right moves on 3, then 7 days, then learned; wrong comes back tomorrow from the start', () => {
    const item = { ownKey: 'ek1' };
    let own = recordOwn({}, [{ item, verdict: 'correct' }], { date: '2026-12-10' });
    expect(own.ek1).toEqual({ step: 1, next: '2026-12-13', at: '2026-12-10' });
    expect(ownDue(own.ek1, '2026-12-12')).toBe(false);
    expect(ownDue(own.ek1, '2026-12-13')).toBe(true);
    own = recordOwn(own, [{ item, verdict: 'almost' }], { date: '2026-12-13' });
    expect(own.ek1).toEqual({ step: 2, next: '2026-12-20', at: '2026-12-13' });
    own = recordOwn(own, [{ item, verdict: 'correct' }], { date: '2026-12-20' });
    expect(own.ek1).toEqual({ step: 3, done: true, at: '2026-12-20' });
    expect(ownDue(own.ek1, '2027-01-01')).toBe(false);
    own = recordOwn(own, [{ item, verdict: 'wrong' }], { date: '2026-12-21' });
    expect(own.ek1).toEqual({ step: 0, next: '2026-12-22', at: '2026-12-21' });
    expect(nextGap({ step: 0 })).toBe(3);
    expect(nextGap({ step: 2 })).toBe(0);
  });

  it('only own lesson items count; nothing to save → null; bad keys are dropped; at most 120 kept', () => {
    expect(recordOwn({}, [{ item: { id: 'course' }, verdict: 'correct' }], { date: '2026-12-10' })).toBeNull();
    expect(cleanOwn({ 'bad key': { step: 1 }, ok: { step: 9, next: 'x' } })).toEqual({ ok: { step: 3, at: '' } });
    const many = Object.fromEntries(Array.from({ length: 125 }, (_, i) => [`k${i}`, { step: 1, next: '2026-12-20', at: addDays('2026-01-01', i) }]));
    const kept = recordOwn(many, [{ item: { ownKey: 'new' }, verdict: 'correct' }], { date: '2026-12-10' });
    expect(Object.keys(kept)).toHaveLength(120);
    expect(kept.new).toBeTruthy();
    expect(kept.k0).toBeUndefined();
  });
});

describe('„Paranda oma lause” on screen (mockup 01)', () => {
  const items = () => ownSentenceItems(ownSentencePairs({ stats: [stat()], now: NOW }), { seed: 's', formsOf: formsFinder(lexemes()) });

  it('shows his sentence with the place framed, then the rule and the next time after a right answer', () => {
    const onFinish = vi.fn();
    const { container } = render(<PracticeLesson items={[items()[0]]} lang="ru" onExit={() => {}} onFinish={onFinish} />);
    expect(screen.getByText('Paranda oma lause')).toBeInTheDocument();
    expect(screen.getByText(/Sinu lause tunnist · 9\. dets/)).toBeInTheDocument();
    expect(container.querySelector('.pr-own__mark').textContent).toBe('minna');
    fireEvent.click(screen.getByRole('radio', { name: /minema/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Kontrolli' }));
    expect(screen.getByText('Ma pean minema arsti juurde.')).toBeInTheDocument();
    expect(screen.getByText('Reegel')).toBeInTheDocument();
    expect(screen.getByText(/Järgmine kordus 3 päeva pärast/)).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('a wrong answer: the right sentence, the rule, „again today”, no „Miks?” sheet over it; no rule card → none', () => {
    const [, word] = items();
    render(<PracticeLesson items={[items()[0], word]} lang="ru" onExit={() => {}} />);
    fireEvent.click(screen.getByRole('radio', { name: /minna/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Kontrolli' }));
    expect(screen.getByText('Õige: Ma pean minema arsti juurde.')).toBeInTheDocument();
    expect(screen.getByText(/See lause tuleb täna veel kord/)).toBeInTheDocument();
    expect(screen.getByText('Veel mitte')).toBeInTheDocument();
    expect(screen.getByText('Reegel')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'Sinu vastus' }), { target: { value: 'jooma' } });
    fireEvent.click(screen.getByRole('button', { name: 'Kontrolli' }));
    expect(screen.queryByText('Reegel')).toBeNull();
    expect(screen.getByText(/Järgmine kordus 3 päeva pärast/)).toBeInTheDocument();
  });
});

describe('the schedule is saved with the practice', () => {
  it('saveGrammar also writes practice.own when the practice had his own lesson sentences', async () => {
    const { renderHook, act } = await import('@testing-library/react');
    const { usePracticeProgress } = await import('./usePracticeProgress.js');
    const service = { saveGrammar: vi.fn(async () => null), saveOwn: vi.fn(async () => null), saveToday: vi.fn() };
    const { result } = renderHook(() => usePracticeProgress({ uid: 'u1', profile: { practice: {} } }, { service, now: Date.parse('2026-12-10T09:00:00') }));
    await act(async () => { await result.current.saveGrammar([{ item: { ownKey: 'ek1' }, verdict: 'correct' }], { kind: 'lesson' }); });
    expect(service.saveOwn).toHaveBeenCalledWith('u1', [{ item: { ownKey: 'ek1' }, verdict: 'correct' }], { date: '2026-12-10' });
    expect(result.current.practice.own.ek1).toEqual({ step: 1, next: '2026-12-13', at: '2026-12-10' });
    await act(async () => { await result.current.saveGrammar([{ item: { id: 'c1', course: true }, verdict: 'correct' }], { kind: 'lesson' }); });
    expect(service.saveOwn).toHaveBeenCalledTimes(1);
    // the staff preview writes nothing
    const preview = renderHook(() => usePracticeProgress({ uid: 'u1', profile: { practice: {} } }, { service, readOnly: true }));
    await act(async () => { await preview.result.current.saveGrammar([{ item: { ownKey: 'ek1' }, verdict: 'wrong' }]); });
    expect(service.saveOwn).toHaveBeenCalledTimes(1);
  });
});
