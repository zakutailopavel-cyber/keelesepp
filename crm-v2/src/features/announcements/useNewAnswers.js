import { useEffect, useState } from 'react';
import { announcementResponsesService } from '../../services/firebase/announcementResponses.js';
import { SEEN_EVENT, countNew, readSeen } from './newAnswers.js';

const EMPTY = { total: 0, byAnnouncement: {} };

export function useNewAnswers(enabled, service = announcementResponsesService) {
  const [responses, setResponses] = useState([]);
  const [seen, setSeen] = useState(readSeen);
  useEffect(() => {
    if (!enabled || !service?.subscribeRecent) return undefined;
    try { return service.subscribeRecent(setResponses, () => setResponses([])); } catch { return undefined; }
  }, [enabled, service]);
  useEffect(() => {
    const refresh = () => setSeen(readSeen());
    globalThis.addEventListener?.(SEEN_EVENT, refresh);
    globalThis.addEventListener?.('storage', refresh);
    return () => { globalThis.removeEventListener?.(SEEN_EVENT, refresh); globalThis.removeEventListener?.('storage', refresh); };
  }, []);
  return enabled ? countNew(responses, seen) : EMPTY;
}
