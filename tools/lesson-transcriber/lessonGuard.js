'use strict';
// „Tunni kaitse” (lesson guard, owner 2026-12-21): the school Mac also serves running lessons (the live text needs
// whisper within seconds). On 21.12.2026 whisper took 20–40 s instead of ~1.4 s per file in four stretches of the
// morning lesson while other heavy work ran on the Mac, and 83 live files were skipped as late. While any lesson is
// being recorded, the transcriber's own heavy jobs wait (night batch, 5-min files, analysis with the audio check and
// the teacher review, monologues, clips, pet stats, writing profiles, audio deletion) and a flag file tells the jobs
// outside it (launchd scripts: vocab wheel, fluency / profile backfills, benchmarks) to wait too (lesson-guard.sh).
// The site's AI text requests (aiRequests) still run: a teacher waits for them.
const fs = require('node:fs');

const STALE_MIN = 20;               // a „recording” document not updated for this long is not a running lesson
const MAX_GUARD_MS = 4 * 60 * 60 * 1000; // after 4 h of one guard the jobs run anyway (a forgotten tab, a stuck flag)
const FLAG_MAX_AGE_S = 120;         // lesson-guard.sh trusts a flag file at most this old (the transcriber rewrites it)

// The running lessons among `recording` documents: { id, updatedAt|startedAt } fresher than `staleMin` minutes
// (the browser updates the document at least every 5 minutes with a new file; a tab closed mid-lesson is handed over
// by the worker after 3 h, it must not hold the night jobs that long).
function activeLessons(docs = [], { now = Date.now(), staleMin = STALE_MIN } = {}) {
  return (Array.isArray(docs) ? docs : []).filter((d) => {
    if (!d || (d.status && d.status !== 'recording')) return false;
    const t = Date.parse(d.updatedAt || d.startedAt || '');
    return Number.isFinite(t) && now - t <= staleMin * 60 * 1000;
  }).map((d) => d.id);
}

/**
 * guard.check() → true while heavy jobs must wait (logs each change), and keeps the flag file in step.
 *   lessons(): the ids of the running lessons (activeLessons); flag: { write(json), remove() } or null
 */
function createLessonGuard({ lessons, enabled = true, flag = null, log = () => {}, now = Date.now, maxGuardMs = MAX_GUARD_MS } = {}) {
  let since = 0;   // when the current guard began (0 = none)
  let gaveUp = false;
  const state = { paused: {} }; // job → how many times it waited during this guard
  function check() {
    const ids = enabled ? lessons() : [];
    const t = now();
    if (!ids.length) {
      if (since) {
        log('lesson guard off', `${Math.round((t - since) / 60000)} min`, ...Object.entries(state.paused).map(([k, v]) => `${k} ×${v}`));
        flag?.remove();
      }
      since = 0; gaveUp = false; state.paused = {};
      return false;
    }
    if (!since) { since = t; log('lesson guard on', `${ids.length} lesson(s)`, 'heavy jobs wait'); }
    if (t - since > maxGuardMs) {
      if (!gaveUp) { gaveUp = true; log('lesson guard: over', Math.round(maxGuardMs / 3600000), 'h — heavy jobs run anyway'); flag?.remove(); }
      return false;
    }
    flag?.write({ since: new Date(since).toISOString(), at: new Date(t).toISOString(), lessons: ids.length });
    return true;
  }
  // a job that was held back (counted per guard, logged once per job per guard)
  function held(job) {
    if (!state.paused[job]) log('lesson guard: waits', job);
    state.paused[job] = (state.paused[job] || 0) + 1;
  }
  return { check, held, get since() { return since; } };
}

// the flag file outside the process (lesson-guard.sh reads it): written atomically, removed when the guard ends
function fileFlag(file) {
  return {
    write(data) {
      try { fs.writeFileSync(`${file}.tmp`, JSON.stringify(data)); fs.renameSync(`${file}.tmp`, file); } catch { /* the guard never stops the worker */ }
    },
    remove() { try { fs.rmSync(file, { force: true }); } catch { /* ignore */ } },
  };
}

// lesson-guard.sh's rule, for scripts in node: is the flag file there and fresh?
function flagActive(file, { now = Date.now(), maxAgeS = FLAG_MAX_AGE_S, stat = fs.statSync } = {}) {
  try { return now - stat(file).mtimeMs <= maxAgeS * 1000; } catch { return false; }
}

module.exports = { activeLessons, createLessonGuard, fileFlag, flagActive, STALE_MIN, MAX_GUARD_MS, FLAG_MAX_AGE_S };
