import { describe, expect, it } from 'vitest';
import { chartTop, errorChart, essayGoals, essayGrowthView } from './essayGrowthView.js';

const r = (date, errors, total, extra = {}) => ({ id: date, date, errors, total, words: 214, title: `Kirjand ${date}`, grade: '9', scores: { sisu: 10, oigekiri: 3, sonavara: 3, ulesehitus: 2 }, ...extra });
const SAMPLE = [r('2026-12-16', 11, 18, { note: 'Vigu on poole vähem.' }), r('2026-09-09', 27, 9), r('2026-11-15', 14, 15), r('2026-10-21', 24, 12)];

describe('essayGrowthView', () => {
  it('null without results', () => expect(essayGrowthView([])).toBeNull());
  it('tiles, chart points in date order, last essay by criteria, note', () => {
    const v = essayGrowthView(SAMPLE);
    expect(v.tiles.map((t) => t.value)).toEqual(['18 / 40', '11', '214', '4']);
    expect(v.tiles[1].ru).toBe('ошибок · было 27');
    expect(v.points.map((p) => [p.label, p.errors])).toEqual([['09.09', 27], ['21.10', 24], ['15.11', 14], ['16.12', 11]]);
    expect(v.rows.map((x) => `${x.label} ${x.points}/${x.max}`)).toEqual(['Sisu 10/20', 'Õigekiri 3/10', 'Sõnavara ja stiil 3/5', 'Ülesehitus 2/5']);
    expect(v.rows[1].what).toBe('vigade arv (11)');
    expect(v.note).toEqual({ text: 'Vigu on poole vähem.', date: '16.12' });
    expect(v.cfg.exam).toBe('Põhikooli lõpueksam');
  });
  it('the newest grade decides (12 → /60, no bands)', () => {
    const v = essayGrowthView([...SAMPLE, r('2027-01-10', 6, 40, { grade: '12', words: 420, scores: { sisu: 20, oigsus: 12, stiil: 6, vorm: 2 } })]);
    expect(v.grade).toBe('12');
    expect(v.tiles[0].value).toBe('40 / 60');
    expect(v.cfg.bands).toBe(false);
  });
});

describe('errorChart', () => {
  const points = essayGrowthView(SAMPLE).points;
  it('top ≥ 16 and a multiple of 4', () => {
    expect(chartTop([{ errors: 3 }])).toBe(16);
    expect(chartTop(points)).toBe(28);
  });
  it('dots go down as errors fall; the last dot is marked; five Harno bands', () => {
    const c = errorChart(points, { width: 660, height: 250 });
    expect(c.dots.map((d) => d.cy)).toEqual([...c.dots.map((d) => d.cy)].sort((a, b) => a - b));
    expect(c.dots.at(-1).last).toBe(true);
    expect(c.stripes.map((s) => s.label)).toEqual(['0–2 · 10 p', '3–4 · 8 p', '5–8 · 6 p', '9–11 · 3 p', '12+ viga · 1 p']);
    expect(c.titles).toBe(true);
    expect(c.stripes.every((s) => s.h > 0)).toBe(true);
  });
  it('phone width: short band labels, no titles; no bands for 12. klass', () => {
    const c = errorChart(points, { width: 340, height: 220 });
    expect(c.titles).toBe(false);
    expect(c.stripes[0].label).toBe('10 p');
    expect(errorChart(points, { bands: false }).stripes).toEqual([]);
  });
  it('many essays on a phone: not every date is labelled', () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ id: String(i), label: `0${i}.01`, errors: 20 - i }));
    expect(errorChart(many, { width: 340 }).labelEvery).toBeGreaterThan(1);
  });
});

describe('essayGoals', () => {
  const o = (skill, extra) => ({ id: `${skill}-${extra.ruleTitle}`, skill, goal: true, status: 'open', checks: [], ...extra });
  it('writing skills only, traffic light, mastered first, at most four', () => {
    const goals = essayGoals([
      o('raakimine', { ruleTitle: 'Kõne' }),
      o('kirjutamine', { ruleTitle: 'Väide → selgitus → näide', help: 'hint' }),
      o('grammatika', { ruleTitle: 'Kirjavahemärgid põimlauses', help: 'wrong' }),
      o('kirjutamine', { ruleTitle: 'Vähemalt 200 sõna', status: 'mastered', goal: false }),
      o('kirjutamine', { ruleTitle: 'Eri lausetüübid', checks: [{ result: 'self' }] }),
      o('grammatika', { ruleTitle: 'Vana', goal: false }),
    ]);
    expect(goals.map((g) => [g.state, g.text])).toEqual([
      ['mastered', 'Vähemalt 200 sõna'], ['practise', 'Väide → selgitus → näide'], ['practise', 'Eri lausetüübid'], ['again', 'Kirjavahemärgid põimlauses'],
    ]);
  });
});
