import { Check, ChevronRight, GraduationCap, Languages, Play, SkipForward, Video } from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { lazyComponent } from '../../app/lazyComponent.js';
import { Button } from '../../components/ui/index.js';
import FlashcardSession from '../vocabulary/FlashcardSession.jsx';
import { dailyPlan, rateWord } from '../vocabulary/dailyReview.js';
import { thanksLine } from '../pet/petLoop.js';
import { petReact } from '../pet/petEvents.js';
import { DAILY_XP_CAP, weekOf } from '../practice/progress.js';
import { ownWords, PRACTICE_PATH } from './nextStep.js';
import { DayFinale, PetFace, SessionShell } from './PracticeSession.jsx';
import WeekDots from './WeekDots.jsx';
import './practiceFlow.css';
import './practiceRada.css';

// the practice lesson (tiles, drag and drop) loads when the sentences step starts, not with the page
const PracticeLesson = lazyComponent(() => import('../practice/PracticeLesson.jsx'));

// a waiting step's sign in its circle (mockup „Rada” 2026-12-14): words, „Aa” for sentences and grammar, the course
const ICON = { words: Languages, course: GraduationCap };
// the zigzag: how far each circle stands from the left edge (in steps of --rd-shift), repeating for any number of steps
const ZIGZAG = [0, 1, 2, 1];
const skipKey = (date) => `ks-harjuta-skip-${date}`;
const readSkipped = (date) => { try { return JSON.parse(globalThis.sessionStorage?.getItem(skipKey(date)) || '[]'); } catch { return []; } };
const writeSkipped = (date, list) => { try { globalThis.sessionStorage?.setItem(skipKey(date), JSON.stringify(list)); } catch { /* private mode */ } };

/** The pet between two steps and at the end: its thanks (the pet's own bubble), then one button on. */
function PetMoment({ pet, stage, kind, lang, title, children }) {
  const line = thanksLine(kind, lang);
  return <div className="pf-moment" role="status">
    <PetFace pet={pet} stage={stage} mood={kind === 'finished' ? 'proud' : 'happy'} />
    <div className="pf-moment__talk">
      {title ? <h2>{title}</h2> : null}
      <div className="pet-bubble pf-bubble" lang={line.lang}><p>{pet?.kind && !pet.optedOut ? <b>{pet.name}: </b> : null}{line.text}</p><small lang="ru">{line.hint}</small></div>
      {children}
    </div>
  </div>;
}

// „Koostatud sinu tundide järgi” (owner 2026-12-13): what today's sentences are made of, in one quiet line above the
// lesson (studentPractice.practicePlan) — the last lesson held, the teacher's difficulty topics, own sentences, the rest
export function PracticePlanLine({ rows = [] }) {
  if (!rows || rows.length < 2) return null;
  return <div className="pf-plan" aria-label="Tänane harjutus on koostatud sinu tundide järgi">
    <span className="pf-plan__title">Koostatud sinu tundide järgi</span>
    <ul>{rows.map((row) => <li key={row.key}><span>{row.label}</span><b>{row.count}</b></li>)}</ul>
  </div>;
}

/**
 * The teacher's next task under the day's practice (owner + review 2026-11-11): not a step of the flow, one card with one
 * way in — the same task „Ülesanded” shows as „Järgmine samm” (plan.task from todaySteps). A word task opens its cards.
 */
export function TeacherTaskCard({ task, hidden = false }) {
  if (!task || hidden) return null;
  const words = task.to?.startsWith(PRACTICE_PATH);
  return <section className="rada-card rada-task" aria-label="Õpetaja ülesanne">
    <span className="rada-eyebrow">Õpetaja ülesanne <span lang="ru">· задание учителя</span></span>
    <b>{task.title}</b>
    <small>{task.detail}</small>
    <div className="rada-task__actions">
      <Link className="rada-pillbtn" to={task.to}>{words ? 'Ava kaardid' : task.started ? 'Jätka' : 'Ava ülesanne'} <ChevronRight size={16} aria-hidden="true" /></Link>
      {task.count > 1 ? <Link className="rada-pillbtn" to="/homework">Kõik ülesanded ({task.count})</Link> : null}
    </div>
  </section>;
}

