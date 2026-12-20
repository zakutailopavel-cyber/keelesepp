import { BookOpen, ClipboardCheck, Languages, ListChecks, Target, Timer } from 'lucide-react';
import { useCallback, useState } from 'react';

// The state of the teacher's side panel in the lesson room (TeacherSidePanel.jsx): open / folded and the tab, kept in
// this browser (a per-viewer convenience; a private window starts from the default).
export const PANEL_TABS = Object.freeze([
  // „Tund praegu” (mockup 1, 2026-12-17): the step of the lesson's own minute plan — only in lessons that have one
  { id: 'now', label: 'Praegu', icon: Timer },
  { id: 'words', label: 'Sõnad', icon: Languages },
  { id: 'rules', label: 'Reeglid', icon: BookOpen },
  { id: 'plan', label: 'Plaan', icon: ListChecks },
  { id: 'homework', label: 'Kodutöö', icon: ClipboardCheck },
  // the learner's goals and today's marks (review 2026-12-17): learner/RoomGoals.jsx
  { id: 'goals', label: 'Eesmärgid', icon: Target },
]);
// 'lesson' = Kiht 1 „Tund” of the layered room (LessonLayer.jsx, 2026-12-20); the tabs above are Kiht 2 „⋯ Rohkem”
export const LESSON_LAYER = 'lesson';
const TAB_IDS = [LESSON_LAYER, ...PANEL_TABS.map((tab) => tab.id)];
const STORE = 'keelesepp.liveTeacherPanel';

export function readPanelState(width = globalThis.innerWidth || 1280, startTab = '') {
  let saved = null;
  try { saved = JSON.parse(globalThis.localStorage?.getItem(STORE) || 'null'); } catch { saved = null; }
  return {
    // first time: open on a wide screen, folded on a tablet (the sheet needs the room)
    open: typeof saved?.open === 'boolean' ? saved.open : width >= 1100,
    // the layered room always opens on Kiht 1 (`startTab`); otherwise the last tab of this browser
    tab: startTab || (TAB_IDS.includes(saved?.tab) ? saved.tab : 'plan'),
  };
}

function savePanelState(state) {
  try { globalThis.localStorage?.setItem(STORE, JSON.stringify(state)); } catch { /* private window */ }
}

/** The panel's state: { open, tab, show(tab), fold(), unfold() } — remembered in this browser. `startTab`: the tab a new room opens on. */
export function useTeacherPanel({ startTab = '' } = {}) {
  const [state, setState] = useState(() => readPanelState(undefined, startTab));
  const update = useCallback((patch) => setState((current) => {
    const next = { ...current, ...patch };
    savePanelState(next);
    return next;
  }), []);
  return {
    ...state,
    show: useCallback((tab) => update({ open: true, ...(TAB_IDS.includes(tab) ? { tab } : {}) }), [update]),
    fold: useCallback(() => update({ open: false }), [update]),
    unfold: useCallback(() => update({ open: true }), [update]),
  };
}

