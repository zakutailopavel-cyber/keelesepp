'use strict';
// Profile v2 (owner 2026-12-09): the texts of the worksheets that were open in the lesson, so that profile.py can leave
// out the sentences the learner read aloud from them. A Live lesson's worksheets are `worksheetAssignments` of the
// student with `liveRoomKey` = the lesson room (the invitation's `roomKey`, by default the invitation id), each with its
// published sheet `worksheetDoc` (blocks). A sheet reopened in a later lesson moves to that room, so for an older lesson
// also a sheet opened on the same day counts. Read only; any failure → [] (the profile is then made without sources).

const MIN_WORDS = 3;           // a text shorter than this (a label, a button) is not something to read aloud
const MAX_TEXTS = 2000;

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

// the assignments that belong to the lesson: opened in its room, or opened on the lesson's day
function lessonAssignments(assignments, { roomKey, startedAt }) {
  return (assignments || []).filter((a) => a && (a.worksheetDoc || a.worksheetData) && (
    (roomKey && a.liveRoomKey === roomKey) || (day(startedAt) && day(a.liveOpenedAt) === day(startedAt))));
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

module.exports = { lessonSources, worksheetTexts, lessonAssignments };
