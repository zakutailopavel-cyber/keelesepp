import { doc, getDoc, onSnapshot, setDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';

// „Räägi” with the school Mac as the tutor (docs/RAAGI_APP.md „Maci pakkuja”, tools/raagi-worker): one learner turn =
// `tutorTurns/{studentId}_{ms}` (firestore.rules) + his recording in Storage `homework/{studentId}/raagi_<id>.<ext>`
// (the student's own folder: he and his staff only). The Mac answers in the same document: { status: 'done' | 'failed',
// heard, lang, judgement, reply, say, advance, together?, answer?, replyAudioPath?, ms }.
// `raagiWorker/mac` { at, models } is the Mac's heartbeat: the app sends turns to the Mac only when it is fresh.
export const MAC_FRESH_MS = 3 * 60 * 1000;

export const tutorTurnsService = {
  async macAlive(now = Date.now()) {
    const { db } = requireFirebaseClient();
    const snap = await getDoc(doc(db, 'raagiWorker', 'mac')).catch(() => null);
    const at = Date.parse(snap?.exists() ? snap.data()?.at || '' : '');
    return Number.isFinite(at) && now - at <= MAC_FRESH_MS;
  },
  async upload(path, blob) {
    const { storage } = requireFirebaseClient();
    await uploadBytes(ref(storage, path), blob, { contentType: String(blob.type || 'audio/webm').split(';')[0] });
    return path;
  },
  async create(id, data) {
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'tutorTurns', id), data);
  },
  // the Mac's answer, or null after `timeoutMs`
  waitFor(id, timeoutMs = 12000) {
    const { db } = requireFirebaseClient();
    return new Promise((resolve) => {
      let unsubscribe = () => {};
      const timer = globalThis.setTimeout(() => { unsubscribe(); resolve(null); }, timeoutMs);
      unsubscribe = onSnapshot(doc(db, 'tutorTurns', id), (snap) => {
        const data = snap.data();
        if (data && ['done', 'failed'].includes(data.status)) { globalThis.clearTimeout(timer); unsubscribe(); resolve(data); }
      }, () => { globalThis.clearTimeout(timer); resolve(null); });
    });
  },
  async audioUrl(path) {
    const { storage } = requireFirebaseClient();
    return getDownloadURL(ref(storage, path));
  },
};
