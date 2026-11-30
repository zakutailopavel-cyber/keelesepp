import { requireFirebaseClient } from './client.js';

// „Link õpilasele” (functions/sheet-link.js, docs/SHEET_LINK.md): a shared link to one published sheet of a course
// lesson. Staff make and cancel it; whoever opens /l/<token> fills the sheet without a login. Everything goes through
// staffOperationsApi — the collections behind it have no client rules.
const defaultStaffOperationsUrl = 'https://us-central1-keelesepp-5136b.cloudfunctions.net/staffOperationsApi';
const baseUrl = () => String(import.meta.env.VITE_STAFF_OPERATIONS_API_URL || defaultStaffOperationsUrl).replace(/\/$/, '');

async function post(path, body, idToken = '') {
  const response = await globalThis.fetch(`${baseUrl()}${path}`, {
    method: 'POST',
    headers: { ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}), 'Content-Type': 'application/json' },
    body: JSON.stringify(body || {}),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error || 'Päring ebaõnnestus.'), { status: response.status });
  return data;
}

async function staffPost(action, body) {
  const { auth } = requireFirebaseClient();
  if (!auth.currentUser) throw new Error('Logi uuesti sisse.');
  return post(`/sheet-link/staff/${action}`, body, await auth.currentUser.getIdToken());
}

export const sheetLinkService = {
  // → { phase, url, expiresAt, state, workCount, reused }: a second click gives the same active link
  create: ({ lessonId, phase }) => staffPost('create', { lessonId, phase, origin: globalThis.location?.origin || '' }),
  cancel: ({ lessonId, phase }) => staffPost('cancel', { lessonId, phase }),
  // the lesson's active links (and its works, for the next step „Tööd lingi kaudu”)
  status: ({ lessonId }) => staffPost('status', { lessonId }),
};

// ---- the guest's device: the work id + secret stay in localStorage, one work per link
const storeKey = (token) => `sheetLinkWork:${String(token).slice(0, 12)}`;

export const guestWorkStore = {
  read(token) {
    try {
      const value = JSON.parse(globalThis.localStorage?.getItem(storeKey(token)) || 'null');
      return value && value.token === token && value.workId && value.secret ? value : null;
    } catch { return null; }
  },
  write(token, { workId, secret }) {
    try { globalThis.localStorage?.setItem(storeKey(token), JSON.stringify({ token, workId, secret })); } catch { /* a private window: the work lives until the tab closes */ }
  },
  clear(token) {
    try { globalThis.localStorage?.removeItem(storeKey(token)); } catch { /* nothing kept */ }
  },
};

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new globalThis.FileReader();
    reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
    reader.onerror = () => reject(new Error('Salvestust ei saanud lugeda.'));
    reader.readAsDataURL(blob);
  });
}

export const guestSheetService = {
  open: ({ token, workId = '', secret = '' }) => post('/sheet-link/guest/open', { token, workId, secret }),
  start: ({ token, name }) => post('/sheet-link/guest/start', { token, name }),
  // the repository the worksheet player uses (same methods as worksheetAssignments' homework service)
  repository({ token, workId, secret }) {
    const work = { token, workId, secret };
    return {
      saveWorksheetDraft: ({ answers }) => post('/sheet-link/guest/save', { ...work, answers }),
      submitWorksheet: ({ answers, score, errorLog }) => post('/sheet-link/guest/submit', { ...work, answers, score, errorLog }),
      saveSelfAssessment: ({ difficulty, comment }) => post('/sheet-link/guest/assess', { ...work, difficulty, comment }),
      uploadRecording: async ({ blockId, blob }) => post('/sheet-link/guest/recording', { ...work, blockId, contentType: blob.type || 'audio/webm', data: await blobToBase64(blob) }),
    };
  },
};
