import { describe, expect, it } from 'vitest';
import { speechLevel, stepLabel, stepIndex, STEPS } from './speechLevel.js';
import { CALIBRATION_AT, CALIBRATION_LEARNERS, calibrationRecordings } from './speechCalibrationFixture.js';

// 8 anonymous pilot learners with the owner's own level (2026-12-09). The test pins how far the formula is from the
// owner today, so a change of ANCHORS / WEIGHTS shows its effect here (docs/LESSON_RECORDING.md „Kalibreerimine”).
const at = new Date(CALIBRATION_AT);
const idx = (label) => STEPS.findIndex(([, l]) => l === label);
const rows = CALIBRATION_LEARNERS.map((s) => ({ id: s.id, owner: s.owner, lv: speechLevel(calibrationRecordings(s), { at }) }));

describe('speech level against the owner (8 learners, no names)', () => {
  it('the fixture is anonymous: ids A…H, numbers only', () => {
    expect(rows.map((r) => r.id).join('')).toBe('ABCDEFGH');
    for (const s of CALIBRATION_LEARNERS) for (const l of s.lessons) expect(l.slice(1).every((v) => typeof v === 'number')).toBe(true);
  });

  it('agreement today: 4 of 8 exact, 3 one step off, one (E) two steps over', () => {
    const diff = Object.fromEntries(rows.map((r) => [r.id, idx(r.lv.step) - idx(r.owner)]));
    expect(diff).toEqual({ A: 0, B: 0, C: 1, D: 0, E: 2, F: 0, G: -1, H: -1 });
    expect(Object.values(diff).filter((d) => d === 0)).toHaveLength(4);
  });

  it('step is always the label of the returned score (no rounding across a step start)', () => {
    for (const { lv } of rows) {
      expect(lv.step).toBe(stepLabel(lv.score));
      expect(lv.stepIndex).toBe(stepIndex(lv.score));
      if (lv.level) expect(lv.level).toBe(lv.step);
    }
    // learner A sits on the A2+ / B1− start (exact 2,668): the score is cut to 2,66, not rounded to 2,67 (= B1−)
    const a = rows.find((r) => r.id === 'A').lv;
    expect(a.step).toBe('A2+');
    expect(a.score).toBe(2.66);
  });
});
