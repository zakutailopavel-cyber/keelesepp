// The learner's live text (liveSpeech.js) shared by the two teacher cards of the room (2026-12-20): „Õpilane räägib ·
// otse” (LiveSpeechCard) and „Abiline” (LessonLayer). LiveRoom reads the lines once and keeps one set of „✓ Vigade
// hulka” / „Lisa kodutöösse” actions, so an error the teacher took in one card shows as taken in the other and nothing
// is read or written twice.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { lessonMomentsService } from '../../services/firebase/lessonMoments.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { localDate } from '../../utils/localDate.js';
import { momentRecord } from '../lesson-recording/lessonMoments.js';
import { errorMomentLabel, homeworkTask, liveLines, sentenceAt } from './liveSpeech.js';

const inWeek = () => localDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
const NONE = Object.freeze({ lines: [], skipped: 0, failed: false });

/**
 * The lines of one recording (lessonRecordings/{id}/live-lines.json, polled by the service) → { lines, skipped,
 * failed }. An empty `recordingId` reads nothing (a new call = a new recording = no lines).
 */
export function useLiveLines(recordingId, service = lessonRecordingsService) {
  const [got, setGot] = useState({ id: '', docs: [], failed: false });
  useEffect(() => {
    if (!recordingId || typeof service?.subscribeLiveLines !== 'function') return undefined;
    try {
      return service.subscribeLiveLines(recordingId, (list) => setGot({ id: recordingId, docs: list, failed: false }), () => setGot({ id: recordingId, docs: [], failed: true }));
    } catch { return undefined; }
  }, [recordingId, service]);
  const docs = recordingId && got.id === recordingId ? got.docs : null;
  const failed = Boolean(recordingId) && got.id === recordingId && got.failed;
  return useMemo(() => (docs ? { ...liveLines(docs), failed } : { ...NONE, failed }), [docs, failed]);
}

// one error of one line: `error.index` is its place in lineTokens(line)
export const liveErrorKey = (line, error) => `${line.key}:${error.index}`;

/**
 * „✓ Vigade hulka” (a „Hetk” mark where the learner said it) and „Lisa kodutöösse” (the learner's own sentence to
 * correct) for a live error — only ever on the teacher's click. → { done: { key: { mark?, homework? } }, busy, note,
 * act(line, error, 'mark' | 'homework') → true when it was saved }.
 */
export function useLiveErrorActions({ invitation, user, recording = null, moments = lessonMomentsService, homework = homeworkService } = {}) {
  const [done, setDone] = useState({});
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const act = useCallback(async (line, error, kind) => {
    if (!line || !error || busy) return false;
    const key = liveErrorKey(line, error);
    setBusy(`${key}:${kind}`);
    setNote('');
    try {
      if (kind === 'mark') {
        // the mark sits where the learner said it (recording ms), not where the teacher pressed
        await moments.add(momentRecord({ invitation, recording, user, label: errorMomentLabel(error), now: (recording?.t0 || 0) + line.startMs }));
      } else {
        await homework.createFromLesson({ invitation, user, task: homeworkTask(sentenceAt(line.text, error.from)), due: inWeek(), boardPage: null, worksheet: null, voice: false });
      }
      setDone((current) => ({ ...current, [key]: { ...(current[key] || {}), [kind]: true } }));
      return true;
    } catch (err) {
      setNote(err?.message || 'Ei õnnestunud. Proovi uuesti.');
      return false;
    } finally { setBusy(''); }
  }, [busy, homework, invitation, moments, recording, user]);
  return useMemo(() => ({ done, busy, note, act }), [done, busy, note, act]);
}
