import { describe, expect, it } from 'vitest';
import { MIN_WORDS, allTimeLines, direction, dismissedByKind, lessonPoint, speechGrowth, windowSize } from './speechGrowth.js';
import { speechProfileView } from './speechProfileView.js';
import { fictionalProfile } from '../../test/tunniLab/speechProfileFixture.js';
import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';

const rec = (id, day, profile, extra = {}) => ({ id, startedAt: `${day}T15:00:00Z`, title: `Tund ${id}`, status: 'done', analysis: { errors: [], profile }, ...extra });
const mark = (said, startMs, kind = 'sõnajärg', extra = {}) => ({ said, corrected: 'x', kind, startMs, at: '2026-12-01T10:00:00Z', ...extra });

describe('speechGrowth („Kõne areng”)', () => {
  it('gives null without any profile', () => {
    expect(speechGrowth([])).toBeNull();
    expect(speechGrowth([rec('a', '2026-12-01', undefined), { id: 'b' }])).toBeNull();
  });

  it('counts every profiled lesson from the first, and keeps the thin ones (< 40 words) out of the numbers', () => {
    const view = speechGrowth(speechGrowthRecordings(), { name: 'Mari Tamm' });
    expect(view.counted).toBe(24);
    expect(view.thin).toBe(2);
    expect(view.lessons.filter((l) => l.thin).map((l) => l.id)).toEqual(['kt1', 'kt2']);
    expect(view.fromLabel).toBe('8. sept');
    expect(view.toLabel).toBe('8. dets');
    expect(view.rows.every((r) => r.points.length === 24)).toBe(true);
    expect(view.windowSize).toBe(3);
    expect(MIN_WORDS).toBe(40);
  });

  it('says the direction and a plain sentence with the first month', () => {
    const view = speechGrowth(speechGrowthRecordings(), { name: 'Mari Tamm' });
    const row = Object.fromEntries(view.rows.map((r) => [r.key, r]));
    expect(row.length).toMatchObject({ word: 'kasvab', tone: 'good', say: 'Räägib pikemate lausetega kui septembris' });
    expect(row.per100).toMatchObject({ word: 'langeb', tone: 'good', say: 'Teeb vähem vigu kui septembris' });
    expect(row['kind:v2']).toMatchObject({ word: 'langeb', tone: 'good', label: 'Põhiviga: sõnajärg (V2)' });
    expect(row.length.start).toBeLessThan(row.length.now);
    expect(view.lead).toMatch(/^Mari räägib pikemate lausetega ja .* kui septembris\.$/);
    expect(view.sub).toMatch(/^Sõnajärg \(V2\) on viga nr 1, aga harvem: septembris .* korda 100 sõna kohta, nüüd .*\.$/);
  });

  it('normalises distinct words per 100 words (a longer lesson alone does not look like growth)', () => {
    const p = fictionalProfile({ words: 400 });
    p.vocabulary.lemmas = 120;
    expect(lessonPoint(rec('a', '2026-12-01', p)).values.vocabulary).toBe(30);
  });

  it('„püsib” under 3 lessons, and when the change is not above the lesson-to-lesson noise', () => {
    expect(direction([4, 6])).toMatchObject({ word: 'püsib', enough: false });
    expect(direction([4, 4.1, 4, 4.2, 4.1, 4.2])).toMatchObject({ word: 'püsib', enough: true });
    // big swings, small drift: noise wins
    expect(direction([3, 7, 3, 7, 3.5, 7.2], { minStep: 0.5 }).word).toBe('püsib');
    expect(direction([4, 4.2, 4.4, 5.6, 5.8, 6], { minStep: 0.5 }).word).toBe('kasvab');
    expect(direction([8, 7.6, 7.9, 5.1, 5.3, 4.9], { minStep: 0.5 }).word).toBe('langeb');
    expect([1, 2, 3, 5, 6, 10].map(windowSize)).toEqual([1, 1, 1, 2, 3, 3]);
    const few = speechGrowth(speechGrowthRecordings({ count: 2, thin: false }), { name: 'Mari' });
    expect(few.enough).toBe(false);
    expect(few.rows.every((r) => r.word === 'püsib' && r.say === 'Vähe tunde — suunda veel ei näe')).toBe(true);
    expect(few.lead).toBe('Mari: 2 tundi piisava kõnega — suunda veel ei näe.');
  });

  it('takes „Pole viga” off the error counts when the mark matches a profile example of the same family', () => {
    const p = fictionalProfile({ words: 200, per100: 17 });
    p.errorCount = 34;
    const marks = {
      k1: mark('Laupäeval me sõitsime Tartu', 134000),
      k2: mark('Me ostsime kaks saiad', 600000, 'vorm'),
      k3: mark('Siis ma pidin koju minna', 1180000, 'sõnajärg'), // wrong family for „inf”: stays
      k4: mark('Laupäeval me sõitsime Tartu', 134000, 'sõnajärg', { undoneAt: '2026-12-02T00:00:00Z' }), // undone: stays
    };
    const r = rec('a', '2026-12-01', p, { errorReview: marks });
    expect(dismissedByKind(r)).toEqual({ v2: 1, num: 1 });
    const pt = lessonPoint(r);
    expect(pt.dismissed).toBe(2);
    expect(pt.values.per100).toBe(16);
    expect(pt.kinds.v2.count).toBe(15);
    expect(lessonPoint(rec('b', '2026-12-01', p)).values.per100).toBe(17);
  });

  it('leaves English lessons out and limits the range („3 kuud”, „Viimased 10”)', () => {
    const recs = [...speechGrowthRecordings(), rec('en', '2026-12-08', fictionalProfile(), { language: 'en' })];
    expect(speechGrowth(recs).lessons.some((l) => l.id === 'en')).toBe(false);
    expect(speechGrowth(recs, { range: 'last10' }).counted).toBe(10);
    const three = speechGrowth(recs, { range: '3m' });
    expect(three.counted).toBeLessThanOrEqual(24);
    expect(three.from >= '2026-09-08').toBe(true);
  });
});

