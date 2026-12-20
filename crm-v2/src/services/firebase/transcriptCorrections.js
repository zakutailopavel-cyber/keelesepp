import { collection, doc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { correctionEntry, correctionId } from '../../features/lesson-recording/transcriptCorrection.js';

// A teacher's correction of one transcript line (docs/LESSON_RECORDING.md § „Täpsus: teacher corrections”):
// `transcriptCorrections/{recordingId}_{lineIdx}`, written by the recording's teacher or an admin, read back to show
// „parandatud”. No delete (firestore.rules): saving again overwrites; the school Mac reads them when it analyses.
export const transcriptCorrectionsService = {
  // `recording` = the part whose `transcript[lineIdx]` is corrected (transcriptCorrection.js sourceRecording)
  async save({ recording, lineIdx, text, user, level = '', keepSame = false }) {
    const entry = correctionEntry({ recording, lineIdx, text, user, level, keepSame });
    if (!entry) return null;
    if (!entry.byUid) throw new Error('Sisselogimine puudub.');
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'transcriptCorrections', correctionId(entry.recordingId, entry.lineIdx)), entry);
    return entry;
  },

  // the corrections of a lesson's parts, by document id; a teacher reads only their own recordings' (the rules
  // allow `teacherUid == uid`), an admin all — one `in` query per 30 parts
  async listForLesson({ ids = [], user, isAdmin = false }) {
    const list = [...new Set(ids.filter(Boolean))];
    if (!list.length || !user?.uid) return {};
    const { db } = requireFirebaseClient();
    const out = {};
    for (let i = 0; i < list.length; i += 30) {
      const filters = [where('recordingId', 'in', list.slice(i, i + 30))];
      if (!isAdmin) filters.push(where('teacherUid', '==', user.uid));
      const snapshot = await getDocs(query(collection(db, 'transcriptCorrections'), ...filters));
      snapshot.docs.forEach((d) => { out[d.id] = d.data(); });
    }
    return out;
  },
};
