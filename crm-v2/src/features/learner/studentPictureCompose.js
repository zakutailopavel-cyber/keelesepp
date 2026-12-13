// „Koosta tund nendest” on „Õpilase pilt”: what the existing „Kodutöö vigadest” composer (ErrorHomework.jsx) gets.
// Pure; studentPicture.js stays untouched (its numbers are not recomputed here, only its lessons are re-read).
import { countableErrors } from '../lesson-recording/countableErrors.js';
import { errorTopicKeys } from '../lesson-recording/errorReview.js';
import { groupRecordings } from '../lesson-recording/lessonTimeline.js';
import { FOCUS_LESSONS } from './studentPicture.js';

/**
 * The analysis the „Kodutöö vigadest” composer reads, from the same newest analysed lessons as „Järgmises tunnis”:
 * only the errors of the shown topics, the topics in their order (topTopic = the first one), and the newest of those
 * lessons as the recording (studentId, invitationId, language for the sheet). null when there is nothing to build from.
 */
export function focusHomeworkSource(recordings = [], focus = []) {
  const keys = new Set(focus.map((t) => t.key));
  if (!keys.size) return null;
  const analysed = groupRecordings(Array.isArray(recordings) ? recordings : [])
    .filter((l) => l?.analysis && !l.analysis.error && Array.isArray(l.analysis.errors))
    .sort((a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || ''))).slice(0, FOCUS_LESSONS);
  const errors = analysed.flatMap((l) => countableErrors(l.analysis.errors).filter((e) => errorTopicKeys(e).some((k) => keys.has(k))));
  const recording = analysed[0];
  if (!errors.length || !recording?.studentId) return null;
  return { analysis: { errors, focus: focus.map(({ key, count }) => ({ key, count })) }, recording };
}

