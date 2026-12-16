// „Osaoskuse koond” (owner 2026-12-11 „да”): the teacher clicks a skill of the Keeleprofiil and sees EVERYTHING the
// estimate rests on — why this level (the numbers next to the next level's threshold), every lesson / sheet / text as a
// row, every error with its place in the recording, the good sentences, and a deeper look at each error topic (how
// often, does it fall from lesson to lesson, typical forms, which practice covers it and with what result).
// Pure: no Firestore, no React, nothing is written, no new measure. Every number comes from the function that owns it
// (speechLevel, writingLevel, receptiveEvidence + the sheet engine, lessonTrend, countableErrors, errorTopicKeys,
// correctionNoise.isSmallRepair, cleanGrammar); this file only lists and groups them. Contract: docs/KEELEPROFIIL.md
// „Osaoskuse koond”. Staff only (admin + the learner's teacher): the caller never shows it to a learner or a parent.
import { countableErrors, isUnsureError } from '../lesson-recording/countableErrors.js';
import { isSmallRepair } from '../lesson-recording/correctionNoise.js';
import { TOPIC_LABEL, errorKey, errorTopicKeys } from '../lesson-recording/errorReview.js';
import { groupRecordings, wordDiff } from '../lesson-recording/lessonTimeline.js';
import { lessonTrend } from '../lesson-recording/lessonTrend.js';
import { ANCHORS as SPEECH_ANCHORS, lessonScore, speechLevel, stepLabel } from '../lesson-recording/speechLevel.js';
import { cleanGrammar } from '../practice/grammarStats.js';
import { grammarLabel } from '../practice/engine/grammar.js';
import { scoreDocument } from '../worksheet-studio/engine/registry.js';
import { blockAnswerKey } from '../worksheet-studio/engine/answerKey.js';
import { LEVELS, levelPercent } from './levelPercent.js';
import { receptiveLevels } from './receptiveLevel.js';
import { receptiveBlocks, receptiveObservations } from './receptiveEvidence.js';
import { ANCHORS as WRITING_ANCHORS, MIDS, MIN_TEXT_WORDS, textScore, writingLevel, writingTexts } from './writingLevel.js';
import { freeTexts, sheetErrorItems } from './sheetErrors.js';

export const DETAIL_SKILLS = ['kuulamine', 'lugemine', 'kirjutamine', 'raakimine', 'grammatika', 'sonavara'];
export const DETAIL_LABEL = { kuulamine: 'Kuulamine', lugemine: 'Lugemine', kirjutamine: 'Kirjutamine', raakimine: 'Rääkimine', grammatika: 'Grammatika', sonavara: 'Sõnavara' };
export const PAGE_SIZE = 20;
// a topic's trend: the newest TREND_LESSONS lessons with it measured against the ones before (at least 2 + 2), per 100
// words; a change counts from TREND_MIN errors per 100 words and TREND_SHARE of the earlier value
export const TREND_LESSONS = 3;
export const TREND_MIN = 0.3;
export const TREND_SHARE = 0.2;
export const TOP_TOPICS = 3;
export const TYPICAL_FORMS = 3;
// a good sentence: no error found, at least this many words (profile.py already keeps only error-free ones of ≥ 5)
export const LONG_SENTENCE = 8;

// the error topics each skill lists (Rääkimine: all of them)
export const GRAMMAR_TOPICS = ['cases', 'verb', 'order', 'form'];
export const VOCAB_TOPICS = ['vocab', 'missing', 'extra'];
const OTHER = 'other';
const topicLabel = (key) => TOPIC_LABEL[key] || 'Muu viga';

// which Harjuta grammar points (practice/engine/grammar.js ids) practise an error topic
export const TOPIC_GRAMMAR = {
  order: ['word-order', 'questions'],
  cases: ['locatives', 'government', 'comitative', 'translative', 'essive'],
  form: ['partitive', 'genitive', 'plural', 'object', 'subject', 'agreement', 'numerals', 'possessive-clause'],
  verb: ['past-simple', 'perfect', 'pluperfect', 'tenses', 'infinitives', 'conditional', 'imperative', 'negation', 'moods', 'impersonal'],
};

