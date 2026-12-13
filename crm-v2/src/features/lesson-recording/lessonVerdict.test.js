import { describe, expect, it } from 'vitest';
import { CRITERIA, bandFor, lessonVerdict } from './lessonVerdict.js';

const row = (o) => ({ id: 'x', words: 200, share: 45, utterance: 6.5, per100: 4, questions: 2, ...o });

describe('lessonVerdict', () => {
  it('bands: up and down criteria', () => {
    expect(bandFor(CRITERIA[0], 55).key).toBe('great');
    expect(bandFor(CRITERIA[0], 10).key).toBe('alarm');
    expect(bandFor(CRITERIA[2], 2).key).toBe('great');
    expect(bandFor(CRITERIA[2], 12).key).toBe('weak');
    expect(bandFor(CRITERIA[2], null)).toBeNull();
  });
  it('a teacher-heavy lesson: the share is the main problem, with a next step', () => {
    const v = lessonVerdict(row({ share: 15 }));
    expect(v.tone).toBe('alarm');
    expect(v.weakest.key).toBe('share');
    expect(v.next).toMatch(/Õpetaja räägib vähem/);
    expect(v.verdict).toMatch(/^Õpilane rääkis 15% tunni kõnest, keskmine lausung 6,5 sõna, 4 viga 100 sõna kohta\./);
    expect(v.verdict).toMatch(/Peamine mure: õpilase osa kõnest/);
  });
  it('compares with the learner’s own earlier lessons', () => {
    const earlier = [row({ per100: 8, share: 30 }), row({ per100: 8, share: 30 }), row({ per100: 8, share: 30 })];
    const v = lessonVerdict(row({ per100: 4, share: 45 }), earlier);
    expect(v.compared).toBe(3);
    expect(v.criteria.find((c) => c.key === 'per100')).toMatchObject({ usual: 8, change: 'better' });
    expect(v.verdict).toMatch(/Tavalisest parem: õpilase osa kõnest, vigu 100 sõna kohta/);
    expect(v.tone).toBe('good');
  });
  it('worse than usual: named in the sentence; the main problem only when the band is rahuldav or lower', () => {
    const earlier = [row({ utterance: 9 }), row({ utterance: 9 })];
    const good = lessonVerdict(row({ utterance: 6.5 }), earlier);
    expect(good.weakest).toBeNull();
    expect(good.verdict).toMatch(/Tavalisest halvem: lausungi pikkus/);
    const v = lessonVerdict(row({ utterance: 4.5 }), earlier);
    expect(v.weakest.key).toBe('utterance');
    expect(v.tone).toBe('watch');
    expect(v.verdict).toMatch(/Tavalisest halvem: lausungi pikkus/);
  });
  it('no analysis: errors left out, no speech: says so', () => {
    expect(lessonVerdict(row({ per100: null })).verdict).not.toMatch(/viga 100/);
    expect(lessonVerdict(row({ words: 0 })).tone).toBe('none');
  });
});
