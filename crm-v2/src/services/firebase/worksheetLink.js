import { requireFirebaseClient } from './client.js';

// „Saada link” (functions/worksheet-link.js): a teacher sends a constructor sheet as a link to children without a
// login (optionally for one card). Whoever opens /leht/<token> fills it at once and writes only a name; each device
// has its own attempt. Everything goes through staffOperationsApi — the collections behind it have no client rules.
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
  return post(`/worksheet-link/staff/${action}`, body, await auth.currentUser.getIdToken());
}

export const worksheetLinkService = {
  // → { id, url, expiresAt, assignmentId, title }
  create: ({ worksheetDoc, title, subject, level, lessonId, phase, sheetKey, studentId, days, note }) => staffPost('create', { worksheetDoc, title, subject, level, lessonId, phase, sheetKey, studentId, days, note, origin: globalThis.location?.origin || '' }),
  // this sheet's links with their numbers of attempts and hand-ins
  list: ({ sheetKey }) => staffPost('list', { sheetKey }),
  // a link's sheet and every child's answers
  attempts: ({ linkId }) => staffPost('attempts', { linkId }),
  seen: ({ attemptId }) => staffPost('seen', { attemptId }),
  // the bell: hand-ins on the teacher's own links not yet looked at
  inbox: () => staffPost('inbox', {}).then((data) => data.items || []),
};

// ---- the child's device: the attempt id + secret stay in localStorage, one attempt per link and browser
const storeKey = (token) => `worksheetLinkAttempt:${String(token).slice(0, 12)}`;

export const linkAttemptStore = {
  read(token) {
    try {
      const value = JSON.parse(globalThis.localStorage?.getItem(storeKey(token)) || 'null');
      return value && value.token === token && value.attemptId && value.secret ? value : null;
    } catch { return null; }
  },
  write(token, { attemptId, secret }) {
    try { globalThis.localStorage?.setItem(storeKey(token), JSON.stringify({ token, attemptId, secret })); } catch { /* a private window: the attempt lives until the tab closes */ }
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

export const worksheetLinkGuestService = {
  // → { sheet, attempt } — attempt.secret only when the server just made a new attempt for this device
  open: ({ token, attemptId = '', secret = '' }) => post('/worksheet-link/guest/open', { token, attemptId, secret }),
  // the repository the worksheet player uses (same methods as the homework service) + the child's typed name
  repository({ token, attemptId, secret }) {
    const attempt = { token, attemptId, secret };
    return {
      saveWorksheetDraft: ({ answers, childName = '' }) => post('/worksheet-link/guest/save', { ...attempt, answers, childName }),
      submitWorksheet: ({ answers, score, errorLog, childName = '' }) => post('/worksheet-link/guest/submit', { ...attempt, answers, score, errorLog, childName }),
      saveSelfAssessment: ({ difficulty, comment }) => post('/worksheet-link/guest/assess', { ...attempt, difficulty, comment }),
      // a spoken answer goes to Storage through the server (the child has no account)
      uploadRecording: async ({ blockId, blob }) => post('/worksheet-link/guest/recording', { ...attempt, blockId, contentType: blob.type || 'audio/webm', data: await blobToBase64(blob) }),
    };
  },
};
