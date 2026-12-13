import { Suspense, useMemo, useState } from 'react';
import { Card, LoadingState } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { libraryService } from '../../services/firebase/library.js';
import { presenceService } from '../../services/firebase/presence.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { forSubject, itemsOfSubject } from '../students/kokkuvoteSubject.js';
import { subjectsOf, tracksOf } from '../students/subjects.js';
import { LEVELS } from './levelPercent.js';
import { keeleprofiilView, rulerPos } from './keeleprofiilView.js';
import { DETAIL_SKILLS } from './skillDetail.js';
import { lazyComponent } from '../../app/lazyComponent.js';
import './keeleprofiil.css';

// reads like „Kokkuvõte” (a part of them); nothing is written. A teacher gets only their own recordings (listForStudent).
const keeleprofiilRepository = {
  assignments: (studentId) => homeworkService.listWorksheetAssignmentsByStudentIds([studentId]),
  recordings: ({ studentId, user, isAdmin }) => lessonRecordingsService.listForStudent({ studentId, user, isAdmin }),
  words: (studentId) => studentWordsService.listForStudent(studentId),
  presence: (studentId) => presenceService.forStudent(studentId),
  curriculum: () => libraryService.listCurriculum(),
  // „▶ Kuula” in „Osaoskuse koond”
  audio: lessonRecordingsService,
};

// „Osaoskuse koond” (owner 2026-12-11): loaded when a skill is first clicked
const SkillDetailPanel = lazyComponent(() => import('./SkillDetailPanel.jsx'));

const ESTONIAN = 'Eesti keel';

/**
 * „Keeleprofiil” (owner OK 2026-12-10, mockup keeleprofiil-maket.html): one level „B1 · 75 %” from the four Harno skills.
 * Everyone who can open the card sees it; the learner and the parent do not (a later decision). Read only.
 * `detail` (admin + the learner's own teacher): a click on a skill opens „Osaoskuse koond” (SkillDetailPanel.jsx).
 */
export default function KeeleprofiilTab({ student, lessons = [], user, isAdmin = false, detail = false, keep = null, homeworkApi, recordingApi, repository = keeleprofiilRepository, now }) {
  const [open, setOpen] = useState('');
  const studentId = student?.id;
  const subjects = subjectsOf(student || {});
  const estonian = subjects.includes(ESTONIAN);
  // the course lessons only tell the subjects of a card with several apart: one subject → the collection is not read
  const several = subjects.length > 1;
  const state = useAsyncData(async () => {
    if (!estonian) return null;
    const settle = (fn) => Promise.resolve().then(fn).catch(() => null);
    const listAssignments = homeworkApi?.listWorksheetAssignmentsByStudentIds ? () => homeworkApi.listWorksheetAssignmentsByStudentIds([studentId]) : () => repository.assignments(studentId);
    const listRecordings = recordingApi?.listForStudent ? () => recordingApi.listForStudent({ studentId, user, isAdmin }) : () => repository.recordings({ studentId, user, isAdmin });
    const [assignments, recordings, words, presence, curriculum] = await Promise.all([
      settle(listAssignments), settle(listRecordings), settle(() => repository.words(studentId)), settle(() => repository.presence?.(studentId)), settle(() => (several ? repository.curriculum?.() : [])),
    ]);
    return { assignments: assignments || [], recordings: recordings || [], words: words || [], practice: presence?.practice || null, curriculum: curriculum || [],
      partial: [assignments, recordings, words].some((x) => x === null), loadedAt: Date.now() };
  }, [homeworkApi, isAdmin, recordingApi, repository, studentId, estonian, several, user?.uid]);

  const own = useMemo(() => {
    if (!state.data) return null;
    const kept = keep ? state.data.assignments.filter(keep) : state.data.assignments;
    // Estonian only: the levels are Estonian L2 levels (English sheets and lessons have their own subject)
    return forSubject({ subject: ESTONIAN, student, lessons, assignments: kept, recordings: state.data.recordings, words: state.data.words, practice: state.data.practice, curriculum: state.data.curriculum });
  }, [state.data, keep, student, lessons]);
  const at = now ?? state.data?.loadedAt;
  const view = useMemo(() => (own ? keeleprofiilView({ ...own, now: at }) : null), [own, at]);

  if (!studentId) return null;
  if (!estonian) return <Card><p className="form-hint">Keeleprofiil on eesti keele jaoks: sellel kaardil pole eesti keele õppesuunda.</p></Card>;
  if (!view) {
    if (state.error) return <Card><p className="form-hint">Andmeid ei saanud laadida. <button type="button" className="ls-link" onClick={state.reload}>Proovi uuesti</button></p></Card>;
    return <Card><LoadingState label="Koostan keeleprofiili…" /></Card>;
  }
  // the head line is about Estonian only: its lessons, and the level and target of that study direction
  const held = itemsOfSubject(lessons, ESTONIAN, student).filter((l) => !l?.status || l.status === 'Toimunud').length;
  const level = tracksOf(student).find((t) => t.subject === ESTONIAN)?.level || '';
  const track = (student.enrollments || []).find((t) => t && (t.subject || student.subject) === ESTONIAN);
  const target = track?.targetLevel || (several ? '' : student.targetLevel) || '';
  const meta = [ESTONIAN, level ? `kaardil ${level}` : '', target ? `siht ${target}` : '', `${held} ${held === 1 ? 'tund' : 'tundi'}`,
    `${view.counts.sheets} ${view.counts.sheets === 1 ? 'tööleht' : 'töölehte'} lugemise/kuulamisega`, `${view.counts.texts} ${view.counts.texts === 1 ? 'kirjatöö' : 'kirjatööd'}`, `Harjuta ${view.counts.harjutaDays} päeva / 30`].filter(Boolean).join(' · ');
  const audio = recordingApi?.audioUrl ? recordingApi : repository.audio || null;
  return (
    <>
      <KeeleprofiilView view={view} name={student.name || ''} meta={meta} partial={state.data.partial} onOpen={detail ? setOpen : null} />
      {detail && open ? <Suspense fallback={null}><SkillDetailPanel key={open} skill={open} data={own} now={at} onClose={() => setOpen('')} reviewService={audio} /></Suspense> : null}
    </>
  );
}

