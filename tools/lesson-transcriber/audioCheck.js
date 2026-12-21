'use strict';
// Audio cross-check („heli kontroll”, owner 2026-12-20, README „Audio cross-check”). A benchmark of the learner's
// flagged errors showed that many of them are Whisper mishearings, and Whisper's own word confidence does not tell them
// apart (0.76–1.0 on misheard words). A second, independent Estonian recogniser — TalTechNLP/xls-r-300m-et (wav2vec2
// CTC, CC-BY-4.0), run by audio_check.py — listens to the learner's own audio around each flagged error at night:
//   kinnitatud — (1) it hears the words the error is about (difflib ratio ≥ minHeard, 0.8) and (2) the CTC score of the
//                sentence as Whisper wrote it is clearly better than the corrected sentence (by ≥ minMargin nats);
//   kontrolli  — otherwise: the error is kept for the teacher with unsure: true (not counted, not in homework, Harjuta,
//                the pet or the profile), the reason in asrGate.
// An error asrGate.js marked „kontrolli” that the audio confirms is returned to counted (asrGateWas keeps the old
// reason). Only the learner's own (GEC) errors are checked: not the teacher's recasts, not lines the teacher corrected
// in the CRM, not errors already unsure for another reason. Nothing is ever dropped.
// Switched by AUDIO_CHECK=on|off (default off). Python, torch or the model missing → logged once, the errors stay as
// they were. The model is loaded once and kept while lessons are analysed (idle timeout), never during the day.
const { spawn } = require('node:child_process');
const path = require('node:path');
const readline = require('node:readline');
const { sentenceOf, changedWords } = require('./asrGate');

const SCRIPT = path.join(__dirname, 'audio_check.py');
const MODEL_NAME = 'TalTechNLP/xls-r-300m-et';
const DEFAULTS = { minHeard: 0.8, minMargin: 2, padMs: 250, minMs: 400, maxMs: 15000 };

const plain = (w) => String(w || '').toLocaleLowerCase('et').replace(/[^\p{L}\p{N}-]+/gu, '');

/** the error may be checked: the learner's own error with a sentence, counted or marked only by asrGate */
function checkable(e) {
  if (!e || !e.said || !e.corrected || e.source === 'teacher') return false;
  if (e.unsure === true && !e.asrGate) return false;
  if (e.unsure === true && /^heli:/.test(e.asrGate)) return false;
  return true;
}

/** the words of `said` the error is about (asrGate.js changedWords: changed, moved, or all when only one was added) */
function errorWords(said, corrected) {
  const words = String(said || '').split(' ');
  return changedWords(said, corrected).map((i) => plain(words[i])).filter(Boolean);
}

/**
 * The parts' audio files on the joined transcript's time line (analysis.js joinedTranscript shifts each part by its
 * startedAt): [{ path, track, startMs, durationMs }]. Parts whose audio was deleted are left out.
 */
function lessonFiles(parts = []) {
  const t0 = Date.parse(parts[0]?.startedAt || '') || 0;
  return parts.flatMap((part) => {
    if (!part || part.audioDeletedAt) return [];
    const shift = Math.max(0, (Date.parse(part.startedAt || '') || t0) - t0);
    return (Array.isArray(part.segments) ? part.segments : []).filter((s) => s && s.path && s.durationMs > 0)
      .map((s) => ({ path: s.path, track: s.track || '', startMs: (s.startMs || 0) + shift, durationMs: s.durationMs }));
  });
}

/** the learner's file (`student`, else the classroom `room`) that holds [from, to) whole */
function fileFor(files, from, to) {
  for (const track of ['student', 'room']) {
    const f = files.find((s) => s.track === track && from >= s.startMs && to <= s.startMs + s.durationMs);
    if (f) return f;
  }
  return null;
}

/**
 * What to cut: for each checkable error, its sentence's time (word times when the line has them, else the whole line),
 * padded, inside one learner file. → { pieces: [{ index, id, path, fromSec, toSec, said, corrected, words }], skipped }
 * `index` is the error's place in `errors`; skipped counts the errors that could not be placed.
 */
