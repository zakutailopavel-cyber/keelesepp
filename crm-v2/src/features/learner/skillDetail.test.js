import { describe, expect, it } from 'vitest';
import { contextAt, errorItems, lessonsOf, pageOfErrors, skillDetail, topicAnalysis, typicalForms } from './skillDetail.js';
import { skillDetailFixture } from './skillDetailFixture.js';
import { fixtureFew } from './keeleprofiilFixture.js';

const NOW = Date.parse('2026-12-10T12:00:00Z');
const data = skillDetailFixture(NOW);

describe('skillDetail — Rääkimine', () => {
  const d = skillDetail('raakimine', data, { now: NOW });

  it('lists every countable error, not two examples, newest first', () => {
    expect(d.errors).toHaveLength(6 + 6 + 5 + 4 + 3 + 3);
    expect(d.errors[0].date >= d.errors.at(-1).date).toBe(true);
  });

  it('shows „õige” only for a small plain repair; a rewrite keeps only what was said', () => {
    const laud = d.errors.find((e) => e.said.startsWith('Ma panin'));
    expect(laud.correct).toBe('Ma panin raamatu lauale.');
    // „poes” → „poodi” does not share a stem: the noise check is unsure, so only what was said is shown
    expect(d.errors.find((e) => e.said.startsWith('Ma lähen poes')).correct).toBeNull();
  });

  it('gives each error ± one line of the transcript and the place for „▶ Kuula”', () => {
    const e = d.errors.find((x) => x.said.startsWith('Mul on palju'));
    expect(e.context.line.text).toBe('Mul on palju sõbrad.');
    expect(e.context.before.speaker).toBe('teacher');
    expect(Number.isFinite(e.startMs)).toBe(true);
    expect(d.errors.find((x) => x.lessonId === 'k6').audio).toBe(false);
    expect(d.errors.find((x) => x.lessonId === 'k1').audio).toBe(true);
  });

  it('„Miks see tase”: each measure next to the next level threshold', () => {
    expect(d.why.rows.map((r) => r.key)).toEqual(['len', 'sub', 'cas', 'ten', 'err', 'voc']);
    expect(d.why.rows[0].next).toMatch(/^B[12] ≥ /);
    expect(d.why.rows.find((r) => r.key === 'err').next).toMatch(/≤/);
  });

  it('one row per lesson, newest first, with words and errors', () => {
    const k = d.rows.filter((r) => r.analysed);
    expect(k.map((r) => r.id)).toEqual(['k6', 'k5', 'k4', 'k3', 'k2', 'k1']);
    expect(k[0].errors).toHaveLength(3);
    expect(k[0].per100).toBeCloseTo(0.7, 1);
  });

  it('good sentences carry why they lift the level and the place to listen', () => {
    expect(d.good.length).toBeGreaterThan(0);
    const kui = d.good.find((g) => g.text.startsWith('Kui ma olin'));
    expect(kui.why).toEqual(['pikk lause (9 sõna)', 'kõrvallausega']);
  });
});

describe('topicAnalysis — the deeper look', () => {
  const lessons = lessonsOf(data.recordings);
  const errors = errorItems(lessons);
  const a = topicAnalysis(lessons, errors, { assignments: data.assignments, practice: data.practice });

  it('counts each topic per lesson and sees which falls', () => {
    const cases = a.topics.find((t) => t.key === 'cases');
    // „koolis → kooli” (kus → kuhu) is a case topic since 22.12.2026 (errorReview.js pairTopic), not a plain form
    expect(cases.perLesson.map((p) => p.count)).toEqual([3, 2, 2, 0, 0, 0]);
    expect(cases.trend.dir).toBe('better');
    expect(a.improved.map((t) => t.key)).toContain('cases');
  });

  it('names the 3 most persistent errors (in most lessons, not falling)', () => {
    expect(a.persistent.length).toBeLessThanOrEqual(3);
    expect(a.persistent[0].key).toBe('order');
    expect(a.persistent.some((t) => t.key === 'cases')).toBe(false);
  });

  it('finds the typical endings and what practises the topic', () => {
    const cases = a.topics.find((t) => t.key === 'cases');
    expect(cases.forms[0]).toMatchObject({ form: expect.stringMatching(/→/), count: expect.any(Number) });
    expect(cases.coverage.harjuta.map((h) => h.id)).toContain('locatives');
    expect(cases.coverage.sheets[0]).toMatchObject({ id: 'e1', score: { pct: 70 } });
  });
});

