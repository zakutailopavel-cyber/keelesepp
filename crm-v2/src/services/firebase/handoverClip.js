import { requireFirebaseClient } from './client.js';

// „▶ Kuula viimast katset (20 s)” (docs/HANDOVER_CARD.md „Heli asendajale”): functions/handover-clip-api.js checks the
// card on every request (admin, the card's teachers, or the substitute while the confirmed card is theirs) and sends
// the learner's last ~20 s as audio/mp4, or 204 when there is none. Nothing is cached: the blob lives in this page.
const defaultUrl = 'https://us-central1-keelesepp-5136b.cloudfunctions.net/handoverClipApi';

export const handoverClipService = {
  /** → { none: true } | { url (object URL, revoke it), date, ms } */
  async fetch(cardId) {
    const { auth } = requireFirebaseClient();
    if (!auth?.currentUser) throw new Error('Logi uuesti sisse.');
    const url = String(import.meta.env.VITE_HANDOVER_CLIP_API_URL || defaultUrl);
    const response = await globalThis.fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await auth.currentUser.getIdToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ cardId }),
    });
    if (response.status === 204) return { none: true };
    if (!response.ok) throw new Error(response.status === 403 ? 'Kaart pole enam sinu.' : 'Heli ei saanud avada.');
    const blob = await response.blob();
    return { url: URL.createObjectURL(blob), date: response.headers.get('X-Clip-Date') || '', ms: Number(response.headers.get('X-Clip-Ms')) || 0 };
  },
  release(url) {
    try { if (url) URL.revokeObjectURL(url); } catch { /* jsdom */ }
  },
};
