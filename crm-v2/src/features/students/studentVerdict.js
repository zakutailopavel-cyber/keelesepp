// „Õpilase hinnang” (owner 2026-12-08: „оценка ученика по большим критериям и понятный вывод”): one picture of a learner
// from what the CRM already measures, in 10 seconds. Nothing new is measured and nothing is written:
//   language — the five skills of skillEstimate.js (reading, listening, grammar, speaking, vocabulary), each compared
//              with the learner's own average; writing accuracy from autoSkills.js (written tasks of the sheets);
//   habits   — attendance (lessons collection: held vs absent) and homework (sheets with a deadline: done, on time).
// The verdict names what is ahead and what lags (a habit problem first) and one next step for the teacher.
// Admin only, like the estimate it extends.
import { visibleAssignments } from '../homework/sheetQueue.js';

export const BANDS = [
  { min: 85, key: 'great', label: 'Väga hea' },
  { min: 70, key: 'good', label: 'Hea' },
  { min: 55, key: 'ok', label: 'Rahuldav' },
  { min: 40, key: 'weak', label: 'Nõrk' },
  { min: 0, key: 'alarm', label: 'Vajab tähelepanu' },
];
export const bandOf = (pct) => (pct === null || pct === undefined ? null : BANDS.find((b) => pct >= b.min));

const DAY = 24 * 60 * 60 * 1000;
const time = (value) => { const t = Date.parse(value || ''); return Number.isNaN(t) ? 0 : t; };
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);

// the next step for the teacher when this criterion is the weakest (short, concrete, doable in the next lesson)
export const NEXT_STEP = {
  reading: 'Järgmises tunnis lühike tekst + 5 küsimust; kodus üks lugemisleht.',
  listening: 'Igas tunnis 1 kuulamisülesanne (kuni 2 min), kodus üks kuulamisleht.',
  grammar: 'Tunni algus 10 min vigade kordamist („Minu vead”), kodus üks grammatikaleht korduva vea teemal.',
  speaking: 'Õpilane räägib pool tunnist: avatud küsimused, lühike monoloog, õpetaja ei vasta tema eest.',
  vocabulary: 'Kodus iga päev 5 min sõnakaarte (Harjuta), tunnis uued sõnad lausetesse.',
  writing: 'Kodus üks lühike kirjalik tekst (5–7 lauset), tunnis parandused koos.',
  attendance: 'Kohalolek on madal: lepi kokku kindel tunniaeg, vajadusel räägi lapsevanemaga.',
  homework: 'Kodutööd jäävad tegemata: anna lühem kodutöö ja kontrolli seda tunni alguses.',
};

// ONE window for the habits (attendance, homework) — „Õpilase hinnang” here and „Kokkuvõte” / „Õpilase aju”
// (studentSummary.js WINDOW_DAYS) count the same days (docs/SYSTEM_MAP.md fix 8, 2026-12-10; before: 60 here, 30 there)
export const HABIT_WINDOW_DAYS = 30;

// attendance over the last `days`: held lessons vs absences (a cancelled lesson is not an absence)
export function attendanceOf(lessons = [], now = Date.now(), days = HABIT_WINDOW_DAYS) {
  const from = iso(now - days * DAY); const to = iso(now);
  let held = 0; let absent = 0;
  for (const l of lessons) {
    const date = String(l?.date || '').slice(0, 10);
    if (!date || date < from || date > to) continue;
    const status = String(l.status || '');
    if (status === 'Tühistatud') continue;
    if (status.startsWith('Puudus')) absent += 1; else held += 1;
  }
  const total = held + absent;
  return { held, absent, pct: total ? Math.round((held / total) * 100) : null, enough: total >= 3,
    basis: total ? `${held} / ${total} tundi toimus · puudus ${absent}` : 'märgitud tunde pole' };
}

// homework over the last `days`: sheets whose deadline has passed — done at all, and done by the deadline (+1 day)
export function homeworkOf(list = [], now = Date.now(), days = HABIT_WINDOW_DAYS) {
  // a sheet still locked in the learner's queue („Järgmisena”, homework/sheetQueue.js) is not his to do yet
  const assignments = visibleAssignments(list, now);
  const from = iso(now - days * DAY); const today = iso(now);
  let given = 0; let done = 0; let onTime = 0;
  for (const a of assignments) {
    const due = String(a?.dueDate || a?.due || '').slice(0, 10);
    if (!due || due < from || due >= today) continue;
    given += 1;
    if (a.status !== 'done') continue;
    done += 1;
    const at = time(a.completedAt);
    if (at && at <= time(`${due}T23:59:59`) + DAY) onTime += 1;
  }
  return { given, done, onTime, pct: given ? Math.round((done / given) * 100) : null, enough: given >= 2,
    basis: given ? `${done} / ${given} tehtud · õigel ajal ${onTime}` : 'tähtajaga töölehti pole' };
}

// language skills are „% of the way from the level to the target” (skillEstimate.js): 30 % for a new learner is normal,
// so they are compared with the learner's own average (ahead / even / behind); writing accuracy and the habits are
// absolute (% right, % held, % done) and get a band.
export const SPREAD = 10;
// writing is judged only from enough answers: 1 sheet with 2 answers is not a writing level (owner data 2026-12-08)
export const WRITING_MIN_ITEMS = 8;