/** „See nädal” under the practice (mockup „Rada” 2026-12-14): the week's learning days; `week` = weekOf() (practice/progress.js). */
export function WeekCard({ learnDays = [], today }) {
  const week = weekOf(learnDays, today);
  if (!week.days.length) return null;
  return <section className="rada-card rada-week" aria-label="See nädal">
    <div className="rada-week__head"><b>See nädal</b><span>{week.done} / {week.goal} päeva</span></div>
    <WeekDots week={week} />
  </section>;
}

/**
 * „Harjuta” (owner 2026-11-09): ONE button runs the day's practice in order (students/nextStep.js todaySteps), each step
 * ticked when done; empty steps are skipped; the pet reacts after each step and thanks at the end. The cabinet's own
 * Card / Button / Badge look; no text links. Since 2026-11-28 (owner, mockups 3 and 4) the run takes the whole screen
 * (PracticeSession.jsx): one top bar with the day's progress and today's XP, „N õiget järjest”, the pet in the corner of
 * the feedback, and the day ends with „Täna on tehtud!” (three numbers, the week's new tick, tomorrow, the reminder).
 *   autoStart   begin at once (home's „Alusta”); onLeave() = the finale's „Valmis” (default: back to the list)
 *   learnDays   practice.learnDays (the week's ticks); reward = pet/petLoop.js nextReward() or null; tomorrow = cards due
 * Props:
 *   plan        todaySteps() result; today: { date, done, xp } (practice/progress.js); streak
 *   onTick(key) a step was really finished (stored by the page); loadPractice() → Promise<{ items }> for the sentences step
 *   words / wordsService  his words and the service that moves them on their schedule; readOnly = staff preview
 *   onReact(kind)  tells the pet card what just happened
 *   onGrammar(results, { kind, types })  the sentence lesson's first answers, stored per grammar point (owner 2026-12-01)
 * The list view since 2026-12-14 (owner's mockup „Rada”, practiceRada.css): pills (streak, `totalXp`, today), `petSlot`
 * (the page's pet card, kept mounted while a step runs), then the steps as a zigzag path that ends in the day's gift.
 */
