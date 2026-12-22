// A finished „Räägi” session → the `tutorSessions` document (firestore.rules, docs/RAAGI_APP.md „Andmemudel”) and the
// day's result page. Pure; no Firebase.
//   { studentId, studentUid, topicId, format, provider, version: 1, startedAt, endedAt, createdAt, seconds,
//     ok, total, score (0–10), summary (Liis' note for the teacher, Estonian), wins: [string],
//     errors: [{ said, corrected, span: { said: [a, b], corrected: [a, b] }, rule, step, fixed }],
//     skills: { [rule]: [right, tries] } }
import { ALL_RULES as RULES, TOPIC_IDS, stepById, topicById } from '../content/topics.js';
import { diffSpan } from './match.js';
import { stepOutcomes } from './conversation.js';

export const SESSION_VERSION = 1;
export const FORMATS = Object.freeze(['vihik', 'kone', 'vestlus']);
export const MAX_ERRORS = 20;
export const MAX_WINS = 10;
const ruleOfStep = (id) => stepById(id)?.rule || '';
// „Tutvumine” names two steps of one phase apart (päritolu / elukoht); other topics use the step's phase
const PHASE_NAME = { nimi: 'nimi', parit: 'päritolu', elan: 'elukoht', too: 'töö', keeled: 'keeled', pere: 'pere', kysi: 'küsimus' };
const phaseName = (id) => PHASE_NAME[id] || (stepById(id)?.kind === 'ask' ? 'küsimus' : String(stepById(id)?.phase || '').toLocaleLowerCase('et'));

const clip = (s, n) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, n);
export function listEt(items) {
  const list = items.filter(Boolean);
  if (list.length < 2) return list.join('');
  return `${list.slice(0, -1).join(', ')} ja ${list[list.length - 1]}`;
}
const addSkill = (skills, rule, right) => {
  if (!rule) return;
  const [r, t] = skills[rule] || [0, 0];
  skills[rule] = [r + (right ? 1 : 0), t + 1];
};
export const scoreOf = (points, total) => (total ? Math.max(0, Math.min(10, Math.round((10 * points) / total))) : 0);

// Kõne / Vestlus: the conversation log → the session's numbers, errors and Liis' notes
export function conversationResult(state) {
  const outcomes = stepOutcomes(state.log);
  const skills = {};
  const errors = [];
  const wins = [];
  let points = 0;
  outcomes.forEach((o) => {
    points += o.first ? 1 : o.fixed ? 0.5 : 0;
    addSkill(skills, ruleOfStep(o.step), o.first);
    if (o.error) errors.push({ said: clip(o.error.said, 300), corrected: clip(o.error.corrected, 300), span: o.error.span, rule: o.error.rule || '', step: o.step, fixed: o.fixed });
  });
  const right = outcomes.filter((o) => o.first || o.fixed);
  const own = right.map((o) => stepById(o.step)?.own).filter(Boolean);
  if (own.length) wins.push(`Ütlesid oma ${listEt(own)}.`);
  right.forEach((o) => { const w = stepById(o.step)?.win; if (w) wins.push(w); });
  const asked = outcomes.find((o) => stepById(o.step)?.kind === 'ask' && (o.first || o.fixed));
  if (asked) {
    const q = asked.tries.find((t) => t.verdict === 'ok')?.text || '';
    wins.push(`Küsisid ise: „${clip(q, 80).replace(/[.?!]*$/, '?')}”`);
  }
  const phases = [...new Set(outcomes.map((o) => phaseName(o.step)).filter(Boolean))];
  const fixedOne = errors.find((e) => e.fixed);
  const summary = state.format === 'vestlus'
    ? (fixedOne ? `Kordus: „${fixedOne.corrected}” — parandas ise` : errors.length ? `Kordus: ${errors.length} viga, vaata allpool` : 'Kordus: kõik õige')
    : `${cap(listEt(phases))}${fixedOne ? ` · parandas ise „${fixedOne.corrected}”` : ''}`;
  return { ok: right.length, total: outcomes.length, score: scoreOf(points, outcomes.length), errors, wins, skills, summary };
}
const cap = (s) => (s ? s.charAt(0).toLocaleUpperCase('et') + s.slice(1) : s);