describe('„Tunni analüüs”: „kogu aeg” line', () => {
  it('first lessons (up to 3, enough speech, before this one) → this lesson', () => {
    const recs = speechGrowthRecordings();
    const here = recs.find((r) => r.id === 'kr24');
    const lines = allTimeLines({ recording: here, history: recs, kinds: ['v2'] });
    const firsts = ['kr01', 'kr02', 'kr03'].map((id) => recs.find((r) => r.id === id).analysis.profile.sentenceLength.avg);
    expect(lines.length.month).toBe('sept');
    expect(lines.length.start).toBeCloseTo(firsts.reduce((s, v) => s + v, 0) / 3, 1);
    expect(lines.length.now).toBe(here.analysis.profile.sentenceLength.avg);
    expect(lines['kind:v2']).toBeTruthy();
    expect(allTimeLines({ recording: recs[0], history: recs })).toEqual({});
  });

  it('shows under the rows of the 5-lesson trend; earlier thin lessons are left out of the trend', () => {
    const recs = speechGrowthRecordings();
    const here = recs.find((r) => r.id === 'kr24');
    const view = speechProfileView({ recording: here, history: recs, name: 'Mari Tamm' });
    const row = Object.fromEntries(view.trend.rows.map((r) => [r.key, r]));
    expect(row.length.allTime).toMatchObject({ month: 'sept' });
    expect(row.per100.allTime).toBeTruthy();
    expect(view.trend.allLessons).toBe(24);
    const thinLate = rec('thin', '2026-12-07', fictionalProfile({ words: 30 }));
    const v2 = speechProfileView({ recording: here, history: [...recs, thinLate] });
    expect(v2.trend.lessons.map((l) => l.id)).not.toContain('thin');
  });
});
