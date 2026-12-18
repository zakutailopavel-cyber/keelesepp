// „Piloot: kas õpilane saab ise hakkama?” (owner OK 2026-12-18 on mockup 3; docs/PEDAGOGY_PILOT.md „Piloot”).
// For 5–8 learners with 1–2 goals each: ONE delayed probe per goal — the first mark 6–9 days after the goal was set
// (P5's week with a day to spare; Astra 2026-12-18: count one first probe in a window fixed in advance). Shares:
// „Sai ise” among the probed goals, skipped among the planned ones; „no chance” and „the form never came up” apart;
// the substitute's probes (Üleandmiskaart) against the own teacher's. Small numbers: counts only, no percentages
// under MIN_FOR_PCT. Pure: the page reads learnerObservations and handoverCards.

export const WINDOW = { from: 6, to: 9 };
export const MIN_FOR_PCT = 10;
const DAY = 86400000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const day = (v) => String(v || '').slice(0, 10);
const plus = (date, days) => iso(Date.parse(`${date}T00:00:00Z`) + days * DAY);

/** the goal's probe window and its first mark in it */
export function probeOf(goal = {}, { from = WINDOW.from, to = WINDOW.to } = {}) {
  const start = day(goal.createdAt);
  if (!start) return { start: '', opens: '', closes: '', mark: null };
  const opens = plus(start, from);
  const closes = plus(start, to);
  const mark = (Array.isArray(goal.checks) ? goal.checks : [])
    .filter((c) => c && day(c.at) >= opens && day(c.at) <= closes)
    .sort((a, b) => String(a.at).localeCompare(String(b.at)))[0] || null;
  return { start, opens, closes, mark };
}

/** one goal's row: state = waiting | due | checked | notHeard | skipped */
export function goalRow(goal = {}, { now = Date.now(), cards = [] } = {}) {
  const today = iso(now);
  const { start, opens, closes, mark } = probeOf(goal);
  let state = 'waiting';
  if (mark) state = mark.result === 'na' ? (mark.reason === 'notHeard' ? 'notHeard' : 'skipped') : 'checked';
  else if (closes && today > closes) state = 'skipped';
  else if (opens && today >= opens) state = 'due';
  const card = mark?.lesson ? cards.find((c) => `handover:${c.id}` === mark.lesson) || null : null;
  return {
    id: goal.id, studentId: goal.studentId, title: goal.ruleTitle || goal.correct || goal.said || '',
    start, opens, closes, state, result: mark && mark.result !== 'na' ? mark.result : '',
    by: mark?.by === 'substitute' ? 'sub' : mark ? 'own' : '',
    confirmed: Boolean(mark?.noModel && mark?.newSituation),
    enough: card?.enough || '',
  };
}

const share = (part, whole) => (whole >= MIN_FOR_PCT ? Math.round((part / whole) * 100) : null);

/** the pilot's numbers over its goals; `cards` = the learners' handover cards */
export function pilotSummary(goals = [], { now = Date.now(), cards = [] } = {}) {
  const rows = (Array.isArray(goals) ? goals : []).filter(Boolean).map((g) => goalRow(g, { now, cards }));
  const count = (fn) => rows.filter(fn).length;
  const checked = count((r) => r.state === 'checked');
  const self = count((r) => r.state === 'checked' && r.result === 'self');
  const planned = count((r) => r.state !== 'waiting');
  const skipped = count((r) => r.state === 'skipped');
  const by = (who) => ({ checked: count((r) => r.state === 'checked' && r.by === who), self: count((r) => r.state === 'checked' && r.by === who && r.result === 'self') });
  const cardList = Array.isArray(cards) ? cards : [];
  const today = iso(now);
  return {
    rows,
    goals: rows.length, planned, checked, self,
    hint: count((r) => r.state === 'checked' && r.result === 'hint'),
    wrong: count((r) => r.state === 'checked' && r.result === 'wrong'),
    skipped, notHeard: count((r) => r.state === 'notHeard'), due: count((r) => r.state === 'due'),
    confirmed: count((r) => r.state === 'checked' && r.confirmed),
    selfConfirmed: count((r) => r.state === 'checked' && r.confirmed && r.result === 'self'),
    selfPct: share(self, checked), skippedPct: share(skipped, planned),
    own: by('own'), sub: by('sub'),
    cards: {
      done: cardList.filter((c) => c.result).length,
      unprepared: cardList.filter((c) => c.status !== 'confirmed' && c.date && c.date < today).length,
      yes: cardList.filter((c) => c.enough === 'yes').length,
      asked: cardList.filter((c) => c.enough === 'asked').length,
      unclear: cardList.filter((c) => c.enough === 'unclear').length,
    },
  };
}

/** a new pilot record (admin only, `pilots/{id}`) */
export function newPilot({ title = 'Piloot', startDate, user = {}, now = Date.now() } = {}) {
  const start = day(startDate) || iso(now);
  const at = new Date(now).toISOString();
  return { title: String(title).slice(0, 120), startDate: start, endDate: plus(start, 28), studentIds: [], goalIds: [], status: 'active',
    createdByName: String(user.displayName || user.email || '').slice(0, 160), createdAt: at, updatedAt: at };
}
