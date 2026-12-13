import { useEffect, useState } from 'react';
import { markAssistFor } from '../../services/firebase/markTopic.js';

const EMPTY = Object.freeze({ loading: false, recorded: false, offered: null, previous: null, hasCourse: false, difficulties: [], draft: '', suggestion: null });

/**
 * The recorded lesson's help for the lesson panel (features/calendar/markAssist.js): chips, the note draft, the course
 * lesson the recording points to. `item` null = nothing is read. Waits for the catalogue the panel already loads, so
 * the course is never read twice; any failure gives the empty help (the panel works as without a recording).
 */
export function useMarkAssist(item, user, { catalog = null, student = null, history = [], load = markAssistFor } = {}) {
  // kept with the lesson it was read for: another lesson (or none) shows the empty help at once
  const [loaded, setLoaded] = useState({ key: '', value: EMPTY });
  const key = item && user?.uid && catalog ? `${item.occurrenceId}|${item.studentId}|${user.uid}` : '';
  useEffect(() => {
    if (!key) return undefined;
    let live = true;
    Promise.resolve().then(() => load(item, user, { catalog, ...(student ? { student } : {}), lessons: history }))
      .then((value) => { if (live) setLoaded({ key, value: { ...EMPTY, ...value, loading: false } }); })
      .catch(() => { if (live) setLoaded({ key, value: EMPTY }); });
    return () => { live = false; };
    // the item, the card and the journal of one key do not change while the panel is open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return key && loaded.key === key ? loaded.value : EMPTY;
}
