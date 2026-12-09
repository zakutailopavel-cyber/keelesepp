// „Õpilase aju” — the new top of the „Kokkuvõte” tab (owner OK 2026-12-09 on the mockup „Мозг ученика”,
// office log 20261209-1654-arendaja). Pure: no Firestore, no React, nothing is written. It only regroups what the tab
// already reads and what buildStudentSummary() already counts:
//   hero      one sentence: level + target (speech level for admins), what grows, what brakes, the next step
//   goal      the scale to the target: speech score (admins) or the course modules; the ETA only when speechLevelView
//             gives a date (never invented)
//   lamps     5 lamps from the 8 criteria: Rääkimine, Grammatika ja täpsus, Sõnavara, Lugemine ja kuulamine, Regulaarsus.
//             State by the verdictSentence thresholds (≥ 75 korras, ≥ 60 jälgi, < 60 probleem); each lamp has its own
//             confidence (kindel / keskmine / esialgne), a 30-day trend, up to 3 facts and its source.
//   steps     „Järgmised 3 sammu”: the next lesson (calendar date + the next course lesson not held), Harjuta (summary.review,
//             only lessons already held), the next module check
//   unknown   „Mida veel ei tea”: missing data in words, never „0 %”
// Visibility: everything from speechLevel (level, ETA, speech facts) only when `isAdmin` (like „Kõne tase”); a teacher's
// Rääkimine lamp is the worksheet number or „andmeid pole”. Contract: docs/KOKKUVOTE_MODEL.md „Õpilase aju”.
import { speechLevel } from '../lesson-recording/speechLevel.js';
import { STEP_STARTS, TARGET_SCORE, courseTarget, speechLevelView } from '../lesson-recording/speechLevelView.js';
import { cleanGrammar } from '../practice/grammarStats.js';
import { coursePath } from './levelProgress.js';
import { estimateLevels } from './skillEstimate.js';
import { STRONG_PCT, WEAK_PCT, WINDOW_DAYS, checkByKind, combineHomework, courseModules, harjutaOf } from './studentSummary.js';
import { attendanceOf, homeworkOf } from './studentVerdict.js';

