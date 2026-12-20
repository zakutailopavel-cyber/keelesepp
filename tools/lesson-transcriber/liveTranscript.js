'use strict';
// „Õpilane räägib · otse” (owner 2026-12-20): while a web lesson is being recorded, the teacher's browser also cuts the
// LEARNER's track into short files (~3–8 s, cut on a pause) and uploads them next to the 5-minute files:
//   lessonRecordings/{recordingId}/live-{seq 6 digits}-{startMs}.{webm|m4a|ogg}
// (the existing Storage rule of that folder; no Firestore write from the browser). This module turns each file into a
// line of text with the learner's errors marked, for the teacher's card in the room. The lines go into ONE Storage file
// in the same folder (no Firestore rule needed: firestore.rules is at its compiled-size limit, and the learner may read
// the recording document while it records, so the lines must not go there):
//   lessonRecordings/{recordingId}/live-lines.json = { v: 1, updatedAt, lines: [ { seq, startMs, endMs, text, unsure[],
//     errors[{ from, to, fix, kind, unsure? }], status: 'checking' | 'done' | 'skipped', lagMs, at } ] }  (last 200 lines)
// The folder's Storage rule lets only the recording's teacher and admins read it. `from` / `to` are word indexes in
// `text.split(' ')` ([from, to); from == to = a word is missing there).
// A file is skipped when it is older than `maxLagMs` (live text that comes late is useless); the file is deleted after
// it is done (the 5-minute files stay the archive). I/O is injected, so the whole loop is tested without Firebase.
const { judgeCorrection, looksEstonian } = require('./analysis');
const { gecNoise } = require('./gecNoise');

const LIVE_FILE = /^live-(\d{1,6})-(\d{1,9})\.(webm|m4a|ogg)$/;
const MAX_LAG_MS = 30 * 1000;
const MAX_LESSONS = 3;
const LINES_FILE = 'live-lines.json';
const MAX_LINES = 200;
const CYRILLIC = /[а-яё]/i;

// `live-000012-63500.webm` → { seq: 12, startMs: 63500 }; anything else (the 5-minute files, the clip) → null
function parseChunkName(name) {
  const m = LIVE_FILE.exec(String(name || '').split('/').pop());
  return m ? { seq: Number(m[1]), startMs: Number(m[2]), ext: m[3] } : null;
}
const chunkName = (seq, startMs, ext = 'webm') => `live-${String(seq).padStart(6, '0')}-${Math.max(0, Math.round(startMs))}.${ext}`;

const plainWord = (w) => String(w || '').toLocaleLowerCase('et').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');

// The changed places between what was said and the correction, as word spans of `said`: [{ from, to, fix }]. Words
// are compared without capitals and punctuation; an LCS alignment finds the common words, every gap between them is
// one change (a replaced run, a missing word: from == to, an extra word: fix '').
function wordChanges(said, corrected) {
  const a = String(said || '').split(' ').filter(Boolean);
  const b = String(corrected || '').split(' ').filter(Boolean);
  const pa = a.map(plainWord); const pb = b.map(plainWord);
  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) for (let j = b.length - 1; j >= 0; j -= 1) dp[i][j] = pa[i] === pb[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const out = [];
  let i = 0; let j = 0; let gap = null;
  const close = () => {
    if (!gap) return;
    const fix = b.slice(gap.j, j).join(' ').replace(/[.,!?;:…]+$/, '');
    // only punctuation changed in the gap: not an error
    const saidPlain = a.slice(gap.i, i).map(plainWord).join(' ');
    if (saidPlain !== b.slice(gap.j, j).map(plainWord).join(' ')) out.push({ from: gap.i, to: i, fix });
    gap = null;
  };
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && pa[i] === pb[j]) { close(); i += 1; j += 1; continue; }
    if (!gap) gap = { i, j };
    if (j < b.length && (i >= a.length || dp[i][j + 1] >= dp[i + 1][j])) j += 1; else i += 1;
  }
  close();
  return out;
}

// one span for the whole changed part (common start and end of both kept): a word-order fix or many small changes
// read better as „ma lähen trenni pärast kooli → läksin ma pärast kooli trenni” than as four scattered marks
function wholeChange(said, corrected) {
  const a = String(said || '').split(' ').filter(Boolean);
  const b = String(corrected || '').split(' ').filter(Boolean);
  let start = 0;
  while (start < a.length && start < b.length && plainWord(a[start]) === plainWord(b[start])) start += 1;
  let end = 0;
  while (end < a.length - start && end < b.length - start && plainWord(a[a.length - 1 - end]) === plainWord(b[b.length - 1 - end])) end += 1;
  return { from: start, to: a.length - end, fix: b.slice(start, b.length - end).join(' ') };
}

