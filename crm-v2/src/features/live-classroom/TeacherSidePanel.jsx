import { ArrowLeft, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Suspense } from 'react';
import { LESSON_LAYER, PANEL_TABS } from './teacherPanelState.js';
import { LoadingState } from '../../components/ui/index.js';
import RoomPartBoundary from './RoomPartBoundary.jsx';
import './teacherSidePanel.css';

// The teacher's side panel of the lesson room (owner 2026-12-12, mockup A „puhas ekraan”): the sheet stays alone in the
// middle; everything only the teacher needs — the lesson's words, the learner's mistakes and earlier hints, the plan
// with the sheet's teacher page, the homework — lies in one panel on the right with tabs. It folds away („»”); its
// state (open, tab) is kept in this browser. Desktop and tablet only (a phone keeps its own room layout).
/**
 * `panel` from useTeacherPanel; `tabs` { words, rules, plan, homework }: the content of each tab (a node; the plan is
 * always mounted — the board's sheet puts its teacher page into it); `badges` { tabId: number } on folded / other tabs.
 * `top`: a card above the tabs that stays visible on every tab („Õpilane räägib · otse”, 2026-12-20); null = none.
 * `lesson`: Kiht 1 „Tund” of the layered room (LessonLayer.jsx, owner OK on the mockup 2026-12-20). With it the panel
 * opens on Kiht 1 (the `top` card + `lesson`); the tabs are Kiht 2 („⋯ Rohkem”) behind „← Tund”.
 */
export default function TeacherSidePanel({ panel, tabs, badges = {}, top = null, lesson = null }) {
  // a tab without content (null — „Praegu” in a lesson without a minute plan) is not shown; its saved choice → „Plaan”
  const shown = PANEL_TABS.filter(({ id }) => tabs[id] != null);
  const layered = lesson != null;
  const inTabs = shown.some(({ id }) => id === panel.tab);
  const current = inTabs ? panel.tab : layered ? LESSON_LAYER : 'plan';
  const onLesson = current === LESSON_LAYER;
  const count = Object.values(badges).reduce((sum, value) => sum + (value || 0), 0);
  // folded, the panel stays mounted (hidden): the open sheet keeps its teacher page in „Plaan”, not under the sheet
  return <>
    {!panel.open ? <button type="button" className="lr-tpanel-open" aria-label="Ava õpetaja paneel" title="Ava õpetaja paneel (sõnad, reeglid, plaan, kodutöö)" onClick={panel.unfold}>
      <ChevronsLeft size={18} aria-hidden="true" />
      {shown.map(({ id, icon: Icon, label }) => <span key={id} className="lr-tpanel-open__tab" title={label}><Icon size={17} aria-hidden="true" />{badges[id] ? <i className="lr-tpanel-badge">{badges[id]}</i> : null}</span>)}
      {count ? <span className="sr-only">{count} uut</span> : null}
    </button> : null}
    <aside className="lr-tpanel" aria-label="Õpetaja paneel" hidden={!panel.open}>
      {layered && onLesson ? <header className="lr-tpanel__head lr-tpanel__head--lesson">
        <h2 className="lr-tpanel__title">Tund</h2>
        <button type="button" className="lr-tpanel__more" onClick={() => panel.show(shown[0]?.id || 'plan')}>⋯ Rohkem</button>
        <button type="button" className="lr-icon lr-tpanel__fold" aria-label="Peida õpetaja paneel" title="Peida paneel — tööleht saab rohkem ruumi" onClick={panel.fold}><ChevronsRight size={18} aria-hidden="true" /></button>
      </header> : <header className="lr-tpanel__head">
        {layered ? <button type="button" className="lr-icon lr-tpanel__back" aria-label="Tagasi: Tund" title="Tagasi tunni vaatesse" onClick={() => panel.show(LESSON_LAYER)}><ArrowLeft size={18} aria-hidden="true" /></button> : null}
        <div className="lr-tpanel__tabs" role="tablist" aria-label="Õpetaja paneel">
          {shown.map(({ id, label }) => <button key={id} type="button" role="tab" id={`lr-tpanel-tab-${id}`} aria-selected={current === id} aria-controls={`lr-tpanel-${id}`}
            className={current === id ? 'is-active' : ''} onClick={() => panel.show(id)}>
            {label}{badges[id] && current !== id ? <i className="lr-tpanel-badge">{badges[id]}</i> : null}
          </button>)}
        </div>
        <button type="button" className="lr-icon lr-tpanel__fold" aria-label="Peida õpetaja paneel" title="Peida paneel — tööleht saab rohkem ruumi" onClick={panel.fold}><ChevronsRight size={18} aria-hidden="true" /></button>
      </header>}
      {/* the live text stays mounted on every layer (it keeps its lines); in the layered room it is seen only on Kiht 1 */}
      {top ? <div className={`lr-tpanel__live${layered ? ' is-layered' : ''}`} hidden={layered && !onLesson}><RoomPartBoundary label="Otse teksti"><Suspense fallback={null}>{top}</Suspense></RoomPartBoundary></div> : null}
      {layered ? <div className="lr-tpanel__body lr-tpanel__lesson" role="region" aria-label="Tund praegu" hidden={!onLesson}>
        <RoomPartBoundary label="Tunni vaadet"><Suspense fallback={<LoadingState label="Laen…" />}>{lesson}</Suspense></RoomPartBoundary>
      </div> : null}
      {shown.map(({ id, label }) => {
        const active = current === id;
        // the plan stays mounted (the sheet's teacher page is portalled into it); the others only while shown
        if (!active && id !== 'plan') return null;
        return <div key={id} id={`lr-tpanel-${id}`} role="tabpanel" aria-labelledby={`lr-tpanel-tab-${id}`} aria-label={label} className="lr-tpanel__body" hidden={!active}>
          <RoomPartBoundary label="Seda paneeli"><Suspense fallback={<LoadingState label="Laen…" />}>{tabs[id]}</Suspense></RoomPartBoundary>
        </div>;
      })}
    </aside>
  </>;
}
