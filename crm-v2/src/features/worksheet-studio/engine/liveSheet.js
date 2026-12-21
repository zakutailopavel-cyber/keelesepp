// The sheet in a live lesson room (owner OK on the mockup 2026-12-20, printimiseks/tund-labikaik/makett.png):
// one continuous screen page — no A4 footer, no second page head, no page breaks, no logo — and nothing on it that
// the teacher's panel already holds (the step's minutes „(5 min)”, „Jaam 3 ·”, „Teeme tunnis koos õpetajaga”, the
// recorder of a pair task). Print, PDF, homework and the constructor never get `live`: they keep the A4 sheet.
// `live`: 'teacher' | 'student' | '' (Sheet.jsx prop; LiveWorksheetView / DocWorksheetPlayer set it on the board).

export const LIVE_ROLES = new Set(['teacher', 'student']);

export const liveRole = (value) => (LIVE_ROLES.has(value) ? value : '');

// „Jaam 3 · Märka: …” → „Märka: …”; „Hääldusnurk: -ks- (5 min)” → „Hääldusnurk: -ks-”; „(10–15 min)” too
const STATION_PREFIX = /^\s*Jaam\s+\d{1,2}\s*[·:.–—-]\s*/iu;
const MINUTES = /\s*\(\s*\d{1,3}(?:\s*[–-]\s*\d{1,3})?\s*min\.?\s*\)/giu;

export function liveTitle(title) {
  if (typeof title !== 'string') return title;
  const clean = title.replace(STATION_PREFIX, '').replace(MINUTES, '').trim();
  return clean || title;
}
