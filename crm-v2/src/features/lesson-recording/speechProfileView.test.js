import { describe, expect, it } from 'vitest';
import { correctionFor, speechProfileView, usableProfile } from './speechProfileView.js';
import { fictionalProfile } from '../../test/tunniLab/speechProfileFixture.js';

const rec = (id, day, profile, extra = {}) => ({ id, startedAt: `${day}T15:00:00Z`, title: `Tund ${id}`, status: 'done', analysis: { errors: [], profile, ...extra } });

describe('speechProfileView („Kuidas õpilane räägib”)', () => {
  it('gives null without a usable profile, so the window shows no block', () => {
    expect(speechProfileView({ recording: rec('a', '2026-12-01', undefined) })).toBeNull();
    expect(speechProfileView({ recording: rec('a', '2026-12-01', null) })).toBeNull();
    expect(speechProfileView({ recording: rec('a', '2026-12-01', { version: 1 }) })).toBeNull();
    expect(speechProfileView({ recording: { id: 'a', analysis: { error: 'x', profile: fictionalProfile() } } })).toBeNull();
    expect(speechProfileView({ recording: { id: 'a' } })).toBeNull();
    expect(usableProfile(rec('a', '2026-12-01', fictionalProfile()))).toBeTruthy();
  });

  it('sorts the construction map into uses / with errors / avoids and names the learner', () => {
    const view = speechProfileView({ recording: rec('a', '2026-12-05', fictionalProfile()), name: 'Mari Tamm' });
    expect(view.title).toBe('Kuidas Mari räägib');
    expect(view.columns.uses.map((r) => r.key)).toEqual(['lihtminevik', 'olevik', 'eitus', 'korvallause', 'suund', 'siduvlause']);
    expect(view.columns.errors[0]).toMatchObject({ key: 'v2', uses: 2, errors: 16, detail: '2× · 16 viga' });
    expect(view.columns.avoids.map((r) => r.detail)).toEqual(['1× tunnis', 'ei kasutanud']);
    expect(view.headline[0]).toBe('Mari kasutab juba ise: lihtminevik ja olevik.');
    expect(view.headline[1]).toBe('Kõige rohkem kordub sõnajärg (V2): 16 korda, õigesti 2 korda.');
    expect(view.headline[2]).toBe('Peaaegu ei kasuta: küsimused ja mulle meeldib.');
  });

  it('shows the tiles and the case bars from the profile', () => {
    const view = speechProfileView({ recording: rec('a', '2026-12-05', fictionalProfile()) });
    expect(view.tiles.map((t) => t.value)).toEqual(['6,2 sõna', '24 %', '3 / 5', '126']);
    expect(view.tiles[2].detail).toBe('lihtminevik 40 · olevik 34 · täisminevik 2');
    expect(view.cases.kinds).toBe(8);
    expect(view.cases.rows[0]).toEqual({ name: 'omastav', count: 30, width: 100 });
    expect(view.cases.rows.map((r) => r.name)).not.toContain('nimetav');
    expect(view.cases.rows.length).toBe(7);
  });

  it('puts the learner\'s own sentences with the Mac\'s correction when it matches, and one good example', () => {
    const recording = rec('a', '2026-12-05', fictionalProfile(), { errors: [{ said: 'Laupäeval me sõitsime Tartu', corrected: 'Laupäeval sõitsime me Tartusse', kind: 'sõnajärg' }] });
    const view = speechProfileView({ recording });
    expect(view.sentences[0]).toMatchObject({ ok: false, said: 'Laupäeval me sõitsime Tartu.', corrected: 'Laupäeval sõitsime me Tartusse', time: '00:02:14' });
    expect(view.sentences[1]).toMatchObject({ ok: false, corrected: '', evidence: 'pidin … minna' });
    expect(view.sentences.at(-1)).toMatchObject({ ok: true, label: 'näide, mida kiita' });
  });

  it('correctionFor ignores unrelated or unchanged errors', () => {
    expect(correctionFor('Ma läksin poodi.', [{ said: 'kaks saiad', corrected: 'kaks saia' }])).toBeNull();
    expect(correctionFor('Ma läksin poodi.', [{ said: 'Ma läksin poodi', corrected: 'Ma läksin poodi.' }])).toBeNull();
    expect(correctionFor('', [{ said: 'x', corrected: 'y' }])).toBeNull();
  });

  it('has no trend for the first lesson with a profile; older lessons without one are skipped', () => {
    const now = rec('n', '2026-12-05', fictionalProfile());
    const old = rec('o', '2026-11-28', undefined);
    const view = speechProfileView({ recording: now, history: [old, now] });
    expect(view.trend).toBeNull();
    expect(view.practice[0].history).toBe('');
  });

  it('compares with up to 4 earlier lessons, oldest first, and says the direction', () => {
    const days = ['2026-11-01', '2026-11-07', '2026-11-14', '2026-11-21', '2026-11-28'];
    const earlier = days.map((d, i) => rec(`o${i}`, d, fictionalProfile({ avg: 3.6 + i * 0.2, share: 5, caseKinds: 8, v2: 10, per100: 9.3 })));
    const later = rec('later', '2026-12-10', fictionalProfile());
    const now = rec('n', '2026-12-05', fictionalProfile());
    const view = speechProfileView({ recording: now, history: [later, now, ...earlier] });
    expect(view.trend.lessons.map((l) => l.id)).toEqual(['o1', 'o2', 'o3', 'o4', 'n']);
    const row = Object.fromEntries(view.trend.rows.map((r) => [r.key, r]));
    expect(row.length).toMatchObject({ word: 'kasvab', tone: 'good', nowLabel: '6,2 sõna' });
    expect(row.length.bars.at(-1)).toMatchObject({ current: true, height: 100 });
    expect(row.subordinate).toMatchObject({ word: 'kasvab', tone: 'good' });
    expect(row.cases).toMatchObject({ word: 'püsib', tone: 'flat' });
    expect(row['kind:v2']).toMatchObject({ word: 'kasvab', tone: 'bad', meaning: 'viga igas tunnis — teema nr 1' });
    expect(row.per100).toMatchObject({ word: 'püsib' });
    expect(view.practice[0]).toMatchObject({ kind: 'v2', count: 16, history: 'ka igas varasemas tunnis (4)' });
  });
});
