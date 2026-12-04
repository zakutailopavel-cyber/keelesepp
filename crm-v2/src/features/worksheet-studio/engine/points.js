import { BLOCKS, scoreDocument } from './registry.js';

// Kontrolltöö points (owner's Miro samples 2026-12-03: a 100-point test, points next to every task). A task carries
// `block.points` (set in the Inspector); the sheet shows „__ / N p” on the task and „Kokku __ / total p” in the title.
// A scored task's points follow its right answers (rounded to half a point); an open task (writing, speaking…) has
// no automatic points: the teacher gives them, so its `got` is null and the total says how much is still open.

export const blockPoints = (block) => {
  const n = Number(block?.points);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 2) / 2 : 0;
};

export const pointsTotal = (doc) => (doc?.blocks || []).reduce((sum, b) => sum + blockPoints(b), 0);

const half = (x) => Math.round(x * 2) / 2;
// scored only by counters (sentences, key words), not by right answers: the teacher gives these points
const TEACHER_JUDGED = new Set(['writing']);

// { perBlock: { [id]: { max, got } }, max, got, open } — got is null for a block that needs the teacher
export function pointsSummary(doc, answers = {}) {
  const max = pointsTotal(doc);
  if (!max) return null;
  const { perBlock: scored } = scoreDocument(doc, answers);
  const perBlock = {};
  let got = 0;
  let open = 0;
  for (const block of doc.blocks || []) {
    const points = blockPoints(block);
    if (!points) continue;
    const items = BLOCKS[block.type]?.score && !TEACHER_JUDGED.has(block.type) ? scored[block.id] : null;
    if (items?.length) {
      const value = half((points * items.filter((i) => i.ok).length) / items.length);
      perBlock[block.id] = { max: points, got: value };
      got += value;
    } else {
      perBlock[block.id] = { max: points, got: null };
      open += points;
    }
  }
  return { perBlock, max, got: half(got), open };
}

// Estonian decimal comma: 12,5 p
export const fmtPoints = (n) => String(n).replace('.', ',');
