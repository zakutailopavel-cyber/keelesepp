'use strict';
// The learner's errors of one lesson, step by step — the part of the night analysis between the transcript and the
// summary (index.js analyzeNext), apart so that a re-analysis of chosen lessons (reanalyze.js) runs exactly the same
// code. No Firestore, no Ollama here: the model calls and the database reads come in as functions.
//   1. the teacher's recasts (analysis.js teacherRecasts), each must hold in GEC (recastHolds);
//   2. every other Estonian sentence of the learner through GEC (judgeCorrection), minus the teachers' „Pole viga” pairs;
//   3. noise filter + accepted variants (gecNoise.js);  4. level gate (asrGate.js);  5. audio cross-check (optional);
//   6. GEC guard (gecGuard.js, profile.py);  7. second look by a general model in batches (analysis.js reviewPrompt).
// Returns { errors, noise, gate, audio, guard, review, checked } — the fields index.js writes into `analysis`.
const { teacherRecasts, recastHolds, isDismissed, learnerSentences, judgeCorrection, wordLevel, reviewPrompt, reviewBatches, parseReview, applyReview } = require('./analysis');
const { gecNoise } = require('./gecNoise');
const { asrGate } = require('./asrGate');
const { readMatcher } = require('./readAloud');

/**
 * @param {object} o
 * @param {Array} o.transcript   the lesson's joined transcript (teacher corrections applied)
 * @param {string} [o.lang]      the lesson language ('et')
 * @param {object} [o.forms]     the EKI level forms (loadDidactics().forms) or null
 * @param {string[]} [o.sources] the lesson's worksheet texts (lessonSources): read-aloud sentences are not judged
 * @param {string} [o.level]     the student card's level, for asrGate
 * @param {Set} [o.dismissed]    the teachers' „Pole viga” pairs (dismissedPairs)
 * @param {Function} [o.gec]     (text) → the GEC model's answer; null = no GEC model (only recasts)
 * @param {Function} [o.review]  (prompt, attempt) → the review model's raw answer; null = no second look
 * @param {string} [o.reviewModel]
 * @param {Function} [o.guard]   (errors) → gecGuard's { errors, guard }; null = skipped
 * @param {Function} [o.audio]   (errors) → audioCheckWork's { errors, stats } or null; null = skipped
 * @param {Function} [o.step]    (detail) → shown as the worker's state (await-ed)
 * @param {Function} [o.tick]    called after each model answer (the worker's watchdog)
 */
async function lessonErrors({ transcript = [], lang = 'et', forms = null, sources = [], level = '', dismissed = new Set(), gec = null, review = null, reviewModel = '', guard = null, audio = null, step = async () => {}, tick = () => {} } = {}) {
  // the teacher's recasts first (the most reliable errors); their sentences are not sent to the GEC model
  let recasts = teacherRecasts(transcript, lang, forms);
  // a recast holds only when GEC keeps the teacher's changed words (analysis.js recastHolds, 18.12.2026)
  const recastDropped = [];
  if (gec) {
    const held = [];
    for (const e of recasts) {
      const out = String(await Promise.resolve().then(() => gec(e.corrected)).catch(() => '') || '').trim();
      if (recastHolds(e, out)) held.push(e); else recastDropped.push({ said: e.said, corrected: e.corrected, source: 'teacher', why: `õpetaja „parandus” ei pea GEC-is: ${out}`.slice(0, 200) });
    }
    recasts = held;
  }
  const recast = new Set(recasts.map((e) => e.said));
  const errors = recasts.filter((e) => !isDismissed(dismissed, e.said, e.corrected));
  const sentences = learnerSentences(transcript, lang, forms, { isRead: readMatcher(sources) }).filter((s) => !recast.has(s.text));
  if (gec) {
    for (const [i, s] of sentences.entries()) {
      if (i % 8 === 0) await step(`vead ${i}/${sentences.length}`);
      const corrected = String(await gec(s.text) || '').trim();
      const judged = judgeCorrection(s.text, corrected);
      if (judged && !isDismissed(dismissed, s.text, corrected)) errors.push({ startMs: s.startMs, said: s.text, corrected, kind: judged.kind, ...(s.unsure ? { unsure: true } : {}) });
      tick();
    }
  }
  // noise filter (owner 2026-12-11) and accepted variants (22.12.2026), gecNoise.js: a „correction” that is another
  // sentence, or of Estonian that was already right, is not the learner's error and is not counted anywhere
  const cleaned = gecNoise(errors, { known: forms ? (w) => Boolean(wordLevel(w, forms)) : null });
  let list = cleaned.errors;
  const noise = { ...cleaned.noise, dropped: [...recastDropped, ...cleaned.noise.dropped] };
  // level gate (2026-12-18, asrGate.js): a weak learner's error counts only when both ASR readings agree
  const gated = lang === 'et' ? asrGate(list, transcript, { level }) : null;
  if (gated) list = gated.errors;
  // audio cross-check (2026-12-20, audioCheck.js), only where the worker has the audio
  const heard = gated && audio ? await audio(list) : null;
  if (heard) list = heard.errors;
  // GEC guard (2026-12-10): corrections that teach something wrong out, doubtful ones „kontrolli”, worksheet words kept
  let guardStats = null;
  if (gec && guard) {
    await step('vigade kontroll');
    const guarded = await guard(list);
    list = guarded.errors;
    guardStats = guarded.guard;
  }
  // second look: recogniser garbage out, doubtful corrections „kontrolli” (owner 2026-12-03); in batches since 22.12.2026
  // (one long list came back unusable in two of three lessons); a batch that answers nothing usable is asked once more
  let reviewStats = null;
  const toReview = list.filter((e) => e.source !== 'teacher');
  if (review && toReview.length) {
    await step('teine pilk');
    try {
      const verdicts = new Map();
      let offset = 0;
      for (const batch of reviewBatches(toReview)) {
        const prompt = reviewPrompt(batch);
        let got = parseReview(await review(prompt, 0), batch.length);
        if (got.size < batch.length / 2) { const again = parseReview(await Promise.resolve().then(() => review(prompt, 1)).catch(() => ''), batch.length); if (again.size > got.size) got = again; }
        for (const [n, v] of got) verdicts.set(offset + n, v);
        offset += batch.length;
      }
      const applied = applyReview(list, toReview, verdicts);
      list = applied.errors;
      reviewStats = { model: reviewModel, checked: toReview.length, answered: verdicts.size, dropped: applied.dropped, doubtful: applied.doubtful };
    } catch (err) { reviewStats = { model: reviewModel, error: String(err.message || err).slice(0, 200) }; }
    tick();
  }
  return { errors: list, noise, gate: gated ? gated.gate : null, audio: heard ? heard.stats : null, guard: guardStats, review: reviewStats, checked: (gec ? sentences.length : 0) + recast.size };
}

module.exports = { lessonErrors };
