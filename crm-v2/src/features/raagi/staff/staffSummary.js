// The teacher's „AI-õpetaja” tab (student card, staff only; docs/RAAGI_APP.md „Õpetaja vaade”): the learner's
// tutorSessions → week numbers, the session list with Liis' notes, what improved, the errors and a suggestion for the
// next lesson. Pure; dates in the browser's local time (Tallinn for the school).
import { ALL_SKILLS as SKILLS, ALL_SUGGESTIONS as SUGGESTIONS, topicById } from '../content/topics.js';

export const FORMAT_NAMES = Object.freeze({ vihik: 'Vihik', kone: 'Kõne', vestlus: 'Vestlus' });
const DAY_LETTERS = ['P', 'E', 'T', 'K', 'N', 'R', 'L']; // Sunday first, as Date#getDay()
const DAY = 86400000;
const pad = (n) => String(n).padStart(2, '0');
const startOfDay = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); };
const timeOf = (s) => Date.parse(s.startedAt || s.createdAt || '') || 0;

export function sessionRow(s) {
  const d = new Date(timeOf(s));
  const result = s.format === 'kone' ? `${s.score ?? 0}/10` : `${s.ok ?? 0}/${s.total ?? 0}`;
  return {
    id: s.id, format: s.format, formatName: FORMAT_NAMES[s.format] || s.format, topic: topicById(s.topicId || 'tutvumine').TOPIC.title,
    when: `${pad(d.getDate())}.${pad(d.getMonth() + 1)} ${pad(d.getHours())}:${pad(d.getMinutes())}`,
    summary: s.summary || '', minutes: Math.max(1, Math.round((s.seconds || 0) / 60)), result,
  };
}

function skillTotals(list) {
  const out = {};
  list.forEach((s) => Object.entries(s.skills || {}).forEach(([rule, v]) => {
    const [r, t] = out[rule] || [0, 0];
    out[rule] = [r + (Number(v?.[0]) || 0), t + (Number(v?.[1]) || 0)];
  }));
  return out;
}

export function staffSummary(sessions = [], now = Date.now()) {
  const list = [...sessions].filter((s) => timeOf(s)).sort((a, b) => timeOf(b) - timeOf(a));
  const today = startOfDay(now);
  const weekStart = today - 6 * DAY;
  const prevStart = weekStart - 7 * DAY;
  const week = list.filter((s) => timeOf(s) >= weekStart);
  const prev = list.filter((s) => timeOf(s) >= prevStart && timeOf(s) < weekStart);

  const perDay = Array.from({ length: 7 }, (_, i) => {
    const from = weekStart + i * DAY;
    const minutes = Math.round(week.filter((s) => timeOf(s) >= from && timeOf(s) < from + DAY).reduce((m, s) => m + (s.seconds || 0), 0) / 60);
    return { letter: DAY_LETTERS[new Date(from).getDay()], minutes, today: i === 6 };
  });
  const last = list[0] || null;

  // what improved: a skill right more often this week than the week before (or the own question, new this week)
  const now7 = skillTotals(week);
  const before = skillTotals(prev);
  const improved = Object.entries(now7)
    .filter(([rule, [r, t]]) => SKILLS[rule] && t > 0 && r > 0)
    .map(([rule, [r, t]]) => {
      const [pr, pt] = before[rule] || [0, 0];
      return { rule, label: SKILLS[rule], right: r, tries: t, prevRight: pr, prevTries: pt, isNew: pt === 0, rate: r / t, prevRate: pt ? pr / pt : 0 };
    })
    .filter((x) => x.isNew ? x.rule === 'kysi' || x.rate >= 0.5 : x.rate > x.prevRate)
    .sort((a, b) => (b.rate - b.prevRate) - (a.rate - a.prevRate))
    .slice(0, 3);

  // errors: the same wrong sentence → one line, how often and how often he fixed it himself
  const byKey = new Map();
  list.forEach((s) => (s.errors || []).forEach((e) => {
    const flat = (s) => String(s || '').toLocaleLowerCase('et').replace(/[.!?,;:]+/g, '').replace(/\s+/g, ' ').trim();
    const key = `${flat(e.said)}→${flat(e.corrected)}`;
    const item = byKey.get(key) || { ...e, count: 0, fixedCount: 0 };
    item.count += 1;
    if (e.fixed) item.fixedCount += 1;
    byKey.set(key, item);
  }));
  const errors = [...byKey.values()].sort((a, b) => b.count - a.count || a.fixedCount - b.fixedCount).slice(0, 5);

  // the suggestion: the rules of the errors he does not yet fix himself first
  const ruleWeight = new Map();
  errors.forEach((e) => { if (SUGGESTIONS[e.rule]) ruleWeight.set(e.rule, (ruleWeight.get(e.rule) || 0) + e.count - e.fixedCount * 0.5); });
  const suggestion = [...new Set([...ruleWeight.entries()].sort((a, b) => b[1] - a[1]).map(([rule]) => SUGGESTIONS[rule]))].slice(0, 3);
  const topics = [...new Set(list.map((x) => topicById(x.topicId || 'tutvumine').TOPIC.title))];

  return {
    topics,
    minutes: Math.round(week.reduce((m, s) => m + (s.seconds || 0), 0) / 60),
    sessions: week.length,
    formats: new Set(week.map((s) => s.format)).size,
    lastScore: last ? (last.format === 'kone' ? last.score ?? 0 : Math.round(((last.ok || 0) / Math.max(1, last.total || 0)) * 10)) : null,
    days: new Set(week.map((s) => startOfDay(timeOf(s)))).size,
    perDay,
    rows: list.slice(0, 12).map(sessionRow),
    improved, errors, suggestion,
  };
}
