// „Kirjandi areng”: what the card shows, from the learner's essay results (+ the teacher's open goals). Pure.
import { SPELLING_BANDS, gradeConfig, gradeOf } from './essayScore.js';

const byDate = (a, b) => String(a.date || '').localeCompare(String(b.date || '')) || String(a.createdAt || '').localeCompare(String(b.createdAt || ''));
export const shortDate = (iso) => { const [, m, d] = String(iso || '').split('-'); return d && m ? `${d}.${m}` : ''; };

/**
 * results → { grade, cfg, count, last, first, tiles, points, rows, note } or null when there is none.
 * The grade of the newest result decides (a learner moving 9 → 12 sees the 12 grid; older 9 results stay in the chart).
 */
export function essayGrowthView(results = []) {
  const list = (Array.isArray(results) ? results : []).filter((r) => r && r.date).sort(byDate);
  if (!list.length) return null;
  const last = list.at(-1);
  const first = list[0];
  const cfg = gradeConfig(last.grade);
  const tiles = [
    { key: 'total', value: `${last.total} / ${cfg.max}`, label: 'Kirjand praegu', ru: 'сочинение сейчас', main: true },
    { key: 'errors', value: String(last.errors), label: 'Õigekirjavigu', ru: list.length > 1 ? `ошибок · было ${first.errors}` : 'ошибок', sub: list.length > 1 ? `esimeses ${first.errors}` : '' },
    { key: 'words', value: String(last.words), label: 'Sõna', ru: `слов · нужно ≥ ${cfg.targetWords}`, sub: `vaja ≥ ${cfg.targetWords}`, warn: last.words < cfg.targetWords },
    { key: 'count', value: String(list.length), label: list.length === 1 ? 'Kirjand' : 'Kirjandit', ru: 'сочинений проверено', sub: 'kontrollitud' },
  ];
  const tooShort = last.words < cfg.minWords;
  const rows = cfg.criteria.map((c) => {
    const points = Number(last.scores?.[c.key]) || 0;
    return { key: c.key, label: c.label, what: c.derived ? `vigade arv (${last.errors})` : c.what, points, max: c.max, pct: c.max ? Math.round((points / c.max) * 100) : 0 };
  });
  return {
    grade: gradeOf(last.grade), cfg, count: list.length, last, first, tiles, rows, tooShort,
    points: list.map((r) => ({ id: r.id || `${r.date}-${r.title}`, date: r.date, label: shortDate(r.date), title: r.title || '', errors: Number(r.errors) || 0 })),
    note: last.note ? { text: last.note, date: shortDate(last.date) } : null,
  };
}

// the chart's top: at least 16 errors (all five bands visible), rounded up to a multiple of 4
export const chartTop = (points = []) => Math.max(16, Math.ceil(Math.max(0, ...points.map((p) => p.errors)) / 4) * 4);

/**
 * the error line in pixel space (1 viewBox unit = 1 CSS px, so text sizes are real). `bands`: the 9th-grade spelling
 * bands (0–2 … 12+) as horizontal stripes; the 12th grade has none.
 */
export function errorChart(points = [], { width = 660, height = 230, bands = true } = {}) {
  const pad = { left: 34, right: 8, top: 12, bottom: 30 };
  const narrow = width < 520;
  const titles = !narrow && points.length <= 6;
  const bottom = height - pad.bottom - (titles ? 28 : 0);
  const top = chartTop(points);
  const plotW = width - pad.left - pad.right;
  // with bands the scale is piecewise (as in the mockup): every Harno band gets readable height, so 0–2 and 3–4 do
  // not shrink to a hair under a tall 12+ band; the line still only goes down when errors go down
  const stops = bands ? [[0, 0], [2.5, 0.13], [4.5, 0.26], [8.5, 0.5], [11.5, 0.66], [top, 1]] : [[0, 0], [top, 1]];
  const frac = (v) => {
    const n = Math.max(0, Math.min(v, top));
    const i = Math.max(1, stops.findIndex(([e]) => e >= n));
    const [e0, f0] = stops[i - 1];
    const [e1, f1] = stops[i];
    return f0 + ((f1 - f0) * (n - e0)) / (e1 - e0 || 1);
  };
  const y = (v) => bottom - (bottom - pad.top) * frac(v);
  const step = points.length > 1 ? plotW / points.length : plotW;
  const x = (i) => pad.left + step * (i + 0.5);
  const stripes = bands ? SPELLING_BANDS.map((b) => {
    const lo = b.from === 0 ? 0 : b.from - 0.5;
    const hi = Number.isFinite(b.to) ? b.to + 0.5 : top;
    return { key: b.from, y: y(hi), h: y(lo) - y(hi), label: `${Number.isFinite(b.to) ? `${b.from}–${b.to}` : `${b.from}+ viga`} · ${b.points} p`, labelY: (y(hi) + y(lo)) / 2 + 5, points: b.points };
  }) : [];
  return {
    width, height, left: pad.left, right: width - pad.right, top: pad.top, bottom, yMax: top, titles,
    ticks: (bands ? [0, 12, top] : [0, top / 2, top]).map((v) => ({ v, y: y(v) })),
    stripes: narrow ? stripes.map((s) => ({ ...s, label: `${s.points} p` })) : stripes,
    dots: points.map((p, i) => ({ ...p, cx: x(i), cy: y(p.errors), last: i === points.length - 1 })),
    line: points.map((p, i) => `${x(i).toFixed(1)},${y(p.errors).toFixed(1)}`).join(' '),
    // never more date labels than fit (≥ 56 px each): the first, the last and evenly between
    labelEvery: Math.max(1, Math.ceil(points.length / Math.max(1, Math.floor(plotW / 56)))),
  };
}

// the teacher's goals in writing (learnerObservations, staff only): skill kirjutamine / grammatika (+ õigekiri) →
// Oskab (mastered) · Harjutab (alone or with a hint) · Kordame (still wrong). Most four; mastered first.
const WRITING = ['kirjutamine', 'grammatika', 'oigekiri'];
const LIGHT = { mastered: ['ok', 'Oskab', 'умеет'], practise: ['wip', 'Harjutab', 'тренирует'], again: ['rep', 'Kordame', 'повторяем'] };
export function essayGoals(observations = [], max = 4) {
  const rows = (Array.isArray(observations) ? observations : [])
    .filter((o) => o && WRITING.includes(o.skill) && (o.status === 'mastered' || o.goal))
    .map((o) => {
      const last = (o.checks || []).filter((c) => c && c.result !== 'na').at(-1)?.result || o.help;
      const state = o.status === 'mastered' ? 'mastered' : last === 'self' || last === 'hint' ? 'practise' : 'again';
      const textOf = String(o.ruleTitle || o.correct || o.said || '').trim().slice(0, 120);
      return { id: o.id || textOf, state, text: textOf, at: String(o.updatedAt || o.createdAt || '') };
    })
    .filter((g) => g.text);
  const order = { mastered: 0, practise: 1, again: 2 };
  return rows.sort((a, b) => order[a.state] - order[b.state] || b.at.localeCompare(a.at)).slice(0, max)
    .map(({ id, state, text }) => ({ id, state, text }));
}
export const goalLight = (state) => LIGHT[state] || LIGHT.again;