const DAY = 24 * 60 * 60 * 1000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const day = (value) => String(value || '').slice(0, 10);
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const capital = (text) => (text ? text.charAt(0).toLocaleUpperCase('et') + text.slice(1) : '');
const lower = (text) => (text ? text.charAt(0).toLocaleLowerCase('et') + text.slice(1) : '');
const fmt = (v, d = 1) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const join = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ja ${xs.at(-1)}` : xs[0] || '');
// lamp names already contain „ja” („Lugemine ja kuulamine”): a list of them is joined with commas only
const list = (xs) => xs.join(', ');
const isHeld = (lesson) => !lesson?.status || lesson.status === 'Toimunud';
const firstName = (name) => clean(name).split(' ')[0] || 'Õpilane';
const WEEKDAY = ['pühapäev', 'esmaspäev', 'teisipäev', 'kolmapäev', 'neljapäev', 'reede', 'laupäev'];
const MONTH = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];
const shortDate = (d) => { const [, m, dd] = day(d).split('-'); return m && dd ? `${dd}.${m}` : ''; };

// ---------------------------------------------------------------- lamp rules

export const LAMP_STATE = { good: 'korras', watch: 'jälgi', alarm: 'probleem', none: 'andmeid pole' };
export const CONFIDENCE = ['esialgne', 'keskmine', 'kindel'];
// data points of a criterion (sheets, analysed lessons): below FEW → esialgne, from SOLID → kindel
export const FEW_POINTS = 3;
export const SOLID_POINTS = 6;
// the speech level moves in tenths of the scale: a change below this in 30 days is „sama”
const SPEECH_STEADY = 0.05;
const SPEECH_FALL = 0.15;
// language lamps are „% of the way from the level to the target” (skillEstimate): judged against the learner's own
// average of those lamps, never by the absolute 75 / 60 (30 % is normal for a new learner) — B4 2026-12-09
export const REL_GAP = 10;
export const REL_LABEL = { ahead: 'ees', even: 'samas tempos', behind: 'jääb maha', early: 'esialgne' };
// „kasvab” only from this many percentage points in 30 days (B7)
export const RISE_PCT = 5;
// the speech level: „kasvab” from 0,1 of a step a month (the raw change, rounded only for the text — B12)
const SPEECH_RISE = 0.1;
// the time estimate: ≥ 3 months and a rise of at least this per month over the last 3 months, the last month not flat
export const ETA_MIN_MONTHS = 3;
export const ETA_MIN_SLOPE = 0.05;
// a fresh learner: the hero says how much more is needed for a firm picture
export const FIRM_LESSONS = 5;
export const FIRM_SHEETS = 3;

/** a percentage on the verdictSentence thresholds → 'good' | 'watch' | 'alarm' | 'none' */
export function lampState(pct) {
  if (pct === null || pct === undefined || !Number.isFinite(pct)) return 'none';
  if (pct >= STRONG_PCT) return 'good';
  if (pct >= WEAK_PCT) return 'watch';
  return 'alarm';
}

/** the data points behind a number → 'esialgne' | 'keskmine' | 'kindel' */
export function confidenceOf(points) {
  const n = Number(points) || 0;
  if (n < FEW_POINTS) return 'esialgne';
  return n >= SOLID_POINTS ? 'kindel' : 'keskmine';
}
const pointsText = (n, one, many) => (Number.isFinite(n) ? `${n} ${n === 1 ? one : many}` : '');
const lowestConfidence = (list) => CONFIDENCE[Math.min(...list.map((c) => CONFIDENCE.indexOf(c)).filter((i) => i >= 0))] || 'esialgne';

// trend in percentage points → { text, tone }
function pctTrend(trend, suffix = '') {
  if (trend === null || trend === undefined || !Number.isFinite(trend)) return { text: 'muutust ei saa veel öelda', tone: 'none', value: null };
  if (trend === 0) return { text: `≈ muutust pole${suffix}`, tone: 'same', value: 0 };
  return { text: `${trend > 0 ? '▲ +' : '▼ −'}${Math.abs(trend)}${suffix}`, tone: trend > 0 ? 'up' : 'down', value: trend };
}

// ---------------------------------------------------------------- the five lamps

function speakingLamp({ row, speech, isAdmin, recordedCount, flipped }) {
  const base = { key: 'speaking', label: 'Rääkimine', said: 'rääkimine' };
  if (isAdmin && speech?.now?.lessons) {
    const { now, before, view } = speech;
    // compare the raw change, round only for the text (B12)
    const delta = before?.lessons ? now.score - before.score : null;
    const shown = delta === null ? null : Math.round(delta * 10) / 10;
    const sure = now.confidence && now.confidence !== 'esialgne';
    // „siht käes” only when the level is at least keskmine (B5)
    const reached = view?.goal?.reached === true && sure && !flipped;
    // no growth data yet (no level 30 days ago) → „esialgne”, not „jälgi”; esialgne never brakes (B8)
    const early = delta === null || !sure;
    const state = reached || (delta !== null && delta >= SPEECH_STEADY) ? 'good' : delta !== null && delta <= -SPEECH_FALL && sure ? 'alarm' : 'watch';
    const per = now.per || {};
    const facts = [
      per.len ? { label: 'lause pikkus', value: `${fmt(per.len.value)} sõna` } : null,
      per.sub ? { label: 'kõrvallaused', value: `${Math.round(per.sub.value)} %` } : null,
      per.cas ? { label: 'käänded', value: fmt(per.cas.value, 0) } : null,
    ].filter(Boolean);
    return { ...base, state, early: early && state !== 'alarm', ...(early && state === 'watch' ? { stateLabel: REL_LABEL.early } : {}), value: now.text, valueNote: fmt(now.score), speech: true, pointsText: pointsText(now.lessons, 'salvestatud tund', 'salvestatud tundi'),
      trend: delta === null ? pctTrend(null) : { text: shown === 0 ? '≈ sama tase kuuga' : `${shown > 0 ? '▲ +' : '▼ −'}${fmt(Math.abs(shown))} taset kuuga`, tone: shown > 0 ? 'up' : shown < 0 ? 'down' : 'same', value: shown },
      facts, source: `Kõne tase v2 · ${now.lessons} salvestatud ${now.lessons === 1 ? 'tund' : 'tundi'}, ${now.words} sõna`,
      confidence: now.confidence, series: (view?.months || []).map((p) => p.score),
      rising: delta !== null && delta >= SPEECH_RISE && sure ? ['rääkimine'] : [] };
  }
  if (row && !row.noData) {
    return { ...base, path: true, pct: row.pct, value: `${row.pct} %`, trend: pctTrend(row.trend), facts: [], pointsText: pointsText(row.points, 'tund', 'tundi'),
      source: row.basis || 'salvestatud tunnid', confidence: confidenceOf(row.points), rising: rises(row) ? ['rääkimine'] : [] };
  }
  const need = isAdmin
    ? `Kõne taseme jaoks on vaja ≥ 5 salvestatud tundi kõneprofiiliga (praegu ${recordedCount}).`
    : 'Töölehtedel ja tundide analüüsis pole veel rääkimise andmeid.';
  return { ...base, state: 'none', value: '', trend: pctTrend(null), facts: [], source: need, confidence: null, rising: [], need };
}

const rises = (row) => Number.isFinite(row?.trend) && row.trend >= RISE_PCT;

function grammarHarjuta(grammar) {
  const points = Object.values(cleanGrammar(grammar).points);
  const asked = points.reduce((n, p) => n + p.asked, 0);
  return asked ? Math.round((points.reduce((n, p) => n + p.right, 0) / asked) * 100) : null;
}

function grammarLamp({ row, mistakes, grammar, speech, isAdmin }) {
  const base = { key: 'grammar', label: 'Grammatika ja täpsus', said: 'grammatika' };
  const harjuta = grammarHarjuta(grammar);
  const facts = [
    ...mistakes.slice(0, 2).map((m, i) => ({ label: `nr ${i + 1} viga`, value: `${lower(m.label)} · ${m.count}×` })),
    harjuta !== null ? { label: 'Harjuta grammatika', value: `${harjuta} % õigeid` } : null,
    isAdmin && speech?.now?.per?.err ? { label: 'vead kõnes', value: `${fmt(speech.now.per.err.value)} / 100 sõna` } : null,
  ].filter(Boolean).slice(0, 3);
  if (!row || row.noData) {
    return { ...base, state: 'none', value: '', trend: pctTrend(null), facts, source: 'Tunni analüüsi pole veel', confidence: null, rising: [],
      need: 'Hinnangu jaoks on vaja salvestatud ja analüüsitud tunde.' };
  }
  return { ...base, path: true, pct: row.pct, value: `${row.pct} %`, trend: pctTrend(row.trend), facts, pointsText: pointsText(row.points, 'analüüsitud tund', 'analüüsitud tundi'),
    source: 'Tunni analüüs + töölehtede vead + Harjuta grammatika', confidence: confidenceOf(row.points), rising: rises(row) ? ['grammatika'] : [],
    focus: mistakes[0] ? lower(mistakes[0].label) : '' };
}

function vocabularyLamp({ row, words, speech, isAdmin }) {
  const base = { key: 'vocabulary', label: 'Sõnavara', said: 'sõnavara' };
  const cards = Array.isArray(words) ? words : [];
  const forgotten = cards.filter((w) => (w?.box || 0) === 0 && (w?.reviews || 0) > 0).length;
  const facts = [
    cards.length ? { label: 'Harjuta kaardid', value: `${cards.length}${forgotten ? ` · ${forgotten} ununeb` : ''}` } : null,
    isAdmin && speech?.now?.per?.voc ? { label: 'kõnes üle A1', value: `${Math.round(speech.now.per.voc.value)} %` } : null,
  ].filter(Boolean);
  if (!row || row.noData) {
    return { ...base, state: 'none', value: '', trend: pctTrend(null), facts, source: 'Sõnavaraülesandeid ega sõnakaarte pole', confidence: null, rising: [],
      need: 'Hinnangu jaoks on vaja sõnavaraülesannetega töölehti või Harjuta sõnakaarte.' };
  }
  return { ...base, path: true, pct: row.pct, value: `${row.pct} %`, trend: pctTrend(row.trend), facts, pointsText: pointsText(row.points, 'allikas', 'allikat'),
    source: 'Töölehed + Harjuta kaardid (kaartide ajalugu puudub)', confidence: confidenceOf(row.points), rising: rises(row) ? ['sõnavara'] : [] };
}

function inputLamp({ reading, listening, check }) {
  const base = { key: 'input', label: 'Lugemine ja kuulamine', said: '' };
  const rows = [['lugemine', reading], ['kuulamine', listening]].filter(([, r]) => r && !r.noData);
  const facts = [
    ...rows.map(([name, r]) => ({ label: name, value: `${r.pct} %` })),
    check ? { label: check.title ? clean(check.title).replace(/:.*$/, '') : 'mooduli kontroll', value: `${check.pct} %${check.grade ? ` · hinne ${check.grade}` : ''}` } : null,
  ].filter(Boolean);
  if (!rows.length) {
    return { ...base, said: 'lugemine ja kuulamine', state: 'none', value: '', trend: pctTrend(null), facts, source: 'Töölehtedel pole veel lugemise ega kuulamise ülesandeid', confidence: null, rising: [],
      need: 'Hinnangu jaoks on vaja lugemis- ja kuulamisülesannetega töölehti.' };
  }
  // the weaker of the two sets the lamp and is the one named
  const [weakName, weak] = [...rows].sort((a, b) => a[1].pct - b[1].pct)[0];
  const value = [reading, listening].map((r) => (r && !r.noData ? `${r.pct} %` : '—')).join(' · ');
  const missing = !reading || reading.noData ? 'lugemist pole' : !listening || listening.noData ? 'kuulamist pole' : '';
  return { ...base, said: weakName, path: true, pct: weak.pct, value, trend: pctTrend(weak.trend, ` ${weakName}`), facts,
    source: `Töölehtede hinded eesmärgi järgi${check ? ' + mooduli kontroll' : ''}${missing ? ` · ${missing}` : ''}`,
    confidence: lowestConfidence(rows.map(([, r]) => confidenceOf(r.points))), pointsText: rows.map(([name, r]) => `${name}: ${pointsText(r.points, 'tööleht', 'töölehte')}`).filter((t) => !t.endsWith(': ')).join(', '),
    rising: rows.filter(([, r]) => rises(r)).map(([name]) => name), weakValue: `${weak.pct} %`, listeningMissing: !listening || listening.noData };
}

// ---------------------------------------------------------------- judging the lamps (B4, B7, B8, B10)

/**
 * The language lamps with a „% of the way” number against the learner's own average of them (B4): ≥ REL_GAP above →
 * „ees” (good), within → „samas tempos” (good), ≥ REL_GAP below → „jääb maha” (watch — never red: red is only for
 * absolute things, habits and a falling speech level). A lamp with esialgne data (1–2 points: 0 % or 100 % by one
 * sheet) → „esialgne” and never brakes (B10). A card whose target is below its level → no % at all, „kontrolli kaarti”.
 */
function judgeLanguage(lamps, flipped) {
  if (flipped) {
    const need = `Kaardil on siht ${flipped.target} madalam kui tase ${flipped.level}: teed sihini ei saa arvutada → kontrolli kaarti.`;
    return lamps.map((l) => (l.path ? { ...l, state: 'none', value: '', pct: null, rising: [], confidence: null, need, cardCheck: true } : l));
  }
  const sure = lamps.filter((l) => l.path && l.confidence !== 'esialgne');
  const mean = sure.length >= 2 ? sure.reduce((n, l) => n + l.pct, 0) / sure.length : null;
  return lamps.map((l) => {
    if (!l.path) return l;
    if (l.confidence === 'esialgne') return { ...l, state: 'watch', stateLabel: REL_LABEL.early, early: true };
    if (mean === null) return { ...l, state: 'watch', stateLabel: 'võrdlus puudub', relative: 'alone' };
    const gap = l.pct - mean;
    const relative = gap >= REL_GAP ? 'ahead' : gap <= -REL_GAP ? 'behind' : 'even';
    return { ...l, state: relative === 'behind' ? 'watch' : 'good', stateLabel: REL_LABEL[relative], relative, gap: Math.round(gap) };
  });
}

/**
 * The lamp that brakes (B7, B8): only a lamp with confidence ≥ keskmine; first what is red (a habit, a falling speech
 * level), then a language lamp behind his own average, then a flat speech level — within each the lowest number.
 */
function weakestLamp(lamps) {
  const rank = (l) => (l.state === 'alarm' ? 0 : l.relative === 'behind' ? 1 : l.key === 'regularity' && l.state === 'watch' ? 1 : l.speech && l.state === 'watch' ? 2 : null);
  return lamps
    .filter((l) => !l.early && l.confidence && l.confidence !== 'esialgne' && rank(l) !== null)
    .sort((a, b) => rank(a) - rank(b) || (a.relative === 'behind' && b.relative === 'behind' ? a.gap - b.gap : (a.pct ?? 100) - (b.pct ?? 100)))[0] || null;
}

// a card whose target is below its level (kontrollija: B2 → B1): { level, target } or null
function flippedCard(levels) {
  if (!levels.level || !levels.target) return null;
  const up = coursePath(levels.level, levels.target);
  const down = coursePath(levels.target, levels.level);
  return up.known && up.reached && !down.reached ? { level: levels.level, target: levels.target } : null;
}

const daysAgoText = (n) => (n === 0 ? 'täna' : n === 1 ? 'eile' : `${n} päeva tagasi`);

// weekly active days (held lessons + Harjuta days) over the last 6 weeks, oldest first: the regularity line
function weeklyActivity(lessons, practiceDays, now) {
  const active = new Set([...lessons.filter(isHeld).map((l) => day(l.date)), ...practiceDays.map(day)].filter(Boolean));
  return Array.from({ length: 6 }, (_, w) => {
    let n = 0;
    for (let d = 0; d < 7; d += 1) if (active.has(iso(now - ((5 - w) * 7 + d) * DAY))) n += 1;
    return n;
  });
}

// one 30-day window for everything on this lamp (B9 2026-12-09): the criteria rows `attendance` / `homework` count the
// same window (studentSummary.buildCriteria), so the number, its facts and its trend agree. The lamp shows the weaker
// of the two habits — its number, its name and its trend.
function regularityLamp({ attendance, homework, lessons, assignments, practiceDays, now }) {
  const base = { key: 'regularity', label: 'Regulaarsus', said: 'regulaarsus' };
  const att = attendanceOf(lessons, now, WINDOW_DAYS);
  const hw = homeworkOf(assignments, now, WINDOW_DAYS);
  const harjuta = harjutaOf(practiceDays, now);
  const last = practiceDays.map(day).filter((d) => d && d <= iso(now)).sort().at(-1);
  const facts = [
    att.held + att.absent ? { label: 'tunnid', value: `${att.held} / ${att.held + att.absent} toimus` } : null,
    hw.given ? { label: 'kodutööd', value: `${hw.done} / ${hw.given} tehtud` } : null,
    { label: 'Harjutas viimati', value: last ? daysAgoText(Math.round((Date.parse(iso(now)) - Date.parse(last)) / DAY)) : 'pole veel' },
  ].filter(Boolean);
  const rows = [
    { said: 'kohalkäimine', note: 'tundides', pct: att.enough ? att.pct : null, trend: attendance?.trend ?? null },
    { said: 'kodune töö', note: 'kodutöö ja Harjuta', pct: combineHomework(hw.enough ? hw.pct : null, harjuta.pct), trend: homework?.trend ?? null },
  ].filter((r) => r.pct !== null);
  if (!rows.length) {
    return { ...base, state: 'none', value: '', trend: pctTrend(null), facts, source: 'Tunnipäevik + kodutööd + Harjuta päevad', confidence: null, rising: [],
      need: 'Hinnangu jaoks on vaja vähemalt 3 märgitud tundi.' };
  }
  const weak = [...rows].sort((a, b) => a.pct - b.pct)[0];
  return { ...base, said: weak.said, pct: weak.pct, weakValue: `${weak.pct} %`, state: lampState(weak.pct), value: `${weak.pct} %`, valueNote: weak.note,
    trend: pctTrend(weak.trend, harjuta.days ? ` · Harjuta ${harjuta.days} / ${WINDOW_DAYS} p` : ''), facts,
    source: `Tunnipäevik + kodutööd + Harjuta päevad · ${WINDOW_DAYS} päeva`, confidence: confidenceOf(att.held + att.absent), pointsText: pointsText(att.held + att.absent, 'märgitud tund', 'märgitud tundi'),
    series: weeklyActivity(lessons, practiceDays, now), rising: [] };
}

// ---------------------------------------------------------------- course: next lesson and next check

/**
 * The main line of the course in order with module numbers (side modules — „Suuline osa”, „Käänete kordamine”,
 * A2 „Kontrolltöö” — are left out: they sit at the end of the course list and are given by hand; B2 2026-12-09).
 * `next` = the first lesson not done after the newest held main-line lesson (journal date; a teacher who holds one
 * lesson far ahead does not move it if later lessons are back on the line), else after the furthest done one (sheets);
 * `check` = the next lesson of its module that is a check (checkByKind), with how many course lessons come before it.
 */
export function courseAhead({ student, curriculum = [], assignments = [], lessons = [] }) {
  const found = courseModules({ student, curriculum, assignments, lessons });
  if (!found) return null;
  const raw = new Map(curriculum.map((c) => [c?.id, c]));
  const flat = found.modules.flatMap((m, mi) => m.lessons.map((l, li) => ({ ...l, module: mi + 1, moduleTitle: m.label, inModule: li + 1, moduleSize: m.lessons.length })));
  const at = new Map(flat.map((l, i) => [l.id, i]));
  const newest = [...lessons].filter((l) => l?.topicLessonId && isHeld(l) && at.has(l.topicLessonId))
    .sort((x, y) => day(y.date).localeCompare(day(x.date)))[0];
  const from = newest ? at.get(newest.topicLessonId) : flat.reduce((pos, l, i) => (found.isDone(l) ? i : pos), -1);
  let nextIndex = flat.findIndex((l, i) => i > from && !found.isDone(l));
  // everything after the newest held lesson is done: the first gap earlier on the line
  if (nextIndex < 0) nextIndex = flat.findIndex((l) => !found.isDone(l));
  const base = { title: found.title, mismatch: found.mismatch, cardTitle: found.card?.title || '' };
  if (nextIndex < 0) return { ...base, next: null, check: null };
  const next = flat[nextIndex];
  const checkIndex = flat.findIndex((l, i) => i >= nextIndex && l.module === next.module && checkByKind(raw.get(l.id)) === true);
  const check = checkIndex >= 0 ? { ...flat[checkIndex], ahead: checkIndex - nextIndex } : null;
  return { ...base, next, check };
}

// the first future occurrences (calendarView.occurrencesForDates: { occurrenceDate, time, status }), sorted; a day that
// already has a lesson in the journal (held, absent, cancelled) is not „next” any more
function futureOccurrences(occurrences = [], now, lessons = []) {
  const today = iso(now);
  const marked = new Set(lessons.map((l) => day(l?.date)).filter(Boolean));
  return occurrences.filter((o) => o?.occurrenceDate && o.occurrenceDate >= today && o.status !== 'Tühistatud' && !marked.has(o.occurrenceDate))
    .sort((a, b) => `${a.occurrenceDate} ${a.time || ''}`.localeCompare(`${b.occurrenceDate} ${b.time || ''}`));
}
const dayLabel = (date, now) => {
  if (date === iso(now)) return 'täna';
  if (date === iso(now + DAY)) return 'homme';
  return `${WEEKDAY[new Date(`${date}T12:00:00Z`).getUTCDay()]} ${shortDate(date)}`;
};

const FOCUS_TASK = {
  speaking: 'üks rääkimisülesanne (paaris või monoloog)',
  grammar: 'üks grammatikaharjutus',
  vocabulary: 'üks sõnavaraülesanne',
  lugemine: 'üks lühike lugemistekst',
  kuulamine: 'üks kuulamisülesanne (kuni 2 min)',
  'lugemine ja kuulamine': 'üks lugemis- või kuulamisülesanne',
  regularity: 'kokkulepe kodutöö ja Harjuta päevade kohta',
  kohalkäimine: 'kokkulepe kindlate tunniaegade kohta (mis segab tulemast?)',
  'kodune töö': 'kokkulepe kodutöö ja Harjuta päevade kohta',
};
// what the hero says for the next lesson (B11): a habit is not a lesson topic
const NEXT_SAID = { kohalkäimine: 'räägi tunniaegadest', 'kodune töö': 'lepi kokku kodutöö ja Harjuta päevad' };

function nextSteps({ weak, summary, ahead, occurrences, lessons, now }) {
  const steps = [];
  const future = futureOccurrences(occurrences, now, lessons);
  const focusKey = weak ? (weak.key === 'input' || weak.key === 'regularity' ? weak.said : weak.key) : '';
  const focus = weak ? FOCUS_TASK[focusKey] || '' : '';
  // 1. the next lesson
  const date = future[0]?.occurrenceDate || '';
  const kicker = date ? `Järgmine tund · ${dayLabel(date, now)}` : 'Järgmine tund · kuupäev graafikus puudub';
  if (ahead?.next) {
    steps.push({ key: 'lesson', kicker, title: `„${ahead.next.title}”${focus ? ` + ${focus}` : ''}`,
      text: [weak ? `${capital(weak.said)} on nõrgim (${weak.weakValue || weak.value}).` : '', `Teema tuleb kursuse ${ahead.title} põhiliinilt: moodul ${ahead.next.module}, järgmine toimumata tund.`, ahead.mismatch ? `Kursus on leitud toimunud tundide järgi${ahead.cardTitle ? ` (kaardi järgi ${ahead.cardTitle})` : ''}.` : ''].filter(Boolean).join(' '),
      tags: [weak ? { text: weak.said, accent: true } : null, { text: `moodul ${ahead.next.module} · tund ${ahead.next.inModule} / ${ahead.next.moduleSize}` }].filter(Boolean) });
  } else if (weak) {
    steps.push({ key: 'lesson', kicker, title: capital(focus || weak.said), text: `${capital(weak.said)} on nõrgim (${weak.weakValue || weak.value}). Kursuse järgmist tundi ei leitud (kursus puudub Õppevaras või on läbi).`, tags: [{ text: weak.said, accent: true }] });
  } else {
    steps.push({ key: 'lesson', kicker, title: 'Edasi samas tempos', text: 'Nõrka kohta andmetest ei paista ja kursuse järgmist tundi ei leitud.', tags: [] });
  }
  // 2. Harjuta: only what was held (summary.review)
  const review = summary.review || [];
  const grammarItem = review.find((r) => r.kind === 'grammar');
  const sentences = review.filter((r) => r.kind === 'sentence').length;
  const wordsLeft = review.filter((r) => r.kind === 'word');
  if (review.length) {
    const titleParts = [grammarItem ? grammarItem.label : sentences ? `„Minu vead” ${sentences} ${sentences === 1 ? 'lause' : 'lauset'}` : '', wordsLeft.length ? `${wordsLeft.length} ununevat sõna` : ''].filter(Boolean);
    const top = summary.mistakes?.[0];
    steps.push({ key: 'harjuta', kicker: 'Harjuta · see nädal', title: titleParts.join(' + ') || review[0].label,
      text: `${top ? `${capital(lower(top.label))} on tunni analüüsis nr 1 viga (${top.count}×). ` : ''}Ainult juba toimunud tundidest.`,
      tags: [grammarItem ? { text: `grammatika: ${lower(grammarItem.label)}`, accent: true } : null, sentences && grammarItem ? { text: `„Minu vead” ${sentences} lauset` } : null,
        ...wordsLeft.slice(0, 2).map((w) => ({ text: w.label })), wordsLeft.length > 2 ? { text: `+${wordsLeft.length - 2} sõna` } : null].filter(Boolean) });
  } else {
    steps.push({ key: 'harjuta', kicker: 'Harjuta · see nädal', title: 'Kordamist veel pole', text: 'Harjuta kordab ainult toimunud tundide sõnu ja grammatikat — neist pole veel midagi korrata.', tags: [] });
  }
  // 3. the next check of the module
  if (ahead?.check) {
    const { check } = ahead;
    const when = check.ahead === 0 ? 'järgmises tunnis' : `${check.ahead} tunni pärast`;
    const at = future[check.ahead]?.occurrenceDate;
    const last = summary.course?.lastModuleCheck;
    const before = (summary.mistakes || []).slice(0, 1).map((m) => lower(m.label));
    steps.push({ key: 'check', kicker: `Kontroll · ${when}${at ? ` (≈ ${shortDate(at)})` : ''}`, title: `„${check.title}” mooduli ${check.module} lõpus`,
      text: [before.length ? `Enne seda korda: ${before[0]}.` : '', last ? `Viimane kontroll: ${last.pct} %${last.grade ? `, hinne ${last.grade}` : ''}.` : 'Varasemat mooduli kontrolli pole.'].filter(Boolean).join(' '),
      tags: [{ text: 'mooduli kontroll', accent: true }, ...before.map((t) => ({ text: t }))] });
  }
  return steps;
}

// ---------------------------------------------------------------- the hero sentence and the goal

// one sentence, ending in one dot, first letter capital (B11: no „..”, no lower-case start after a comma)
const sentenceOf = (text) => { const t = clean(text).replace(/[.!?…]+$/u, ''); return t ? `${capital(t)}.` : ''; };

// the card's target is the one target said everywhere (B12); the speech scale measures the course step `target.to`
function levelPart({ name, speechView, levels, target, isAdmin, flipped, speechSure, speechLessons }) {
  if (flipped) return `${name} on kaardil ${flipped.level}, aga siht ${flipped.target} on tasemest madalam — kontrolli kaarti.`;
  const aim = levels.target || target?.to || '';
  if (isAdmin && speechView) {
    const where = speechView.level ? speechView.text : `${speechView.text} piiril`;
    if (!speechSure) return `${name} on kõne järgi esialgu ${where} (${plural(speechLessons, 'salvestatud tund', 'salvestatud tundi')})${aim ? `, siht ${aim}` : ''}.`;
    if (!target) return `${name} on kõne järgi ${where}.`;
    if (speechView.goal?.reached) return aim && aim !== target.to ? `${name} on kõne järgi ${where}: samm ${target.to} on käes, siht ${aim}.` : `${name} on ${where}: kõne järgi on siht ${target.to} käes.`;
    return `${name} on ${where} ja liigub ${target.to} poole${aim && aim !== target.to ? ` (siht ${aim})` : ''}.`;
  }
  if (levels.level && aim) return `${name} on kaardil ${levels.level}, siht ${aim}.`;
  if (levels.level) return `${name} on kaardil ${levels.level}.`;
  return '';
}

function heroSentence({ name, speechView, levels, target, isAdmin, lamps, weak, summary, flipped, speechSure, speechLessons }) {
  const parts = [levelPart({ name, speechView, levels, target, isAdmin, flipped, speechSure, speechLessons })];
  // what grows: not the lamp that brakes (B7)
  const rising = [...new Set(lamps.flatMap((l) => (l === weak ? [] : l.rising || [])).filter((r) => r !== weak?.said))];
  const focus = weak && weak.key !== 'grammar' && weak.key !== 'regularity' ? lamps.find((l) => l.key === 'grammar' && !l.early && l.state !== 'none')?.focus : '';
  const brake = [weak?.said, focus ? `„${focus}”` : ''].filter(Boolean);
  const middle = [];
  if (rising.length) middle.push(`${join(rising)} ${rising.length > 1 ? 'kasvavad' : 'kasvab'}`);
  if (brake.length) middle.push(`pidurdab ${join(brake)}`);
  if (middle.length) parts.push(sentenceOf(middle.join('; ')));
  // the next step in plain words; Harjuta's own items (words, a pupil's sentences) never go into the hero (B11)
  const review = summary.review || [];
  const harjuta = review.some((r) => r.kind === 'grammar') ? 'Harjutas kordab grammatikat' : review.length ? `Harjutas kordab ${plural(review.length, 'asja', 'asja')} toimunud tundidest` : '';
  const next = [weak ? (NEXT_SAID[weak.said] ? `järgmises tunnis ${NEXT_SAID[weak.said]}` : `järgmises tunnis ${weak.said}`) : '', harjuta].filter(Boolean);
  if (next.length) parts.push(sentenceOf(next.join(', ')));
  return parts.filter(Boolean).join(' ');
}

// the time estimate only on a real trend (B12): ≥ ETA_MIN_MONTHS months, ≥ ETA_MIN_SLOPE a month over the last three,
// the last month not flat
export function etaTrusted(months = []) {
  if (months.length < ETA_MIN_MONTHS) return false;
  const [a, , c] = months.slice(-3);
  const span = (c.at - a.at) / (30 * DAY);
  if (!(span > 0)) return false;
  return (c.score - a.score) / span >= ETA_MIN_SLOPE && c.score > months.at(-2).score;
}

// the course read from held lessons ≠ the card's step (B6), and side modules started (B2): said under the goal
function courseNotes(course) {
  if (!course || course.noData) return [];
  const side = (course.sideModules || []).map((m) => `${m.title} ${m.done} / ${m.total}`);
  return [
    course.mismatch ? `Kursus tundide järgi: ${course.courseTitle}${course.cardCourse ? ` (kaardi järgi ${course.cardCourse})` : ''} — kontrolli kaardi taset ja sihti.` : '',
    side.length ? `Lisamoodulid eraldi: ${side.join(', ')}.` : '',
  ].filter(Boolean);
}

function goalOf({ speechView, target, course, isAdmin, levels, flipped, speechSure }) {
  const aim = levels?.target || target?.to || '';
  if (flipped) return { kicker: 'Siht · kontrolli kaarti', kind: 'card', marker: 0, ticks: [], lines: [`Kaardil tase ${flipped.level}, siht ${flipped.target}: siht on tasemest madalam.`, ...courseNotes(course)] };
  const courseLine = course && !course.noData ? `${course.modulesDone} ${course.modulesDone === 1 ? 'moodul' : 'moodulit'} ${course.modulesTotal}-st läbi.` : '';
  if (isAdmin && speechView?.goal && target && !flipped) {
    const { goal } = speechView;
    // from where the course starts (A2 → B1: A2 = 2,0), or lower when the learner is below it
    const start = Math.min(TARGET_SCORE[target.from] ?? goal.score - 1, speechView.score);
    const ticks = STEP_STARTS.filter(([s]) => s >= start - 0.01 && s <= goal.score + 0.01);
    const min = Math.min(ticks[0]?.[0] ?? start, speechView.score);
    const span = Math.max(0.01, goal.score - min);
    const pos = (s) => Math.max(0, Math.min(100, Math.round(((s - min) / span) * 1000) / 10));
    const eta = goal.eta?.at && speechSure && etaTrusted(speechView.months) ? `Praeguse tempoga ${target.to} ≈ ${MONTH[new Date(goal.eta.at).getUTCMonth()]} ${new Date(goal.eta.at).getUTCFullYear()}.` : '';
    const reached = goal.reached && speechSure;
    return { kicker: `Tee sihini · ${aim}`, kind: 'speech', marker: pos(speechView.score),
      ticks: ticks.map(([s, label]) => ({ label, at: pos(s) })),
      lines: [`Kõne tase ${speechView.scoreText} / ${target.to} algab ${goal.score.toFixed(1).replace('.', ',')}.`, reached ? `${target.to === aim ? 'Siht' : 'Samm'} ${target.to} on kõne järgi käes.` : goal.reached ? `Tase on esialgne — ${target.to} pole veel kinnitatud.` : eta, courseLine, ...courseNotes(course)].filter(Boolean) };
  }
  if (course && !course.noData && course.modulesTotal) {
    return { kicker: aim ? `Tee sihini · ${aim}` : 'Kursus', kind: 'course', marker: Math.round((course.modulesDone / course.modulesTotal) * 100),
      ticks: [], lines: [courseLine, course.currentModule ? `Käib „${course.currentModule.title}”.` : '', ...courseNotes(course)].filter(Boolean) };
  }
  return null;
}

// ---------------------------------------------------------------- the whole picture

const SAID_PLURAL = { esialgne: 'esialgsed', keskmine: 'keskmised', kindel: 'kindlad' };
// the median of the lamps with data, but never above keskmine with 2 such lamps, esialgne with 1 (B5: one lamp — e.g.
// attendance — is not a firm picture of a learner)
function overallConfidence(lamps) {
  const known = lamps.filter((l) => l.confidence && l.state !== 'none');
  if (!known.length) return { level: 'esialgne', note: '' };
  const idx = known.map((l) => CONFIDENCE.indexOf(l.confidence)).sort((a, b) => a - b);
  const cap = known.length >= 3 ? 2 : known.length === 2 ? 1 : 0;
  const level = CONFIDENCE[Math.min(cap, idx[Math.floor((idx.length - 1) / 2)])];
  const named = (c) => known.filter((l) => l.confidence === c).map((l) => lower(l.label));
  const notes = ['kindel', 'esialgne'].filter((c) => c !== level && named(c).length)
    .map((c) => `${list(named(c))} ${named(c).length > 1 ? SAID_PLURAL[c] : c}`);
  return { level, note: notes.join(', ') };
}

function unknownList({ lamps, criteria, isAdmin, speechLessons }) {
  const out = [];
  const writing = criteria.find((c) => c.key === 'writing');
  if (writing?.noData) out.push({ title: 'Kirjutamine', text: `${WINDOW_DAYS} päeva jooksul pole piisavalt kirjutamisülesandeid. → Anna 1 lühike tekst kodutööks.` });
  for (const l of lamps) {
    if (l.state === 'none' && !l.cardCheck) out.push({ title: l.label, text: l.need || l.source });
    else if (l.confidence === 'esialgne') out.push({ title: l.label, text: `Andmeid on veel vähe${l.pointsText ? ` (${l.pointsText})` : ''}. → Hinnang esialgne.` });
  }
  if (lamps.some((l) => l.cardCheck)) out.unshift({ title: 'Kaart', text: 'Siht on kaardil tasemest madalam — keeleoskuste teed sihini ei saa arvutada. → Kontrolli kaardi taset ja sihti.' });
  const input = lamps.find((l) => l.key === 'input');
  if (input && input.state !== 'none' && input.listeningMissing) out.push({ title: 'Kuulamine', text: 'Töölehtedel pole kuulamisülesandeid — lamp näitab ainult lugemist. → Anna üks kuulamisülesanne.' });
  if (lamps.some((l) => l.key === 'vocabulary' && l.state !== 'none')) out.push({ title: 'Sõnavara trend', text: 'Harjuta kaartide ajalugu ei salvestata — trend ainult töölehtedest.' });
  if (isAdmin && speechLessons > 0 && speechLessons < 5 && !out.some((u) => u.title === 'Rääkimine')) out.push({ title: 'Kõne tase', text: `Ainult ${speechLessons} salvestatud tundi kõneprofiiliga — tase on esialgne.` });
  return out;
}

function certaintyText(lamps) {
  const by = (c) => lamps.filter((l) => l.confidence === c).map((l) => lower(l.label));
  const parts = CONFIDENCE.slice().reverse().filter((c) => by(c).length).map((c) => `${capital(c)}: ${list(by(c))}.`);
  const none = lamps.filter((l) => l.state === 'none').map((l) => lower(l.label));
  if (none.length) parts.push(`Andmeid pole: ${list(none)}.`);
  parts.push(`Alla ${FEW_POINTS} töölehe või analüüsitud tunni (kõne tasemel alla 5 salvestatud tunni) → lamp on katkendjoonega ja sõna „esialgne”.`);
  return parts.join(' ');
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
function thinSentence({ lessons, assignments, recordings, now, lamps = [] }) {
  const held = lessons.filter((l) => isHeld(l) && day(l.date) && day(l.date) <= iso(now)).length;
  const sheets = assignments.filter((a) => a?.status === 'done').length;
  const recorded = new Set(recordings.filter((r) => r?.status === 'done').map((r) => r.invitationId || r.id)).size;
  const have = [plural(held, 'tund', 'tundi'), plural(sheets, 'tööleht', 'töölehte'), recorded ? plural(recorded, 'salvestus', 'salvestust') : 'salvestusi pole'];
  const need = [FIRM_LESSONS - held > 0 ? plural(FIRM_LESSONS - held, 'tund', 'tundi') : '', FIRM_SHEETS - sheets > 0 ? plural(FIRM_SHEETS - sheets, 'tööleht', 'töölehte') : ''].filter(Boolean);
  // enough lessons and sheets, but the language lamps still have too little: name them (B5)
  const weakData = lamps.filter((l) => l.key !== 'regularity' && (l.state === 'none' || l.confidence === 'esialgne')).map((l) => lower(l.label));
  const tail = need.length ? ` Kindla järelduse jaoks on vaja veel ${join(need)}.` : weakData.length ? ` Keeleoskuste kohta on mõõtmisi veel vähe: ${list(weakData)}.` : '';
  return `Esialgne pilt: ${have.join(', ')}.${tail}`;
}

/**
 * summary: buildStudentSummary() result (the same object the tab renders); student: the card; lessons, assignments,
 * recordings: as the tab read them; words: studentWords; practice: users/{uid}.practice ({ learnDays, grammar } — the
 * old `days` key is „Minu vead” only and is not read);
 * curriculum: Õppevara lessons; occurrences: the card's calendar occurrences (calendarView.occurrencesForDates), may be [];
 * isAdmin: speech level visible. → { name, thin, hero, goal, lamps[5], steps[≤3], unknown[], certainty }
 */
export function buildBrainSummary({ summary, student = null, lessons = [], assignments = [], recordings = [], words = [], practice = null, curriculum = [], occurrences = [], isAdmin = false, now = Date.now() } = {}) {
  const byKey = new Map((summary?.criteria || []).map((c) => [c.key, c]));
  const levels = estimateLevels(student || {});
  const target = courseTarget(student);
  const at = new Date(now);
  let speech = null;
  if (isAdmin && recordings.length) {
    const lvNow = speechLevel(recordings, { at });
    if (lvNow.lessons) speech = { now: lvNow, before: speechLevel(recordings, { at: new Date(now - WINDOW_DAYS * DAY) }), view: speechLevelView(recordings, { at, target }) };
  }
  // Harjuta activity: practice.learnDays (progress.js); practice.days is only the old „Minu vead” days (B1 2026-12-09)
  const practiceDays = Array.isArray(practice?.learnDays) ? practice.learnDays : [];
  const mistakes = summary?.mistakes || [];
  const flipped = flippedCard(levels);
  const speechSure = Boolean(speech?.now?.confidence && speech.now.confidence !== 'esialgne');
  const lamps = judgeLanguage([
    speakingLamp({ row: byKey.get('speaking'), speech, isAdmin, recordedCount: speech?.now?.lessons || 0, flipped }),
    grammarLamp({ row: byKey.get('grammar'), mistakes, grammar: practice?.grammar || null, speech, isAdmin }),
    vocabularyLamp({ row: byKey.get('vocabulary'), words, speech, isAdmin }),
    inputLamp({ reading: byKey.get('reading'), listening: byKey.get('listening'), check: summary?.course?.lastModuleCheck || null }),
    regularityLamp({ attendance: byKey.get('attendance'), homework: byKey.get('homework'), lessons, assignments, practiceDays, now }),
  ], flipped).map((l) => ({ ...l, stateLabel: l.stateLabel || LAMP_STATE[l.state] }));
  const weak = weakestLamp(lamps);
  const confidence = overallConfidence(lamps);
  // a firm picture needs at least 2 language lamps with data that is not esialgne (B5)
  const thin = lamps.filter((l) => l.key !== 'regularity' && l.state !== 'none' && l.confidence && l.confidence !== 'esialgne').length < 2;
  const name = firstName(student?.name);
  const ahead = courseAhead({ student, curriculum, assignments, lessons });
  const sentence = thin ? [flipped ? levelPart({ name, levels, flipped }) : '', thinSentence({ lessons, assignments, recordings, now, lamps })].filter(Boolean).join(' ')
    : heroSentence({ name, speechView: speech?.view || null, levels, target, isAdmin, lamps, weak, summary, flipped, speechSure, speechLessons: speech?.now?.lessons || 0 });
  const sub = thin ? [levels.level ? `Kaardil tase ${levels.level}` : '', levels.target ? `siht ${levels.target}` : '', `Harjuta ${harjutaOf(practiceDays, now).days} päeva`, ...courseNotes(summary?.course)].filter(Boolean).join(' · ') : '';
  return {
    name,
    thin,
    hero: { kicker: `Kus ${name} praegu on`, sentence, sub, confidence },
    goal: thin ? null : goalOf({ speechView: speech?.view || null, target, course: summary?.course, isAdmin, levels, flipped, speechSure }),
    lamps,
    steps: thin ? [] : nextSteps({ weak, summary: summary || {}, ahead, occurrences, lessons, now }),
    unknown: unknownList({ lamps, criteria: summary?.criteria || [], isAdmin, speechLessons: speech?.now?.lessons || 0 }),
    certainty: certaintyText(lamps),
  };
}
