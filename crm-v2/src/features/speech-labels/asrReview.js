// „Kõnetuvastuse kuldkogum” (/margistus/asr, admin only; docs/LESSON_RECORDING.md „Kõnetuvastuse kohandamine”): a
// person writes what the learner REALLY said for each clip of the recogniser's evaluation set — verbatim, with the
// learner's own errors. The school Mac (tools/lesson-transcriber/asr-eval/review-upload.js) puts the clips and
// `items.json` into Storage `asrReview/{set}/`; this page writes the answers to `asrReview/{set}/answers.json`, and the
// Mac reads them back (review-pull.js → asr_eval.py apply-review). Pure functions only.

export const DEFAULT_SET = 'eval60';
export const LEVEL_ORDER = ['B1', 'A2', 'A1', 'B2', 'C1', '?']; // owner 2026-12-22: B1 and A2 first
const STATUS_ORDER = { unclear: 0, disputed: 1, agreed: 2 };    // where the readers disagree first, inside a level

export const VERDICTS = {
  ok: { text: 'Õige', status: 'human' },
  fixed: { text: 'Parandatud', status: 'human' },
  unclear: { text: 'Ei saa aru', status: 'excluded', why: 'unclear' },
  foreign: { text: 'Pole eesti keel', status: 'excluded', why: 'foreign' },
  noise: { text: 'Müra', status: 'excluded', why: 'noise' },
};

const levelRank = (l) => { const i = LEVEL_ORDER.indexOf(l || '?'); return i < 0 ? LEVEL_ORDER.length : i; };
export const cleanText = (text) => String(text || '').replace(/\s+/g, ' ').trim().slice(0, 2000);

// items.json → the queue: levels B1, A2, A1, B2, …; inside a level the clips where the readers disagree first
export function orderItems(items = []) {
  return (Array.isArray(items) ? items : []).filter((x) => x && typeof x.id === 'string' && typeof x.audio === 'string')
    .map((x, i) => ({ ...x, n: i }))
    .sort((a, b) => levelRank(a.level) - levelRank(b.level)
      || (STATUS_ORDER[a.status] ?? 3) - (STATUS_ORDER[b.status] ?? 3)
      || a.n - b.n);
}

// the first clip without an answer (where to continue), else the end
export function firstOpen(queue, answers = {}) {
  const i = queue.findIndex((x) => !answers[x.id]);
  return i < 0 ? queue.length : i;
}

// one answer; „Õige” with a text the person changed counts as „Parandatud”
export function answerEntry({ item, verdict, text, user, at = new Date().toISOString() }) {
  const v = VERDICTS[verdict];
  if (!item || !v) return null;
  const said = cleanText(text);
  const kind = verdict === 'ok' && said !== cleanText(item.text) ? 'fixed' : verdict;
  if (VERDICTS[kind].status === 'human' && !said) return null;
  return {
    status: VERDICTS[kind].status,
    verdict: kind,
    text: VERDICTS[kind].status === 'human' ? said : '',
    ...(VERDICTS[kind].why ? { why: VERDICTS[kind].why } : {}),
    at,
    by: user?.uid || '',
  };
}

// local copy and Storage copy together: per clip the newer answer wins (a phone without network keeps its answers)
export function mergeAnswers(a = {}, b = {}) {
  const out = { ...(a || {}) };
  for (const [id, x] of Object.entries(b || {})) {
    if (!x) continue;
    if (!out[id] || String(x.at || '') > String(out[id].at || '')) out[id] = x;
  }
  return out;
}

export function answersFile(set, answers, now = new Date().toISOString()) {
  return { v: 1, set, updatedAt: now, answers };
}

export function progress(queue, answers = {}) {
  const done = queue.filter((x) => answers[x.id]).length;
  const by = {};
  for (const x of queue) {
    const a = answers[x.id];
    if (a) by[a.verdict] = (by[a.verdict] || 0) + 1;
  }
  const byLevel = {};
  for (const x of queue) {
    const k = x.level || '?';
    byLevel[k] ||= { done: 0, all: 0 };
    byLevel[k].all += 1;
    if (answers[x.id]) byLevel[k].done += 1;
  }
  return { done, all: queue.length, by, byLevel, minutesLeft: Math.round(queue.filter((x) => !answers[x.id]).reduce((s, x) => s + (Number(x.durMs) || 0), 0) / 60000) };
}