// Vihik: the gaps of both pages → the same shape. `answers` = [[{ value, verdict }, …] per page]
export function notebookResult(answers = [], topicId = 'tutvumine') {
  const NOTEBOOK = topicById(topicId).NOTEBOOK;
  const skills = {};
  const errors = [];
  let ok = 0;
  let total = 0;
  NOTEBOOK.forEach((page, p) => page.checks.forEach((check, c) => {
    const a = answers[p]?.[c];
    if (!a || a.verdict === 'empty' || !a.verdict) return;
    total += 1;
    const right = a.verdict === 'ok';
    if (right) ok += 1;
    addSkill(skills, check.rule, right);
    if (!right) {
      const said = `${check.before}${check.word ? ' ' : ''}${String(a.value || '').trim()}${check.after ? ` ${check.after}` : ''}`.trim();
      errors.push({ said: clip(said, 300), corrected: check.full, span: diffSpan(said, check.full), rule: check.rule, step: `vihik${p + 1}`, fixed: false });
    }
  }));
  const topics = [...new Set(NOTEBOOK.slice(0, Math.max(1, answers.length)).map((page) => page.title))];
  return {
    ok, total, score: scoreOf(ok, total), errors, skills,
    wins: total ? [`Kontroll: ${ok} / ${total} õigesti.`] : [],
    summary: `${topics.join(' · ')} — kontroll ${ok}/${total}`,
  };
}

// the document for `tutorSessions/{studentId}_{startMs}`; null without a card (admin's demo is not saved)
export function sessionRecord({ studentId, studentUid, topicId = 'tutvumine', format, provider = 'scripted', startedAt, endedAt, result, now = Date.now() }) {
  if (!studentId || !studentUid || !FORMATS.includes(format) || !result || !TOPIC_IDS.includes(topicId)) return null;
  const start = Number(startedAt) || now;
  const end = Math.max(start, Number(endedAt) || now);
  return {
    studentId: String(studentId), studentUid: String(studentUid), topicId, format, provider, version: SESSION_VERSION,
    startedAt: new Date(start).toISOString(), endedAt: new Date(end).toISOString(), createdAt: new Date(now).toISOString(),
    seconds: Math.min(3600, Math.round((end - start) / 1000)),
    ok: Math.min(50, result.ok | 0), total: Math.min(50, result.total | 0), score: Math.max(0, Math.min(10, result.score | 0)),
    summary: clip(result.summary, 300),
    wins: (result.wins || []).slice(0, MAX_WINS).map((w) => clip(w, 160)),
    errors: (result.errors || []).slice(0, MAX_ERRORS).map((e) => ({
      said: clip(e.said, 300), corrected: clip(e.corrected, 300), span: e.span, rule: clip(e.rule, 40), step: clip(e.step, 20), fixed: Boolean(e.fixed),
    })),
    skills: Object.fromEntries(Object.entries(result.skills || {}).slice(0, 20).map(([k, v]) => [k.slice(0, 40), [v[0] | 0, v[1] | 0]])),
  };
}
export const sessionId = (studentId, startedAt) => `${studentId}_${String(Math.round(Number(startedAt))).padStart(13, '0')}`;

// the day's result page over every session of the day (shared progress of the three formats)
export function dayResult(sessions = []) {
  const list = sessions.filter(Boolean);
  const ok = list.reduce((s, x) => s + (x.ok || 0), 0);
  const total = list.reduce((s, x) => s + (x.total || 0), 0);
  const seconds = list.reduce((s, x) => s + (x.seconds || 0), 0);
  const keelt = list.reduce((s, x) => s + ((x.skills?.keelt?.[0]) || 0), 0);
  const wins = [];
  list.forEach((x) => (x.wins || []).forEach((w) => {
    if (w.startsWith('„eesti keelt”')) return;
    if (!wins.includes(w)) wins.push(w);
  }));
  if (keelt) wins.splice(1, 0, `„eesti keelt” — ${keelt} ${keelt === 1 ? 'kord' : 'korda'} õigesti.`);
  const seen = new Set();
  const errors = [];
  list.forEach((x) => (x.errors || []).forEach((e) => {
    const key = `${e.said}→${e.corrected}`.toLocaleLowerCase('et');
    if (!seen.has(key)) { seen.add(key); errors.push(e); }
  }));
  const rules = [...new Set(errors.map((e) => e.rule).filter((r) => RULES[r]))];
  return {
    formats: [...new Set(list.map((x) => x.format))],
    ok, total, score: scoreOf(ok, total), minutes: Math.max(list.length ? 1 : 0, Math.round(seconds / 60)),
    wins: wins.slice(0, 3), errors: errors.slice(0, 3), rules: rules.slice(0, 3),
  };
}