// the line's sentences with the index of their first word in `text.split(' ')`
function sentencesWithOffsets(text) {
  const out = [];
  let first = 0;
  for (const sentence of String(text || '').split(/(?<=[.!?…])\s+/)) {
    const n = sentence.split(' ').filter(Boolean).length;
    if (n) out.push({ text: sentence.trim(), first, n });
    first += n;
  }
  return out;
}

// The learner's errors in one line: every Estonian sentence of 2+ words goes to the GEC model (`gec(sentence)` →
// corrected text, or '' / throws = not checked); the answer must be a real small correction (judgeCorrection, the
// noise filter gecNoise) to count. A sentence with a word whisper was unsure of keeps its errors as `unsure`.
async function lineErrors(text, { unsure = [], gec, known = null } = {}) {
  const unsureAt = new Set(unsure);
  const errors = [];
  let checked = 0;
  for (const s of sentencesWithOffsets(text)) {
    if (s.n < 2 || CYRILLIC.test(s.text) || !looksEstonian(s.text)) continue;
    let corrected = '';
    try { corrected = String((await gec(s.text)) || '').trim(); } catch { corrected = ''; }
    if (!corrected) continue;
    checked += 1;
    const judged = judgeCorrection(s.text, corrected);
    if (!judged) continue;
    const doubt = [...unsureAt].some((i) => i >= s.first && i < s.first + s.n);
    const kept = gecNoise([{ startMs: 0, said: s.text, corrected, kind: judged.kind, ...(doubt ? { unsure: true } : {}) }], { known }).errors[0];
    if (!kept) continue;
    const changes = wordChanges(s.text, corrected);
    const parts = /sõnajärg/.test(judged.kind) || changes.length > 2 ? [wholeChange(s.text, corrected)] : changes;
    for (const c of parts) {
      errors.push({ from: s.first + c.from, to: s.first + c.to, fix: c.fix.slice(0, 120), kind: judged.kind, ...(kept.unsure ? { unsure: true } : {}) });
    }
  }
  return { errors: errors.slice(0, 20), checked };
}

// whisper's lines of one short file → one text (with the unsure word indexes shifted to it) and its end
function joinLines(lines = [], chunkStartMs = 0) {
  const words = []; const unsure = [];
  let endMs = chunkStartMs;
  for (const l of lines) {
    const w = String(l.text || '').split(' ').filter(Boolean);
    for (const i of l.unsure || []) unsure.push(words.length + i);
    words.push(...w);
    endMs = Math.max(endMs, Number(l.endMs) || 0);
  }
  return { text: words.join(' '), unsure, endMs };
}

// the lines file's list with one line put in (replacing the same seq), sorted, the last `max` kept
function mergeLines(lines = [], line, max = MAX_LINES) {
  const out = (Array.isArray(lines) ? lines : []).filter((l) => l && l.seq !== line.seq);
  out.push(line);
  out.sort((a, b) => a.seq - b.seq);
  return out.slice(-max);
}

// which files to work on: the newest lessons first (at most `maxLessons`), files in the order they were made; a file
// older than `maxLagMs` is skipped (not transcribed), a file already handled (`done`) is left alone
function plan(lessons = [], { now = Date.now(), maxLagMs = MAX_LAG_MS, maxLessons = MAX_LESSONS, done = new Set() } = {}) {
  const work = []; const skip = [];
  const picked = [...lessons].sort((x, y) => String(y.startedAt || '').localeCompare(String(x.startedAt || ''))).slice(0, maxLessons);
  for (const lesson of picked) {
    for (const f of lesson.files || []) {
      const c = parseChunkName(f.name);
      if (!c || done.has(f.name)) continue;
      const item = { recordingId: lesson.id, teacherUid: lesson.teacherUid || '', name: f.name, createdMs: Number(f.createdMs) || now, ...c };
      (now - item.createdMs > maxLagMs ? skip : work).push(item);
    }
  }
  work.sort((x, y) => x.createdMs - y.createdMs || x.seq - y.seq);
  return { work, skip, lessons: picked.map((l) => l.id) };
}

/**
 * The live loop's worker. io:
 *   listLessons()            → [{ id, teacherUid, language, startedAt }] recordings with status 'recording'
 *   listFiles(recordingId)   → [{ name, createdMs }] files in lessonRecordings/{recordingId}/
 *   transcribe(item)         → whisper lines [{ text, startMs, endMs, unsure? }] of the file (startMs in lesson ms)
 *   gec(sentence)            → corrected sentence ('' when the GEC model is not there)
 *   writeLine(recordingId, seq, data, { teacherUid }) (index.js: into live-lines.json) ; deleteFile(recordingId, name)
 *   now(), log(...)
 * `step()` lists, skips late files, works through the rest and returns numbers for the heartbeat.
 */
