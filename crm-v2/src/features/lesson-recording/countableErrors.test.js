// Unsure errors („kontrolli salvestisest”) are shown to the teacher but never counted (kontrollija 2026-12-10).
// Each number below is checked twice on the same made-up lesson: once with only sure errors, once with the same
// sure errors plus unsure ones — the numbers must not change.
import { countableErrors, isUnsureError } from './countableErrors.js';
import { applyErrorReview } from './errorReview.js';
import { lessonTrend } from './lessonTrend.js';
import { topTopic } from './errorHomework.js';
import { speakingOf } from '../students/autoSkills.js';
import { skillEstimate } from '../students/skillEstimate.js';
import { monthFacts } from '../learner/parentMonthReport.js';

const sure = [
  { startMs: 1000, said: 'Ma lähen pood.', corrected: 'Ma lähen poodi.', kind: 'vorm' },
  { startMs: 2000, said: 'Mul on kaks vend.', corrected: 'Mul on kaks venda.', kind: 'vorm' },
];
const unsure = [
  { startMs: 3000, said: 'Ma elan Tallinnas koos minu ema.', corrected: 'Ma elan Tallinnas koos oma emaga.', kind: 'vorm', unsure: true },
  { startMs: 4000, said: 'Talle meeldib seda filmi.', corrected: 'Talle meeldib see film.', kind: 'sõnajärg', unsure: true, guard: 'õige osastav' },
  { startMs: 5000, said: 'Ma loen raamat.', corrected: 'Ma loen raamatut.', kind: 'sõnajärg', unsure: [2] },
  { startMs: 6000, said: 'Eile ma käisin kino.', corrected: 'Eile käisin ma kinos.', kind: 'sõnajärg', guard: 'kontrolli' },
];
const withUnsure = [...sure, ...unsure];
const transcript = [{ speaker: 'student', lang: 'et', text: 'Ma lähen pood. Mul on kaks vend. Ma elan Tallinnas koos minu ema ja isa.' }];
const recording = (errors, extra = {}) => ({ id: 'r1', status: 'done', startedAt: '2026-11-20T10:00:00Z', language: 'et', transcript, analysis: { checked: 10, errors, speech: { words: 40, langWords: 40 }, ...extra } });

describe('countableErrors', () => {
  it('isUnsureError: unsure true, a non-empty index list or a guard mark', () => {
    expect(unsure.map(isUnsureError)).toEqual([true, true, true, true]);
    expect(sure.map(isUnsureError)).toEqual([false, false]);
    expect(isUnsureError({ unsure: false })).toBe(false);
    expect(isUnsureError({ unsure: [] })).toBe(false);
    expect(isUnsureError(null)).toBe(false);
  });

  it('leaves the unsure errors out; a missing list is an empty one', () => {
    expect(countableErrors(withUnsure)).toEqual(sure);
    expect(countableErrors(sure)).toEqual(sure);
    expect(countableErrors(undefined)).toEqual([]);
  });

  it('lessonTrend: errors, per 100 words and kinds do not change; the unsure ones are counted apart', () => {
    const [a] = lessonTrend([recording(sure)]);
    const [b] = lessonTrend([recording(withUnsure)]);
    expect(a).toMatchObject({ errors: 2, per100: 5, unsure: 0, kinds: [{ kind: 'vorm', count: 2 }] });
    expect(b).toMatchObject({ errors: 2, per100: 5, unsure: 4, kinds: [{ kind: 'vorm', count: 2 }] });
  });

  it('autoSkills „Rääkimine”: accuracy is the same', () => {
    expect(speakingOf(recording(sure)).accuracy).toBe(80);
    expect(speakingOf(recording(withUnsure)).accuracy).toBe(80);
  });

  it('skillEstimate grammar: the share of checked sentences with an error is the same', () => {
    const now = Date.parse('2026-11-25T12:00:00Z');
    const grammar = (errors) => skillEstimate({ level: 'A2', target: 'B1', lessons: [recording(errors)], now }).skills.find((s) => s.key === 'grammar');
    expect(grammar(withUnsure).basis).toBe(grammar(sure).basis);
    expect(grammar(withUnsure).pct).toBe(grammar(sure).pct);
    expect(grammar(sure).basis).toContain('veaga 20%');
  });

  it('parent month report: the error share is the same', () => {
    const facts = (errors) => monthFacts({ month: '2026-11', now: Date.parse('2026-12-01T12:00:00Z'), recordings: [{ ...recording(errors, { checked: 25 }), invitationId: 'inv-1' }] });
    expect(facts(sure)).toMatchObject({ shareNow: 8, checkedNow: 25 });
    expect(facts(withUnsure).shareNow).toBe(8);
  });

  it('topic counts (focus): the Mac counted the unsure errors, the CRM counts again without them', () => {
    const focus = [
      { key: 'order', topic: 'Порядок слов', count: 3, teacher: 0, examples: [{ said: 'Talle meeldib seda filmi.', corrected: 'Talle meeldib see film.' }] },
      { key: 'cases', topic: 'Падеж', count: 3, teacher: 0, examples: [{ said: 'Ma lähen pood.', corrected: 'Ma lähen poodi.' }] },
    ];
    const reviewed = applyErrorReview({ errors: withUnsure, focus });
    // the teacher still sees every error, with „kontrolli salvestisest”
    expect(reviewed.errors).toHaveLength(6);
    // only topics of sure errors stay, counted without the unsure ones
    expect(reviewed.focus.map((t) => t.key)).not.toContain('order');
    expect(reviewed.focus.every((t) => t.examples.every((x) => !unsure.some((u) => u.said === x.said)))).toBe(true);
    // without unsure errors and without „Pole viga” the Mac's focus is kept as it is
    expect(applyErrorReview({ errors: sure, focus }).focus).toBe(focus);
  });

  it('the lesson top topic counted in the CRM leaves the unsure errors out', () => {
    expect(topTopic({ errors: [...sure.slice(0, 1), ...unsure] })).toBe(topTopic({ errors: sure.slice(0, 1) }));
  });
});
