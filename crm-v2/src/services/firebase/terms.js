import { doc, getDoc } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { call } from './learnerEmails.js';

// Kasutustingimuste versioonid (functions/terms-service.js, docs/TERMS_VERSIONS.md). The confirmation e-mail switch
// emailSettings/terms (no document = OFF) is read here by the administrator and written only by staffOperationsApi
// /terms/settings; which version a card's accounts accepted comes from /terms/status (administrator only, the log
// termsAcceptances is server-only).
export const termsService = {
  async getSettings() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'emailSettings', 'terms'));
    return { confirmationEnabled: snapshot.exists() && snapshot.data().confirmationEnabled === true };
  },
  saveSettings({ confirmationEnabled }) {
    return call('/terms/settings', { confirmationEnabled: confirmationEnabled === true });
  },
  sendTest() {
    return call('/terms/test', {});
  },
  // { studentId } or { uid } → { current, versions, rows: [{ uid, name, email, role, version, current, derived, history }] }
  status(query) {
    return call('/terms/status', query);
  },
};
