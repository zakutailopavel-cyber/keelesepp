// „Tasememõõt” (docs/LEVEL_MEASUREMENT.md): what the card, the learner's „Sinu areng” and the admin's „Kas kursus
// õpetab?” compute from the measurements. Pure functions, no Firestore.
import { MEASURE_MAX, MEASURE_POINTS } from '../../services/firebase/levelMeasurements.js';

const POINT_IDS = MEASURE_POINTS.map((point) => point.id);
const MONTHS = ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'];

export const pointLabel = (id) => MEASURE_POINTS.find((point) => point.id === id)?.label || id;
export const shortDate = (date) => (date ? date.slice(5).split('-').reverse().join('.') : '');
export const monthName = (month) => (/^\d{4}-\d{2}$/.test(month || '') ? MONTHS[Number(month.slice(5)) - 1] : '');
// 8.4 → „8,4”; 3.5 → „+3,5”
export const decimal = (value) => (Number.isFinite(value) ? String(Math.round(value * 10) / 10).replace('.', ',') : '—');
export const signed = (value) => (Number.isFinite(value) ? `${value > 0 ? '+' : value < 0 ? '−' : '±'}${decimal(Math.abs(value))}` : '');

// the three slots of one subject: the saved measurement, or empty, and the change from the slot before it
export function measurementSlots(measurements = [], subject) {
  let previous = null;
  return POINT_IDS.map((point) => {
    const item = measurements.find((m) => m.subject === subject && m.point === point && m.total !== null) || null;
    const change = item && previous ? item.total - previous.total : null;
    if (item) previous = item;
    return { point, label: pointLabel(point), item, change };
  });
}

// the date an assignment was checked or done (its place on the curve)
const assignmentDate = (item = {}) => String(item.reviewedAt || item.completedAt || item.assignedAt || item.dueDate || '').slice(0, 10);

// The exam-scale rubric points the teacher gave on the learner's own sheet (block `examrubric`: answers
// `<blockId>:<criterion index>`, harno.jsx), or in the check window (assignment `rubricScores`, docs/EXAM_RESULT.md —
// these win). Only a rubric with every criterion scored counts. The share of its points
// is drawn next to the measurements: both are „points out of the maximum”.
export function rubricMarks(assignments = []) {
  const marks = [];
  assignments.forEach((item) => {
    const blocks = item?.worksheetDoc?.blocks || [];
    const answers = item?.answers || {};
    let got = 0;
    let max = 0;
    let complete = false;
    blocks.filter((block) => block.type === 'examrubric').forEach((block) => {
      const criteria = block.data?.criteria || [];
      const saved = Array.isArray(item?.rubricScores?.[block.id]) ? item.rubricScores[block.id] : null;
      const given = criteria.map((_, index) => (saved ? saved[index] : answers[`${block.id}:${index}`]));
      if (!criteria.length || given.some((value) => !Number.isFinite(Number(value)) || value === '' || value === undefined || value === null)) return;
      complete = true;
      got += given.reduce((sum, value) => sum + Number(value), 0);
      max += criteria.reduce((sum, criterion) => sum + (Number(criterion.max) || 0), 0);
    });
    const date = assignmentDate(item);
    if (complete && max > 0 && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      marks.push({ id: item.id, date, percent: Math.round((Math.min(got, max) / max) * 1000) / 10, label: String(item.title || 'Hindamisjuhend').split(' · ')[0].slice(0, 40), kind: 'rubric', subject: item.subject || '' });
    }
  });
  return marks.sort((a, b) => a.date.localeCompare(b.date));
}

// the curve: the measurements (points / 20) and the rubric marks, as % in date order
export function curvePoints(measurements = [], marks = []) {
  const measured = measurements.filter((item) => item.total !== null && item.date)
    .map((item) => ({ id: item.id, date: item.date, percent: Math.round((item.total / MEASURE_MAX) * 1000) / 10, label: pointLabel(item.point).toLowerCase(), kind: 'measure', total: item.total }));
  return [...measured, ...marks].sort((a, b) => a.date.localeCompare(b.date) || (a.kind === 'measure' ? -1 : 1));
}

// „Kas kursus õpetab?”: per course (subject + level) the learners measured, the average algus / keskel / lõpp and the
// average growth — the learner's last measurement minus her algus, over the learners who have both
export function courseGrowth(measurements = []) {
  const groups = new Map();
  measurements.filter((item) => item.total !== null && item.point).forEach((item) => {
    const key = `${item.subject} ${item.level}`.trim();
    if (!groups.has(key)) groups.set(key, { course: key, subject: item.subject, level: item.level, learners: new Map() });
    const learner = groups.get(key).learners;
    if (!learner.has(item.studentId)) learner.set(item.studentId, {});
    learner.get(item.studentId)[item.point] = item.total;
  });
  const average = (values) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null);
  return [...groups.values()].map((group) => {
    const learners = [...group.learners.values()];
    const growth = learners.filter((points) => points.algus !== undefined && (points.keskel !== undefined || points.lopp !== undefined))
      .map((points) => (points.lopp ?? points.keskel) - points.algus);
    return {
      course: group.course,
      subject: group.subject,
      level: group.level,
      measured: learners.length,
      ...Object.fromEntries(POINT_IDS.map((point) => [point, average(learners.map((points) => points[point]).filter((value) => value !== undefined))])),
      growth: average(growth),
      grown: growth.length,
    };
  }).sort((a, b) => b.measured - a.measured || a.course.localeCompare(b.course, 'et'));
}

// the tone of a growth figure: ≥ 2 points a clear step, under 1 hardly any
export const growthTone = (value) => (!Number.isFinite(value) ? 'muted' : value >= 2 ? 'success' : value >= 1 ? 'neutral' : 'warning');

const RANK = { r: 0, y: 1, g: 2 };
const IN_MONTH = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'];
// the learner's one sentence, from the colours only (she never gets the numbers)
export function learnerPhrase(points = []) {
  const done = points.filter((item) => item.light);
  if (!done.length) return '';
  if (done.length === 1) return 'Esimene mõõt on tehtud. Järgmine näitab, kui palju oled kasvanud.';
  const first = done[0];
  const last = done.at(-1);
  const since = /^\d{4}-\d{2}$/.test(first.month || '') ? IN_MONTH[Number(first.month.slice(5)) - 1] : '';
  if (RANK[last.light] > RANK[first.light]) return `Kirjutad ja räägid paremini kui ${since || 'alguses'}.`;
  if (RANK[last.light] < RANK[first.light]) return 'Seekord läks raskemini. Õpetaja aitab sul järele jõuda.';
  return last.light === 'g' ? 'Hoiad head taset. Tubli!' : 'Hoiad oma taset. Harjuta kirjutamist ja rääkimist edasi.';
}
