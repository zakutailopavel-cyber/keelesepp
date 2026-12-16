import { describe, expect, it } from 'vitest';
import { TOPIC_RULE, shortTopic, skillHeadline, skillPage, trendWords } from './skillPage.js';

// fictional learner data, shaped like skillDetail() output
const err = (id, topic, said, correct, date = '2026-12-10') => ({ id, lessonId: 'l1', date, topics: [topic], topic, said, correct, audio: false, startMs: null });
const speaking = {
  key: 'raakimine', label: 'Rääkimine',
  why: { level: 'B1−', note: '4 tundi', rows: [{ key: 'sub', label: 'Kõrvallausega laused', value: '23 %', next: 'B1 ≥ 18 %', ok: true }, { key: 'len', label: 'Lause pikkus', value: '5 sõna', next: 'B1 ≥ 7 sõna', ok: false }] },
  rows: [{ id: 'l1', analysed: true }, { id: 'l2', analysed: true }],
  errors: [err('a', 'order', 'Eile ma läksin', null), err('b', 'order', 'Minu arvates see on', 'Minu arvates on see'), err('c', 'order', 'Täna ma tulen', 'Täna tulen ma'), err('d', 'cases', 'lähen koolis', 'lähen kooli')],
  analysis: {
    topics: [{ key: 'order', topic: 'Sõnajärg: tegusõna on teisel kohal', count: 3, lessons: 2, trend: { dir: 'same', before: 0.7, now: 0.6 } }, { key: 'cases', topic: 'Kohakäänded: kus? kuhu? kust?', count: 1, lessons: 1, trend: null }],
    improved: [{ key: 'verb', topic: 'Tegusõna vormid', trend: { before: 1.3, now: 0.7 } }],
  },
  good: [{ id: 'g1', text: 'Ma arvan, et see on hea.', words: 6, why: ['kõrvallausega'], date: '2026-12-10' }],
};

describe('skillPage (Profiil skill page, owner OK 2026-12-16)', () => {
  it('speaking: strengths from the reached thresholds and falling topics; errors by rule, sure corrections first', () => {
    const page = skillPage(speaking);
    expect(page.good).toEqual(['Kõrvallausega laused: 23 % (B1 ≥ 18 % käes)', 'Vähem vigu: Tegusõna vormid (1,3 → 0,7 / 100 sõna)']);
    expect(page.topics.map((t) => t.key)).toEqual(['order', 'cases']);
    expect(page.topics[0].rule).toBe(TOPIC_RULE.order);
    expect(page.topics[0].examples.map((e) => e.id)).toEqual(['b', 'c']);
    expect(page.topics[0].where).toBe('2 tunnis 2-st');
    expect(page.topics[0].trend).toEqual({ text: '→ ei muutu (0,7 → 0,6 / 100 sõna)', tone: 'bad' });
    expect(page.sentences).toHaveLength(1);
  });
  it('tile headline: two main errors and the first strength without the threshold', () => {
    expect(skillHeadline(skillPage(speaking))).toEqual({ bad: 'Sõnajärg 3× · Kohakäänded 1×', good: 'Kõrvallausega laused: 23 %' });
  });
  it('writing: error kinds summed over texts with their rule', () => {
    const page = skillPage({ key: 'kirjutamine', label: 'Kirjutamine', why: { level: 'A2+', rows: [] },
      texts: [{ kinds: [{ key: 'agree', label: 'ühildumine', count: 2 }, { key: 'inf', label: 'ma-/da-vorm', count: 1 }] }, { kinds: [{ key: 'agree', label: 'ühildumine', count: 3 }] }] });
    expect(page.topics.map((t) => [t.key, t.count, t.where])).toEqual([['agree', 5, '2 töös 2-st'], ['inf', 1, '1 töös 2-st']]);
    expect(page.topics[0].rule).toMatch(/suures majas/);
  });
  it('reading: right share as the strength, every wrong question listed', () => {
    const page = skillPage({ key: 'lugemine', label: 'Lugemine', why: { rows: [] }, sheets: [{ id: 's1', title: 'Leht', date: '2026-12-01', questions: [{ n: 1, ok: true }, { n: 2, ok: false, prompt: 'Miks?', given: 'x', answer: 'y' }] }] });
    expect(page.good).toEqual(['Õigeid vastuseid 1 / 2 (50 %)']);
    expect(page.wrong).toHaveLength(1);
    expect(skillHeadline(page).bad).toBe('1 vale vastust');
  });
  it('helpers', () => {
    expect(shortTopic('Kohakäänded: kus? kuhu? kust?')).toBe('Kohakäänded');
    expect(trendWords(null).tone).toBe('');
    expect(trendWords({ dir: 'better', before: 2, now: 1 }).text).toBe('↓ väheneb (2 → 1 / 100 sõna)');
    expect(skillPage(null)).toBeNull();
  });
});