const Pill = ({ confidence }) => (confidence ? <span className={`kp-pill kp-pill--${confidence}`}>{confidence}</span> : null);

function Trend({ points }) {
  if (points === null || points === undefined) return <span className="kp-trend">muutust ei saa veel öelda</span>;
  if (points === 0) return <span className="kp-trend">→ sama 30 päevaga</span>;
  return <span className={`kp-trend ${points > 0 ? 'is-up' : 'is-down'}`}>{points > 0 ? '↑ +' : '↓ −'}{Math.abs(points)} p 30 päevaga</span>;
}

// a skill opens „Osaoskuse koond” when the viewer may see it (`onOpen`); the row / card is then a button
const opener = (key, onOpen, label) => (onOpen && DETAIL_SKILLS.includes(key) ? {
  role: 'button', tabIndex: 0, 'aria-label': `${label}: kõik, millel hinnang põhineb`, onClick: () => onOpen(key),
  onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onOpen(key); } },
} : {});

function ScaleRow({ name, sub, level, score, kind = '', none = 'andmeid vähe', skill = '', onOpen = null }) {
  const pos = Number.isFinite(score) && level ? rulerPos(score) : null;
  const click = opener(skill, onOpen, name);
  return (
    <div className={`kp-srow ${kind ? `kp-srow--${kind}` : ''} ${click.onClick ? 'is-open' : ''}`} {...click}>
      <div className="kp-srow__nm">{name}{sub ? <i>{sub}</i> : null}</div>
      <div className="kp-track">
        {pos !== null ? <><div className="kp-fill" style={{ width: `${pos}%` }} /><div className={`kp-dot ${level.provisional ? 'is-pre' : ''}`} style={{ left: `${pos}%` }} /></> : <span className="kp-track__none">{none}</span>}
      </div>
      <div className="kp-srow__val">{level ? level.text : '—'}<i>{level ? (level.provisional ? 'esialgne' : level.step) : 'taset pole'}</i></div>
    </div>
  );
}

function SkillCard({ skill, base = false, onOpen = null }) {
  const { level } = skill;
  const click = opener(skill.key, onOpen, skill.label);
  return (
    <div className={`kp-card kp-sk ${!level || level.provisional ? 'is-pre' : ''} ${base ? 'is-base' : ''} ${click.onClick ? 'is-open' : ''}`} {...click}>
      <div className="kp-sk__top"><span className="kp-sk__t">{skill.label}</span><span className="kp-w">{base ? 'alus, kaaluta' : '25 %'}</span></div>
      {level ? <div className="kp-sk__lv">{level.text}<small>{level.step}</small></div> : <div className="kp-sk__lv is-none">{base ? 'taset ei arvutata' : 'andmeid vähe'}</div>}
      <div className="kp-mini"><div style={{ width: `${level ? level.pct : 0}%` }} /></div>
      {base || !level ? null : <div className="kp-sk__top"><Pill confidence={level ? skill.confidence : null} /><Trend points={skill.trend} /></div>}
      {skill.facts.length ? <div className="kp-facts">{skill.facts.map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}</div> : <p className="kp-note">Selle kohta pole veel andmeid.</p>}
      <div className="kp-src">Allikas: {skill.source}</div>
      {click.onClick ? <div className="kp-more">Vaata kõike →</div> : null}
    </div>
  );
}

function HarnoBox({ harno }) {
  if (!harno) return <div className="kp-harno"><b>Harno reegel:</b> 4 osaoskust × 25 %, läbib kui kokku ≥ 60 % ja ükski osa pole 0. Hinnanguks on vaja vähemalt kahte osaoskust.</div>;
  return (
    <div className="kp-harno"><b>Harno reegel:</b> 4 osaoskust × 25 %, läbib kui kokku ≥ 60 % ja ükski osa pole 0.
      {harno.complete ? harno.rows.map((r) => (
        <div className="kp-harno__row" key={r.level}><span>{r.level} eksam: kokku ~{r.avg} / 100{r.pass ? '' : ` · nõrgim ${r.weakest}`}</span><span className={r.pass ? 'kp-ok' : 'kp-no'}>{r.pass ? 'läbiks' : 'veel mitte'}</span></div>
      )) : <div className="kp-harno__row"><span>{harno.text}</span></div>}
    </div>
  );
}

