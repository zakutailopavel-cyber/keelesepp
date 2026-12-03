import { Check, Clock3, Copy, Eye, Video } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '../../components/ui/index.js';
import { presenceService } from '../../services/firebase/presence.js';
import { inviteWaitState, joinLink, waitClock } from './inviteWait.js';

// The top-bar pill while an invitation waits: how long, and where the student is.
export function InviteWaitPill({ wait }) {
  return <span className={`lr-pill lw-wait ${wait.seen ? 'is-seen' : 'is-away'}`} role="status"><Clock3 size={15} aria-hidden="true" /> Ootan {waitClock(wait.waited)} · {wait.line}</span>;
}

// Under the top bar: the three steps and, when the student is not on the site, the direct link to send.
export function InviteWaitSteps({ invitation, wait }) {
  const [copied, setCopied] = useState(false);
  const url = joinLink(invitation.id);
  const copy = async () => {
    try { await globalThis.navigator?.clipboard?.writeText(url); setCopied(true); globalThis.setTimeout(() => setCopied(false), 2500); } catch { setCopied(false); }
  };
  const steps = [['Kutse saadetud', Check], ['Õpilane nägi kutset', Eye], ['Liitus', Video]];
  return <div className="lw-wait-bar" aria-label="Õpilase ootamine">
    <ol className="lw-wait-steps">{steps.map(([label, Icon], index) => <li key={label} className={index < wait.step ? 'is-done' : index === wait.step ? 'is-now' : ''}><Icon size={14} aria-hidden="true" /> {label}</li>)}</ol>
    {wait.showLink ? <div className="lw-wait-link">
      <span>{invitation.studentName} ei ole saidil. Saada talle otselink — see avab tunni kohe.</span>
      <input aria-label="Tunni otselink" readOnly value={url} onFocus={(event) => event.target.select()} />
      <Button variant="secondary" onClick={copy}><Copy size={16} /> {copied ? 'Kopeeritud' : 'Kopeeri link'}</Button>
    </div> : null}
  </div>;
}

// the student's last visit (live) and a clock that ticks every second
export function useInviteWait(invitation, seenService = presenceService) {
  const [seenAt, setSeenAt] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const uid = invitation?.studentUid || '';
  useEffect(() => {
    if (!uid) return undefined;
    let unsubscribe = () => {};
    try { unsubscribe = seenService.watchSeen(uid, setSeenAt, () => {}); } catch { /* offline or no access: the wait still shows */ }
    return () => unsubscribe?.();
  }, [uid, seenService]);
  useEffect(() => {
    if (!invitation) return undefined;
    const timer = globalThis.setInterval(() => setNow(Date.now()), 1000);
    return () => globalThis.clearInterval(timer);
  }, [invitation]);
  return invitation ? inviteWaitState(invitation, seenAt, now) : null;
}
