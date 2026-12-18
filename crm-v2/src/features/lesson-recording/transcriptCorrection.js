// A teacher's correction of one transcript line (ASR audit 2026-12-18; UI after the owner's OK of the mockup).
// The document `transcriptCorrections/{recordingId}_{lineIdx}` exactly as firestore.rules accept it: `original` is the
// recogniser's text, `corrected` the teacher's (empty = the line was noise). The school Mac analyses the corrected text
// (tools/lesson-transcriber/accuracy.js applyCorrections) and accuracy-report.js counts WER/CER per level and teacher.
// `lineIdx` is the index in the recording's own `transcript` array (not in a filtered or merged list).

export const correctionId = (recordingId, lineIdx) => `${recordingId}_${lineIdx}`;

const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// null when nothing changed (a correction equal to the recogniser's text is no correction)
export function correctionEntry({ recording, lineIdx, text, user, level = '', at = new Date().toISOString() }) {
  const line = recording?.transcript?.[lineIdx];
  if (!recording?.id || !line || !Number.isInteger(lineIdx) || lineIdx < 0) return null;
  const original = clean(line.text, 2000);
  const corrected = clean(text, 2000);
  if (corrected === original) return null;
  return {
    recordingId: recording.id,
    lineIdx,
    startMs: Math.max(0, Math.round(Number(line.startMs) || 0)),
    speaker: ['student', 'teacher'].includes(line.speaker) ? line.speaker : '',
    lang: ['et', 'ru', 'en'].includes(line.lang) ? line.lang : '',
    original,
    corrected,
    level: clean(level, 10),
    teacherUid: recording.teacherUid || '',
    byUid: user?.uid || '',
    byName: clean(user?.displayName || user?.email || '', 160),
    at,
  };
}