/** the layout of the approved mockup; `view` = keeleprofiilView() as is */
export function KeeleprofiilView({ view, name = '', meta = '', partial = false, onOpen = null }) {
  const { overall } = view;
  const levelIndex = overall ? LEVELS.indexOf(overall.level) : -1;
  return (
    <div className="keeleprofiil">
      {partial ? <p className="form-hint">Osa andmeid jäi laadimata — pilt võib olla puudulik.</p> : null}
      <div className="kp-card kp-hero">
        <div>
          <div className="kp-cap">Keeleprofiil{name ? ` · ${name}` : ''}</div>
          {overall ? <div className="kp-big">{overall.text}<small>{overall.step}</small></div> : <div className="kp-big is-none">andmeid vähe</div>}
          {overall ? <div className="kp-row"><Pill confidence={overall.confidence} /><Trend points={view.trend} /></div> : null}
          <div className="kp-lvlbar">{LEVELS.map((l, i) => <div key={l} className={i < levelIndex ? 'is-done' : i === levelIndex ? 'is-cur' : ''} style={i === levelIndex ? { '--p': `${overall.pct}%` } : undefined} />)}</div>
          <div className="kp-lvllab">{LEVELS.map((l) => <span key={l}>{l}</span>)}</div>
          {overall ? <p className="kp-note">{overall.text} = {overall.level} tase käes{view.nextLevel ? `, teekond ${view.nextLevel} poole ${overall.pct} %` : ''} (0 % = tase just käes, 100 % = valmis järgmiseks).</p>
            : <p className="kp-note">Üldtase arvutatakse, kui vähemalt kaks osaoskust neljast on hinnatud.</p>}
          <HarnoBox harno={view.harno} />
        </div>
        <div className="kp-hero__right">
          <p className="kp-sentence">{view.sentence}</p>
          <div className="kp-ruler"><div /><div className="kp-ruler__r">{LEVELS.map((l) => <span key={l}>{l}</span>)}</div><div /></div>
          <div className="kp-scale">
            <ScaleRow name="Kokku" sub="Harno järgi" level={overall} score={overall?.mean} kind="total" />
            <div className="kp-sep" />
            {view.skills.map((s) => <ScaleRow key={s.key} name={s.label} sub="osaoskus · 25 %" level={s.level} score={s.score} skill={s.key} onOpen={onOpen} />)}
            <div className="kp-sep" />
            {view.base.map((s) => <ScaleRow key={s.key} name={s.label} sub="alus" level={null} kind="base" none="taset ei arvutata" skill={s.key} onOpen={onOpen} />)}
          </div>
          {meta ? <p className="kp-note">{meta}</p> : null}
        </div>
      </div>

      <div className="kp-h2"><h2>Neli osaoskust</h2><span className="kp-note">nagu Harno tasemeeksam · igaüks 25 % üldtasemest</span></div>
      <div className="kp-grid4">{view.skills.map((s) => <SkillCard key={s.key} skill={s} onOpen={onOpen} />)}</div>

      <div className="kp-h2"><h2>Mis osaoskuste all on</h2><span className="kp-note">grammatika ja sõnavara ei lähe kokkuvõttesse eraldi — need seletavad, miks osaoskus on seal, kus ta on</span></div>
      <div className="kp-grid2">{view.base.map((s) => <SkillCard key={s.key} skill={s} base onOpen={onOpen} />)}</div>

      <div className="kp-cols">
        <div className="kp-card"><div className="kp-cap">Mida veel ei tea</div>
          <div className="kp-list">{view.unknown.map(([k, text]) => <div className="kp-list__it" key={k}><span className="kp-ring" /><div><b>{k}</b> — {text}</div></div>)}</div>
        </div>
        <div className="kp-card"><div className="kp-cap">Kuidas see on arvutatud</div>
          <div className="kp-how">
            <div><b>Hinnang, mitte eksam.</b> Ainult olemasolevad andmed: tunnisalvestised, töölehed, kirjatööd. Õpetaja ei pea midagi lisama.</div>
            <div><b>Osaoskused:</b> kuulamine ja lugemine esitatud töölehtede tulemustest lehe taseme järgi; kirjutamine tekstidest (≥ 80 sõna) EVKK normidega; rääkimine tunnisalvestistest (Kõne tase).</div>
            <div><b>Protsent</b> 5 % sammuga. Kokku = nelja osaoskuse keskmine; tase langeb, kui mõni osaoskus on üle ühe taseme madalam.</div>
            <div><b>Kindlus:</b> esialgne (vähe andmeid, katkendjoon) · keskmine · kindel. Kokkuvõte on nii kindel kui kõige nõrgem osaoskus.</div>
          </div>
        </div>
      </div>
    </div>
  );
}
