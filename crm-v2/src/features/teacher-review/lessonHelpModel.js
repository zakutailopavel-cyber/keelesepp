// „Kas tund aitas?” (owner 22.12.2026, mockup printimiseks/kas-tund-aitas, docs/TEACHER_LESSON_REVIEW.md): formatting only.
// The block is computed on the school Mac (tools/lesson-transcriber/lessonHelp.js) and stored as `review.help` (review
// v2); a v1 review has no `help` and the page shows no block.
import { clock } from './teacherReviewModel.js';

const MINUTE = 60 * 1000;
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const comma = (x, digits = 1) => String(Math.round(x * 10 ** digits) / 10 ** digits).replace('.', ',');
// a table cell keeps its decimal (2,0 / 3,0 as in the mockup), so the column lines up
const fixed = (x) => x.toFixed(1).replace('.', ',');

/** „2026-12-13” → „13.12” */
export const shortDay = (day) => {
  const [, m, d] = String(day || '').split('-');
  return d && m ? `${d}.${m}` : '';
};

/** one cell of the comparison table */
export function trendValue(key, value) {
  if (!isNum(value)) return '—';
  if (key === 'speakMs') return fixed(value / MINUTE);
  if (key === 'longestMs') return value < MINUTE ? `${Math.round(value / 1000)} s` : clock(value);
  if (key === 'errorsPer100') return fixed(value);
  if (key === 'subordinate') return `${Math.round(value)} %`;
  return String(Math.round(value));
}
export const ARROW = { up: '↑', down: '↓', flat: '≈' };
/** the arrow's colour: the right direction green, the wrong one red, no change grey */
export const arrowTone = (row) => (row?.better === true ? 'up' : row?.better === false ? 'down' : 'flat');

export const VERDICT_TONE = { yes: 'ok', partly: 'blue', no: 'warn', little: '' };

/** „B1 · tund 40 „Suits rõdult”” */
export function markLabel(mark) {
  if (!mark?.title) return '';
  const head = [mark.level, isNum(mark.number) ? `tund ${mark.number}` : ''].filter(Boolean).join(' · ');
  return `${head ? `${head} ` : ''}„${mark.title}”`;
}

export const comparedLabel = (n) => (n === 1 ? 'võrdlus: 1 eelmine tund' : `võrdlus: ${n} eelmist tundi`);

/** the goal box's chip: tund ≠ märge / märge sobib / märge puudub */
export function goalChip(goal) {
  if (!goal?.mark) return { tone: '', text: 'märge puudub' };
  if (goal.mismatch) return { tone: 'warn', text: 'tund ≠ märge' };
  const w = goal.words;
  if (w?.total && w.said.length / w.total >= 0.4) return { tone: 'ok', text: 'märge sobib' };
  return null;
}
export const STRUCTURE_CHIP = {
  improved: { tone: 'ok', text: 'struktuur paranes tunni jooksul' },
  clean: { tone: 'ok', text: 'struktuur õigesti kogu tunni' },
  'not-yet': { tone: 'warn', text: 'struktuur vajab veel harjutamist' },
};
export function uptakeChip(up) {
  if (!up?.total) return null;
  const share = up.taken / up.total;
  return { tone: share >= 0.6 ? 'ok' : up.total >= 3 && share <= 0.3 ? 'warn' : '', text: `${up.taken} / ${up.total}` };
}

/**
 * review.help → what the block shows, or null (no block): a v1 review, a broken file or a help of an unknown version.
 */
export function helpView(review) {
  const h = review?.help;
  if (!h || typeof h !== 'object' || h.v !== 1 || !h.verdict?.text) return null;
  const goal = h.goal || {};
  const up = h.uptake && Array.isArray(h.uptake.items) ? h.uptake : { total: 0, taken: 0, items: [] };
  const trend = h.trend && Array.isArray(h.trend.rows) && h.trend.rows.length ? h.trend : null;
  const kept = h.retention || null;
  return {
    name: h.name || 'Õpilane',
    compared: Number(h.compared) || 0,
    verdict: { ...h.verdict, tone: VERDICT_TONE[h.verdict.tone] ?? '' },
    goal,
    goalChip: goalChip(goal),
    structureChip: goal.structure ? STRUCTURE_CHIP[goal.structure.trend] || null : null,
    uptake: up,
    uptakeChip: uptakeChip(up),
    trend: trend ? {
      days: (trend.days || []).map(shortDay),
      rows: trend.rows.map((r) => ({ ...r, cells: (r.values || []).map((v) => trendValue(r.key, v)), todayCell: trendValue(r.key, r.today), arrow: ARROW[r.arrow] || '≈', tone: arrowTone(r) })),
      chip: `${trend.better || 0} / ${trend.rows.length} paremini`,
      chipTone: (trend.better || 0) * 2 > trend.rows.length ? 'ok' : '',
      unreliable: (trend.unreliable || []).map((u) => `${shortDay(u.day)}: ${h.name || 'õpilane'} rääkis vaid ${comma((u.speakMs || 0) / MINUTE)} min, selle tunni vigade arv ei ole usaldusväärne.`),
    } : null,
    retention: kept ? {
      ...kept,
      dayLabel: shortDay(kept.day),
      markText: markLabel(kept.mark),
      little: Boolean(kept.little || !kept.words?.total),
    } : null,
    unsure: Number(h.unsure) || 0,
  };
}