function planAudioCheck(errors = [], transcript = [], parts = [], opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  const files = lessonFiles(parts);
  const pieces = []; const skipped = {};
  const skip = (why) => { skipped[why] = (skipped[why] || 0) + 1; };
  (Array.isArray(errors) ? errors : []).forEach((e, index) => {
    if (!checkable(e)) return;
    const found = sentenceOf(transcript, e);
    if (!found) return skip('lauset ei leitud');
    if (found.line.corrected === true) return;
    const { line } = found;
    const n = String(line.text).split(' ').length;
    const w = Array.isArray(line.wordMs) && line.wordMs.length === 2 * n && line.wordMs.every(Number.isFinite) ? line.wordMs : null;
    let from = w ? line.startMs + w[2 * found.from] : line.startMs;
    let to = w ? line.startMs + w[2 * found.to - 1] : line.endMs;
    if (!(to > from)) return skip('aeg puudub');
    from = Math.max(0, from - o.padMs); to += o.padMs;
    if (to - from < o.minMs) return skip('liiga lühike');
    if (to - from > o.maxMs) return skip('liiga pikk');
    const file = fileFor(files, from, to);
    if (!file) return skip('helifail puudub');
    const words = errorWords(e.said, e.corrected);
    if (!words.length) return skip('sõnu pole');
    pieces.push({ index, id: `e${index}`, path: file.path, fromSec: (from - file.startMs) / 1000, toSec: (to - file.startMs) / 1000, said: e.said, corrected: e.corrected, words });
  });
  return { pieces, skipped };
}

/** one result of audio_check.py → { heard, scoreAsr, scoreFix, margin, verdict, why } or null (no usable answer) */
function audioVerdict(res, opts = {}) {
  const o = { ...DEFAULTS, ...opts };
  if (!res || res.error || !Number.isFinite(res.nllSaid) || !Number.isFinite(res.nllFix)) return null;
  const ratios = (Array.isArray(res.heard) ? res.heard : []).filter(Number.isFinite);
  const heard = ratios.length ? Math.min(...ratios) : 0;
  const scoreAsr = -res.nllSaid; const scoreFix = -res.nllFix;
  const margin = scoreAsr - scoreFix;
  const hears = heard >= o.minHeard; const fits = margin >= o.minMargin;
  const verdict = hears && fits ? 'kinnitatud' : 'kontrolli';
  const why = verdict === 'kinnitatud' ? '' : !hears ? 'teine tuvastaja ei kuule vea sõnu' : 'parandus sobib heliga sama hästi';
  const r1 = (x) => Math.round(x * 10) / 10;
  return { heard: Math.round(heard * 100) / 100, scoreAsr: r1(scoreAsr), scoreFix: r1(scoreFix), margin: r1(margin), verdict, ...(why ? { why } : {}), ...(typeof res.hyp === 'string' ? { text: res.hyp.slice(0, 200) } : {}) };
}

/**
 * The verdicts onto the errors (a new list, same order, nothing dropped) + the lesson's numbers for analysis.audioCheck.
 * results: audio_check.py answers keyed by piece id.
 */
function applyAudioCheck(errors = [], pieces = [], results = [], opts = {}) {
  const byId = new Map((Array.isArray(results) ? results : []).filter((r) => r && r.id).map((r) => [r.id, r]));
  const byIndex = new Map(pieces.map((p) => [p.index, p]));
  const stats = { checked: 0, confirmed: 0, doubted: 0, restored: 0, failed: 0 };
  const out = (Array.isArray(errors) ? errors : []).map((e, i) => {
    const piece = byIndex.get(i);
    if (!piece) return e;
    const check = audioVerdict(byId.get(piece.id), opts);
    if (!check) { stats.failed += 1; return e; }
    stats.checked += 1;
    const audioCheck = { ...check, model: MODEL_NAME };
    if (check.verdict === 'kinnitatud') {
      stats.confirmed += 1;
      if (e.unsure === true && e.asrGate) {
        stats.restored += 1;
        const { unsure, asrGate, ...rest } = e;
        return { ...rest, asrGateWas: asrGate, audioCheck };
      }
      return { ...e, audioCheck };
    }
    stats.doubted += 1;
    if (e.unsure === true) return { ...e, audioCheck };
    return { ...e, unsure: true, asrGate: `heli: ${check.why}`, audioCheck };
  });
  return { errors: out, stats };
}