// the error kinds of profile.py (KIND_ET), for the written texts' `errKinds`
export const WRITING_KIND = { v2: 'sõnajärg (V2)', agree: 'ühildumine', neg: 'eitus', inf: 'ma-/da-vorm', dir: 'kuhu? -sse/-le',
  num: 'arvsõna + osastav', palju: 'palju + osastav', obj: 'sihitise kääne', meeldima: 'mulle meeldib', form: 'vale vorm',
  tense: 'aja valik', gov: 'rektsioon', order: 'määrsõna koht', vocab: 'sõnavalik', missing: 'sõna puudu', copula: '„on” puudu',
  comp: 'väga + keskvõrre', conn: 'põhjus: seepärast, mitte sellest', lessonForm: 'tunni sõna vale vorm' };

const day = (value) => String(value || '').slice(0, 10);
const fmt = (v, d = 1) => (Number.isFinite(v) ? String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',') : '—');
const words = (text) => String(text || '').split(/\s+/).filter(Boolean).length;
const plainWords = (s) => String(s || '').toLocaleLowerCase('et').replace(/[.,!?;:…"„“”«»()-]+/g, ' ').split(/\s+/).filter(Boolean);
const toMs = (at) => (at instanceof Date ? at.getTime() : Number.isFinite(at) ? at : Date.parse(at || ''));

// ───────────────────────────────────────────── lessons and their errors

const hasAudio = (lesson) => !lesson?.audioDeletedAt && (Array.isArray(lesson?.segments) ? lesson.segments : []).some((s) => s?.path);
const profileOfLesson = (lesson, byId) => lesson?.analysis?.profile
  || (lesson?.parts || [lesson?.id]).map((id) => byId.get(id)?.analysis?.profile).find(Boolean) || null;

/** the learner's recorded lessons (parts joined, „Pole viga” applied), oldest first, with the numbers of each */
export function lessonsOf(recordings = []) {
  const raw = Array.isArray(recordings) ? recordings : [];
  const byId = new Map(raw.map((r) => [r.id, r]));
  const joined = groupRecordings(raw).sort((a, b) => String(a.startedAt || '').localeCompare(String(b.startedAt || '')));
  const trend = new Map(lessonTrend(joined).map((r) => [r.id, r]));
  return joined.map((lesson) => {
    const row = trend.get(lesson.id) || null;
    const profile = profileOfLesson(lesson, byId);
    const analysed = Boolean(lesson.analysis && !lesson.analysis.error && Array.isArray(lesson.analysis.errors));
    const score = profile ? lessonScore(profile) : null;
    return {
      id: lesson.id, date: day(lesson.startedAt), at: lesson.startedAt || '', title: lesson.title || 'Tund', lesson, profile, analysed,
      words: row?.langWords || Number(profile?.words) || 0, distinct: row?.distinct ?? null, newWords: row?.newWords ?? null,
      errors: analysed ? countableErrors(lesson.analysis.errors) : [], unsure: analysed ? lesson.analysis.errors.filter(isUnsureError).length : 0,
      per100: row?.per100 ?? null, score, step: Number.isFinite(score) ? stepLabel(score) : '', audio: hasAudio(lesson),
      sentence: Number(profile?.sentenceLength?.avg) || null, subordinate: Number(profile?.subordinate?.share ?? NaN),
      aboveA1: Number(profile?.vocabulary?.aboveA1 ?? NaN),
    };
  });
}

/** the student line at `ms` with the line before and after it (any speaker): ± one sentence of the transcript */
export function contextAt(transcript = [], ms = null, said = '') {
  const lines = (Array.isArray(transcript) ? transcript : []).filter((l) => String(l?.text || '').trim());
  if (!lines.length) return null;
  let i = -1;
  if (Number.isFinite(ms)) {
    i = lines.findIndex((l) => Number(l.startMs) <= ms && ms <= Number(l.endMs ?? l.startMs));
    if (i < 0) {
      let best = Infinity;
      lines.forEach((l, k) => { const d = Math.abs(Number(l.startMs) - ms); if (d < best) { best = d; i = k; } });
    }
  }
  if (i < 0 && said) {
    const key = plainWords(said).join(' ');
    i = lines.findIndex((l) => plainWords(l.text).join(' ').includes(key));
  }
  if (i < 0) return null;
  const line = (l) => (l ? { speaker: l.speaker === 'teacher' ? 'teacher' : 'student', text: String(l.text).trim() } : null);
  return { before: line(lines[i - 1]), line: line(lines[i]), after: line(lines[i + 1]) };
}

/**
 * every countable error of every analysed lesson, newest first: { id, lessonId, date, title, startMs, topics, topic,
 * said, correct (only a small plain repair — correctionNoise.isSmallRepair — else null: listen instead), context, audio,
 * teacher }. Unsure errors („kontrolli salvestisest”) and „Pole viga” ones are never here.
 */
export function errorItems(lessons = []) {
  const out = [];
  for (const l of lessons) {
    if (!l.analysed) continue;
    for (const e of l.errors) {
      if (!String(e.said || '').trim()) continue;
      const keys = errorTopicKeys(e);
      const topics = keys.length ? keys : [OTHER];
      const startMs = Number.isFinite(Number(e.startMs)) ? Math.round(Number(e.startMs)) : null;
      const correct = e.corrected && isSmallRepair(e.said, e.corrected) ? String(e.corrected).trim() : null;
      out.push({ id: `${l.id}:${errorKey(e)}`, lessonId: l.id, date: l.date, title: l.title, startMs, topics, topic: topicLabel(topics[0]),
        said: String(e.said).trim(), correct, kind: String(e.kind || ''), context: contextAt(l.lesson.transcript, startMs, e.said),
        audio: l.audio, teacher: e.source === 'teacher' });
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || (b.startMs ?? 0) - (a.startMs ?? 0));
}

/** errors of the topics a skill lists, filtered by topic / lesson, one page of PAGE_SIZE */
export function pageOfErrors(errors = [], { topic = '', lessonId = '', page = 1, size = PAGE_SIZE } = {}) {
  const kept = errors.filter((e) => (!topic || e.topics.includes(topic)) && (!lessonId || e.lessonId === lessonId));
  const pages = Math.max(1, Math.ceil(kept.length / size));
  const at = Math.min(Math.max(1, page), pages);
  return { items: kept.slice((at - 1) * size, at * size), total: kept.length, page: at, pages };
}

// ───────────────────────────────────────────── the deeper look at each error topic

/**
 * the typical changed forms of a topic: from the corrections that are plain repairs, each changed word pair (said →
 * right, same stem) reduced to its ending change („-st → -t”), most frequent first, with one real example
 */
export function typicalForms(errors = [], limit = TYPICAL_FORMS) {
  const counts = new Map();
  for (const e of errors) {
    if (!e.correct) continue;
    const diff = wordDiff(e.said, e.correct);
    const gone = diff.filter((d) => d.type === 'del').map((d) => d.text.toLocaleLowerCase('et').replace(/[^\p{L}-]/gu, ''));
    const added = diff.filter((d) => d.type === 'ins').map((d) => d.text.toLocaleLowerCase('et').replace(/[^\p{L}-]/gu, ''));
    for (const a of gone) {
      // a word that only moved (word order) is no form change
      const b = added.find((x) => x && a && x !== a && x.slice(0, 3) === a.slice(0, 3));
      if (!b) continue;
      let p = 0;
      while (p < a.length && p < b.length && a[p] === b[p]) p += 1;
      const key = `-${a.slice(p) || '∅'} → -${b.slice(p) || '∅'}`;
      const c = counts.get(key) || { form: key, count: 0, example: `${a} → ${b}` };
      c.count += 1;
      counts.set(key, c);
    }
  }
  return [...counts.values()].sort((x, y) => y.count - x.count || x.form.localeCompare(y.form, 'et')).slice(0, limit);
}

function topicTrend(perLesson) {
  const measured = perLesson.filter((p) => Number.isFinite(p.per100));
  if (measured.length < 4) return null;
  const avg = (xs) => xs.reduce((n, p) => n + p.per100, 0) / xs.length;
  const now = avg(measured.slice(-TREND_LESSONS));
  const before = avg(measured.slice(-2 * TREND_LESSONS, -TREND_LESSONS));
  const limit = Math.max(TREND_MIN, before * TREND_SHARE);
  return { now: Math.round(now * 10) / 10, before: Math.round(before * 10) / 10, dir: before - now >= limit ? 'better' : now - before >= limit ? 'worse' : 'same' };
}

const sheetScore = (a) => {
  const s = a?.score;
  if (Number.isFinite(s?.correct) && Number(s?.total) > 0) return { ok: s.correct, total: s.total, pct: Math.round((s.correct / s.total) * 100) };
  if (Number.isFinite(s?.percent)) return { pct: Math.round(s.percent) };
  return null;
};

/** what practises a topic: the Harjuta grammar points of it and the error sheets („Kodutöö vigadest”) on it */
export function topicCoverage(key, { assignments = [], practice = null } = {}) {
  const points = cleanGrammar(practice?.grammar).points;
  const harjuta = (TOPIC_GRAMMAR[key] || []).filter((id) => points[id]?.asked).map((id) => {
    const p = points[id];
    return { id, label: grammarLabel(id), asked: p.asked, right: p.right, pct: Math.round((p.right / p.asked) * 100), learned: Boolean(p.ok), lastAt: p.lastAt || '' };
  });
  const label = TOPIC_LABEL[key];
  const sheets = label ? (Array.isArray(assignments) ? assignments : []).filter((a) => {
    const meta = a?.worksheetDoc?.meta || {};
    return meta.goals?.g_topic === label || (a?.origin?.kind === 'lesson-errors' || a?.origin === 'lesson-errors') && String(meta.subtitle || '').includes(label);
  }).map((a) => ({ id: a.id, title: a.title || a.worksheetDoc?.meta?.title || 'Tööleht', date: day(a.completedAt || a.dueDate || a.createdAt),
    done: a.status === 'done' || Boolean(a.completedAt), score: sheetScore(a) })) : [];
  return { harjuta, sheets };
}

/**
 * every error topic of the shown errors: { key, topic, count, lessons, perLesson: [{ lessonId, date, count, per100 }],
 * trend: { now, before, dir: 'better' | 'worse' | 'same' } | null, forms (typicalForms), coverage } — most errors first;
 * plus `persistent` (the TOP_TOPICS topics in the most lessons that do not fall) and `improved` (falling ones)
 */
export function topicAnalysis(lessons = [], errors = [], { assignments = [], practice = null, keys = null } = {}) {
  const analysed = lessons.filter((l) => l.analysed);
  const byTopic = new Map();
  for (const e of errors) for (const k of e.topics) {
    if (keys && !keys.includes(k)) continue;
    if (!byTopic.has(k)) byTopic.set(k, []);
    byTopic.get(k).push(e);
  }
  const topics = [...byTopic.entries()].map(([key, list]) => {
    const perLesson = analysed.map((l) => {
      const count = list.filter((e) => e.lessonId === l.id).length;
      return { lessonId: l.id, date: l.date, count, per100: l.words ? Math.round((count / l.words) * 1000) / 10 : null };
    });
    return { key, topic: topicLabel(key), count: list.length, lessons: perLesson.filter((p) => p.count).length, perLesson,
      trend: topicTrend(perLesson), forms: typicalForms(list), coverage: topicCoverage(key, { assignments, practice }) };
  }).sort((a, b) => b.count - a.count || b.lessons - a.lessons || a.key.localeCompare(b.key));
  const persistent = topics.filter((t) => t.key !== OTHER && t.lessons >= 2 && t.trend?.dir !== 'better')
    .sort((a, b) => b.lessons - a.lessons || b.count - a.count).slice(0, TOP_TOPICS);
  const improved = topics.filter((t) => t.trend?.dir === 'better');
  return { topics, persistent, improved };
}

// ───────────────────────────────────────────── good sentences

const SUBORDINATE = /\b(et|kui|sest|kuna|kuigi|ehkki|mis|mida|mille|kes|keda|kelle|kus|kuhu|kust|millal|nagu|kuni|enne kui|pärast seda kui)\b/i;
/** the learner's best sentences of each lesson (profile.py `examples`: no error found, known words), newest first */
export function goodSentences(lessons = []) {
  const out = [];
  for (const l of lessons) {
    for (const x of Array.isArray(l.profile?.examples) ? l.profile.examples : []) {
      const text = String(x?.text || '').trim();
      if (!text) continue;
      const n = Number(x.words) || words(text);
      const why = [n >= LONG_SENTENCE ? `pikk lause (${n} sõna)` : '', SUBORDINATE.test(text) ? 'kõrvallausega' : ''].filter(Boolean);
      out.push({ id: `${l.id}:${out.length}`, lessonId: l.id, date: l.date, title: l.title, text, words: n, why,
        startMs: Number.isFinite(Number(x.startMs)) ? Math.round(Number(x.startMs)) : null, audio: l.audio });
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || b.words - a.words);
}

// ───────────────────────────────────────────── „Miks see tase”

// the next level's threshold of a speech measure: the anchor of the level above the score (A2 / B1 / B2 starts)
const SPEECH_ROWS = [
  ['len', 'Lause pikkus (oma laused)', 'sõna'], ['sub', 'Kõrvallausega laused', '%'], ['cas', 'Käändeid kasutab', ''],
  ['ten', 'Ajavorme kasutab', ''], ['err', 'Vigu 100 sõna kohta', ''], ['voc', 'Sõnad üle A1', '%'],
];
const nextIndex = (score) => (score < 2 ? 0 : score < 3 ? 1 : score < 4 ? 2 : -1);
const NEXT_NAME = ['A2', 'B1', 'B2'];

export function speechWhy(speech, keys = null) {
  if (!speech?.lessons) return { level: null, rows: [], note: 'Kõne taseme jaoks pole veel tunde, kus õpilane rääkis piisavalt (≥ 150 sõna).' };
  const i = nextIndex(speech.score);
  const rows = SPEECH_ROWS.filter(([k]) => !keys || keys.includes(k)).map(([k, label, unit]) => {
    const value = speech.per?.[k]?.value;
    const lower = k === 'err';
    const limit = i >= 0 ? SPEECH_ANCHORS[k][i] : null;
    const ok = limit === null || !Number.isFinite(value) ? null : lower ? value <= limit : value >= limit;
    return { key: k, label, value: Number.isFinite(value) ? `${fmt(value)}${unit ? ` ${unit}` : ''}` : '—',
      next: limit === null ? '' : `${NEXT_NAME[i]} ${lower ? '≤' : '≥'} ${fmt(limit)}${unit ? ` ${unit}` : ''}`, ok };
  });
  return { level: speech.text, next: i >= 0 ? NEXT_NAME[i] : null, rows,
    note: `${speech.lessons} tundi · ${speech.words} sõna · viimased 120 päeva, uuem tund kaalub rohkem.` };
}

const WRITING_ROWS = [['lexB1', 'Sõnad B1 ja üle', '%'], ['cas', 'Käändeid kasutab', ''], ['sub', 'Kõrvallausega laused', '%'],
  ['len', 'Lause pikkus', 'sõna'], ['err', 'Vigu 100 sõna kohta', '']];
export function writingWhy(writing) {
  if (!writing?.texts) return { level: null, rows: [], note: `Mõõdetud kirjatöid (≥ ${MIN_TEXT_WORDS} sõna) pole.` };
  // the next level's EVKK median: the first level median above the score (A2 2,5 · B1 3,5 · B2 4,5 · C1 5,5)
  const i = MIDS.findIndex((m) => m > writing.score);
  const name = i >= 0 ? LEVELS[i + 1] : null;
  const rows = WRITING_ROWS.map(([k, label, unit]) => {
    const value = writing.per?.[k]?.value;
    const lower = k === 'err';
    const limit = i >= 0 ? WRITING_ANCHORS[k][i] : null;
    const ok = limit === null || !Number.isFinite(value) ? null : lower ? value <= limit : value >= limit;
    return { key: k, label, value: Number.isFinite(value) ? `${fmt(value)}${unit ? ` ${unit}` : ''}` : '—',
      next: limit === null ? '' : `${name} keskmine ${lower ? '≤' : '≥'} ${fmt(limit)}${unit ? ` ${unit}` : ''}`, ok };
  });
  return { level: writing.level?.text || '', next: name, rows,
    note: `${writing.texts} kirjatööd · ${writing.words} sõna · ${writing.timed} eksamitingimustes (kaalub 3×). Normid: EVKK eksperdikorpuse mediaanid.` };
}

// ───────────────────────────────────────────── written texts

/** every measured text: date, sheet, words, level step, errors per 100 words, the error kinds, the text itself */
export function writingRows(assignments = []) {
  const byId = new Map((Array.isArray(assignments) ? assignments : []).map((a) => [a.id, a]));
  return writingTexts(assignments).map((t) => {
    const a = byId.get(t.assignmentId) || {};
    const score = textScore(t.text);
    const kinds = Object.entries(t.text?.m?.errKinds || {}).filter(([, n]) => Number(n) > 0)
      .map(([k, n]) => ({ key: k, label: WRITING_KIND[k] || k, count: Number(n) })).sort((x, y) => y.count - x.count);
    return { id: `${t.assignmentId}:${t.key}`, date: day(Number.isFinite(t.at) ? new Date(t.at).toISOString() : ''), title: a.title || a.worksheetDoc?.meta?.title || 'Kirjatöö',
      words: t.words, timed: t.timed, step: Number.isFinite(score) ? levelPercent(score)?.text || '' : '', err: Number(t.text?.m?.err ?? NaN),
      kinds, body: typeof a.answers?.[t.key] === 'string' ? a.answers[t.key].trim() : '' };
  }).sort((x, y) => y.date.localeCompare(x.date));
}

// ───────────────────────────────────────────── reading and listening, per sheet and per question

const short = (v, n = 140) => { const s = String(v ?? '').replace(/\s+/g, ' ').trim(); return s.length > n ? `${s.slice(0, n - 1)}…` : s; };
/** one skill's sheets with every question: [{ id, date, title, level, ok, total, pct, questions: [{ n, prompt, answer, given, ok }] }] */
export function receptiveSheets(assignments = [], skill = 'lugemine') {
  const obs = receptiveObservations(assignments).filter((o) => o.skill === skill);
  const ids = new Set(obs.map((o) => o.sheet));
  return (Array.isArray(assignments) ? assignments : []).filter((a) => ids.has(a.id)).map((a) => {
    const doc = a.worksheetDoc;
    const o = obs.find((x) => x.sheet === a.id);
    const tasks = receptiveBlocks(doc.blocks).filter((t) => t.skill === skill).map((t) => t.block);
    const { perBlock, skipped } = scoreDocument({ ...doc, blocks: tasks }, a.answers || {});
    const left = new Set(skipped.map((s) => s.id));
    let n = 0;
    const questions = tasks.filter((b) => !left.has(b.id)).flatMap((b) => {
      const key = blockAnswerKey(doc, b.id)?.items || [];
      const items = perBlock[b.id] || [];
      return items.map((it, i) => {
        n += 1;
        const k = items.length === key.length ? key[i] : null;
        return { n, task: short(b.data?.title || '', 60), prompt: short(k?.prompt || ''), answer: short(k?.answer || ''), given: short(a.answers?.[`${b.id}:${it.key}`] ?? ''), ok: Boolean(it.ok) };
      });
    });
    return { id: a.id, date: o.day, title: a.title || doc.meta?.title || 'Tööleht', level: doc.meta?.level || a.level || '', ok: o.ok, total: o.total,
      pct: Math.round((o.ok / o.total) * 100), questions };
  }).sort((x, y) => y.date.localeCompare(x.date));
}

function receptiveWhy(level, skill) {
  if (level?.score === null || level?.score === undefined) return { level: null, rows: [], note: level?.reasonText || 'Andmeid vähe.' };
  return { level: level.level?.text || '', next: null, rows: [
    { key: 'pct', label: 'Õigeid vastuseid kokku', value: `${level.pct} %`, next: 'lehe tasemel 75 % = see tase', ok: level.pct >= 75 },
    { key: 'sheets', label: `${skill === 'kuulamine' ? 'Kuulamis' : 'Lugemis'}ülesannetega lehti`, value: `${level.sheets} · ${level.items} küsimust`, next: 'kindlaks ≥ 6 lehte', ok: level.points >= 6 },
  ], note: 'Iga lehe tulemus loetakse lehe taseme järgi: 75 % õigeid = lehe tase, iga 10 % üle või alla = ¼ taset. 100 % kergel lehel näitab ainult, et tase on kõrgem.' };
}

// ───────────────────────────────────────────── the whole panel

/**
 * One skill's panel. `data` = what the Keeleprofiil tab read: { assignments, recordings, words, practice };
 * key ∈ DETAIL_SKILLS. → { key, label, why, rows, errors, analysis, good, texts, sheets, harjuta, vocabulary }
 * (only the parts the skill has; the UI shows what is there).
 */
export function skillDetail(key, { assignments = [], recordings = [], words: cards = [], practice = null } = {}, { now = Date.now() } = {}) {
  const at = new Date(toMs(now));
  const base = { key, label: DETAIL_LABEL[key] || key };
  if (key === 'lugemine' || key === 'kuulamine') {
    const today = at.toISOString().slice(0, 10);
    const level = receptiveLevels(receptiveObservations(assignments), { today })[key];
    const sheets = receptiveSheets(assignments, key);
    return { ...base, why: receptiveWhy(level, key), sheets };
  }
  if (key === 'kirjutamine') {
    const writing = writingLevel(assignments, { at });
    // + the sheets (owner 2026-12-16, Profiil PR 2): the free written answers and the mistakes the learner WROTE
    return { ...base, why: writingWhy(writing), texts: writingRows(assignments), free: freeTexts(assignments), sheetErrors: sheetErrorItems(assignments).filter((e) => e.typed) };
  }
  const lessons = lessonsOf(recordings);
  const all = errorItems(lessons);
  const speech = speechLevel(recordings, { at });
  const rows = lessons.filter((l) => l.analysed || l.profile).slice().reverse();
  if (key === 'raakimine') {
    return { ...base, why: speechWhy(speech), rows, errors: all, analysis: topicAnalysis(lessons, all, { assignments, practice }), good: goodSentences(lessons) };
  }
  if (key === 'grammatika') {
    const errors = all.filter((e) => e.topics.some((t) => GRAMMAR_TOPICS.includes(t)));
    const points = cleanGrammar(practice?.grammar).points;
    const harjuta = Object.entries(points).filter(([, p]) => p.asked).map(([id, p]) => ({ id, label: grammarLabel(id), asked: p.asked, right: p.right,
      pct: Math.round((p.right / p.asked) * 100), learned: Boolean(p.ok), lastAt: p.lastAt || '' })).sort((a, b) => a.pct - b.pct);
    const grammarRows = rows.map((l) => ({ ...l, count: errors.filter((e) => e.lessonId === l.id).length }));
    const why = speechWhy(speech, ['sub', 'cas', 'ten', 'err']);
    return { ...base, why: { ...why, level: null, note: `Grammatika taset eraldi ei arvutata: need arvud on kõne taseme osad. ${why.note}` }, rows: grammarRows, errors,
      analysis: topicAnalysis(lessons, errors, { assignments, practice, keys: GRAMMAR_TOPICS }), harjuta, sheetErrors: sheetErrorItems(assignments) };
  }
  // sõnavara
  const errors = all.filter((e) => e.topics.some((t) => VOCAB_TOPICS.includes(t)));
  const list = Array.isArray(cards) ? cards : [];
  const why = speechWhy(speech, ['voc']);
  const vocabulary = { cards: list.length, forgotten: list.filter((w) => (w?.box || 0) === 0 && (w?.reviews || 0) > 0).length,
    learned: list.filter((w) => (w?.box || 0) >= 4).length };
  const vocRows = rows.map((l) => ({ ...l, count: errors.filter((e) => e.lessonId === l.id).length }));
  return { ...base, why: { ...why, level: null, note: `Sõnavara taset eraldi ei arvutata. ${why.note}` }, rows: vocRows, errors,
    analysis: topicAnalysis(lessons, errors, { assignments, practice, keys: VOCAB_TOPICS }), vocabulary };
}
