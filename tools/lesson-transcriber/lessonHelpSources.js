'use strict';
// The reads behind „Kas tund aitas?” (lessonHelp.js, docs/TEACHER_LESSON_REVIEW.md) for one lesson — read only:
//   - the lesson's mark (`lessons`: the learner's held lesson of that day, the same rule as the CRM's markOfRecording):
//     its course lesson (`topicLessonId`, `topic`, `topicLevel`, `topicModule`, `notes`);
//   - that course lesson's key words from the CRM's lessonWords/<course>.json (8–15 words each), copied to the Mac as
//     ./lessonWords (like ./didactics), in the repository crm-v2/src/features/vocabulary/lessonWords;
//   - the learner's last MAX_PREVIOUS analysed lessons in the same language before this one (all their parts joined), with
//     their marks and key words.
// Any failure → what was read so far (never throws): the review is made without that part.
const fs = require('node:fs');
const path = require('node:path');
const { joinedTranscript } = require('./analysis');
const { MAX_PREVIOUS, localDay } = require('./lessonHelp');

const LESSON_WORDS_DIRS = [process.env.LESSON_WORDS_DIR, path.join(__dirname, 'lessonWords'), path.join(__dirname, '../../crm-v2/src/features/vocabulary/lessonWords')].filter(Boolean);
// the course of a lesson id → its file (crm-v2/src/features/vocabulary/lessonWords.js COURSES, same order)
const COURSES = [['a2b1-', 'a2b1.json'], ['b1b2-', 'b1b2.json'], ['est-c1-', 'c1.json'], ['a2-', 'a2.json']];
const cache = new Map();
function courseWords(file, dirs = LESSON_WORDS_DIRS) {
  if (!cache.has(file)) {
    const dir = dirs.find((d) => fs.existsSync(path.join(d, file)));
    let data = {};
    try { data = dir ? JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) : {}; } catch { data = {}; }
    cache.set(file, data);
  }
  return cache.get(file);
}
/** the key words of one course lesson ([{ et, ru, ex, pos }]) or [] */
function lessonWords(lessonId, { dirs = LESSON_WORDS_DIRS } = {}) {
  const course = COURSES.find(([prefix]) => String(lessonId || '').startsWith(prefix));
  if (!course) return [];
  const words = courseWords(course[1], dirs)[lessonId];
  return Array.isArray(words) ? words.filter((w) => w && w.et) : [];
}

const isHeld = (lesson) => !lesson?.status || lesson.status === 'Toimunud';
/** the held mark of a recording's day (scheduleId first), shortened to what the block shows; null when none */
function markOf(recording, lessons = []) {
  const day = recording?.occurrenceDate || localDay(recording?.startedAt);
  const sameDay = (lessons || []).filter((l) => l && l.studentId === recording?.studentId && l.date === day && isHeld(l));
  const mark = sameDay.find((l) => recording?.scheduleId && l.scheduleId === recording.scheduleId) || sameDay[0] || null;
  if (!mark) return null;
  const number = /-(\d{1,3})$/.exec(String(mark.topicLessonId || ''));
  return {
    lessonId: String(mark.topicLessonId || ''),
    title: String(mark.topic || '').slice(0, 120),
    level: String(mark.topicLevel || '').slice(0, 20),
    module: String(mark.topicModule || '').slice(0, 120),
    number: number ? Number(number[1]) : null,
    note: String(mark.notes || '').replace(/\s+/g, ' ').trim().slice(0, 160),
  };
}

/**
 * The analysed lessons of a learner before `first` in its language, newest first: [{ id, startedAt, transcript,
 * analysis, mark, words }]. `recordings` = all the learner's recording documents ({ id, ...data }).
 */
function previousLessons(first, recordings = [], lessons = [], { limit = MAX_PREVIOUS, words = lessonWords } = {}) {
  const lang = first.language === 'en' ? 'en' : 'et';
  const start = String(first.startedAt || '');
  const byId = new Map(recordings.map((r) => [r.id, r]));
  return recordings
    .filter((r) => r.id !== first.id && Array.isArray(r.analysis?.parts) && r.analysis.parts[0] === r.id && Array.isArray(r.analysis.errors)
      && String(r.startedAt || '') < start && (r.language === 'en' ? 'en' : 'et') === lang && !(first.analysis?.parts || []).includes(r.id))
    .sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)))
    .slice(0, limit)
    .map((r) => {
      const parts = r.analysis.parts.map((id) => byId.get(id)).filter(Boolean).sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
      const mark = markOf(r, lessons);
      return { id: r.id, startedAt: r.startedAt, transcript: joinedTranscript(parts), analysis: { errors: r.analysis.errors, profile: r.analysis.profile || null }, mark, words: mark?.lessonId ? words(mark.lessonId) : [] };
    });
}

// the fields read from each of the learner's recordings (no audio, no live lines)
const RECORDING_FIELDS = ['startedAt', 'language', 'studentId', 'invitationId', 'occurrenceDate', 'scheduleId', 'transcript', 'analysis'];

/**
 * The context of lessonHelp for the lesson whose first part is `first` (a recording document with id). `sources` = the
 * lesson's worksheet texts (lessonSources), so that reading aloud is not „said herself”. → { mark, words, sources, previous }
 */
async function helpContext(db, first, { sources = [], log = () => {} } = {}) {
  const context = { mark: null, words: [], sources: Array.isArray(sources) ? sources : [], previous: [] };
  if (!db || !first?.studentId) return context;
  let lessons = [];
  try {
    lessons = (await db.collection('lessons').where('studentId', '==', first.studentId).get()).docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch (err) { log('lesson help: marks not read', String(err?.message || err).slice(0, 200)); }
  context.mark = markOf(first, lessons);
  context.words = context.mark?.lessonId ? lessonWords(context.mark.lessonId) : [];
  try {
    const snap = await db.collection('lessonRecordings').where('studentId', '==', first.studentId).select(...RECORDING_FIELDS).get();
    context.previous = previousLessons(first, snap.docs.map((d) => ({ id: d.id, ...d.data() })), lessons);
  } catch (err) { log('lesson help: earlier lessons not read', String(err?.message || err).slice(0, 200)); }
  return context;
}

module.exports = { LESSON_WORDS_DIRS, lessonWords, markOf, previousLessons, helpContext, RECORDING_FIELDS };
