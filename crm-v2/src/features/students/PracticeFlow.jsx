import { Check, ChevronRight, GraduationCap, Languages, ListTodo, MessageSquareQuote, Play, SkipForward, Video } from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { lazyComponent } from '../../app/lazyComponent.js';
import { Badge, Button, Card } from '../../components/ui/index.js';
import FlashcardSession from '../vocabulary/FlashcardSession.jsx';
import { dailyPlan, rateWord } from '../vocabulary/dailyReview.js';
import { thanksLine } from '../pet/petLoop.js';
import { petReact } from '../pet/petEvents.js';
import { DAILY_XP_CAP, weekOf } from '../practice/progress.js';
import { ownWords, PRACTICE_PATH } from './nextStep.js';
import { DayFinale, PetFace, SessionShell } from './PracticeSession.jsx';
import './practiceFlow.css';

// the practice lesson (tiles, drag and drop) loads when the sentences step starts, not with the page
const PracticeLesson = lazyComponent(() => import('../practice/PracticeLesson.jsx'));

const ICON = { words: Languages, sentences: MessageSquareQuote, course: GraduationCap };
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
  return <Card className="pf pf-task" aria-label="Õpetaja ülesanne">
    <div className="pf-task__row">
      <span className="pf-list__icon">{words ? <Languages size={16} aria-hidden="true" /> : <ListTodo size={16} aria-hidden="true" />}</span>
      <span className="pf-list__text">
        <span className="eyebrow">Õpetaja ülesanne <span lang="ru">· задание учителя</span></span>
        <b>{task.title}</b>
        <small>{task.detail}</small>
      </span>
    </div>
    <div className="pf-actions">
      <Link className="button button--secondary" to={task.to}>{words ? 'Ava kaardid' : task.started ? 'Jätka' : 'Ava ülesanne'} <ChevronRight size={16} aria-hidden="true" /></Link>
      {task.count > 1 ? <Link className="button button--secondary" to="/homework">Kõik ülesanded ({task.count})</Link> : null}
    </div>
  </Card>;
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
 */
export default function PracticeFlow({
  plan, today, streak = 0, pet = null, petStage = 1, lang = 'et', language = '', words = [], wordsService, readOnly = false,
  loadPractice, onTick, onReact, onGrammar, autoStart = false, onLeave, learnDays = [], reward = null, tomorrow = 0, thanks = null,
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

  if (shownMode === 'finale') {
    return <DayFinale pet={pet} petStage={petStage} readOnly={readOnly} reward={reward} tomorrow={tomorrow}
      thanks={thanks || thanksLine('finished', lang)} week={weekOf([...learnDays, today.date], today.date)}
      stats={{ xp: xpNow, streak, accuracy: seen.asked ? Math.round((seen.right / seen.asked) * 100) : null, words: seen.words, sentences: seen.sentences }}
      onDone={() => { setMode('overview'); onLeave?.(); }} />;
  }

  if (shownMode === 'between') {
    const next = nextTodo(justDone);
    return <SessionShell label="Harjuta" progress={progressNow} xp={xpNow} onClose={pause}>
      <div className="hs__center">
        <PetMoment pet={pet} stage={petStage} kind={justDone} lang={lang}>
          <Button className="hs__next" onClick={goOn}>{next ? <>Edasi: {next.label} <ChevronRight size={16} aria-hidden="true" /></> : 'Lõpeta päev'}</Button>
        </PetMoment>
      </div>
    </SessionShell>;
  }

  if (shownMode === 'run' && step) {
    return <SessionShell label={`Harjuta: ${step.label}`} progress={progressNow} xp={xpNow} run={live.run} onClose={pause}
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
              <PracticeLesson key={`sentences-${today.date}`} items={practice.items} lang={lang === 'en' ? 'en' : 'ru'} bare gain onStep={onLessonStep}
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

  // overview: the day's steps and the one button
  const left = todo.filter((item) => !skipped.includes(item.key));
  const pct = active.length ? Math.round((doneCount / active.length) * 100) : 0;
  return <Card className={`pf ${plan.finished ? 'is-finished' : ''}`} aria-label="Harjuta">
    {plan.live ? <div className="pf-live" role="alert">
      <Video size={20} aria-hidden="true" />
      <div><strong>{plan.live.started ? 'Tund käib praegu' : `Tund algab kell ${plan.live.time}`}</strong><small>{[plan.live.teacher, `${plan.live.duration || 60} min`].filter(Boolean).join(' · ')}</small></div>
      <Link className="button button--primary" to="/live-classroom">Ava tund</Link>
    </div> : null}
    <div className="section-heading pf-head">
      <div><span className="eyebrow">Täna</span><h2>{plan.finished ? 'Kõik on tehtud!' : active.length ? `${doneCount} / ${active.length} sammu tehtud` : 'Täna pole midagi harjutada'}</h2></div>
      {left.length ? <Badge tone="neutral">~{Math.max(1, left.reduce((sum, item) => sum + item.minutes, 0))} min</Badge> : null}
    </div>
    {active.length ? <div className="pf-meter" role="progressbar" aria-label="Tänane harjutus" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: `${pct}%` }} /></div> : null}
    {active.length ? <ul className="pf-list">{active.map((item) => {
      const Icon = ICON[item.key] || Check;
      const later = item.state === 'todo' && skipped.includes(item.key);
      return <li key={item.key} className={item.state === 'done' ? 'is-done' : ''}>
        <span className="pf-list__icon">{item.state === 'done' ? <Check size={16} aria-hidden="true" /> : <Icon size={16} aria-hidden="true" />}</span>
        <span className="pf-list__text"><b>{item.label}</b><small>{item.state === 'done' ? 'Tehtud' : later ? 'Hiljem' : item.detail}</small></span>
        {item.state === 'done' ? <Badge tone="success">Tehtud</Badge> : later ? <Badge tone="neutral">Hiljem</Badge> : item.minutes ? <Badge tone="neutral">~{item.minutes} min</Badge> : <span />}
      </li>;
    })}</ul> : <p className="form-hint">Sõnu, lauseid ega ülesandeid täna ei oota. Kursusel saad alati edasi minna.</p>}
    <div className="pf-actions">
      {plan.finished || !todo.length ? <Link className="button button--secondary" to="/student/kursus">Vaata kursust <ChevronRight size={16} aria-hidden="true" /></Link>
        : left.length ? <Button className="pf-start" onClick={() => begin(nextTodo())}><Play size={18} aria-hidden="true" /> {doneCount ? 'Jätka' : 'Alusta tänast'}</Button>
          : <Button variant="secondary" onClick={() => { setSkipped([]); writeSkipped(today.date, []); begin(todo[0]); }}><Play size={18} aria-hidden="true" /> Tee ka edasilükatud</Button>}
    </div>
    {readOnly ? <p className="form-hint">Vaade: siit ei salvestata midagi.</p> : null}
  </Card>;
}
