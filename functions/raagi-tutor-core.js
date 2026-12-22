"use strict";
// „KeeleSepp · Räägi” — the CLOUD tutor turn (docs/RAAGI_APP.md „Pilve liides”). NOT exported from index.js / main.js
// and not deployed: owner 2026-12-22 „no cloud AI services yet — everything must work, we test on the Mac”. Today the
// app uses the scripted provider (offline) or the school Mac (tools/raagi-worker). This file fixes the contract and the
// cost caps a future Firebase callable `raagiTurn` must keep, so a cloud provider can replace the Mac without changing
// the app. No keys, no paid calls here: providers are injected.
//
// Request  { sessionId, studentId, format: 'kone'|'vestlus', step, attempt, text?, audioSeconds? }
// Response { judgement, reply: { et, ru }, advance, together?, replyAudioUrl?, usage: { turns, seconds, eur }, capped? }
// Caps (checked in one transaction BEFORE any paid call; usage counted with the estimate, corrected after):
//   per learner per day: turns, audio seconds, euros;  per learner per month: euros;  whole school per day: euros.

const DEFAULT_LIMITS = Object.freeze({
  userTurnsPerDay: 120,
  userSecondsPerDay: 20 * 60,
  userEurPerDay: 0.5,
  userEurPerMonth: 5,
  schoolEurPerDay: 10,
});

// what one turn may cost at most, from the provider's rates (filled in after the cost study; 0 for local providers)
function estimateTurnEur({ audioSeconds = 0, inTokens = 0, outTokens = 0, ttsChars = 0 } = {}, rates = {}) {
  const r = { sttPerMin: 0, llmInPerMTok: 0, llmOutPerMTok: 0, ttsPerMChars: 0, ...rates };
  const eur = (audioSeconds / 60) * r.sttPerMin + (inTokens / 1e6) * r.llmInPerMTok + (outTokens / 1e6) * r.llmOutPerMTok + (ttsChars / 1e6) * r.ttsPerMChars;
  return Math.round(eur * 1e6) / 1e6;
}

const dayKey = (now) => new Date(now + 2 * 3600000).toISOString().slice(0, 10); // Tallinn (EET) day
const monthKey = (now) => dayKey(now).slice(0, 7);

// usage docs: raagiUsage/{uid}_{YYYY-MM-DD}, raagiUsage/{uid}_{YYYY-MM}, raagiUsage/_school_{YYYY-MM-DD} → the cap that
// would be broken by this turn, or '' when it may run
function capReason({ userDay = {}, userMonth = {}, schoolDay = {} }, turn = {}, limits = DEFAULT_LIMITS) {
  const l = { ...DEFAULT_LIMITS, ...limits };
  const eur = Number(turn.eur) || 0;
  const seconds = Number(turn.audioSeconds) || 0;
  if ((userDay.turns || 0) + 1 > l.userTurnsPerDay) return 'user-turns-day';
  if ((userDay.seconds || 0) + seconds > l.userSecondsPerDay) return 'user-seconds-day';
  if ((userDay.eur || 0) + eur > l.userEurPerDay) return 'user-eur-day';
  if ((userMonth.eur || 0) + eur > l.userEurPerMonth) return 'user-eur-month';
  if ((schoolDay.eur || 0) + eur > l.schoolEurPerDay) return 'school-eur-day';
  return '';
}

function validateRequest(data = {}) {
  const d = data && typeof data === 'object' ? data : {};
  const id = /^[A-Za-z0-9_-]{1,128}$/;
  if (!id.test(String(d.studentId || ''))) return 'studentId';
  if (!new RegExp(`^${d.studentId}_[0-9]{13}$`).test(String(d.sessionId || ''))) return 'sessionId';
  if (!['kone', 'vestlus'].includes(d.format)) return 'format';
  if (!/^[a-z0-9]{1,20}$/.test(String(d.step || ''))) return 'step';
  if (!Number.isInteger(d.attempt) || d.attempt < 0 || d.attempt > 3) return 'attempt';
  if (d.text !== undefined && (typeof d.text !== 'string' || d.text.length > 300)) return 'text';
  if (d.audioSeconds !== undefined && !(Number(d.audioSeconds) >= 0 && Number(d.audioSeconds) <= 30)) return 'audioSeconds';
  if (!d.text && !d.audioSeconds) return 'empty';
  return '';
}

/**
 * The callable's body. Everything outside is injected:
 *   auth          { uid } of the caller (null = refused)
 *   isPilotLearner(uid, studentId) → bool   (users/students + raagiPilot, the same as firestore.rules raagiLearner)
 *   usage         { read(keys) → { userDay, userMonth, schoolDay }, add(keys, delta) }  (one transaction in the real one)
 *   provider      { id, rates, estimate(request) → { audioSeconds, inTokens, outTokens, ttsChars }, turn(request) → {...} }
 */
async function handleTurn({ auth, data, isPilotLearner, usage, provider, limits = DEFAULT_LIMITS, now = Date.now() }) {
  if (!auth?.uid) return { error: 'unauthenticated' };
  const bad = validateRequest(data);
  if (bad) return { error: `invalid-argument:${bad}` };
  if (!(await isPilotLearner(auth.uid, data.studentId))) return { error: 'permission-denied' };
  const keys = { userDay: `${auth.uid}_${dayKey(now)}`, userMonth: `${auth.uid}_${monthKey(now)}`, schoolDay: `_school_${dayKey(now)}` };
  const estimate = provider.estimate(data);
  const eur = estimateTurnEur(estimate, provider.rates);
  const current = await usage.read(keys);
  const capped = capReason(current, { eur, audioSeconds: estimate.audioSeconds }, limits);
  if (capped) return { capped, usage: current.userDay || {} };
  await usage.add(keys, { turns: 1, seconds: Number(estimate.audioSeconds) || 0, eur });
  const out = await provider.turn(data);
  return { ...out, provider: provider.id, usage: { turns: (current.userDay?.turns || 0) + 1, seconds: (current.userDay?.seconds || 0) + (estimate.audioSeconds || 0), eur: (current.userDay?.eur || 0) + eur } };
}

module.exports = { DEFAULT_LIMITS, estimateTurnEur, capReason, validateRequest, handleTurn, dayKey, monthKey };