export default function PracticeFlow({
  plan, today, streak = 0, pet = null, petStage = 1, lang = 'et', language = '', words = [], wordsService, readOnly = false,
  loadPractice, onTick, onReact, onGrammar, autoStart = false, onLeave, learnDays = [], reward = null, tomorrow = 0, thanks = null, totalXp = 0, petSlot = null, onVoice,
}) {
  const active = useMemo(() => plan.steps.filter((step) => step.state !== 'empty'), [plan]);
  const [mode, setMode] = useState('overview'); // overview | run | between | finale
  const [current, setCurrent] = useState('');
  const [justDone, setJustDone] = useState('');
  const [skipped, setSkipped] = useState(() => readSkipped(today.date));
  const [cards, setCards] = useState(null);
  const [practice, setPractice] = useState(null); // { loading, items, error }
  // this visit's run: right answers (XP on screen), right answers in a row, the current step's progress, the answers
  const [live, setLive] = useState({ gained: 0, run: 0, part: 0 });
  const [baseXp, setBaseXp] = useState(today.xp);
  const [seen, setSeen] = useState({ asked: 0, right: 0, words: 0, sentences: 0 });
  const count = (more) => setSeen((now) => ({ asked: now.asked + (more.asked || 0), right: now.right + (more.right || 0), words: now.words + (more.words || 0), sentences: now.sentences + (more.sentences || 0) }));
  const answered = useCallback((right) => setLive((now) => ({ ...now, gained: now.gained + (right ? 1 : 0), run: right ? now.run + 1 : 0 })), []);
  const onLessonStep = useCallback(({ progress, verdict, retry }) => {
    setLive((now) => ({ ...now, part: progress, ...(verdict && !retry ? { gained: now.gained + (verdict === 'correct' ? 1 : 0), run: verdict === 'correct' ? now.run + 1 : verdict === 'wrong' ? 0 : now.run } : {}) }));
  }, []);

  const todo = plan.steps.filter((step) => step.state === 'todo');
  const nextTodo = (after = '') => todo.find((step) => step.key !== after && !skipped.includes(step.key)) || null;
  const step = plan.steps.find((item) => item.key === current) || null;
  const doneCount = active.filter((item) => item.state === 'done').length;

  function begin(target) {
    if (!target) { setMode(doneCount ? 'finale' : 'overview'); return; }
    setCurrent(target.key);
    setJustDone('');
    setLive((now) => ({ ...now, part: 0 }));
    if (mode === 'overview') { setBaseXp(today.xp); setLive({ gained: 0, run: 0, part: 0 }); }
    if (target.key === 'words') setCards(dailyPlan(ownWords(words)).cards);
    if (target.key === 'sentences') {
      setPractice({ loading: true, items: [] });
      Promise.resolve().then(() => loadPractice?.()).then((result) => {
        const items = result?.items || [];
        setPractice({ loading: false, items, types: result?.types || [], plan: result?.plan || [] });
        if (!items.length) skipStep('sentences'); // nothing to practise after all
      }).catch((error) => setPractice({ loading: false, items: [], error: error?.message || 'Harjutust ei saanud avada.' }));
    }
    setMode('run');
  }
  function skipStep(key) {
    const list = [...new Set([...skipped, key])];
    setSkipped(list);
    writeSkipped(today.date, list);
    const next = todo.find((item) => item.key !== key && !list.includes(item.key)) || null;
    if (next) begin(next); else setMode(doneCount ? 'finale' : 'overview');
  }
  const skip = () => skipStep(current);
  const finishStep = (key) => {
    if (!readOnly) onTick?.(key);
    setJustDone(key);
    onReact?.(key);
    petReact('done');
  };
  const goOn = () => {
    const next = nextTodo(justDone || current);
    if (next) { begin(next); return; }
    setMode('finale');
    onReact?.('finished');
    petReact('streak');
  };
  // after a step inside the run: the pet's moment before the next step, straight to the finale after the last one
  const afterStep = (key) => {
    setJustDone(key);
    if (nextTodo(key)) setMode('between'); else { setMode('finale'); onReact?.('finished'); petReact('streak'); }
  };

  // home's „Alusta” (?alusta=1): begin once, as soon as there is something to do
  const started = useRef(false);
  const firstTodo = nextTodo();
  useEffect(() => {
    if (!autoStart || started.current || !firstTodo || mode !== 'overview') return;
    started.current = true;
    begin(firstTodo);
  }, [autoStart, firstTodo?.key]); // eslint-disable-line react-hooks/exhaustive-deps


  // a step finished somewhere else (homework submitted, a course sheet done) shows as done at once: the pet's moment
  const autoDone = mode === 'run' && step?.state === 'done' && current !== 'words' && current !== 'sentences';
  if (autoDone && justDone !== current) setJustDone(current);
  const shownMode = autoDone ? 'between' : mode;

  const xpNow = Math.min(DAILY_XP_CAP, Math.max(today.xp, baseXp + live.gained));
  const progressNow = active.length ? Math.min(1, (doneCount + (step?.state === 'todo' && shownMode === 'run' ? live.part : 0)) / active.length) : 0;
  const pause = () => setMode('overview');

  let overlay = null;
  if (shownMode === 'finale') {
    overlay = <DayFinale pet={pet} petStage={petStage} readOnly={readOnly} reward={reward} tomorrow={tomorrow}
      thanks={thanks || thanksLine('finished', lang)} week={weekOf([...learnDays, today.date], today.date)}
      stats={{ xp: xpNow, streak, accuracy: seen.asked ? Math.round((seen.right / seen.asked) * 100) : null, words: seen.words, sentences: seen.sentences }}
      onDone={() => { setMode('overview'); onLeave?.(); }} />;
  } else if (shownMode === 'between') {
    const next = nextTodo(justDone);
    overlay = <SessionShell label="Harjuta" progress={progressNow} xp={xpNow} onClose={pause}>
      <div className="hs__center">
        <PetMoment pet={pet} stage={petStage} kind={justDone} lang={lang}>
          <Button className="hs__next" onClick={goOn}>{next ? <>Edasi: {next.label} <ChevronRight size={16} aria-hidden="true" /></> : 'Lõpeta päev'}</Button>
        </PetMoment>
      </div>
    </SessionShell>;
  } else if (shownMode === 'run' && step) {
    overlay = <SessionShell label={`Harjuta: ${step.label}`} progress={progressNow} xp={xpNow} run={live.run} onClose={pause}
      pet={pet} petStage={petStage} steps={active} current={current}>
      {step.key === 'words' ? <div className="pf-step hs__words">
        {cards?.length ? <FlashcardSession key={`words-${today.date}`} cards={cards} language={language} hideProgress
          onProgress={({ done, total }) => setLive((now) => ({ ...now, part: total ? done / total : 0 }))}
          onRate={(item, rating, nextSide) => { answered(rating !== 'again'); return readOnly ? undefined : rateWord(wordsService, words, item, rating, nextSide); }}
          onFinish={(stats) => { count({ asked: stats?.firstTry, right: stats?.correctFirst, words: new Set((cards || []).map((card) => card.word?.id || card.id)).size || stats?.cards }); finishStep('words'); }}
          onClose={() => afterStep('words')} closeLabel="Edasi" />
          : <div className="pf-actions"><p>Täna pole ühtegi kaarti. Tubli!</p><Button onClick={skip}>Edasi</Button></div>}
      </div> : null}
      {step.key === 'sentences' ? <div className="pf-step hs__lesson">
        {practice?.loading ? <p className="form-hint" role="status">Teen sulle harjutuse valmis…</p>
          : practice?.error ? <div className="pf-actions"><p role="alert">{practice.error}</p><Button onClick={skip}>Edasi</Button></div>
            : practice?.items?.length ? <Suspense fallback={<p className="form-hint" role="status">Laen…</p>}>
              <PracticePlanLine rows={practice.plan} />
              <PracticeLesson key={`sentences-${today.date}`} items={practice.items} lang={lang === 'en' ? 'en' : 'ru'} bare gain onStep={onLessonStep} onVoice={onVoice}
                aside={pet?.kind && !pet.optedOut ? <PetFace pet={pet} stage={petStage} mood="happy" /> : null}
                onExit={pause} onDone={() => afterStep('sentences')}
                onFinish={(summary, results) => {
                  count({ asked: summary?.total, right: summary?.correct, sentences: summary?.total });
                  finishStep('sentences');
                  onGrammar?.(results, { kind: 'lesson', types: practice.types });
                  if (readOnly) return;
                  results.forEach(({ item, verdict }) => {
                    const word = item.wordId ? words.find((entry) => entry.id === item.wordId) : null;
                    if (word) rateWord(wordsService, words, { word, dir: 'r' }, verdict === 'wrong' ? 'again' : 'good');
                  });
                }} />
            </Suspense> : null}
      </div> : null}
      {step.key === 'course' ? <div className="pf-step hs__center">
        <p><b>{step.detail}</b></p>
        <p className="form-hint">Tee kursusel üks leht ja tule tagasi — samm märgitakse ise tehtuks.</p>
        <div className="pf-actions">
          <Link className="button button--primary" to={step.to}>Ava kursus <ChevronRight size={16} aria-hidden="true" /></Link>
          <Button variant="secondary" onClick={skip}><SkipForward size={16} aria-hidden="true" /> Hiljem</Button>
        </div>
      </div> : null}
    </SessionShell>;
  }

  // the list: pills, the pet, the day's path and the one button. The pet card stays mounted under a running step (its
  // one-time news and „glad you're back” last for the visit), so it is rendered in every mode.
  const left = todo.filter((item) => !skipped.includes(item.key));
  const minutes = Math.max(1, left.reduce((sum, item) => sum + item.minutes, 0));
  const nowKey = left[0]?.key || '';
  const hasPet = Boolean(pet?.kind && !pet.optedOut);
  const allDone = plan.finished || (active.length > 0 && !todo.length);
  const gift = allDone ? [`+${today.xp} XP`, hasPet ? `${pet.name} sai süüa` : ''] : [`kuni +${DAILY_XP_CAP} XP`, hasPet ? `${pet.name} saab süüa` : ''];
  const list = overlay ? null : <section className={`pf rada ${allDone ? 'is-finished' : ''}`} aria-label="Harjuta">
    {plan.live ? <div className="pf-live" role="alert">
      <Video size={20} aria-hidden="true" />
      <div><strong>{plan.live.started ? 'Tund käib praegu' : `Tund algab kell ${plan.live.time}`}</strong><small>{[plan.live.teacher, `${plan.live.duration || 60} min`].filter(Boolean).join(' · ')}</small></div>
      <Link className="button button--primary" to="/live-classroom">Ava tund</Link>
    </div> : null}
    <h2 className="rada-eyebrow">Tänane rada <span lang="ru">· дорожка дня</span></h2>
    {active.length ? <ol className="rada__path">
      {active.map((item, index) => {
        const Icon = ICON[item.key];
        const done = item.state === 'done';
        const later = !done && skipped.includes(item.key);
        const isNow = item.key === nowKey;
        const sign = done ? <Check size={26} strokeWidth={3} aria-hidden="true" /> : isNow ? <Play size={30} fill="currentColor" aria-hidden="true" />
          : Icon ? <Icon size={24} aria-hidden="true" /> : <span className="rada__aa" aria-hidden="true">Aa</span>;
        const text = <span className="rada__text">
          <b>{index + 1}. {item.label}</b>
          <small>{done ? 'Tehtud' : later ? 'Hiljem' : isNow ? item.detail : [item.detail, item.minutes ? `~${item.minutes} min` : ''].filter(Boolean).join(' · ')}</small>
          {isNow ? <em>Alusta{item.minutes ? ` · ~${item.minutes} min` : ''}</em> : null}
        </span>;
        const state = done ? 'is-done' : isNow ? 'is-now' : later ? 'is-later' : '';
        return <li key={item.key} className={state} style={{ '--rd-n': ZIGZAG[index % ZIGZAG.length] }}>
          {done ? <div className="rada__step"><span className="rada__node">{sign}</span>{text}</div>
            : <button type="button" className="rada__step" onClick={() => begin(item)}><span className="rada__node">{sign}</span>{text}</button>}
        </li>;
      })}
      <li className={`is-gift ${allDone ? 'is-done' : ''}`} style={{ '--rd-n': ZIGZAG[active.length % ZIGZAG.length] }}>
        <div className="rada__step"><span className="rada__node" aria-hidden="true">🎁</span>
          <span className="rada__text"><b>Päev tehtud</b><small>{gift.filter(Boolean).join(' · ')}</small></span></div>
      </li>
    </ol> : <p className="form-hint">Täna pole midagi harjutada: sõnu, lauseid ega ülesandeid ei oota. Kursusel saad alati edasi minna.</p>}
    <div className="rada__actions">
      {allDone ? <p className="rada-start is-done" role="status"><Check size={20} strokeWidth={3} aria-hidden="true" /> Tehtud · homme jälle</p>
        : left.length ? <Button className="rada-start" onClick={() => begin(nextTodo())}><Play size={20} fill="currentColor" aria-hidden="true" /> {doneCount ? 'Jätka' : 'Alusta tänast'}</Button>
          : todo.length ? <Button className="rada-start" onClick={() => { setSkipped([]); writeSkipped(today.date, []); begin(todo[0]); }}><Play size={20} fill="currentColor" aria-hidden="true" /> Tee ka edasilükatud</Button> : null}
      {allDone || !todo.length ? <Link className="rada-pillbtn" to="/student/kursus">Vaata kursust <ChevronRight size={16} aria-hidden="true" /></Link> : null}
    </div>
    {readOnly ? <p className="form-hint">Vaade: siit ei salvestata midagi.</p> : null}
  </section>;
  return <>
    {overlay ? null : <ul key="pills" className="rada-pills" aria-label="Täna">
      <li aria-label={`${streak} ${streak === 1 ? 'päev' : 'päeva'} järjest`}><span aria-hidden="true">🔥</span> {streak}</li>
      <li aria-label={`Kokku ${totalXp} XP`}><span aria-hidden="true">✦</span> {totalXp} XP</li>
      {active.length ? <li>täna {doneCount}/{active.length}{allDone ? ' ✓' : left.length ? ` · ~${minutes} min` : ''}</li> : null}
    </ul>}
    {petSlot ? <div key="pet" className="rada-pet">{petSlot}</div> : null}
    {overlay || list}
  </>;
}
