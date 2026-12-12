import { BookOpen, ChevronsLeft, ChevronsRight, ClipboardCheck, Languages, ListChecks } from 'lucide-react';
import { Suspense, useCallback, useState } from 'react';
import { LoadingState } from '../../components/ui/index.js';
import RoomPartBoundary from './RoomPartBoundary.jsx';
import './teacherSidePanel.css';

// The teacher's side panel of the lesson room (owner 2026-12-12, mockup A „puhas ekraan”): the sheet stays alone in the
// middle; everything only the teacher needs — the lesson's words, the learner's mistakes and earlier hints, the plan
// with the sheet's teacher page, the homework — lies in one panel on the right with tabs. It folds away („»”); its
// state (open, tab) is kept in this browser. Desktop and tablet only (a phone keeps its own room layout).
export const PANEL_TABS = Object.freeze([
  { id: 'words', label: 'Sõnad', icon: Languages },
  { id: 'rules', label: 'Reeglid', icon: BookOpen },
  { id: 'plan', label: 'Plaan', icon: ListChecks },
  { id: 'homework', label: 'Kodutöö', icon: ClipboardCheck },
]);
const TAB_IDS = PANEL_TABS.map((tab) => tab.id);
const STORE = 'keelesepp.liveTeacherPanel';

export function readPanelState(width = globalThis.innerWidth || 1280) {
  let saved = null;
  try { saved = JSON.parse(globalThis.localStorage?.getItem(STORE) || 'null'); } catch { saved = null; }
  return {
    // first time: open on a wide screen, folded on a tablet (the sheet needs the room)
    open: typeof saved?.open === 'boolean' ? saved.open : width >= 1100,
    tab: TAB_IDS.includes(saved?.tab) ? saved.tab : 'plan',
  };
}

function savePanelState(state) {
  try { globalThis.localStorage?.setItem(STORE, JSON.stringify(state)); } catch { /* private window */ }
}

/** The panel's state: { open, tab, show(tab), fold(), unfold() } — remembered in this browser. */
export function useTeacherPanel() {
  const [state, setState] = useState(() => readPanelState());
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

/**
 * `panel` from useTeacherPanel; `tabs` { words, rules, plan, homework }: the content of each tab (a node; the plan is
 * always mounted — the board's sheet puts its teacher page into it); `badges` { tabId: number } on folded / other tabs.
 */
export default function TeacherSidePanel({ panel, tabs, badges = {} }) {
  const count = Object.values(badges).reduce((sum, value) => sum + (value || 0), 0);
  // folded, the panel stays mounted (hidden): the open sheet keeps its teacher page in „Plaan”, not under the sheet
  return <>
    {!panel.open ? <button type="button" className="lr-tpanel-open" aria-label="Ava õpetaja paneel" title="Ava õpetaja paneel (sõnad, reeglid, plaan, kodutöö)" onClick={panel.unfold}>
      <ChevronsLeft size={18} aria-hidden="true" />
      {PANEL_TABS.map(({ id, icon: Icon, label }) => <span key={id} className="lr-tpanel-open__tab" title={label}><Icon size={17} aria-hidden="true" />{badges[id] ? <i className="lr-tpanel-badge">{badges[id]}</i> : null}</span>)}
      {count ? <span className="sr-only">{count} uut</span> : null}
    </button> : null}
    <aside className="lr-tpanel" aria-label="Õpetaja paneel" hidden={!panel.open}>
      <header className="lr-tpanel__head">
        <div className="lr-tpanel__tabs" role="tablist" aria-label="Õpetaja paneel">
          {PANEL_TABS.map(({ id, label }) => <button key={id} type="button" role="tab" id={`lr-tpanel-tab-${id}`} aria-selected={panel.tab === id} aria-controls={`lr-tpanel-${id}`}
            className={panel.tab === id ? 'is-active' : ''} onClick={() => panel.show(id)}>
            {label}{badges[id] && panel.tab !== id ? <i className="lr-tpanel-badge">{badges[id]}</i> : null}
          </button>)}
        </div>
        <button type="button" className="lr-icon lr-tpanel__fold" aria-label="Peida õpetaja paneel" title="Peida paneel — tööleht saab rohkem ruumi" onClick={panel.fold}><ChevronsRight size={18} aria-hidden="true" /></button>
      </header>
      {PANEL_TABS.map(({ id, label }) => {
        const active = panel.tab === id;
        // the plan stays mounted (the sheet's teacher page is portalled into it); the others only while shown
        if (!active && id !== 'plan') return null;
        return <div key={id} id={`lr-tpanel-${id}`} role="tabpanel" aria-labelledby={`lr-tpanel-tab-${id}`} aria-label={label} className="lr-tpanel__body" hidden={!active}>
          <RoomPartBoundary label="Seda paneeli"><Suspense fallback={<LoadingState label="Laen…" />}>{tabs[id]}</Suspense></RoomPartBoundary>
        </div>;
      })}
    </aside>
  </>;
}