/**
 * estimate: skillEstimate() result; writing: the „Kirjutamine” row of autoSkills() (% right) or null;
 * lessons / assignments: raw. → { path, criteria, languageAvg, strongest, weakest, next, tone, verdict, thin }
 * criteria: [{ key, label, group: 'path'|'absolute', pct, enough, standing?: 'ahead'|'even'|'behind', band?, basis, trend }]
 */
export function studentVerdict({ estimate = null, writing = null, lessons = [], assignments = [], now = Date.now() } = {}) {
  const pathRows = (estimate?.skills || []).map((s) => ({ key: s.key, label: s.label, group: 'path', pct: s.enough ? s.pct : null, enough: Boolean(s.enough), basis: s.basis, trend: s.trend ?? null, points: s.points ?? null }));
  const known = pathRows.filter((c) => c.enough);
  const languageAvg = known.length ? Math.round(known.reduce((n, c) => n + c.pct, 0) / known.length) : null;
  for (const c of pathRows) {
    if (!c.enough || known.length < 2) continue;
    c.standing = c.pct >= languageAvg + SPREAD ? 'ahead' : c.pct <= languageAvg - SPREAD ? 'behind' : 'even';
  }
  const att = attendanceOf(lessons, now);
  const hw = homeworkOf(assignments, now);
  const absolute = [
    writing ? { key: 'writing', label: 'Kirjutamine', group: 'absolute', pct: writing.pct, enough: (writing.items ?? WRITING_MIN_ITEMS) >= WRITING_MIN_ITEMS, basis: `õigeid vastuseid · ${writing.basis}`, trend: null }
      : { key: 'writing', label: 'Kirjutamine', group: 'absolute', pct: null, enough: false, basis: 'kirjutamisülesandeid pole', trend: null },
    { key: 'attendance', label: 'Kohalolek', group: 'absolute', pct: att.enough ? att.pct : null, enough: att.enough, basis: att.basis, trend: null },
    { key: 'homework', label: 'Kodutööd', group: 'absolute', pct: hw.enough ? hw.pct : null, enough: hw.enough, basis: hw.basis, trend: null },
  ].map((c) => ({ ...c, band: c.enough ? bandOf(c.pct) : null }));
  const criteria = [...pathRows, ...absolute];

  const ahead = pathRows.filter((c) => c.standing === 'ahead').sort((a, b) => b.pct - a.pct);
  const behind = pathRows.filter((c) => c.standing === 'behind').sort((a, b) => a.pct - b.pct);
  // a habit far down goes first: without lessons and homework no skill grows
  const habitAlarm = absolute.filter((c) => c.enough && c.key !== 'writing' && c.pct < 60).sort((a, b) => a.pct - b.pct)[0] || null;
  const writingWeak = absolute.find((c) => c.key === 'writing' && c.enough && c.pct < 55) || null;
  const strongest = ahead[0] || absolute.find((c) => c.key === 'writing' && c.enough && c.pct >= 85) || null;
  const weakest = habitAlarm || behind[0] || writingWeak;
  const measured = known.length + absolute.filter((c) => c.enough).length;
  // only habits known (no sheets, recorded lessons or cards yet): nothing can be said about the language itself
  const languageKnown = known.length + (absolute[0].enough ? 1 : 0);
  const habitsOnly = measured > 0 && !languageKnown;
  const next = weakest ? NEXT_STEP[weakest.key] || ''
    : habitsOnly ? 'Oskuste hinnanguks anna töölehti ja salvesta tunde: pärast 2–3 töölehte ja paari salvestatud tundi tekib pilt.'
      : measured ? 'Oskused arenevad ühtlaselt: hoia tempot ja tõsta raskust (järgmise taseme tekstid, pikemad vastused).' : '';
  const tone = !measured ? 'none' : habitAlarm ? 'alarm' : habitsOnly ? 'none' : weakest ? 'watch' : 'good';

  const path = estimate ? `${estimate.from || '—'} → ${estimate.to || '—'}` : '';
  const parts = [];
  if (!measured) parts.push('Andmeid on veel vähe: hinnang tekib pärast mõnda salvestatud tundi ja töölehte.');
  else {
    if (languageAvg !== null) parts.push(`Teekond ${path}: keskmiselt ${languageAvg}% läbitud.`);
    if (strongest) parts.push(`Ees: ${strongest.label.toLowerCase()} (${strongest.pct}%).`);
    if (weakest) parts.push(`${weakest.group === 'path' ? 'Maha jääb' : 'Probleem'}: ${weakest.label.toLowerCase()} (${weakest.pct}%).`);
    if (!strongest && !weakest && languageAvg !== null) parts.push('Oskused on ühtlased.');
    if (habitsOnly) {
      parts.push('Keeleoskuse kohta andmeid veel pole.');
      for (const c of absolute.filter((x) => x.enough && x !== weakest)) parts.push(`${c.label}: ${c.pct}% (${c.band.label.toLowerCase()}).`);
    }
  }
  const thin = criteria.filter((c) => !c.enough).map((c) => c.label.toLowerCase());
  return { path, criteria, languageAvg, strongest, weakest, next, tone, verdict: parts.join(' '), thin };
}
