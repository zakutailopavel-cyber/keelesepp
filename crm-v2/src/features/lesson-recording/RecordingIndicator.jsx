import { useEffect, useState } from 'react';
import { lessonRecordingsService, RECORDING_STATUS } from '../../services/firebase/lessonRecordings.js';
import { useStudentLocalAudio } from './studentLocalAudio.js';
import './lessonRecording.css';

// The student always sees when their lesson is being recorded. While it is (and only then), the learner's own
// microphone `stream` is also kept in 1-minute files for a clearer text (studentLocalAudio.js) — the same recording,
// no other sign needed.
export default function RecordingIndicator({ invitation, user, stream = null, service = lessonRecordingsService }) {
  const [running, setRunning] = useState(null);
  useEffect(() => {
    try {
      return service.subscribeForStudent({ uid: user.uid, invitationId: invitation.id }, (items) => setRunning(items.find((r) => r.status === RECORDING_STATUS.recording) || null), () => setRunning(null));
    } catch { return undefined; }
  }, [invitation.id, service, user.uid]);
  useStudentLocalAudio({ recording: running, stream, service });
  if (!running) return null;
  // in the room's top bar a short word when the bar is tight (`.lr-top.is-compact`); the full sentence stays its name
  return <div className="rec-indicator" role="status" aria-label="Tundi salvestatakse · Урок записывается" title="Tundi salvestatakse · Урок записывается">
    <span className="rec-dot" aria-hidden="true" /> <span className="rec-indicator__long">Tundi salvestatakse · Урок записывается</span><span className="rec-indicator__short" aria-hidden="true">Salvestatakse</span>
  </div>;
}
