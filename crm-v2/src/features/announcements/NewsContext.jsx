import { createContext, useContext } from 'react';

// „Uudised”: the caller's news items, loaded once with the announcements after login (AnnouncementGate).
// `enabled` is false for staff, the admin's preview and the staff „student role” — they see article previews only.
export const NewsContext = createContext({ enabled: false, items: [], unread: 0, markRead: async () => false, answer: async () => false });
export const useNews = () => useContext(NewsContext);

// „Hiljem” hides the window for this login: kept per tab (sessionStorage) and cleared when the account logs out
const laterKey = (uid) => `keelesepp.news.later.${uid}`;
export function isLater(uid) {
  try { return globalThis.sessionStorage?.getItem(laterKey(uid)) === '1'; } catch { return false; }
}
export function setLater(uid, on = true) {
  try {
    if (on) globalThis.sessionStorage?.setItem(laterKey(uid), '1');
    else globalThis.sessionStorage?.removeItem(laterKey(uid));
  } catch { /* private window: the window simply comes back */ }
}
