// „Tunni analüüs” (owner OK 2026-12-09 on docs/review/tunnianaluus-mockup-2026-12.html): the top of the lesson analysis
// window — one plain sentence, five criteria as traffic lights, „Korda järgmiseks tunniks” from the error topics, and
// the lesson among the learner's last lessons („Kokkuvõttes”). Pure: no Firestore, no React, nothing is written.
// Every number comes from the function that already owns it: lessonTrend.js (the lesson's row), lessonVerdict.js
// (bands, tone, the next step), afterLesson.js focusTopics (the Mac's error topics, „Pole viga” already applied).
// The worksheet and goal tiles read the lesson's sheets (worksheetAssignments of the course lesson) when the caller
// has them; without them the tile is grey („andmeid pole”), never red.
import { OSKAN_PCT } from '../learner/goalMastery.js';
import { goalEntries } from '../worksheet-studio/engine/goals.js';
import { focusTopics } from './afterLesson.js';
import { lessonTrend } from './lessonTrend.js';
import { LESSON_NEXT, PLAIN_GOOD, PLAIN_WEAK, lessonVerdict, plainVerdict } from './lessonVerdict.js';

export const LIGHT = Object.freeze({ green: 'green', yellow: 'yellow', red: 'red', gray: 'gray' });
// new words in the learner's speech (first time in his recordings): an owner-approved proposal of the mockup
export const NEW_WORDS_GREEN = 10;
export const NEW_WORDS_YELLOW = 5;
// the lesson's sheet: as the lesson tag of „Kokkuvõte” (studentSummary.js SHEET_GOOD / SHEET_WEAK)
export const SHEET_GREEN = 75;
export const SHEET_YELLOW = 50;
// a lesson goal on the sheet counts as reached from this share of right answers (one sheet: the one rule's
// percentage, learner/goalMastery.js OSKAN_PCT)
export const GOAL_REACHED = OSKAN_PCT;
export const REPEAT_MAX = 3;
export const HISTORY_MAX = 3;

export const TONE_LABEL = { good: 'Hea tund', watch: 'Üks asi vajab tähelepanu', alarm: 'Vajab tähelepanu', none: 'Liiga vähe kõnet' };
// the same tag a recorded lesson gets in „Kokkuvõte” (studentSummary.js lessonTag)
export const toneTag = (tone) => (tone === 'good' ? 'hästi' : tone === 'watch' || tone === 'alarm' ? 'kordame' : null);