/**
 * The long-lived audio_check.py (--serve): started on the first batch, the model loaded once, stopped after `idleMs`
 * without work (the night's lessons come minutes apart, so it stays up for the night and is gone in the day).
 * check(items) → results; Python, torch or the model missing → `available` false, one log line, check() → null.
 */
function createAudioChecker({ python = 'python3', script = SCRIPT, env = process.env, idleMs = 20 * 60 * 1000, timeoutMs = 10 * 60 * 1000, retryMs = 6 * 60 * 60 * 1000, log = () => {}, spawnFn = spawn, now = Date.now } = {}) {
  let child = null; let lines = null; let waiting = []; let idle = null; let starting = null;
  let broken = ''; let brokenAt = 0; let warned = false;
  const queue = [];
  const nextLine = () => new Promise((resolve, reject) => {
    if (queue.length) return resolve(queue.shift());
    waiting.push({ resolve, reject });
  });
  const stop = () => {
    clearTimeout(idle); idle = null;
    if (child) { const c = child; child = null; try { c.stdin.end(); } catch {} setTimeout(() => { try { c.kill('SIGKILL'); } catch {} }, 5000).unref?.(); }
    if (lines) { lines.close(); lines = null; }
    for (const w of waiting) w.reject(new Error('audio_check.py stopped'));
    waiting = []; queue.length = 0; starting = null;
  };
  // the first reason wins; logged once per process; tried again after retryMs (a model installed later, a passing error)
  const fail = (why) => {
    if (!broken) { broken = why || 'unknown'; brokenAt = now(); }
    if (!warned) { warned = true; log('audio check off:', broken); }
    stop();
  };
  const withTimeout = (p, ms, what) => Promise.race([p, new Promise((_, reject) => { const t = setTimeout(() => reject(new Error(`${what} timeout ${Math.round(ms / 1000)} s`)), ms); t.unref?.(); })]);
  async function start() {
    let stderr = '';
    const c = spawnFn(python, [script, '--serve'], { stdio: ['pipe', 'pipe', 'pipe'], env });
    child = c;
    c.on('error', (err) => { if (child === c) fail(`python: ${err.message}`); });
    c.stderr?.on('data', (d) => { stderr = (stderr + d).slice(-2000); });
    c.on('close', (code) => {
      if (child !== c) return;
      const last = stderr.trim().split('\n').slice(-1)[0] || '';
      fail(`audio_check.py exit ${code}${last ? `: ${last}` : ''}`.slice(0, 300));
    });
    c.stdin.on('error', () => {});
    lines = readline.createInterface({ input: c.stdout });
    lines.on('line', (l) => {
      let msg; try { msg = JSON.parse(l); } catch { return; }
      const w = waiting.shift();
      if (w) w.resolve(msg); else queue.push(msg);
    });
    const hello = await withTimeout(nextLine(), 3 * 60 * 1000, 'model load');
    if (!hello || hello.ready !== true) throw new Error(String(hello?.error || 'not ready').slice(0, 300));
    log('audio check ready', hello.model || '', `${hello.loadSec ?? '?'} s`);
  }
  async function check(items = []) {
    if (broken && now() - brokenAt < retryMs) return null;
    broken = '';
    if (!items.length) return [];
    clearTimeout(idle);
    try {
      if (!child) { starting = starting || start(); await starting; }
      else if (starting) await starting;
      child.stdin.write(`${JSON.stringify({ items })}\n`);
      const answer = await withTimeout(nextLine(), timeoutMs, 'audio check');
      return Array.isArray(answer?.results) ? answer.results : null;
    } catch (err) {
      fail(String(err && err.message || err).slice(0, 300));
      return null;
    } finally {
      if (child) { idle = setTimeout(stop, idleMs); idle.unref?.(); }
    }
  }
  // false while switched off after a failure (until retryMs has passed): the caller need not cut any audio
  const canTry = () => !broken || now() - brokenAt >= retryMs;
  return { check, stop, canTry, get available() { return !broken; }, get reason() { return broken; }, get running() { return Boolean(child); } };
}

module.exports = { SCRIPT, MODEL_NAME, DEFAULTS, checkable, errorWords, lessonFiles, planAudioCheck, audioVerdict, applyAudioCheck, createAudioChecker };