function createLiveWorker(io, { maxLagMs = MAX_LAG_MS, maxLessons = MAX_LESSONS, idleListMs = 3000, activeListMs = 1000 } = {}) {
  const now = io.now || Date.now;
  const log = io.log || (() => {});
  const done = new Set();
  const lastFileAt = new Map(); // recordingId → when a file was last seen (lessons without the new browser are listed rarely)
  const listedAt = new Map();
  const stats = { lessons: 0, lastLagMs: 0, lines: 0, skipped: 0 };

  async function handle(item) {
    const started = now();
    // the queue may have grown late while an earlier file was worked on
    if (started - item.createdMs > maxLagMs) return skipItem(item);
    const lines = await io.transcribe(item);
    const { text, unsure, endMs } = joinLines(lines, item.startMs);
    const heardMs = now();
    if (text) {
      const base = { seq: item.seq, startMs: item.startMs, endMs, text: text.slice(0, 2000), unsure: unsure.slice(0, 200), errors: [], status: 'checking', at: new Date(heardMs).toISOString() };
      await io.writeLine(item.recordingId, item.seq, { ...base, lagMs: heardMs - item.createdMs }, { teacherUid: item.teacherUid });
      const { errors, checked } = await lineErrors(text, { unsure, gec: io.gec, known: io.known || null });
      const end = now();
      await io.writeLine(item.recordingId, item.seq, { ...base, errors, checked, status: 'done', lagMs: end - item.createdMs, at: new Date(end).toISOString() }, { teacherUid: item.teacherUid });
      stats.lines += 1;
      stats.lastLagMs = end - item.createdMs;
      log('live line', item.recordingId, item.seq, `asr ${heardMs - started} ms`, `gec ${end - heardMs} ms`, `lag ${end - item.createdMs} ms`, `${errors.length} errors`);
    } else {
      log('live silence', item.recordingId, item.seq, `asr ${heardMs - started} ms`);
    }
    done.add(item.name);
    await io.deleteFile(item.recordingId, item.name).catch((err) => log('live delete error', item.name, err.message));
  }

  async function skipItem(item) {
    done.add(item.name);
    stats.skipped += 1;
    await io.writeLine(item.recordingId, item.seq, { seq: item.seq, startMs: item.startMs, endMs: item.startMs, text: '', unsure: [], errors: [], status: 'skipped', lagMs: now() - item.createdMs, at: new Date(now()).toISOString() }, { teacherUid: item.teacherUid }).catch(() => {});
    await io.deleteFile(item.recordingId, item.name).catch(() => {});
    log('live skipped (late)', item.recordingId, item.seq, `${now() - item.createdMs} ms`);
  }

  async function step() {
    const lessons = (await io.listLessons()).filter((l) => (l.language || 'et') === 'et');
    const t = now();
    const listed = [];
    for (const l of lessons) {
      const busy = t - (lastFileAt.get(l.id) || 0) < 60000;
      if (t - (listedAt.get(l.id) || 0) < (busy ? activeListMs : idleListMs)) { listed.push({ ...l, files: [] }); continue; }
      listedAt.set(l.id, t);
      const files = (await io.listFiles(l.id)).filter((f) => parseChunkName(f.name));
      if (files.length) lastFileAt.set(l.id, t);
      listed.push({ ...l, files });
    }
    const p = plan(listed, { now: t, maxLagMs, maxLessons, done });
    for (const item of p.skip) await skipItem(item);
    for (const item of p.work) {
      try { await handle(item); } catch (err) {
        done.add(item.name);
        log('live error', item.recordingId, item.seq, err.message);
        await io.deleteFile(item.recordingId, item.name).catch(() => {});
      }
    }
    stats.lessons = p.lessons.length;
    // forget lessons that ended
    const ids = new Set(lessons.map((l) => l.id));
    for (const id of [...listedAt.keys()]) if (!ids.has(id)) { listedAt.delete(id); lastFileAt.delete(id); }
    if (done.size > 5000) done.clear();
    return { ...stats, worked: p.work.length, busy: [...lastFileAt.values()].some((at) => t - at < 60000) };
  }

  return { step, stats };
}

module.exports = { LINES_FILE, MAX_LINES, mergeLines, parseChunkName, chunkName, wordChanges, wholeChange, sentencesWithOffsets, lineErrors, joinLines, plan, createLiveWorker, MAX_LAG_MS, MAX_LESSONS, LIVE_FILE };
