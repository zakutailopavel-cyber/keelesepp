'use strict';
// „Õpilane räägib · otse” (owner 2026-12-20): while a web lesson is being recorded, the teacher's browser also cuts the
// LEARNER's track into short files (~3–8 s, cut on a pause) and uploads them next to the 5-minute files:
//   lessonRecordings/{recordingId}/live-{seq 6 digits}-{startMs}.{webm|m4a|ogg}
// (the existing Storage rule of that folder; no Firestore write from the browser). This module turns each file into a
// line of text with the learner's errors marked, for the teacher's card in the room. The lines go into ONE Storage file
// in the same folder (no Firestore rule needed: firestore.rules is at its compiled-size limit, and the learner may read
// the recording document while it records, so the lines must not go there):
//   lessonRecordings/{recordingId}/live-lines.json = { v: 1, updatedAt, lines: [ { seq, startMs, endMs, text, unsure[],
//     errors[{ from, to, fix, kind, unsure? }], status: 'checking' | 'done' | 'skipped', lagMs, at,
//     audio: 'live-000012-63500.webm', audioOffsetMs, filter?, glued? } ], hints[], summary, archivedUpTo }
//   (v: 2 since Abiline v2, 2026-12-21: the newest 200–300 lines; older ones in live-lines-archive.json — linesFiles;
//   hints + summary from liveHints.js buildHints)
// The folder's Storage rule lets only the recording's teacher and admins read it. `from` / `to` are word indexes in
// `text.split(' ')` ([from, to); from == to = a word is missing there).
// A file is skipped when it is older than `maxLagMs` (live text that comes late is useless). The short files are KEPT
// (owner 2026-12-20: the learner's audio next to each error is the only way to train the system to be more exact —
// (audio, ASR text, teacher-confirmed error) pairs): each line names its file (`audio`) and where its speech starts in
// it (`audioOffsetMs`); the teacher can play it in the room. At 60 days only the files with an error or a teacher's
// mark stay (up to 5 years) and live-lines.json keeps only their lines — retention.js.
// I/O is injected, so the whole loop is tested without Firebase.
const { judgeCorrection, looksEstonian } = require('./analysis');
const { gecNoise } = require('./gecNoise');
const { lineFilter, glueWindow, danglingEnd, buildHints } = require('./liveHints');

const LIVE_FILE = /^live-(\d{1,6})-(\d{1,9})\.(webm|m4a|ogg)$/;
const MAX_LAG_MS = 30 * 1000;
const MAX_LESSONS = 3;
const LINES_FILE = 'live-lines.json';
// Abiline v2 (2026-12-21): no line of a lesson is thrown away any more (the 200-line cap lost 60 % of a 112-minute
// lesson). live-lines.json holds the newest 200–300 lines (what the teacher's card downloads every few seconds) +
// the hint queue; older lines move in steps of 100 into live-lines-archive.json, written only when lines move.
const ARCHIVE_FILE = 'live-lines-archive.json';
const MAX_LINES = 200;      // lines that stay in live-lines.json after a move
const MOVE_AT = 300;        // live-lines.json may grow to this before the oldest lines move to the archive
const SAVE_GAP_MS = 1500;   // Storage allows one write per second per object: one save per file per 1.5 s, the rest coalesced
const CYRILLIC = /[а-яё]/i;
// the kept files stay in the folder: a listing starts this many seqs before the newest handled one (an upload that
// finished a little out of order is still found; anything older would be late anyway)
const LIST_BACK = 10;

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

