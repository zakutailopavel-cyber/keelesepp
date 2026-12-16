import { Suspense, useMemo, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { lazyComponent } from '../../app/lazyComponent.js';
import { LEVELS } from './levelPercent.js';
import { DETAIL_SKILLS, skillDetail } from './skillDetail.js';
import { skillHeadline, skillPage } from './skillPage.js';
import './profiil.css';

// The top of „Profiil” (owner OK 2026-12-16, docs/review/profiil-maket): ONE level (Keeleprofiil's, the Harno four
// skills) with its sentence, and six skill tiles — each with its main error and its main strength. A tile opens the
// skill page (SkillPage.jsx) in place of the tiles. `view` = keeleprofiilView(); `data` = { assignments, recordings,
// words, practice } of the subject. Staff only.

const SkillPage = lazyComponent(() => import('./SkillPage.jsx'));

function Tile({ skill, head, onOpen }) {
  const level = skill.level;
  return (
    <button type="button" className={`pf-tile${level ? '' : ' is-empty'}`} onClick={() => onOpen(skill.key)} aria-label={`${skill.label}: ava kõik`}>
      <span className="pf-tile__name">{skill.label}<ChevronRight size={16} aria-hidden="true" /></span>
      <span className="pf-tile__lv">{level ? level.text : skill.value || '—'}</span>
      <span className="pf-tile__facts">{skill.facts?.[0] ? `${skill.facts[0][0]}: ${skill.facts[0][1]}` : level ? '' : 'andmeid vähe'}</span>
      {head.bad ? <span className="pf-tile__bad">✗ {head.bad}</span> : null}
      {head.good ? <span className="pf-tile__good">✓ {head.good}</span> : null}
    </button>
  );
}

export default function ProfiilTop({ view, data, now, reviewService = null, name = '', onGoal = null }) {
  const [open, setOpen] = useState('');
  const heads = useMemo(() => Object.fromEntries(DETAIL_SKILLS.map((key) => {
    try { return [key, skillHeadline(skillPage(skillDetail(key, data, { now })))]; } catch { return [key, { bad: '', good: '' }]; }
  })), [data, now]);
  if (!view) return null;
  if (open) {
    return <Suspense fallback={<p className="form-hint">Laen…</p>}><SkillPage key={open} skill={open} data={data} now={now} onBack={() => setOpen('')} reviewService={reviewService} recordings={data.recordings} onGoal={onGoal} /></Suspense>;
  }
  const { overall } = view;
  const at = overall ? LEVELS.indexOf(overall.level) : -1;
  const fill = overall ? ((at + overall.pct / 100) / LEVELS.length) * 100 : 0;
  const tiles = [...view.skills, ...view.base];
  return (
    <section className="pf-top" aria-label={`Profiil${name ? ` · ${name}` : ''}`}>
      <div className="pf-hero">
        <div className="pf-hero__lv">
          <b>{overall ? overall.text : '—'}</b>
          <span>{overall ? `${overall.confidence || ''} · Harno 4 osaoskuse järgi` : 'üldtaseme jaoks on vaja vähemalt kahte osaoskust'}</span>
        </div>
        {overall ? <div className="pf-hero__bar" aria-hidden="true"><i style={{ width: `${fill}%` }} /></div> : null}
        {overall ? <div className="pf-hero__ticks" aria-hidden="true">{LEVELS.map((l) => <span key={l}>{l}</span>)}</div> : null}
        {view.sentence ? <p className="pf-hero__say">{view.sentence}</p> : null}
      </div>
      <div className="pf-tiles">{tiles.map((s) => <Tile key={s.key} skill={s} head={heads[s.key] || {}} onOpen={setOpen} />)}</div>
      <p className="form-hint pf-hint">Vajuta osaoskusele: mis tuleb hästi, vead reegli kaupa näidetega ja tööleht nendest vigadest.</p>
    </section>
  );
}