describe('typicalForms', () => {
  it('reduces a word pair to its ending change', () => {
    const f = typicalForms([{ said: 'Ma tulin bussist.', correct: 'Ma tulin bussiga.' }, { said: 'Ta tuli rongist.', correct: 'Ta tuli rongiga.' }]);
    expect(f[0]).toEqual({ form: '-st → -ga', count: 2, example: 'bussist → bussiga' });
  });
  it('a word that only moved is no form', () => {
    expect(typicalForms([{ said: 'Eile ma käisin kinos.', correct: 'Eile käisin ma kinos.' }])).toEqual([]);
  });
  it('ignores errors without a shown correction', () => {
    expect(typicalForms([{ said: 'Ma tulin bussist.', correct: null }])).toEqual([]);
  });
});

describe('filters and pages', () => {
  const d = skillDetail('raakimine', data, { now: NOW });
  it('filters by topic and lesson and pages by 20', () => {
    const all = pageOfErrors(d.errors);
    expect(all.items).toHaveLength(20);
    expect(all.pages).toBe(2);
    expect(pageOfErrors(d.errors, { page: 2 }).items).toHaveLength(d.errors.length - 20);
    expect(pageOfErrors(d.errors, { lessonId: 'k6' }).total).toBe(3);
    expect(pageOfErrors(d.errors, { topic: 'order' }).items.every((e) => e.topics.includes('order'))).toBe(true);
  });
});

describe('the other skills', () => {
  it('Grammatika lists only grammar topics and the Harjuta points weakest first', () => {
    const g = skillDetail('grammatika', data, { now: NOW });
    expect(g.errors.every((e) => e.topics.some((t) => ['cases', 'verb', 'order', 'form'].includes(t)))).toBe(true);
    expect(g.harjuta[0].pct).toBeLessThanOrEqual(g.harjuta.at(-1).pct);
    expect(g.why.level).toBeNull();
  });

  it('Sõnavara lists the extra / missing word errors and the cards', () => {
    const v = skillDetail('sonavara', data, { now: NOW });
    expect(v.errors.every((e) => e.topics.some((t) => ['vocab', 'missing', 'extra'].includes(t)))).toBe(true);
    expect(v.errors.length).toBeGreaterThan(0);
    expect(v.vocabulary.cards).toBe(40);
  });

  it('Kirjutamine lists every text with its body, kinds and the EVKK thresholds', () => {
    const w = skillDetail('kirjutamine', data, { now: NOW });
    expect(w.texts).toHaveLength(4);
    expect(w.texts[0].body).toContain('Saaremaal');
    expect(w.texts[0].kinds[0]).toEqual({ key: 'dir', label: 'kuhu? -sse/-le', count: 2 });
    expect(w.why.rows[0].next).toMatch(/keskmine/);
  });

  it('Lugemine and Kuulamine list every sheet and every question with the answer given', () => {
    const r = skillDetail('lugemine', data, { now: NOW });
    expect(r.sheets).toHaveLength(4);
    const s1 = r.sheets.find((s) => s.id === 's1');
    expect(s1.questions).toHaveLength(10);
    expect(s1.questions.filter((q) => q.ok)).toHaveLength(8);
    expect(s1.questions.find((q) => !q.ok).given).toBe('vale');
    const k = skillDetail('kuulamine', data, { now: NOW });
    expect(k.sheets.map((s) => s.id).sort()).toEqual(['s1', 's3']);
  });

  it('a new learner gets reasons, never numbers', () => {
    const few = fixtureFew(NOW);
    expect(skillDetail('lugemine', few, { now: NOW }).why.level).toBeNull();
    expect(skillDetail('kirjutamine', few, { now: NOW }).why.rows).toEqual([]);
    const s = skillDetail('raakimine', { assignments: [], recordings: [], words: [], practice: null }, { now: NOW });
    expect(s.errors).toEqual([]);
    expect(s.analysis.persistent).toEqual([]);
  });
});

describe('contextAt', () => {
  it('finds the line by time, else by text', () => {
    const tr = [{ speaker: 'teacher', text: 'Kus sa käisid?', startMs: 0, endMs: 1000 }, { speaker: 'student', text: 'Ma käisin poes.', startMs: 1200, endMs: 3000 }];
    expect(contextAt(tr, 1500).line.text).toBe('Ma käisin poes.');
    expect(contextAt(tr, null, 'käisin poes').before.text).toBe('Kus sa käisid?');
    expect(contextAt([], 5)).toBeNull();
  });
});