// the language of a live line (liveAsr.js): `lang: 'ru'` for a Russian line, `langUnsure` + `langP` for a doubtful one;
// a plain Estonian line gets nothing (old cards and files stay as they were)
function languageFields(got) {
  if (!got || Array.isArray(got)) return {};
  const p = Number.isFinite(got.langP) ? { langP: got.langP } : {};
  if (got.lang === 'ru') return { lang: 'ru', ...p };
  return got.langUnsure ? { langUnsure: true, ...p } : {};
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

/**
 * Abiline v2 (2026-12-21): one new line → its filter and errors, with the previous line of the lesson as context.
 *   line: { seq, startMs, endMs, text, unsure[] }; prev: the lesson's previous text line (or null)
 *   → { line: { ...line, filter, errors, checked, glued? }, prev: the previous line with its errors redone, or null }
 * Not Estonian / read aloud from the lesson's sheets → no GEC. Otherwise, when the previous short file is part of the
 * same utterance (glueWindow: next seq, < 1.5 s apart), the GEC sees both together: errors in this line's words go to
 * this line, errors in the previous line's words to the previous line (that line's own end-of-file errors — „liigne
 * sõna või” at a cut — are dropped when the glued check does not repeat them). A lone fragment (< 3 real words) is not
 * checked: it gets its chance when the next file is glued to it.
 */
async function checkLine(line, prev, { gec, known = null, isRead = null } = {}) {
  // Kakskeelne tuvastus (2026-12-21): a Russian line, or one the detector leaned to Russian on, is never checked
  const filter = line.lang === 'ru' || line.langUnsure === true ? 'foreign' : lineFilter(line.text, { isRead, known });
  const base = { ...line, filter, errors: [], checked: 0 };
  if (filter === 'foreign' || filter === 'reading') return { line: base, prev: null };
  const glued = glueWindow(prev, line);
  if (!glued) {
    if (filter === 'fragment') return { line: base, prev: null };
    const { errors, checked } = await lineErrors(line.text, { unsure: line.unsure || [], gec, known });
    return { line: { ...base, errors, checked }, prev: null };
  }
  const prevUnsure = (prev.unsure || []).filter((i) => i < glued.offset);
  const unsure = [...prevUnsure, ...(line.unsure || []).map((i) => i + glued.offset)];
  const { errors, checked } = await lineErrors(glued.text, { unsure, gec, known });
  // whisper's leading „.” on a file was taken out by glueWindow: word indexes of this line shift by what was dropped
  const lead = String(line.text).split(' ').filter(Boolean).findIndex((w) => !/^[.…,]+$/.test(w));
  const shift = Math.max(0, lead);
  const mine = []; const theirs = [];
  for (const e of errors) {
    if (e.from >= glued.offset) mine.push({ ...e, from: e.from - glued.offset + shift, to: e.to - glued.offset + shift });
    else if (e.to > glued.offset) mine.push({ ...e, from: shift, to: e.to - glued.offset + shift }); // across the cut: shown on this line
    else theirs.push(e);
  }
  const nPrev = String(prev.text).split(' ').filter(Boolean).length;
  // the previous line keeps its errors that the glued check repeats or that are not at its cut, plus the new ones
  const same = (a, b) => a.from === b.from && a.to === b.to && String(a.fix) === String(b.fix);
  const kept = (prev.errors || []).filter((e) => !danglingEnd(e, nPrev) || theirs.some((t) => same(t, e)));
  const added = theirs.filter((t) => !kept.some((e) => same(e, t)));
  const changed = kept.length !== (prev.errors || []).length || added.length > 0;
  return {
    line: { ...base, filter: '', errors: mine.slice(0, 20), checked, glued: true },
    prev: changed ? { ...prev, errors: [...kept, ...added].sort((a, b) => a.from - b.from).slice(0, 20) } : null,
  };
}

// the lesson's list with one line put in (replacing the same seq), sorted; `max` only for callers that want a cut
function mergeLines(lines = [], line, max = Infinity) {
  const out = (Array.isArray(lines) ? lines : []).filter((l) => l && l.seq !== line.seq);
  out.push(line);
  out.sort((a, b) => a.seq - b.seq);
  return out.slice(-max);
}

/**
 * What to save for one lesson: all its lines → { live: the live-lines.json content, archive: the archive's lines when
 * they changed (else null), archivedUpTo }. Lines with seq ≤ archivedUpTo live in the archive; when live-lines.json
 * would hold more than MOVE_AT lines, the oldest move there so that MAX_LINES stay. The hint queue (liveHints.js) is
 * built from ALL lines, so a long lesson's early repeats still count.
 */
function linesFiles(all = [], { archivedUpTo = -1, lagMs = 0, waiting = 0, keep = MAX_LINES, moveAt = MOVE_AT, now = new Date() } = {}) {
  const lines = (Array.isArray(all) ? all : []).filter((l) => l && Number.isFinite(Number(l.seq))).sort((a, b) => a.seq - b.seq);
  let upTo = archivedUpTo;
  let live = lines.filter((l) => l.seq > upTo);
  let archive = null;
  if (live.length > moveAt) {
    upTo = live[live.length - keep - 1].seq;
    live = live.slice(-keep);
    archive = lines.filter((l) => l.seq <= upTo);
  }
  const { hints, summary } = buildHints(lines, { lagMs, waiting });
  return { live: { v: 2, updatedAt: now.toISOString(), lines: live, hints, summary, archivedUpTo: upTo }, archive, archivedUpTo: upTo };
}

/**
 * One save per key at a time and at most one per `gapMs` (Storage: 1 write / s / object; 21.12.2026 a lesson lost a
 * line to „rate limit”): `schedule(key)` saves soon with the newest state (`save(key)` reads it when it runs).
 */
function createSaver(save, { gapMs = SAVE_GAP_MS, log = () => {}, setTimer = setTimeout, now = Date.now } = {}) {
  const state = new Map(); // key → { last, timer, again, running }
  const run = async (key) => {
    const s = state.get(key);
    s.timer = null; s.running = true; s.again = false;
    try { await save(key); } catch (err) { log('live save error', key, err.message); }
    s.last = now(); s.running = false;
    if (s.again) schedule(key);
  };
  function schedule(key) {
    const s = state.get(key) || { last: 0, timer: null, again: false, running: false };
    state.set(key, s);
    if (s.running) { s.again = true; return; }
    if (s.timer) return;
    s.timer = setTimer(() => { run(key); }, Math.max(0, s.last + gapMs - now()));
  }
  const forget = (key) => { const s = state.get(key); if (s && !s.timer && !s.running) state.delete(key); };
  return { schedule, forget };
}

// which files to work on: the newest lessons first (at most `maxLessons`), files in the order they were made; a file
// older than `maxLagMs` is skipped (not transcribed), a file already handled (`done`) is left alone
// a handled file of a lesson (names repeat across lessons)
const doneKey = (recordingId, name) => `${recordingId}/${name}`;
function plan(lessons = [], { now = Date.now(), maxLagMs = MAX_LAG_MS, maxLessons = MAX_LESSONS, done = new Set() } = {}) {
  const work = []; const skip = [];
  const picked = [...lessons].sort((x, y) => String(y.startedAt || '').localeCompare(String(x.startedAt || ''))).slice(0, maxLessons);
  for (const lesson of picked) {
    for (const f of lesson.files || []) {
      const c = parseChunkName(f.name);
      if (!c || done.has(doneKey(lesson.id, f.name)) || done.has(f.name)) continue;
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
 *   listFiles(recordingId, { fromSeq }) → [{ name, createdMs }] files in lessonRecordings/{recordingId}/ (the kept files
 *                            stay there: `fromSeq` lets the listing start near the newest handled file)
 *   handledSeqs(recordingId) → seqs already in live-lines.json (optional; after a restart old files are not redone)
 *   transcribe(item)         → whisper lines [{ text, startMs, endMs, unsure? }] of the file (startMs in lesson ms)
 *   gec(sentence)            → corrected sentence ('' when the GEC model is not there)
 *   writeLine(recordingId, seq, data, { teacherUid }) (index.js: into live-lines.json)
 *   now(), log(...)
 * `step()` lists, skips late files, works through the rest and returns numbers for the heartbeat.
 */
function createLiveWorker(io, { maxLagMs = MAX_LAG_MS, maxLessons = MAX_LESSONS, idleListMs = 3000, activeListMs = 1000 } = {}) {
  const now = io.now || Date.now;
  const log = io.log || (() => {});
  const done = new Set();
  const handledSeqs = new Set(); // `${recordingId}/${seq}` already in live-lines.json when the Mac started
  const lastFileAt = new Map(); // recordingId → when a file was last seen (lessons without the new browser are listed rarely)
  const listedAt = new Map();
  const stats = { lessons: 0, lastLagMs: 0, lines: 0, skipped: 0, waiting: 0 };
  const lastLine = new Map(); // recordingId → the lesson's previous text line (Abiline v2 glues short files)
  const topSeq = new Map(); // recordingId → the newest handled seq (the listing starts a little before it)
  const handled = (item) => {
    done.add(doneKey(item.recordingId, item.name));
    topSeq.set(item.recordingId, Math.max(topSeq.get(item.recordingId) ?? -1, item.seq));
  };

  async function handle(item) {
    const started = now();
    // the queue may have grown late while an earlier file was worked on
    if (started - item.createdMs > maxLagMs) return skipItem(item);
    // io.transcribe → whisper lines, or (2026-12-21, liveAsr.js) { lines, lang, langP?, langUnsure?, via, ms }
    const got = await io.transcribe(item);
    const lines = Array.isArray(got) ? got : (Array.isArray(got?.lines) ? got.lines : []);
    const langOf = languageFields(got);
    const { text, unsure, endMs } = joinLines(lines, item.startMs);
    const heardMs = now();
    if (text) {
      // the kept short file and where the speech starts in it (whisper's times are lesson ms)
      const firstMs = Math.min(...lines.map((l) => Number(l.startMs)).filter(Number.isFinite));
      const audioOffsetMs = Number.isFinite(firstMs) ? Math.max(0, Math.round(firstMs - item.startMs)) : 0;
      const base = { seq: item.seq, startMs: item.startMs, endMs, text: text.slice(0, 2000), unsure: unsure.slice(0, 200), errors: [], status: 'checking', at: new Date(heardMs).toISOString(), audio: item.name, audioOffsetMs, ...langOf };
      await io.writeLine(item.recordingId, item.seq, { ...base, lagMs: heardMs - item.createdMs }, { teacherUid: item.teacherUid });
      // Abiline v2: not Estonian / read from the sheet → no GEC; a short file glued to the previous one (checkLine)
      const isRead = typeof io.isRead === 'function' ? io.isRead(item.recordingId) : null;
      const checked = await checkLine(base, lastLine.get(item.recordingId) || null, { gec: io.gec, known: io.known || null, isRead });
      const end = now();
      if (checked.prev) await io.writeLine(item.recordingId, checked.prev.seq, checked.prev, { teacherUid: item.teacherUid });
      const line = { ...checked.line, status: 'done', lagMs: end - item.createdMs, at: new Date(end).toISOString() };
      await io.writeLine(item.recordingId, item.seq, line, { teacherUid: item.teacherUid });
      lastLine.set(item.recordingId, line);
      stats.lines += 1;
      stats.lastLagMs = end - item.createdMs;
      const load = typeof io.load === 'function' ? io.load() : null;
      log('live line', item.recordingId, item.seq, `asr ${heardMs - started} ms`, ...(got && !Array.isArray(got) ? [`lid ${got.ms?.lid ?? 0} ms`, `${got.lang || 'et'}${Number.isFinite(got.langP) ? ` ${got.langP}` : ''}${got.langUnsure ? '?' : ''}`, got.via || ''] : []), `gec ${end - heardMs} ms`, `lag ${end - item.createdMs} ms`, `${line.errors.length} errors`,
        ...(line.filter ? [line.filter] : []), ...(line.glued ? ['glued'] : []), ...(Number.isFinite(load) ? [`load ${load.toFixed(1)}`] : []));
    } else {
      const load = typeof io.load === 'function' ? io.load() : null;
      log('live silence', item.recordingId, item.seq, `asr ${heardMs - started} ms`, ...(Number.isFinite(load) ? [`load ${load.toFixed(1)}`] : []));
    }
    handled(item);
  }

  async function skipItem(item) {
    handled(item);
    stats.skipped += 1;
    // the late file is kept too (its audio is still a training sample)
    await io.writeLine(item.recordingId, item.seq, { seq: item.seq, startMs: item.startMs, endMs: item.startMs, text: '', unsure: [], errors: [], status: 'skipped', lagMs: now() - item.createdMs, at: new Date(now()).toISOString(), audio: item.name }, { teacherUid: item.teacherUid }).catch(() => {});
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
      if (!topSeq.has(l.id) && typeof io.handledSeqs === 'function') {
        // the Mac restarted mid-lesson: the files already in live-lines.json are not redone (nor marked „skipped”)
        const seqs = await io.handledSeqs(l.id).catch(() => []);
        for (const seq of seqs) handledSeqs.add(`${l.id}/${seq}`);
        topSeq.set(l.id, seqs.length ? Math.max(...seqs) : -1);
      }
      const fromSeq = Math.max(0, (topSeq.get(l.id) ?? -1) - LIST_BACK);
      const files = (await io.listFiles(l.id, { fromSeq })).filter((f) => {
        const c = parseChunkName(f.name);
        return c && !handledSeqs.has(`${l.id}/${c.seq}`);
      });
      if (files.length) lastFileAt.set(l.id, t);
      listed.push({ ...l, files });
    }
    const p = plan(listed, { now: t, maxLagMs, maxLessons, done });
    for (const item of p.skip) await skipItem(item);
    stats.waiting = p.work.length;
    for (const item of p.work) {
      stats.waiting = Math.max(0, stats.waiting - 1);
      try { await handle(item); } catch (err) {
        handled(item);
        log('live error', item.recordingId, item.seq, err.message);
      }
    }
    stats.lessons = p.lessons.length;
    // forget lessons that ended
    const ids = new Set(lessons.map((l) => l.id));
    for (const id of [...listedAt.keys()]) if (!ids.has(id)) { listedAt.delete(id); lastFileAt.delete(id); topSeq.delete(id); lastLine.delete(id); }
    // forget the handled files of lessons that ended (never a running lesson's: its kept files would be redone)
    for (const set of [handledSeqs, done]) for (const key of [...set]) if (!ids.has(key.slice(0, key.lastIndexOf('/')))) set.delete(key);
    return { ...stats, worked: p.work.length, busy: [...lastFileAt.values()].some((at) => t - at < 60000) };
  }

  return { step, stats };
}

module.exports = { languageFields, LIST_BACK, LINES_FILE, ARCHIVE_FILE, MAX_LINES, MOVE_AT, SAVE_GAP_MS, linesFiles, createSaver, mergeLines, checkLine, parseChunkName, chunkName, wordChanges, wholeChange, sentencesWithOffsets, lineErrors, joinLines, plan, createLiveWorker, MAX_LAG_MS, MAX_LESSONS, LIVE_FILE };
