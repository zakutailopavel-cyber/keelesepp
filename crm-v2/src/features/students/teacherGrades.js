// „Õpetaja hinne” in the learner's picture (SYSTEM_MAP fix 5, 2026-12-10). Before this the teacher's grade on a checked
// work (worksheetAssignments.teacherGrade 1–5), the skill grades of that check (skillGrades { Lugemine: 1–5, … }) and the
// card's skill map (students.skillMap 0–100) were only shown next to the work — no lamp of „Õpilase aju” saw them.
// Pure: nothing is read or written here; the speech level (speechLevel.js) is never touched.
//
// The rule (the weight), one place, said in words in the lamp:
//   - a work's skill grades go to the lamp of each graded skill; a work with only the overall grade gives it to the
//     skills its blocks train (skillGrades.suggestedSkills); a work whose blocks name no skill is not counted.
//   - only works checked in the last TEACHER_WINDOW_DAYS days.
//   - the lamp gets a fact „õpetaja hinne: 4,0 / 5 · 3 tööd” (first among its facts).
//   - measured data wins: the grade never raises a lamp and never changes its % . It may only
//       · fill a lamp that has no other data (state from the grade, confidence by the number of graded works);
//       · lower a „korras” lamp to „jälgi” when ≥ TEACHER_MIN_GRADES grades average ≤ TEACHER_LOW.
//   - the card's skill map is a fallback fact only (it is made of the same grades and may hold an old typed value).
import { GRADE_PERCENT, suggestedSkills } from '../homework/skillGrades.js';

export const TEACHER_WINDOW_DAYS = 90;
export const TEACHER_MIN_GRADES = 2;
export const TEACHER_LOW = 2.5;
export const TEACHER_LABEL = 'õpetaja hinne';

const DAY = 24 * 60 * 60 * 1000;
// skill (any case) → lamp of „Õpilase aju”; writing is a fact inside „Grammatika ja täpsus”
const SKILL_LAMP = { lugemine: 'input', kuulamine: 'input', kirjutamine: 'grammar', rääkimine: 'speaking', grammatika: 'grammar', sõnavara: 'vocabulary' };
const lampOf = (skill) => SKILL_LAMP[String(skill || '').trim().toLocaleLowerCase('et')] || null;
const gradeOf = (value) => { const n = Number(value); return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null; };
const time = (value) => { const at = Date.parse(value || ''); return Number.isNaN(at) ? 0 : at; };
const fmt = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

/** the grade average (1–5) as a percent on the skill-grade scale (GRADE_PERCENT: 3 → 65, 4 → 80), linear between */
export function gradePercent(avg) {
  if (!Number.isFinite(avg)) return null;
  const low = Math.max(1, Math.min(5, Math.floor(avg)));
  const high = Math.min(5, low + 1);
  return Math.round(GRADE_PERCENT[low] + (GRADE_PERCENT[high] - GRADE_PERCENT[low]) * (avg - low));
}

/**
 * assignments: the learner's works (worksheetAssignments, normalized: teacherGrade, skillGrades, reviewedAt, worksheetDoc);
 * skillMap: students.skillMap. → { [lampKey]: { avg, count, pct, text } | { map, text } }
 */
