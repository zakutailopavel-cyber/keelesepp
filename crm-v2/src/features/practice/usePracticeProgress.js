import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { presenceService } from '../../services/firebase/presence.js';
import { localDate } from '../../utils/localDate.js';
import { learnStreak, newerPractice, nextPracticeToday, readLocalPractice, todayOf, writeLocalPractice, xpOf } from './progress.js';
import { recordResults } from './grammarStats.js';
import { recordOwn } from './engine/ownSchedule.js';

// One copy of „Täna” progress for the whole cabinet: the account's `practice` map (read at sign-in) merged with this
// browser's copy, updated at once on screen and saved in the background. Every user of this hook (Täna, the pet, the
// XP recorder) hears the same change through one window event.
export const PROGRESS_EVENT = 'ks-practice-progress';

const announce = (practice) => {
  try { globalThis.dispatchEvent?.(new globalThis.CustomEvent(PROGRESS_EVENT, { detail: practice })); } catch { /* old browsers */ }
};

/**
 * save({ done: [stepKey], xp }) ticks steps / adds XP (capped, progress.js). In the staff preview (`readOnly`) nothing is
 * written anywhere. `service` is presence.js (injected in tests).
 */
export function usePracticeProgress(user, { readOnly = false, service = presenceService, now } = {}) {
  const uid = user?.uid || '';
  const [practice, setPracticeState] = useState(() => newerPractice(user?.profile?.practice || {}, readOnly ? {} : readLocalPractice(uid)));
  const latest = useRef(practice);
  const setPractice = useCallback((next) => { latest.current = next; setPracticeState(next); }, []);
  useEffect(() => {
    const onChange = (event) => { if (event.detail) setPractice(newerPractice(latest.current, event.detail)); };
    globalThis.addEventListener?.(PROGRESS_EVENT, onChange);
    return () => globalThis.removeEventListener?.(PROGRESS_EVENT, onChange);
  }, [setPractice]);
  const date = localDate(now ? new Date(now) : new Date());

  const save = useCallback(async (update) => {
    const next = nextPracticeToday(latest.current, { ...update, date });
    setPractice(next);
    if (readOnly || !uid) return next;
    writeLocalPractice(uid, next);
    announce(next);
    try {
      const saved = await service.saveToday?.(uid, { ...update, date });
      if (saved) { writeLocalPractice(uid, saved); announce(saved); }
    } catch { /* kept in this browser; the next save carries it */ }
    return next;
  }, [date, readOnly, service, setPractice, uid]);

  // a finished Harjuta practice's first answers → practice.grammar (grammarStats.recordResults); the staff preview only
  // shows it on screen for this visit
  // the learner's own lesson sentences („Paranda oma lause”) of the same practice → practice.own (ownSchedule.js)
  const saveGrammar = useCallback(async (results, options = {}) => {
    const own = recordOwn(latest.current.own, results, { date });
    const next = { ...latest.current, grammar: recordResults(latest.current.grammar, results, { ...options, date }), ...(own ? { own } : {}) };
    setPractice(next);
    if (readOnly || !uid) return next;
    announce(next);
    try {
      const saved = await service.saveGrammar?.(uid, results, { ...options, date });
      if (saved) announce(saved);
    } catch { /* shown for this visit; the next save carries only its own answers */ }
    if (own) {
      try {
        const saved = await service.saveOwn?.(uid, results, { date });
        if (saved) announce(saved);
      } catch { /* shown for this visit; the sentence may come again tomorrow */ }
    }
    return next;
  }, [date, readOnly, service, setPractice, uid]);

  const today = useMemo(() => todayOf(practice, date), [practice, date]);
  const streak = useMemo(() => learnStreak(practice.learnDays || [], date), [practice, date]);
  return { practice, today, streak, xp: Math.max(0, Number(practice.xp) || 0), save, saveGrammar, grammar: practice.grammar || null, xpOf };
}
