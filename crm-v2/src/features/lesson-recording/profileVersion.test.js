// Fictional profiles only (the repository is public). Owner 2026-12-09: a v1 and a v2 profile of the SAME speech must
// never show up as a change („käänded 9 → 4” was only the new counting rule).
import { describe, expect, it } from 'vitest';
import { newestVersion, profileVersion, versionNote } from './profileVersion.js';
import { allTimeLines, speechGrowth } from './speechGrowth.js';
import { speechProfileView } from './speechProfileView.js';
import { speechLevel, usableLessons } from './speechLevel.js';
import { parentSpeechSnapshot } from '../learner/parentSpeechReport.js';
import { fictionalProfile } from '../../test/tunniLab/speechProfileFixture.js';

const rec = (id, day, profile) => ({ id, startedAt: `${day}T15:00:00Z`, title: `Tund ${id}`, status: 'done', language: 'et', analysis: { errors: [], profile } });
// the same speech counted twice: v1 sees 9 cases (every case once), v2 only the really used ones (4)
const v1 = () => fictionalProfile({ caseKinds: 9, avg: 6.2, share: 24, per100: 9.3 });
const v2 = () => ({ ...fictionalProfile({ caseKinds: 4, avg: 6.2, share: 24, per100: 9.3 }), version: 2 });
const DAYS = ['2026-10-01', '2026-10-08', '2026-10-15', '2026-10-22', '2026-10-29', '2026-11-05', '2026-11-12', '2026-11-19'];
const mixed = () => DAYS.map((d, i) => rec(`l${i}`, d, i < 4 ? v1() : v2()));

describe('profileVersion', () => {
  it('reads the version, a profile without one is version 1', () => {
    expect(profileVersion({})).toBe(1);
    expect(profileVersion({ version: 2 })).toBe(2);
    expect(profileVersion({ version: '3' })).toBe(3);
    expect(newestVersion([{}, { version: 2 }, null])).toBe(2);
    expect(newestVersion([])).toBe(0);
    expect(versionNote(0)).toBe('');
    expect(versionNote(1)).toBe('1 tund vanema arvutusega, võrdlusest väljas');
    expect(versionNote(4, 1)).toBe('4 tundi vanema arvutusega, 1 tund uuema arvutusega, võrdlusest väljas');
  });
});

describe('mixed v1 + v2 profiles with the same speech', () => {
  it('„Kõne areng” compares only the newest version: no fall, the old lessons are named', () => {
    const view = speechGrowth(mixed(), { name: 'Mari Tamm' });
    expect(view.version).toBe(2);
    expect(view.counted).toBe(4);
    expect(view.older).toBe(4);
    expect(view.olderNote).toBe('4 tundi vanema arvutusega, võrdlusest väljas');
    const cases = view.rows.find((r) => r.key === 'cases');
    expect(cases.word).toBe('püsib');
    expect(cases.startLabel).toBe('4');
    expect(cases.points.every((p) => p.value === 4)).toBe(true);
    expect(view.rows.every((r) => r.tone !== 'bad')).toBe(true);
  });

  it('„Tunni analüüs” compares the lesson only with lessons of its own version', () => {
    const list = mixed();
    const view = speechProfileView({ recording: list.at(-1), history: list, name: 'Mari Tamm' });
    expect(view.trend.lessons.map((l) => l.id)).toEqual(['l4', 'l5', 'l6', 'l7']);
    const cases = view.trend.rows.find((r) => r.key === 'cases');
    expect(cases.word).toBe('püsib');
    expect(cases.allTime.startLabel).toBe('4');
    expect(view.trend.allLessons).toBe(4);
    expect(view.versionNote).toBe('4 tundi vanema arvutusega, võrdlusest väljas');
    // the „kogu aeg” line alone: the v1 lessons are not its „algus”
    expect(allTimeLines({ recording: list.at(-1), history: list }).cases.startLabel).toBe('4');
  });

  it('an old v1 lesson opened later is compared with v1 lessons only', () => {
    const list = mixed();
    const view = speechProfileView({ recording: list[3], history: list });
    expect(view.trend.lessons.map((l) => l.id)).toEqual(['l0', 'l1', 'l2', 'l3']);
    expect(view.trend.rows.find((r) => r.key === 'cases').word).toBe('püsib');
    expect(view.versionNote).toBe('');
  });

  it('the first lesson of a new version has no comparison, only the note', () => {
    const list = mixed();
    const view = speechProfileView({ recording: list[4], history: list });
    expect(view.trend).toBeNull();
    expect(view.versionNote).toBe('4 tundi vanema arvutusega, võrdlusest väljas');
  });

  it('„Kõne tase” and the parent snapshot never mix versions (v2 + a future v3)', () => {
    const at = new Date('2026-11-30T12:00:00Z');
    const big = (p, version) => ({ ...p, version, words: 400 });
    const list = DAYS.map((d, i) => rec(`m${i}`, d, big(i < 4 ? v1() : v2(), i < 4 ? 2 : 3)));
    const { used, skipped } = usableLessons(list, at);
    expect(used.map((l) => l.id)).toEqual(['m4', 'm5', 'm6', 'm7']);
    expect(skipped.old).toBe(4);
    expect(speechLevel(list, { at }).lessons).toBe(4);
    const snap = parentSpeechSnapshot(list, { month: '2026-11' });
    expect(snap.thin).toBe(true); // 4 v3 lessons < 5: preliminary, the 4 v2 lessons do not fill it up
  });
});
