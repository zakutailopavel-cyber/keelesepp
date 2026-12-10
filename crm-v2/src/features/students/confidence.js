// How sure a number is, from the data points behind it (sheets, analysed lessons, texts). One rule for the whole
// learner picture: brainSummary.js (lamps) and learner/levelPercent.js („A2 · 75 %”) both use it. A leaf module with no
// imports, so Node tools (tools/speech-calibration) can load levelPercent.js / writingLevel.js without the UI graph.

export const CONFIDENCE = ['esialgne', 'keskmine', 'kindel'];
// data points of a criterion (sheets, analysed lessons): below FEW → esialgne, from SOLID → kindel
export const FEW_POINTS = 3;
export const SOLID_POINTS = 6;

/** the data points behind a number → 'esialgne' | 'keskmine' | 'kindel' */
export function confidenceOf(points) {
  const n = Number(points) || 0;
  if (n < FEW_POINTS) return 'esialgne';
  return n >= SOLID_POINTS ? 'kindel' : 'keskmine';
}