export function teacherGradesByLamp({ assignments = [], skillMap = null, now = Date.now() } = {}) {
  const from = now - TEACHER_WINDOW_DAYS * DAY;
  const grades = new Map();
  const add = (lamp, grade) => { if (!lamp || grade === null) return; const list = grades.get(lamp) || []; list.push(grade); grades.set(lamp, list); };
  for (const item of assignments || []) {
    const at = time(item?.reviewedAt) || time(item?.completedAt);
    if (!at || at < from || at > now + DAY) continue;
    const skill = Object.entries(item?.skillGrades && typeof item.skillGrades === 'object' ? item.skillGrades : {}).filter(([, v]) => gradeOf(v) !== null);
    if (skill.length) {
      // one work gives one grade per lamp (Lugemine and Kuulamine both → the input lamp: their average)
      const per = new Map();
      skill.forEach(([name, value]) => { const lamp = lampOf(name); if (lamp) per.set(lamp, [...(per.get(lamp) || []), gradeOf(value)]); });
      per.forEach((list, lamp) => add(lamp, list.reduce((n, v) => n + v, 0) / list.length));
      continue;
    }
    const overall = gradeOf(item?.teacherGrade);
    if (overall === null) continue;
    new Set(suggestedSkills(item?.worksheetDoc).map(lampOf).filter(Boolean)).forEach((lamp) => add(lamp, overall));
  }
  const out = {};
  grades.forEach((list, lamp) => {
    const avg = list.reduce((n, v) => n + v, 0) / list.length;
    out[lamp] = { avg, count: list.length, pct: gradePercent(avg), text: `${fmt(avg)} / 5 · ${list.length} ${list.length === 1 ? 'töö' : 'tööd'}` };
  });
  // the skill map: only for a lamp without graded works, as a fact
  const map = new Map();
  Object.entries(skillMap && typeof skillMap === 'object' ? skillMap : {}).forEach(([name, value]) => {
    const lamp = lampOf(name); const n = Number(value);
    if (lamp && !out[lamp] && Number.isFinite(n)) map.set(lamp, [...(map.get(lamp) || []), Math.max(0, Math.min(100, n))]);
  });
  map.forEach((list, lamp) => { const pct = Math.round(list.reduce((n, v) => n + v, 0) / list.length); out[lamp] = { map: pct, text: `${pct} % oskuste kaardil` }; });
  return out;
}

/**
 * One lamp with the teacher's signal applied (see the rule above). `lamp` is a judged lamp of buildBrainSummary();
 * helpers: { lampState, confidenceOf, stateLabel } from brainSummary.js (passed in to keep one source of the thresholds).
 */
export function withTeacherGrade(lamp, signal, { lampState, confidenceOf, stateLabels }) {
  if (!signal || !lamp || lamp.key === 'regularity') return lamp;
  const fact = { label: TEACHER_LABEL, value: signal.text };
  // first; a lamp shows at most 3 facts (the mockup): when full, a fact that only repeats the lamp's big number goes
  // („lugemine 84 %” under „84 % · 62 %”), else the last one — so a module check or the top error stays
  const own = (lamp.facts || []).filter((f) => f.label !== TEACHER_LABEL);
  if (own.length >= 3) {
    const repeat = own.findIndex((f) => lamp.value && String(f.value) && String(lamp.value).includes(String(f.value)));
    own.splice(repeat >= 0 ? repeat : own.length - 1, 1);
  }
  const facts = [fact, ...own].slice(0, 3);
  const teacher = { avg: signal.avg ?? null, count: signal.count || 0, map: signal.map ?? null };
  if (signal.map !== undefined) return { ...lamp, facts, teacher };
  if (lamp.state === 'none') {
    const few = signal.count < TEACHER_MIN_GRADES;
    const state = few ? 'watch' : lampState(signal.pct);
    return { ...lamp, facts, teacher, teacherOnly: true, state, early: few, stateLabel: few ? 'esialgne' : stateLabels[state],
      value: `${String(Math.round(signal.avg * 10) / 10).replace('.', ',')} / 5`, need: undefined,
      source: `Õpetaja hinne · ${signal.count} ${signal.count === 1 ? 'kontrollitud töö' : 'kontrollitud tööd'}`, confidence: confidenceOf(signal.count) };
  }
  if (lamp.state === 'good' && signal.count >= TEACHER_MIN_GRADES && signal.avg <= TEACHER_LOW) {
    return { ...lamp, facts, teacher, teacherLow: true, state: 'watch', stateLabel: 'õpetaja hinne madal' };
  }
  return { ...lamp, facts, teacher };
}
