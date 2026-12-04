import { useState } from 'react';
import { formatMoney } from '../../components/charts/format.js';

// „Firma kuu” curve by day (owner 2026-12-04: „динамичный график с кривой по дням”): earned, received and costs as
// running totals through the month, the forecast dashed after today; pointing at a day shows that day's numbers.
const W = 640; const H = 220; const LEFT = 52; const RIGHT = 10; const TOP = 12; const BOTTOM = 26;
const SERIES = [
  { key: 'earned', label: 'Teenitud', className: 'is-earned' },
  { key: 'received', label: 'Laekunud', className: 'is-received' },
  { key: 'costs', label: 'Kulud', className: 'is-costs' },
];
const money = (cents) => formatMoney(Math.round(cents || 0));
const niceMax = (value) => {
  if (value <= 0) return 10000;
  const step = 10 ** Math.floor(Math.log10(value));
  return Math.ceil(value / step) * step;
};

export default function DailyCurveChart({ dates, lines, days }) {
  const [hover, setHover] = useState(null);
  const values = [...lines.earned, ...lines.received, ...lines.costs, ...lines.forecast].filter((value) => value !== null);
  const max = niceMax(Math.max(0, ...values));
  const x = (at) => LEFT + (dates.length > 1 ? (at / (dates.length - 1)) * (W - LEFT - RIGHT) : 0);
  const y = (cents) => TOP + (1 - cents / max) * (H - TOP - BOTTOM);
  const path = (list) => list.map((value, at) => (value === null ? null : `${x(at).toFixed(1)},${y(value).toFixed(1)}`)).filter(Boolean).join(' ');
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((part) => Math.round(max * part));
  const pick = (event) => {
    const box = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - box.left) / box.width) * W;
    const at = Math.round(((px - LEFT) / (W - LEFT - RIGHT)) * (dates.length - 1));
    setHover(Math.max(0, Math.min(dates.length - 1, at)));
  };
  const day = hover === null ? null : days[hover];
  return (
    <div className="fm-chart">
      <div className="fm-chart__legend">
        {SERIES.map((series) => <span key={series.key} className={series.className}><i aria-hidden="true" />{series.label}</span>)}
        <span className="is-forecast"><i aria-hidden="true" />Prognoos</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Teenitud, laekunud ja kulud päevade kaupa" onMouseMove={pick} onMouseLeave={() => setHover(null)}>
        {ticks.map((tick) => <g key={tick}><line className="fm-chart__grid" x1={LEFT} x2={W - RIGHT} y1={y(tick)} y2={y(tick)} /><text className="fm-chart__axis" x={LEFT - 6} y={y(tick) + 4} textAnchor="end">{Math.round(tick / 100)}</text></g>)}
        {dates.map((date, at) => ((at === 0 || (at + 1) % 5 === 0 || at === dates.length - 1) ? <text key={date} className="fm-chart__axis" x={x(at)} y={H - 8} textAnchor="middle">{at + 1}</text> : null))}
        <polyline className="fm-chart__line is-forecast" points={path(lines.forecast)} />
        {SERIES.map((series) => <polyline key={series.key} className={`fm-chart__line ${series.className}`} points={path(lines[series.key])} />)}
        {hover !== null ? <line className="fm-chart__cursor" x1={x(hover)} x2={x(hover)} y1={TOP} y2={H - BOTTOM} /> : null}
      </svg>
      <div className="fm-chart__tip" aria-live="polite">
        {day ? <>
          <strong>{day.date.split('-').reverse().slice(0, 2).join('.')}</strong>
          <span>Teenitud {money(day.earned)}{day.planned ? ` · plaanis ${money(day.planned)}` : ''}</span>
          <span>Laekunud {money(day.received)}{day.cash ? ` (sularaha ${money(day.cash)})` : ''}</span>
          <span>Kulud {money(day.costs)}</span>
          {lines.earned[hover] !== null ? <span className="fm-chart__total">Kuu algusest: teenitud {money(lines.earned[hover])} · laekunud {money(lines.received[hover])} · kulud {money(lines.costs[hover])}</span> : null}
        </> : <span>Vii hiir päevale — näed selle päeva summasid.</span>}
      </div>
    </div>
  );
}
