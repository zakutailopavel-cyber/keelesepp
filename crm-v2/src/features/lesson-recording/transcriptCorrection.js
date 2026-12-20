// A teacher's correction of one transcript line (ASR audit 2026-12-18; UI after the owner's OK of the mockup).
// The document `transcriptCorrections/{recordingId}_{lineIdx}` exactly as firestore.rules accept it: `original` is the
// recogniser's text, `corrected` the teacher's (empty = the line was noise). The school Mac analyses the corrected text
// (tools/lesson-transcriber/accuracy.js applyCorrections) and accuracy-report.js counts WER/CER per level and teacher.
// `lineIdx` is the index in the recording's own `transcript` array (not in a filtered or merged list).

export const correctionId = (recordingId, lineIdx) => `${recordingId}_${lineIdx}`;

const clean = (s, max) => String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// null when nothing changed (a correction equal to the recogniser's text is no correction); `keepSame` writes it
// anyway — a teacher who takes an earlier correction back confirms the recogniser's text (the doc is overwritten,
// firestore.rules allow no delete)
export function correctionEntry({ recording, lineIdx, text, user, level = '', at = new Date().toISOString(), keepSame = false }) {
  const line = recording?.transcript?.[lineIdx];
  if (!recording?.id || !line || !Number.isInteger(lineIdx) || lineIdx < 0) return null;
  const original = clean(line.text, 2000);
  const corrected = clean(text, 2000);
  if (corrected === original && !keepSame) return null;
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

// ── the CRM view („Tunni tekst”, TranscriptView.jsx, owner OK of the mockup 2026-12-20) ─────────────────────────────

// Where a shown line is stored: a joined lesson (lessonTimeline.js joinRecordingParts) keeps each line's part id,
// index and own start (`src`, `srcIdx`, `srcStartMs`); a single recording's line is its own array index.
export function lineSource(recording, line, index) {
  if (line?.src) return { id: line.src, idx: line.srcIdx, startMs: line.srcStartMs ?? line.startMs };
  return { id: recording?.id || '', idx: index, startMs: line?.startMs };
}

// the recording as correctionEntry wants it, for one line of a (maybe joined) lesson
export function sourceRecording(recording, line, index) {
  const at = lineSource(recording, line, index);
  const transcript = [];
  transcript[at.idx] = { ...line, startMs: at.startMs };
  return { id: at.id, teacherUid: recording?.teacherUid || '', transcript };
}

// ▶ of one line: from 1 s before it to 1 s after its end; a line without `endMs` ends where the next one starts
export const LINE_PAD_MS = 1000;
export function lineClip(transcript = [], index) {
  const line = transcript[index];
  if (!line || !Number.isFinite(Number(line.startMs))) return null;
  const start = Number(line.startMs);
  const next = transcript.slice(index + 1).find((l) => Number(l?.startMs) > start);
  const end = Number(line.endMs) > start ? Number(line.endMs) : next ? Number(next.startMs) : start + 5000;
  return { ms: start, lead: LINE_PAD_MS, length: end - start + 2 * LINE_PAD_MS };
}

// the teacher's correction of a line, only while the line still has the text that was corrected (as the Mac's
// accuracy.js applyCorrections: a re-transcription changes the lines and the old correction no longer applies)
const same = (a, b) => String(a ?? '').replace(/\s+/g, ' ').trim() === String(b ?? '').replace(/\s+/g, ' ').trim();
export function lineCorrection(corrections = {}, recording, line, index) {
  const at = lineSource(recording, line, index);
  const c = corrections[correctionId(at.id, at.idx)];
  return c && same(c.original, line?.text) ? c : null;
}
