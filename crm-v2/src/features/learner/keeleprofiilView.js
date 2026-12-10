// Keeleprofiil, step 4 (docs/KEELEPROFIIL.md; mockup approved by the owner 2026-12-10,
// ~/.keelesepp-helpers/office/shared/mock/keeleprofiil-maket.html): what the „Keeleprofiil” tab of the student card shows.
// Pure: it only puts together the numbers the existing functions compute — receptiveLevels (lugemine, kuulamine),
// writingLevel (kirjutamine), speechLevel (rääkimine), overallLevel / examAt (the Harno rule). No formula of its own,
// no AI call: the sentence on top is made by fixed rules from those numbers. Too little data → a reason, never a number.
import { LEVELS, LEVEL_SCORE, SKILLS, examPct, levelPercent, overallLevel } from './levelPercent.js';
import { receptiveLevels, MIN_SHEETS } from './receptiveLevel.js';
import { receptiveObservations } from './receptiveEvidence.js';
import { writingLevel, PRELIMINARY_TEXTS, MIN_TEXT_WORDS } from './writingLevel.js';
import { speechLevel, PRELIMINARY_LESSONS, PRELIMINARY_WORDS, MIN_WORDS as SPEECH_MIN_WORDS } from '../lesson-recording/speechLevel.js';
import { FEW_POINTS, SOLID_POINTS } from '../students/confidence.js';
import { cleanGrammar, PASS_PCT as GRAMMAR_PASS } from '../practice/grammarStats.js';

export const TREND_DAYS = 30;
// the overall level needs at least this many of the four skills (one skill alone is not „üldtase”)
export const MIN_SKILLS = 2;
// a gap between the strongest and the weakest skill from this much (two thirds of a level) is named in the sentence
export const SPREAD = 2 / 3;
const DAY = 864e5;

export const SKILL_LABEL = { kuulamine: 'Kuulamine', lugemine: 'Lugemine', kirjutamine: 'Kirjutamine', raakimine: 'Rääkimine' };
const VERB = { kuulamine: 'kuulab', lugemine: 'loeb', kirjutamine: 'kirjutab', raakimine: 'räägib' };
// genitive, for „jääks … taha”
const GENITIVE = { kuulamine: 'kuulamise', lugemine: 'lugemise', kirjutamine: 'kirjutamise', raakimine: 'rääkimise' };
const LOWER = { kuulamine: 'kuulamine', lugemine: 'lugemine', kirjutamine: 'kirjutamine', raakimine: 'rääkimine' };
const SOURCE = {
  kuulamine: 'Töölehtede kuulamisülesanded × lehe tase',
  lugemine: 'Töölehtede lugemisülesanded × lehe tase',
  kirjutamine: 'Õpilase tekstid, mõõdetud EVKK normidega',
  raakimine: 'Tunnisalvestised (Kõne tase)',
};

