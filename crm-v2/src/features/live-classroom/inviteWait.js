import { timestampMillis } from './invitationModel.js';

// „Ootan õpilast” (owner 2026-12-03, mockup): while an invitation waits, the teacher sees how long, whether the
// student's app has shown it (the overlay writes users/{uid}.lastSeenAt the moment it shows an invitation) and, when
// the student is not on the site after a short wait, the direct link to send.
export const LINK_HINT_AFTER_MS = 45_000;

export function waitClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

const dayStart = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
export function seenLabel(seenMs, now) {
  if (!seenMs) return 'pole veel saidil käinud';
  const time = new Date(seenMs).toLocaleTimeString('et-EE', { hour: '2-digit', minute: '2-digit' });
  const days = Math.round((dayStart(now) - dayStart(seenMs)) / 86_400_000);
  if (days <= 0) return `viimati täna ${time}`;
  if (days === 1) return `viimati eile ${time}`;
  if (days < 7) return `viimati ${days} päeva tagasi`;
  return `viimati ${new Date(seenMs).toLocaleDateString('et-EE', { day: 'numeric', month: 'numeric' })}`;
}

// { waited, seen, step: 1 sent | 2 the student saw it, status line, showLink }
export function inviteWaitState(invitation, seenAt, now) {
  const created = timestampMillis(invitation?.createdAt) || Date.parse(invitation?.createdAtIso || '') || now;
  const seenMs = timestampMillis(seenAt) || 0;
  const waited = Math.max(0, now - created);
  // a little slack: the student's clock-free server time can be a second before the teacher's createdAt
  const seen = Boolean(seenMs) && seenMs >= created - 5_000;
  const line = seen ? 'õpilane nägi kutset — ootan, kuni ta vajutab „Liitu”' : `õpilane pole saidil (${seenLabel(seenMs, now)})`;
  return { waited, seen, step: seen ? 2 : 1, line, showLink: !seen && waited >= LINK_HINT_AFTER_MS };
}

export const joinLink = (invitationId, origin = globalThis.location?.origin || '') => `${origin}/live-classroom?invitation=${encodeURIComponent(invitationId)}`;
