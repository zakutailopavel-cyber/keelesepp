// What the mark window knows before the teacher types (owner 2026-12-13: „система должна быть максимально
// автоматизирована”): the offered course lesson (the calendar's one rule, lessonTopic.js suggestTopic) and — when the
// lesson was recorded and its text is ready — the chips, the note draft and the course lesson the recording points to.
// Every read is optional: a failed or missing one leaves that part out and never blocks the mark.
import { lessonAnalysis, joinRecordingParts } from '../lesson-recording/lessonTimeline.js';
import { withErrorReview } from '../lesson-recording/errorReview.js';
import { matchCourseLesson, noteDraft, recordingSuggestion, wordsInTranscript } from '../lesson-recording/lessonPlanMatch.js';
import { difficultiesFromAnalysis } from './lessonDifficulty.js';
import { TOPIC_SOURCE, markHistory, suggestTopic, topicFields } from './lessonTopic.js';

// the catalogue's lessons of one level in course order
export const levelLessons = (catalog, level) => (catalog?.levels.find((entry) => entry.key === level)?.modules || []).flatMap((module) => module.lessons);

/** the course lesson offered for this learner and the one before it: { offered, previous } (catalogue lessons or null) */
export function offeredLesson(catalog, { student = null, history = [] } = {}) {
  if (!catalog) return { offered: null, previous: null, hasCourse: false };
  const last = history.find((lesson) => lesson.topicLessonId && catalog.byId.has(lesson.topicLessonId));
  // a learner on a course: a course lesson held before, an „Õppeplaan”, or a card level the catalogue has. Without
  // any of them (school maths, a subject with no course) the row is hidden and no topic is written for him.
  const planned = (student?.studyPlan?.lessons || []).some((entry) => catalog.byId.has(entry.id));
  const hasCourse = Boolean(last || planned || catalog.levels.some((entry) => entry.key === (student?.level || '')));
  const offered = hasCourse ? suggestTopic(catalog, { studentLevel: student?.level || '', history, plan: student?.studyPlan }) || null : null;
  return { offered, previous: last ? catalog.byId.get(last.topicLessonId) : null, hasCourse };
}

export const lessonName = (lesson) => (lesson ? `${lesson.level ? `${lesson.level} · ` : ''}${lesson.number ? `${lesson.number}. ` : ''}${lesson.title}` : '');

/** catalogue lessons whose number, title or module holds the query (the „Muuda” search), the offered level first */
export function searchLessons(catalog, text = '', { level = '', limit = 8 } = {}) {
  if (!catalog) return [];
  const q = String(text || '').trim().toLocaleLowerCase('et');
  const all = [...levelLessons(catalog, level), ...catalog.levels.filter((entry) => entry.key !== level).flatMap((entry) => levelLessons(catalog, entry.key))];
  if (!q) return all.slice(0, limit);
  return all.filter((lesson) => `${lesson.number}. ${lesson.title} ${lesson.moduleTitle} ${lesson.level}`.toLocaleLowerCase('et').includes(q)).slice(0, limit);
}

/**
 * The topic fields of the mark: the lesson shown in the window with where it came from.
 * source: 'suggested' (the offered one, untouched) | 'teacher' („Muuda”) | 'recording' (the teacher took „Salvestuse
 * järgi”). No lesson → no topic fields at all (a learner without a course: the row is hidden).
 */
export function chosenTopicFields(lesson, source = TOPIC_SOURCE.SUGGESTED) {
  if (!lesson) return {};
  const fields = topicFields(lesson);
  return { topic: fields.topic, topicLevel: fields.topicLevel, topicModule: fields.topicModule, topicLessonId: fields.topicLessonId, topicSource: source };
}

/** the done recording of a calendar lesson (its parts joined, „Pole viga” applied) or null */
export function lessonRecording(recordings = []) {
  const done = (Array.isArray(recordings) ? recordings : []).filter((r) => r?.status === 'done' && Array.isArray(r.transcript) && r.transcript.length);
  if (!done.length) return null;
  return withErrorReview(joinRecordingParts(done));
}

/**
 * From a recorded lesson: { difficulties, draft, suggestion, recorded: true } — or { recorded: false } without one.
 * `words`: { lessonId: [{ et }] } for the offered lesson's level (vocabulary/lessonWords).
 */
export function assistFromRecording({ recording = null, catalog = null, offered = null, words = {} } = {}) {
  if (!recording) return { recorded: false, difficulties: [], draft: '', suggestion: null };
  const analysed = Boolean(recording.analysis && !recording.analysis.error);
  // a classroom recording's voices are not separated (`room` lines): then nobody's share is known
  const speech = lessonAnalysis(recording.transcript);
  const share = speech.teacher.words + speech.student.words > 0 ? speech.studentShare : null;
  const difficulties = analysed ? difficultiesFromAnalysis(recording.analysis, { share }) : [];
  const candidates = offered ? levelLessons(catalog, offered.level).map((lesson) => ({ ...lesson, words: words[lesson.id] || [] })) : [];
  const match = matchCourseLesson({ transcript: recording.transcript, candidates });
  const suggestion = recordingSuggestion(match, offered?.id || '');
  // the note says what was done: when the recording clearly points to another course lesson, the draft follows it
  const done = (suggestion && catalog?.byId.get(suggestion.id)) || offered;
  const found = done && words[done.id]?.length ? wordsInTranscript(recording.transcript, words[done.id]) : null;
  return { recorded: true, analysed, difficulties, draft: noteDraft({ lesson: done, found, difficulties }), suggestion: suggestion ? { ...suggestion, lesson: catalog?.byId.get(suggestion.id) || null } : null };
}

/**
 * Everything for one mark window. deps (all optional, replaced in tests):
 *   catalog()  → the topic catalogue | null          student(id) → the card
 *   history(item, user) → the journal (any learners)  recordings({ studentId, date, user, isAdmin }) → that day's recordings
 *   words(lessonIds) → { lessonId: [{ et }] }
 */
export async function loadMarkAssist(item, user, deps = {}) {
  const safe = (run, fallback) => Promise.resolve().then(run).catch(() => fallback);
  const isAdmin = Boolean(user?.roles?.includes('admin'));
  const [catalog, student, journal, recordings] = await Promise.all([
    safe(() => deps.catalog?.(), null),
    safe(() => deps.student?.(item.studentId), null),
    safe(() => deps.history?.(item, user), []),
    safe(() => deps.recordings?.({ studentId: item.studentId, date: item.occurrenceDate || item.date, user, isAdmin }), []),
  ]);
  const history = markHistory(journal || [], item.studentId);
  const { offered, previous, hasCourse } = offeredLesson(catalog, { student, history });
  const recording = lessonRecording(recordings);
  let words = {};
  if (recording && offered) words = await safe(() => deps.words?.(levelLessons(catalog, offered.level).map((lesson) => lesson.id)), {}) || {};
  return { catalog, offered, previous, hasCourse, ...assistFromRecording({ recording, catalog, offered, words }) };
}
