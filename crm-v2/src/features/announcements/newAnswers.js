// „Teated” in the menu (owner 2026-12-17): the administrator sees how many answers came in since he last opened the
// answers of that announcement — like „Uued kontod”. Only answers that say something count: a consent („Nõustun” /
// „Mul on küsimus”), a question answer or chosen times; a bare „Loetud” of a news article does not. What was seen is
// remembered per browser and per announcement (localStorage), so nothing new is written to the database.
const KEY = 'keelesepp.teated.seen';
export const SEEN_EVENT = 'keelesepp:teated-seen';

const millis = (value) => (typeof value?.toMillis === 'function' ? value.toMillis() : value instanceof Date ? value.getTime() : Number(value) || 0);

export function isMeaningful(response = {}) {
  const answer = response.answer || {};
  if (answer.consent === 'agree' || answer.consent === 'question') return true;
  if (response.responseType === 'question') return Object.values(answer).some((v) => (Array.isArray(v) ? v.length : String(v ?? '').trim()));
  if (response.responseType === 'availability') return Boolean((response.slots || []).length || (response.preferred || []).length || Object.keys(answer).length);
  return false;
}

// the first time in a browser everything before now counts as seen (_since), so the counter starts at 0 and not with
// every old answer of the last weeks
export function readSeen(storage = globalThis.localStorage, now = Date.now()) {
  try {
    const value = JSON.parse(storage?.getItem(KEY) || '{}');
    if (value && typeof value === 'object' && value._since) return value;
    const fresh = { _since: now };
    storage?.setItem(KEY, JSON.stringify(fresh));
    return fresh;
  } catch { return { _since: now }; }
}

export function markSeen(announcementId, now = Date.now(), storage = globalThis.localStorage) {
  try {
    storage?.setItem(KEY, JSON.stringify({ ...readSeen(storage, now), [announcementId]: now }));
    globalThis.dispatchEvent?.(new globalThis.Event(SEEN_EVENT));
  } catch { /* private mode: the count simply stays */ }
}

// { total, byAnnouncement: { id: n } } — answers newer than the last look at that announcement's „Vastused”
export function countNew(responses = [], seen = {}) {
  const byAnnouncement = {};
  for (const response of responses) {
    if (!response.announcementId || !isMeaningful(response)) continue;
    if (millis(response.updatedAt) <= (Number(seen[response.announcementId] ?? seen._since) || 0)) continue;
    byAnnouncement[response.announcementId] = (byAnnouncement[response.announcementId] || 0) + 1;
  }
  return { total: Object.values(byAnnouncement).reduce((sum, n) => sum + n, 0), byAnnouncement };
}
