import { getBytes, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';
import { answersFile } from '../../features/speech-labels/asrReview.js';

// „Kõnetuvastuse kuldkogum” (docs/LESSON_RECORDING.md „Kõnetuvastuse kohandamine”): Storage `asrReview/{set}/` —
// clips + items.json written by the school Mac (Admin SDK), answers.json written here. storage.rules: admins only.
const base = (set) => `asrReview/${set}`;
const readJson = async (path) => JSON.parse(new globalThis.TextDecoder().decode(await getBytes(ref(requireFirebaseClient().storage, path))));

export const asrReviewService = {
  async items(set) {
    const data = await readJson(`${base(set)}/items.json`);
    return Array.isArray(data?.items) ? data.items : [];
  },

  // {} when nobody has answered yet
  async answers(set) {
    try {
      const data = await readJson(`${base(set)}/answers.json`);
      return data?.answers && typeof data.answers === 'object' ? data.answers : {};
    } catch (error) {
      if (error?.code === 'storage/object-not-found') return {};
      throw error;
    }
  },

  async saveAnswers(set, answers) {
    const { storage } = requireFirebaseClient();
    const blob = new globalThis.Blob([JSON.stringify(answersFile(set, answers))], { type: 'application/json' });
    await uploadBytes(ref(storage, `${base(set)}/answers.json`), blob, { contentType: 'application/json' });
  },

  async audioUrl(set, audio) {
    const { storage } = requireFirebaseClient();
    return getDownloadURL(ref(storage, `${base(set)}/${audio}`));
  },
};