const isoDay = (ms) => new Date(ms).toISOString().slice(0, 10);
const join = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ja ${xs.at(-1)}` : xs[0] || '');
const int = (n) => (Number(n) >= 1000 ? Number(n).toLocaleString('et-EE') : String(n)).replace(/\s/g, ' ');
const plural = (n, one, many) => `${int(n)} ${n === 1 ? one : many}`;

/** the change in % points of the scale (×100, steps of 5); null when either end has no score */
export function trendPoints(now, before) {
  if (!Number.isFinite(now) || !Number.isFinite(before)) return null;
  return Math.round(((now - before) * 100) / 5) * 5;
}

// the four skills at one moment: { kuulamine, lugemine, kirjutamine, raakimine } → { score, points, level, …facts }
function skillsAt({ observations, assignments, recordings, at }) {
  const today = isoDay(at);
  const receptive = receptiveLevels(observations.filter((o) => o.day <= today), { today });
  const writing = writingLevel(assignments, { at: new Date(at) });
  const speech = speechLevel(recordings, { at: new Date(at) });
  const speechShown = speech.lessons ? levelPercent(speech.score, { points: speech.lessons }) : null;
  return {
    kuulamine: { ...receptive.kuulamine },
    lugemine: { ...receptive.lugemine },
    kirjutamine: { ...writing, level: writing.level },
    raakimine: { ...speech, score: speech.lessons ? speech.score : null,
      level: speechShown && { ...speechShown, confidence: speech.confidence, provisional: speech.preliminary } },
  };
}

// a skill → its facts on the card (as in the mockup: two lines + source)
function factsOf(key, s) {
  if (key === 'kuulamine' || key === 'lugemine') {
    if (!s.sheets) return [];
    return [[key === 'kuulamine' ? 'kuulamisülesandeid' : 'lugemisülesandeid', `${plural(s.sheets, 'leht', 'lehte')} · ${plural(s.items, 'küsimus', 'küsimust')}`],
      ...(s.pct !== null && s.pct !== undefined ? [['õigeid', `${s.pct} %`]] : [])];
  }
  if (key === 'kirjutamine') {
    if (!s.texts) return [];
    return [[`kirjatööd ≥ ${MIN_TEXT_WORDS} sõna`, `${s.texts} · kokku ${int(s.words)} sõna`], ['eksamitingimustes', plural(s.timed, 'töö', 'tööd')]];
  }
  if (!s.lessons) return [];
  return [['salvestatud tunde', `${s.lessons} · ${int(s.words)} sõna`], ['Kõne tase', s.text || s.step || '—']];
}

// what is not known about a skill, in words (nothing when the estimate is at least keskmine)
function unknownOf(key, s) {
  const label = SKILL_LABEL[key];
  if (key === 'kuulamine' || key === 'lugemine') {
    const what = key === 'kuulamine' ? 'kuulamisega' : 'lugemisega';
    if (s.score === null || s.score === undefined) {
      if (s.reason === 'no-sheets' || !s.sheets) return [label, `esitatud töölehtedel pole veel ${key === 'kuulamine' ? 'kuulamis' : 'lugemis'}ülesandeid → taset ei arvuta.`];
      if (s.reason === 'few-valued') return [label, `${s.reasonText} → taset ei arvuta.`];
      return [label, `ainult ${plural(s.sheets, 'tööleht', 'töölehte')} ${what} (vaja ≥ ${MIN_SHEETS}) → taset ei arvuta.`];
    }
    if (s.points < FEW_POINTS) return [label, `ainult ${plural(s.points, 'tööleht', 'töölehte')} ${what} (vaja ≥ ${FEW_POINTS}) → hinnang esialgne.`];
    return null;
  }
  if (key === 'kirjutamine') {
    if (!s.texts) return [label, `ühtegi mõõdetud kirjatööd (≥ ${MIN_TEXT_WORDS} sõna) pole → taset ei arvuta.`];
    const parts = [];
    if (s.preliminary) parts.push(`ainult ${plural(s.texts, 'kirjatöö', 'kirjatööd')} (vaja ≥ ${PRELIMINARY_TEXTS}) → hinnang esialgne`);
    if (!s.timed) parts.push('ükski töö pole kirjutatud eksamitingimustes; kodus kirjutatud tekst võib olla abiga');
    return parts.length ? [label, `${parts.join('; ')}.`] : null;
  }
  if (!s.lessons) return [label, `analüüsitud tunnisalvestisi (≥ ${SPEECH_MIN_WORDS} õpilase sõna) pole → taset ei arvuta.`];
  if (s.preliminary) return [label, `${plural(s.lessons, 'tund', 'tundi')} · ${int(s.words)} sõna (vaja ≥ ${PRELIMINARY_LESSONS} tundi ja ${PRELIMINARY_WORDS} sõna) → hinnang esialgne.`];
  return null;
}

// grammar and vocabulary: facts only — their level is not computed yet (docs/KEELEPROFIIL.md „Aspects”: not built)
function grammarCard(practice) {
  const points = Object.values(cleanGrammar(practice?.grammar).points).filter((p) => p.asked);
  const asked = points.reduce((n, p) => n + p.asked, 0);
  const right = points.reduce((n, p) => n + p.right, 0);
  const learned = points.filter((p) => p.ok || (p.test ?? 0) >= GRAMMAR_PASS).length;
  return { key: 'grammatika', label: 'Grammatika', source: 'Harjuta grammatika', level: null,
    facts: points.length ? [['Harjuta teemad', `${points.length} · neist ${learned} selgeks õpitud`], ['õigeid vastuseid', `${Math.round((right / asked) * 100)} % (${asked})`]] : [] };
}

function vocabularyCard(words) {
  const cards = Array.isArray(words) ? words : [];
  const forgotten = cards.filter((w) => (w?.box || 0) === 0 && (w?.reviews || 0) > 0).length;
  return { key: 'sonavara', label: 'Sõnavara', source: 'Harjuta sõnakaardid', level: null,
    facts: cards.length ? [['Harjuta sõnakaarte', String(cards.length)], ['ununeb (vastas valesti)', String(forgotten)]] : [] };
}

// the sentence on top, by fixed rules (no AI): uneven skills → strongest vs weakest; then why the next exam would fail
export function profileSentence(skills, overall) {
  const rows = SKILLS.map((k) => [k, skills[k]]).filter(([, s]) => s.level);
  if (!overall) {
    if (!rows.length) return 'Andmeid on veel vähe: ühtegi osaoskust ei saa veel hinnata.';
    return `Andmeid on veel vähe: teada on ainult ${LOWER[rows[0][0]]} (${rows[0][1].level.text}).`;
  }
  const sorted = [...rows].sort((a, b) => b[1].score - a[1].score);
  const [top, low] = [sorted[0], sorted.at(-1)];
  const parts = [];
  if (top[1].score - low[1].score >= SPREAD - 1e-9) {
    const head = `${VERB[top[0]].charAt(0).toUpperCase()}${VERB[top[0]].slice(1)} juba ${top[1].level.step} tasemel`;
    parts.push(`${head}, ${VERB[low[0]]} ${low[1].level.step}.`);
  } else {
    const who = rows.length === 4 ? 'kõik neli osaoskust' : 'teadaolevad osaoskused';
    // „samal tasemel” only when every skill card shows the same level; a small gap across a level start is „lähestikku”
    const same = rows.every(([, s]) => s.level.level === overall.level);
    parts.push(`Ühtlane ${overall.level}: ${who} ${same ? 'samal tasemel' : 'on lähestikku'}.`);
  }
  const next = overall.next;
  // like the Harno box: nothing about an exam until all four skills are known
  if (next && !next.pass && !overall.missing.length) {
    const weak = rows.map(([k, s]) => [k, examPct(s.score, next.level)]).filter(([, p]) => p < 60).sort((a, b) => a[1] - b[1]).map(([k]) => GENITIVE[k]);
    if (weak.length) parts.push(`${next.level} eksam jääks praegu ${join(weak.slice(0, 2))} taha.`);
  }
  if (overall.missing.length) parts.push(`Veel ei tea: ${join(overall.missing.map((k) => LOWER[k]))}.`);
  return parts.join(' ');
}

/**
 * The whole tab from what the card read: `assignments` (worksheetAssignments of the learner, Estonian), `recordings`
 * (lessonRecordings), `words` (studentWords), `practice` (users/{uid}.practice). → { overall, trend, harno, sentence,
 * skills: [4], base: [2], unknown, counts }
 */
export function keeleprofiilView({ assignments = [], recordings = [], words = [], practice = null, now = Date.now() } = {}) {
  const observations = receptiveObservations(assignments);
  const nowSkills = skillsAt({ observations, assignments, recordings, at: now });
  const beforeSkills = skillsAt({ observations, assignments, recordings, at: now - TREND_DAYS * DAY });
  // overallLevel takes the weakest confidence of the skills from `points`; writing and speech have their own confidence
  // rule, so each skill's shown confidence is passed on as the points that give it (esialgne 0, keskmine 3, kindel 6)
  const input = (sk) => Object.fromEntries(SKILLS.filter((k) => Number.isFinite(sk[k].score) && sk[k].level)
    .map((k) => [k, { score: sk[k].score, points: sk[k].level.confidence === 'kindel' ? SOLID_POINTS : sk[k].level.confidence === 'keskmine' ? FEW_POINTS : 0 }]));
  const known = input(nowSkills);
  const overall = Object.keys(known).length >= MIN_SKILLS ? overallLevel(known) : null;
  const beforeKnown = input(beforeSkills);
  const before = Object.keys(beforeKnown).length >= MIN_SKILLS ? overallLevel(beforeKnown) : null;
  // the overall trend only when the same skills are known then and now (a new skill is no growth)
  const sameSkills = before && Object.keys(beforeKnown).join() === Object.keys(known).join();
  const skills = SKILLS.map((key) => {
    const s = nowSkills[key];
    const b = beforeSkills[key];
    const trend = s.level && b.level && !s.level.provisional && !b.level.provisional ? trendPoints(s.score, b.score) : null;
    return { key, label: SKILL_LABEL[key], score: s.level ? s.score : null, level: s.level || null, confidence: s.level?.confidence || null,
      trend, facts: factsOf(key, s), source: SOURCE[key], unknown: unknownOf(key, s) };
  });
  const base = [grammarCard(practice), vocabularyCard(words)];
  const unknown = [
    ...skills.map((s) => s.unknown).filter(Boolean),
    ['Grammatika ja sõnavara', 'nende taset veel ei arvutata (Harjuta ja vigade järgi tuleb hiljem); kaardil on ainult faktid.'],
  ];
  const harno = overall
    ? overall.missing.length
      ? { complete: false, text: `Harno eksamit ei saa veel hinnata: teada ${4 - overall.missing.length} osaoskust neljast (puudu: ${join(overall.missing.map((k) => LOWER[k]))}).`, rows: [] }
      : { complete: true, rows: [overall.exam, overall.next].filter(Boolean).map((e) => ({ level: e.level, avg: e.avg, pass: e.pass, weakest: LOWER[e.weakest] })) }
    : null;
  const levelIndex = overall ? LEVELS.indexOf(overall.level) : -1;
  return {
    overall,
    trend: overall && sameSkills && !overall.provisional && !before.provisional ? trendPoints(overall.mean, before.mean) : null,
    nextLevel: levelIndex >= 0 && levelIndex < LEVELS.length - 1 ? LEVELS[levelIndex + 1] : null,
    harno,
    sentence: profileSentence(nowSkills, overall),
    skills,
    base,
    unknown,
    counts: {
      sheets: new Set(observations.map((o) => o.sheet)).size,
      texts: nowSkills.kirjutamine.texts || 0,
      lessons: nowSkills.raakimine.lessons || 0,
      // Harjuta days of the last 30 (learnDays keeps ≤ 60 days)
      harjutaDays: (Array.isArray(practice?.learnDays) ? practice.learnDays : []).filter((d) => String(d) > isoDay(now - TREND_DAYS * DAY)).length,
    },
  };
}

/** a score → position on the A1…C1 ruler in % (A1 start = 0, C1 end = 100) */
export const rulerPos = (score) => Math.max(0, Math.min(100, ((score - LEVEL_SCORE.A1) / LEVELS.length) * 100));