const num = (n) => String(n).replace('.', ',');
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const firstName = (name) => clean(name).split(' ')[0] || '';
// the Mac's topic names carry an example in brackets or after a colon: the name only
export const topicName = (topic) => clean(String(topic || '').split('(')[0].split(':')[0]);
const bandLight = (band) => (!band ? LIGHT.gray : band.key === 'great' || band.key === 'good' ? LIGHT.green : band.key === 'ok' ? LIGHT.yellow : LIGHT.red);
const arrow = (c) => (c?.change === 'better' ? ' ▲' : c?.change === 'worse' ? ' ▼' : '');
const usualText = (c) => (c?.usual === null || c?.usual === undefined ? '' : `tavaliselt ${num(c.usual)}${c.unit}${arrow(c)}`);
const pctOf = (score) => (Number.isFinite(score?.pct) ? score.pct : score?.total ? Math.round((Number(score.correct) / Number(score.total)) * 100) : null);
const shortDay = (value) => {
  const t = typeof value?.toMillis === 'function' ? value.toMillis() : Date.parse(value || '');
  if (!t) return '';
  const d = new Date(t);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const COUNT_WORD = ['', 'ühe', 'kahe', 'kolme'];

// ---------------------------------------------------------------- the five criteria

function speechLight(verdict, row) {
  const share = verdict.criteria.find((c) => c.key === 'share');
  const utter = verdict.criteria.find((c) => c.key === 'utterance');
  if (!share || share.value === null) return { key: 'speech', label: 'Õpilase kõne', light: LIGHT.gray, value: '—', word: 'Andmeid pole', detail: '' };
  return {
    key: 'speech', label: 'Õpilase kõne', light: bandLight(share.band), value: `${num(share.value)} %`, word: share.band.label,
    detail: [usualText(share), utter?.value ? `lausung ${num(utter.value)} sõna` : '', `${row.questions || 0} küsimust`].filter(Boolean).join(' · '),
  };
}

function errorsLight(verdict, row, topics) {
  const per100 = verdict.criteria.find((c) => c.key === 'per100');
  if (row.errors === null || row.errors === undefined) return { key: 'errors', label: 'Vead', light: LIGHT.gray, value: '—', word: 'Ei analüüsitud', detail: 'AI analüüs puudub' };
  const repeating = topics.filter((t) => t.count >= 2);
  let light = per100?.band ? bandLight(per100.band) : LIGHT.gray;
  // a topic that comes back in the same lesson needs attention even when there are few errors
  if (light === LIGHT.green && repeating.length) light = LIGHT.yellow;
  const word = repeating.length === 1 && light === LIGHT.yellow ? 'Üks teema kordub'
    : repeating.length > 1 && light === LIGHT.yellow ? `${repeating.length} teemat korduvad`
      : light === LIGHT.green ? 'Vähe vigu' : per100?.band?.label || 'Andmeid pole';
  return {
    key: 'errors', label: 'Vead', light, value: String(row.errors), word,
    detail: [per100?.value !== null && per100?.value !== undefined ? `${num(per100.value)} / 100 sõna${per100.usual !== null ? ` (${usualText(per100)})` : ''}` : '', repeating[0] ? `${repeating[0].count}× ${topicName(repeating[0].topic)}` : ''].filter(Boolean).join(' · '),
  };
}

function newWordsLight(row, name) {
  if (row.newWords === null || row.newWords === undefined) return { key: 'words', label: 'Uued sõnad', light: LIGHT.gray, value: '—', word: 'Võrdlust pole', detail: 'esimene salvestatud tund' };
  const n = row.newWords;
  const light = n >= NEW_WORDS_GREEN ? LIGHT.green : n >= NEW_WORDS_YELLOW ? LIGHT.yellow : LIGHT.red;
  return { key: 'words', label: 'Uued sõnad', light, value: String(n), word: light === LIGHT.green ? 'Hea' : light === LIGHT.yellow ? 'Vähe' : 'Väga vähe', detail: `esimest korda ${name ? `${name} kõnes` : 'õpilase kõnes'}` };
}

// sheets: the lesson's worksheetAssignments (null = not known here)
export function sheetLight(sheets) {
  if (!Array.isArray(sheets)) return { key: 'sheet', label: 'Töölehe ülesanded', light: LIGHT.gray, value: '—', word: 'Andmeid pole', detail: 'tunni lehte siin ei näe' };
  const done = sheets.filter((a) => a?.status === 'done' && pctOf(a.score) !== null);
  if (!done.length) return { key: 'sheet', label: 'Töölehe ülesanded', light: LIGHT.gray, value: '—', word: 'Leht tegemata', detail: sheets.length ? 'leht on antud, aga tegemata' : 'tunni lehte pole antud' };
  const pct = Math.round(done.reduce((n, a) => n + pctOf(a.score), 0) / done.length);
  const light = pct >= SHEET_GREEN ? LIGHT.green : pct >= SHEET_YELLOW ? LIGHT.yellow : LIGHT.red;
  const latest = [...done].sort((a, b) => String(b.completedAt || '').localeCompare(String(a.completedAt || '')))[0];
  const title = clean(latest.lessonTitle || latest.worksheetDoc?.meta?.title || latest.title);
  const right = latest.score?.total ? `${latest.score.correct ?? Math.round((pctOf(latest.score) / 100) * latest.score.total)} / ${latest.score.total} õigesti` : '';
  return {
    key: 'sheet', label: 'Töölehe ülesanded', light, value: `${pct} %`, word: light === LIGHT.green ? 'Hästi' : light === LIGHT.yellow ? 'Rahuldav' : 'Kordame',
    detail: [title ? `„${title}”` : '', shortDay(latest.completedAt) ? `tehtud ${shortDay(latest.completedAt)}` : '', right].filter(Boolean).join(' · '),
  };
}

// the lesson goals of its sheets (meta.goals) with the result per goal (score.perGoal)
export function goalLightOf(sheets) {
  const gray = (word, detail) => ({ key: 'goal', label: 'Tunni eesmärk', light: LIGHT.gray, value: '—', word, detail, goals: [] });
  if (!Array.isArray(sheets)) return gray('Andmeid pole', 'tunni lehte siin ei näe');
  const goals = new Map();
  for (const a of sheets) {
    if (a?.status !== 'done') continue;
    const perGoal = a.score?.perGoal || {};
    for (const [id, label] of goalEntries(a.worksheetDoc?.meta?.goals)) {
      const text = clean(label);
      const result = perGoal[id];
      if (!text || !result?.total) continue;
      const g = goals.get(text) || { label: text, ok: 0, total: 0 };
      g.ok += Number(result.ok) || 0; g.total += Number(result.total) || 0;
      goals.set(text, g);
    }
  }
  const list = [...goals.values()].map((g) => ({ ...g, reached: (g.ok / g.total) * 100 >= GOAL_REACHED }));
  if (!list.length) return gray('Andmeid pole', 'lehel pole eesmärkidega ülesandeid');
  const reached = list.filter((g) => g.reached).length;
  const light = reached === list.length ? LIGHT.green : reached ? LIGHT.yellow : LIGHT.red;
  const short = (text) => (text.length > 34 ? `${text.slice(0, 33)}…` : text);
  return {
    key: 'goal', label: 'Tunni eesmärk', light, value: `${reached} / ${list.length}`,
    word: light === LIGHT.green ? 'Täidetud' : light === LIGHT.yellow ? 'Osaliselt' : 'Ei täitunud',
    detail: list.map((g) => `${short(g.label)} ${g.reached ? '✓' : '· harjutan'}`).join(' · '), goals: list,
  };
}

// ---------------------------------------------------------------- the report

/**
 * recording: the lesson (analysis with „Pole viga” applied); history: the learner's recordings (any order, may include
 * this one); sheets: the course lesson's worksheetAssignments or null; name: the learner's name for the sentence.
 */
export function lessonReport({ recording, history = [], sheets = null, name = '' } = {}) {
  if (!recording?.id) return null;
  const rows = lessonTrend(history.some((r) => r?.id === recording.id) ? history : [...history, recording]);
  const at = rows.findIndex((r) => r.id === recording.id);
  if (at === -1) return null;
  const row = rows[at];
  const verdict = lessonVerdict(row, rows.slice(0, at));
  const who = firstName(name || recording.studentName);
  const topics = focusTopics(recording.analysis).slice().sort((a, b) => b.count - a.count);
  const top = topics[0] || null;

  const headline = `${plainVerdict(verdict, who || 'Õpilane')}${top ? ` Veel tuleb harjutada: „${topicName(top.topic)}”.` : ''}`;
  const sheet = sheetLight(sheets);
  const goal = goalLightOf(sheets);
  const lights = verdict.criteria.length
    ? [speechLight(verdict, row), errorsLight(verdict, row, topics), newWordsLight(row, who), sheet, goal]
    : [];

  // the next lesson: the most frequent error topic first (with the learner's own sentences), then the weakest criterion
  let next = verdict.next;
  if (top) {
    const own = Math.min(3, top.count);
    next = [`5 min alguses: „${topicName(top.topic)}” õpilase enda ${COUNT_WORD[own]} lausega.`, verdict.weakest ? LESSON_NEXT[verdict.weakest.key] : ''].filter(Boolean).join(' ');
  }

  const repeat = topics.slice(0, REPEAT_MAX).map((t, i) => {
    const example = Array.isArray(t.examples) ? t.examples.find((x) => x?.said && x?.corrected) : null;
    return { n: i + 1, key: t.key || t.topic, topic: topicName(t.topic), count: t.count, said: example?.said || '', corrected: example?.corrected || '' };
  });

  // „Kokkuvõttes”: this lesson and the recorded lessons before it, tagged as in „Kokkuvõte”
  const recent = rows.slice(Math.max(0, at - (HISTORY_MAX - 1)), at + 1).reverse().map((r) => {
    const before = rows.slice(0, rows.indexOf(r));
    const v = r === row ? verdict : lessonVerdict(r, before);
    const note = v.weakest ? PLAIN_WEAK[v.weakest.key] : v.strongest ? PLAIN_GOOD[v.strongest.key] : '';
    return { id: r.id, date: shortDay(r.date), title: r.title, tag: toneTag(v.tone), note, current: r.id === recording.id };
  });
  // the top error topic over all lessons so far (the same Mac topic key)
  let typical = null;
  if (top?.key) {
    const until = new Set(rows.slice(0, at + 1).map((r) => r.id));
    const total = history.concat(history.some((r) => r?.id === recording.id) ? [] : [recording])
      .filter((r) => until.has(r?.id))
      .reduce((n, r) => n + (focusTopics(r.analysis).find((t) => t.key === top.key)?.count || 0), 0);
    typical = { topic: topicName(top.topic), total, thisLesson: top.count };
  }

  const pctSheet = sheet.light !== LIGHT.gray ? sheet.value : '';
  const evidence = ['Salvestuse põhjal', `${who || 'õpilane'} ${row.words} sõna, ${row.questions || 0} küsimust`, row.errors !== null ? `${row.errors} viga` : '', pctSheet ? `tööleht ${pctSheet}` : ''].filter(Boolean).join(' · ');

  return {
    tone: verdict.tone, toneLabel: TONE_LABEL[verdict.tone], headline, evidence, next, lights, repeat, recent, typical,
    compared: verdict.compared, studentId: recording.studentId || '', verdict,
  };
}
