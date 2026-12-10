'use strict';
// Profile v2 (owner 2026-12-09): the texts of the worksheets that were open in the lesson, so that profile.py can leave
// out the sentences the learner read aloud from them. A Live lesson's worksheets are `worksheetAssignments` of the
// student with `liveRoomKey` = the lesson room (the invitation's `roomKey`, by default the invitation id), each with its
// published sheet `worksheetDoc` (blocks). A sheet reopened in a later lesson moves to that room, so for an older lesson
// also a sheet opened on the same day counts. Read only; any failure → [] (the profile is then made without sources).
// 2026-12-10 (analyzer check, arendaja): a lesson often goes on with a sheet opened in an EARLIER lesson without opening
// it again (the reading text of the lesson before), so also every sheet of the student opened or assigned in the
// RECENT_DAYS days before the lesson counts. More sources only leave out more read-aloud sentences; a sheet the learner
// did not read changes nothing (its n-grams are simply not said).

const MIN_WORDS = 3;           // a text shorter than this (a label, a button) is not something to read aloud
const MAX_TEXTS = 2000;
const RECENT_DAYS = 14;        // a sheet opened or assigned this many days before the lesson is a source too
const DAY_MS = 24 * 60 * 60 * 1000;

// every string inside a worksheet document (task texts, reading texts, examples, options), deduplicated
function worksheetTexts(worksheetDoc) {
  const out = new Set();
  const walk = (v, depth) => {
    if (depth > 12 || out.size >= MAX_TEXTS || v == null) return;
    if (typeof v === 'string') {
      const t = v.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (t.split(' ').filter((w) => /\p{L}/u.test(w)).length >= MIN_WORDS && !/^(https?:|data:|gs:)/.test(t)) out.add(t);
      return;
    }
    if (Array.isArray(v)) { v.forEach((x) => walk(x, depth + 1)); return; }
    if (typeof v === 'object') Object.values(v).forEach((x) => walk(x, depth + 1));
  };
  walk(worksheetDoc?.blocks || worksheetDoc, 0);
  return [...out];
}

const day = (iso) => String(iso || '').slice(0, 10);

// the newest of the sheet's opened / assigned times (ms), or NaN
const touchedMs = (a) => {
  const times = [a.liveOpenedAt, a.assignedAt].map((t) => Date.parse(t || '')).filter(Number.isFinite);
  return times.length ? Math.max(...times) : NaN;
};

// the assignments that belong to the lesson: opened in its room, opened on the lesson's day, or opened / assigned in
// the RECENT_DAYS days before it (never a sheet first opened after the lesson's day)
function lessonAssignments(assignments, { roomKey, startedAt, recentDays = RECENT_DAYS }) {
  const start = Date.parse(startedAt || '');
  const recent = (a) => {
    const t = touchedMs(a);
    return Number.isFinite(start) && Number.isFinite(t) && t >= start - recentDays * DAY_MS && day(new Date(t).toISOString()) <= day(startedAt);
  };
  return (assignments || []).filter((a) => a && (a.worksheetDoc || a.worksheetData) && (
    (roomKey && a.liveRoomKey === roomKey) || (day(startedAt) && day(a.liveOpenedAt) === day(startedAt)) || recent(a)));
}

// rec: the lesson recording (studentId, invitationId, startedAt). cache: Map studentId → assignments (the backfill
// reads each student once).
async function lessonSources(db, rec, { cache = null, log = () => {} } = {}) {
  try {
    if (!db || !rec?.studentId) return [];
    let roomKey = rec.invitationId || '';
    if (rec.invitationId) {
      const inv = await db.collection('liveLessonInvitations').doc(rec.invitationId).get();
      if (inv.exists && inv.get('roomKey')) roomKey = inv.get('roomKey');
    }
    let assignments = cache?.get(rec.studentId);
    if (!assignments) {
      const snap = await db.collection('worksheetAssignments').where('studentId', '==', rec.studentId).get();
      assignments = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      cache?.set(rec.studentId, assignments);
    }
    return [...new Set(lessonAssignments(assignments, { roomKey, startedAt: rec.startedAt })
      .flatMap((a) => worksheetTexts(a.worksheetDoc?.blocks?.length ? a.worksheetDoc : a.worksheetData)))];
  } catch (err) {
    log('worksheet texts skipped', String(err?.message || err).slice(0, 200));
    return [];
  }
}

module.exports = { lessonSources, worksheetTexts, lessonAssignments, RECENT_DAYS };
