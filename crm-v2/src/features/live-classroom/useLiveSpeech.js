// The learner's live text (liveSpeech.js) shared by the two teacher cards of the room (2026-12-20): „Õpilane räägib ·
// otse” (LiveSpeechCard) and „Abiline” (LessonLayer). LiveRoom reads the lines once and keeps one set of „✓ Vigade
// hulka” / „Lisa kodutöösse” actions, so an error the teacher took in one card shows as taken in the other and nothing
// is read or written twice.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { lessonMomentsService } from '../../services/firebase/lessonMoments.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { speechLabelsService } from '../../services/firebase/speechLabels.js';
import { liveItem } from '../speech-labels/speechLabels.js';
import { practiceErrorsService } from '../../services/firebase/practiceErrors.js';
import { loopRecord, newLoopId, nextMorning } from '../practice/engine/errorLoop.js';
import { localDate } from '../../utils/localDate.js';
import { momentRecord } from '../lesson-recording/lessonMoments.js';
import { errorMomentLabel, homeworkTask, liveAudioPath, liveHintsOf, liveLines, liveSummary, loopFromLine, sentenceAt } from './liveSpeech.js';

const inWeek = () => localDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));
const NONE = Object.freeze({ lines: [], skipped: 0, failed: false, hints: [], summary: liveSummary({}) });
const NO_AUDIO = null;

/**
 * The lines of one recording (lessonRecordings/{id}/live-lines.json, polled by the service) → { lines, skipped,
 * hints, summary, failed, audioUrl }. An empty `recordingId` reads nothing (a new call = a new recording = no lines). `audioUrl(line)`
 * → the download URL of the line's kept short file (the teacher's existing Storage read of the folder), asked only when
 * the teacher presses ▶; null when there is nothing to play.
 */
export function useLiveLines(recordingId, service = lessonRecordingsService) {
  const [got, setGot] = useState({ id: '', docs: [], file: {}, failed: false });
  useEffect(() => {
    if (!recordingId || typeof service?.subscribeLiveLines !== 'function') return undefined;
    try {
      return service.subscribeLiveLines(recordingId, (list, file = {}) => setGot({ id: recordingId, docs: list, file, failed: false }), () => setGot({ id: recordingId, docs: [], file: {}, failed: true }));
    } catch { return undefined; }
  }, [recordingId, service]);
  const docs = recordingId && got.id === recordingId ? got.docs : null;
  const file = recordingId && got.id === recordingId ? got.file : null;
  const failed = Boolean(recordingId) && got.id === recordingId && got.failed;
  const audioUrl = useMemo(() => (recordingId && typeof service?.audioUrl === 'function'
    ? (line) => { const path = liveAudioPath(recordingId, line); return path ? service.audioUrl(path) : Promise.reject(new Error('Heli pole.')); }
    : NO_AUDIO), [recordingId, service]);
  // Abiline v2: the Mac's hint queue and summary (hints[] / summary; an older file has neither → no hints, counts from the lines)
  return useMemo(() => (docs
    ? { ...liveLines(docs), hints: liveHintsOf(file), summary: liveSummary(file, docs), failed, audioUrl }
    : { ...NONE, failed, audioUrl }), [docs, file, failed, audioUrl]);
}

// one error of one line: `error.index` is its place in lineTokens(line)
export const liveErrorKey = (line, error) => `${line.key}:${error.index}`;

/**
 * „✓ Vigade hulka” (a „Hetk” mark where the learner said it), „Lisa kodutöösse” (the learner's own sentence to
 * correct) and „Valesti kuuldud” (2026-12-21: the machine misheard — a `speechLabels` label for the gold set, the same
 * document as /margistus) for a live error — only ever on the teacher's click. → { done: { key: { mark?, homework?,
 * misheard? } }, busy, note, act(line, error, 'mark' | 'homework' | 'misheard') → true when it was saved }.
 * „✓ Vigade hulka” also starts the error's „Vea ring” (practice/engine/errorLoop.js): `practiceErrors/{id}` → from the
 * next morning three cards in the learner's Harjuta (choose · say aloud · new sentence), again after 7 and 21 days.
 * The mark stays when only the set could not be saved (the note says so).
 */
export function useLiveErrorActions({ invitation, user, recording = null, moments = lessonMomentsService, homework = homeworkService, labels = speechLabelsService, loops = practiceErrorsService } = {}) {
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
        const found = loopFromLine(line, error);
        const record = found && loopRecord({
          ...found, studentId: invitation?.studentId, teacherUid: user?.uid, kind: error.kind || '', date: localDate(),
          visibleFrom: nextMorning(), invitationId: invitation?.id || '', recordingId: recording?.id || '',
        });
        if (record && loops?.create) {
          try { await loops.create(newLoopId(), record); } catch { setNote('Märge on salvestatud, aga Harjutusse see ei läinud.'); }
        }
      } else if (kind === 'misheard') {
        // the room's recording is the teacher's own (the recorder is this user): teacherUid = the user
        const item = liveItem({ id: recording?.id || '', teacherUid: user?.uid || '' }, line, error);
        if (!item) throw new Error('Salvestus puudub.');
        await labels.save({ item, label: 'misheard', user });
      } else {
        await homework.createFromLesson({ invitation, user, task: homeworkTask(sentenceAt(line.text, error.from)), due: inWeek(), boardPage: null, worksheet: null, voice: false });
      }
      setDone((current) => ({ ...current, [key]: { ...(current[key] || {}), [kind]: true } }));
      return true;
    } catch (err) {
      setNote(err?.message || 'Ei õnnestunud. Proovi uuesti.');
      return false;
    } finally { setBusy(''); }
  }, [busy, homework, invitation, labels, loops, moments, recording, user]);
  return useMemo(() => ({ done, busy, note, act }), [done, busy, note, act]);
}
