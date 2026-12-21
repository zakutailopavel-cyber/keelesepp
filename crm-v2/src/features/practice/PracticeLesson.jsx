import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { ItemPrompt, WordReveal } from './PracticeItem.jsx';
import SentenceBuilder from './SentenceBuilder.jsx';
import SayAloud from './SayAloud.jsx';
import WhySheet from './WhySheet.jsx';
import { OptionChoice, PictureChoice, TypedAnswer } from './AnswerInputs.jsx';
import { fullSentence, inputOf, tileSet } from './engine/items.js';
import { ALMOST_HINT } from './engine/compare.js';
import { grammarLabel } from './engine/grammar.js';
import { RULE_CARDS } from './engine/ruleCards.js';
import { advance, createSession, currentItem, isRetry, progressOf, submitAnswer, summaryOf } from './engine/session.js';
import { announcePractice } from './events.js';
import './practice.css';

const VERDICT = {
  correct: { et: 'Õige!', ru: 'Верно!', en: 'Correct!' },
  almost: { et: 'Peaaegu!', ru: 'Почти!', en: 'Almost!' },
  wrong: { et: 'Õige vastus:', ru: 'Правильный ответ:', en: 'Right answer:' },
  said: { et: 'Salvestatud!', ru: 'Записано!', en: 'Recorded!' },
  skipped: { et: 'Järgmine kord ütled', ru: 'Скажешь в следующий раз', en: 'Next time you say it' },
};

const emptyDraft = () => ({ tiles: [], option: '', text: '', voice: null });

// One practice lesson: item after item with immediate feedback, then one round of the items answered wrong, then the
// result. Announces the result once (events.js) — nothing is stored here. `onFinish(summary, results)` gets the first
// answers ({ item, verdict }) — „Täna” ticks its step and moves the learner's own sentence cards on their schedule;
// `onDone` is the result's „Valmis” (defaults to `onExit`, the ✕ of an unfinished lesson).
// Inside the full-screen day session (students/PracticeFlow.jsx, owner 2026-11-28): `bare` leaves the ✕ and the progress
// bar to the session's own top bar and, with `onDone`, skips the result screen (the day ends with its own finale);
// `onStep({ progress, verdict })` tells every answer and step; `aside` is drawn in the corner of the feedback (the pet);
// `gain` shows „+1 XP” on a right answer.
// `test` (Harjuta „Kontrolltöö”, owner 2026-12-01): no hints — the feedback shows only right / wrong and the right
// answer, no „Märka” line, no grammar term — and no „Kordame vigu” round (the first answers are the result).
// `ruleCard(item, feedback)` → a node under a wrong answer's feedback: the place for the „Miks?” rule card by grammar
// point (harjuta-miks-maket.png screen 1, a later task); nothing is drawn while it is not given.
// `onVoice(item, blob)` → Promise<storage path> stores the take of a „Vea ring” „Ütle valjusti” card (engine/errorLoop.js);
// without it (the staff preview) the take stays in this browser and the card still goes on.
export default function PracticeLesson({ items, lang = 'ru', onExit, onDone = onExit, onRestart, onFinish, doneLabel = 'Valmis', now = () => Date.now(), bare = false, onStep, aside = null, gain = false, test = false, ruleCard, onVoice }) {
  const [session, setSession] = useState(() => createSession(items, { retry: !test }));
  const [draft, setDraft] = useState(emptyDraft);
  const [feedback, setFeedback] = useState(null);
  // after a wrong answer the „Miks?” sheet over the task (owner 2026-12-01); `given` = what the learner answered
  const [why, setWhy] = useState(null);
  const [startedAt] = useState(() => now());
  const [endedAt, setEndedAt] = useState(0);
  const [sending, setSending] = useState(false);
  const announced = useRef(false);
  const cta = useRef(null);
  const item = currentItem(session);
  const input = item ? inputOf(item) : '';
  const tiles = useMemo(() => (item ? item.shown || tileSet(item) : []), [item]);
  const done = session.phase === 'done';
  const summary = useMemo(() => (done ? summaryOf(session, { minutes: (endedAt - startedAt) / 60000 }) : null), [done, session, endedAt, startedAt]);

  useEffect(() => {
    if (!summary || announced.current) return;
    announced.current = true;
    announcePractice({ kind: summary.kind, items: summary.total, correct: summary.correct, minutes: summary.minutes, grammarPoints: summary.grammarPoints });
    onFinish?.(summary, session.log.filter((entry) => entry.phase === 'main').map((entry) => ({ item: session.items[entry.index], verdict: entry.verdict, ...(entry.voice ? { voice: entry.voice } : {}) })));
  }, [summary]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = input === 'voice' ? Boolean(draft.voice) && !sending : input === 'tiles' ? draft.tiles.length > 0 : input === 'options' ? Boolean(draft.option) : draft.text.trim().length > 0;
  // „Ütle valjusti”: the take is stored first (a failed upload does not stop the practice: the card counts as said)
  const sendVoice = useCallback(async (skip = false) => {
    if (!item || feedback || sending) return;
    let voice = '';
    if (!skip && draft.voice?.blob && onVoice) {
      setSending(true);
      try { voice = String(await onVoice(item, draft.voice.blob) || ''); } catch { voice = ''; }
      setSending(false);
    }
    const result = submitAnswer(session, skip ? { skip: true } : { voice });
    setSession(result.session);
    setFeedback(result.feedback);
    onStep?.({ progress: progressOf(result.session), verdict: result.feedback?.verdict || '', retry: isRetry(result.session) });
  }, [item, feedback, sending, draft, onVoice, session, onStep]);
  const check = useCallback(() => {
    if (!item || feedback || !ready) return;
    if (input === 'voice') { sendVoice(false); return; }
    const response = input === 'tiles' ? { tiles: draft.tiles.map((i) => tiles[i]) } : input === 'options' ? { option: draft.option } : { text: draft.text };
    const result = submitAnswer(session, response);
    setSession(result.session);
    setFeedback(result.feedback);
    // his own lesson sentence shows its rule in the feedback itself (mockup harjuta-own 01), no sheet over it
    if (!test && result.feedback?.verdict === 'wrong' && !item.ownKey) setWhy({ given: response.tiles ? response.tiles.join(' ') : response.option || response.text || '' });
    onStep?.({ progress: progressOf(result.session), verdict: result.feedback?.verdict || '', retry: isRetry(result.session) });
  }, [item, feedback, ready, input, draft, tiles, session, onStep, sendVoice]);
  // after a check the button („Edasi”) takes the focus: Enter / Space goes on
  useEffect(() => { if (feedback) cta.current?.focus({ preventScroll: true }); }, [feedback]);
  const next = useCallback(() => {
    const following = advance(session);
    if (following.phase === 'done') setEndedAt(now());
    setSession(following);
    setFeedback(null);
    setWhy(null);
    setDraft(emptyDraft());
    onStep?.({ progress: progressOf(following), verdict: '', retry: isRetry(following) });
  }, [session, now, onStep]);

  // keyboard: Enter checks / goes on, 1–9 picks an option
  useEffect(() => {
    if (done) return undefined;
    const onKey = (event) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const typing = /^(INPUT|TEXTAREA)$/.test(event.target?.tagName || '');
      if (event.key === 'Enter' && !typing && event.target?.tagName !== 'BUTTON') { event.preventDefault(); if (feedback) next(); else check(); }
      if (event.key === 'Enter' && typing && feedback) { event.preventDefault(); next(); }
      if (!typing && !feedback && input === 'options' && /^[1-9]$/.test(event.key)) {
        const opt = item.options[Number(event.key) - 1];
        if (opt) setDraft((d) => ({ ...d, option: opt }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [done, feedback, next, check, input, item]);

  // in the day session the result belongs to the day's finale: go on at once (after onFinish has been told)
  const skipSummary = bare && Boolean(onDone);
  useEffect(() => { if (done && skipSummary && announced.current) onDone(); }, [done, skipSummary, summary]); // eslint-disable-line react-hooks/exhaustive-deps
  if (done && skipSummary) return null;
  if (done) return <LessonSummary summary={summary} lang={lang} onExit={onDone} onRestart={onRestart} doneLabel={doneLabel} />;
  if (!item) return null;

  const filled = input === 'options' ? draft.option : input === 'type' && (item.type === 'form' || item.type === 'connector') ? draft.text : '';
  const pct = Math.round(progressOf(session) * 100);
  return (
    <section className={`pr-lesson${bare ? ' pr-lesson--bare' : ''}`} aria-label="Harjutus">
      {bare ? (isRetry(session) ? <header className="pr-lesson__top"><span className="pr-retry-badge"><RotateCcw size={14} aria-hidden="true" /> Kordame vigu</span></header> : null) : <header className="pr-lesson__top">
        {onExit ? <button type="button" className="pr-icon" onClick={onExit} aria-label="Lõpeta harjutus"><X size={20} aria-hidden="true" /></button> : null}
        <div className="pr-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Edenemine">
          <i style={{ width: `${pct}%` }} />
        </div>
        {isRetry(session) ? <span className="pr-retry-badge"><RotateCcw size={14} aria-hidden="true" /> Kordame vigu</span> : null}
      </header>}

      <div className="pr-card" key={`${session.phase}-${session.pos}`}>
        <ItemPrompt item={item} lang={lang} filled={feedback ? '' : filled} />
        {input === 'voice' ? (
          <>
            <SayAloud key={item.id} sentence={fullSentence(item)} onTake={(take) => setDraft((d) => ({ ...d, voice: take }))} disabled={Boolean(feedback) || sending} />
            {!feedback ? <button type="button" className="pr-say__skip" onClick={() => sendVoice(true)} disabled={sending}>Ei saa praegu rääkida<span lang={lang}> · {lang === 'en' ? "Can't speak now" : 'Не могу сейчас говорить'}</span></button> : null}
          </>
        ) : input === 'tiles' ? (
          <SentenceBuilder tiles={tiles} value={draft.tiles} onChange={(t) => setDraft((d) => ({ ...d, tiles: t }))} disabled={Boolean(feedback)} />
        ) : input === 'options' && item.type === 'hear' ? (
          <PictureChoice choices={item.choices} value={draft.option} onChange={(option) => setDraft((d) => ({ ...d, option }))} disabled={Boolean(feedback)} verdict={feedback?.verdict} expected={feedback?.expected} />
        ) : input === 'options' ? (
          <OptionChoice options={item.options} value={draft.option} onChange={(option) => setDraft((d) => ({ ...d, option }))} disabled={Boolean(feedback)} verdict={feedback?.verdict} expected={feedback?.expected} />
        ) : (
          <TypedAnswer value={draft.text} onChange={(text) => setDraft((d) => ({ ...d, text }))} onSubmit={feedback ? next : check} disabled={Boolean(feedback)} multiline={item.type === 'transform'} label={item.type === 'picture' ? 'Mis sõna see on?' : undefined} />
        )}
      </div>

      <footer className={`pr-foot${feedback ? ` is-${feedback.verdict}` : ''}`}>
        {feedback ? <Feedback feedback={feedback} item={item} lang={lang} aside={aside} gain={gain && !isRetry(session)} hints={!test} extra={!test && feedback.verdict !== 'correct' ? ruleCard?.(item, feedback) : null} /> : null}
        <button ref={cta} type="button" className="pr-cta" onClick={feedback ? next : check} disabled={(!feedback && !ready) || Boolean(why)}>
          {feedback ? 'Edasi' : input === 'voice' ? (sending ? 'Saadan…' : 'Saada') : 'Kontrolli'}
        </button>
      </footer>
      {why && feedback ? <WhySheet item={item} given={why.given} lang={lang} onDone={next} /> : null}
    </section>
  );
}

// the item's translation into the learner's language, where the source has one (course sentences mostly do not yet)
const translationOf = (item, lang) => {
  const t = item.translation;
  if (!t) return '';
  return typeof t === 'string' ? t : t[lang] || t.ru || '';
};

function Feedback({ feedback, item, lang, aside = null, gain = false, hints = true, extra = null }) {
  // his own lesson sentence (mockup harjuta-own 01): „Veel mitte”, then „Õige: <the whole sentence>”
  if (item.type === 'say') return <SayFeedback feedback={feedback} lang={lang} aside={aside} />;
  const v = item.ownKey && feedback.verdict === 'wrong' ? OWN_WRONG : VERDICT[feedback.verdict];
  const point = item.grammar?.[0];
  const picture = item.type === 'picture' || item.type === 'hear';
  const right = feedback.verdict === 'correct';
  // after a right answer the whole sentence is shown once more (owner 2026-11-28: the answer, its meaning, the rule)
  const whole = right && !picture ? fullSentence(item) : '';
  const meaning = picture ? '' : translationOf(item, lang);
  return (
    <div className={`pr-feedback${aside ? ' has-aside' : ''}`} role="status" aria-live="polite">
      {aside ? <div className="pr-feedback__aside" aria-hidden="true">{aside}</div> : null}
      <p className="pr-feedback__head">
        {right ? <Check size={20} strokeWidth={3} aria-hidden="true" /> : feedback.verdict === 'wrong' ? <X size={20} strokeWidth={3} aria-hidden="true" /> : null}
        <strong>{v.et}</strong>{right && gain ? <b className="pr-feedback__xp"> +1 XP</b> : null}{lang !== 'et' && v[lang] ? <span lang={lang}> {v[lang]}</span> : null}
      </p>
      {picture ? <WordReveal item={item} lang={lang} /> : null}
      {feedback.verdict !== 'correct' && !picture ? <p className="pr-feedback__answer" lang="et">{item.ownKey ? `Õige: ${fullSentence(item)}` : feedback.expected}</p> : null}
      {whole ? <p className="pr-feedback__answer" lang="et">{whole}</p> : null}
      {meaning ? <p className="pr-feedback__meaning" lang={lang}>{meaning}</p> : null}
      {feedback.verdict === 'almost' ? (
        <p className="pr-feedback__hint">{ALMOST_HINT.et}{lang !== 'et' && ALMOST_HINT[lang] ? <span lang={lang}> {ALMOST_HINT[lang]}</span> : null}{feedback.letters?.length ? <b> ({feedback.letters.join(', ')})</b> : null}</p>
      ) : null}
      {hints && item.explain?.et ? <p className="pr-feedback__rule" lang="et"><b>Märka: </b>{item.explain.et}{item.explain?.[lang] && lang !== 'et' ? <span lang={lang}> · {item.explain[lang]}</span> : null}</p> : null}
      {item.ownKey ? <OwnAfter item={item} lang={lang} verdict={feedback.verdict} /> : null}
      {extra}
      {hints && point ? <p className="pr-feedback__point">{grammarLabel(point, 'et')}{lang !== 'et' ? <span lang={lang}> · {grammarLabel(point, lang)}</span> : null}</p> : null}
    </div>
  );
}

const OWN_WRONG = { et: 'Veel mitte', ru: 'Пока нет', en: 'Not yet' };
const SAY_NOTE = { et: 'Õpetaja kuulab su salvestuse üle.', ru: 'Учитель прослушает твою запись.', en: 'Your teacher will listen to it.' };

// „Ütle valjusti” (engine/errorLoop.js): no right / wrong — the take is kept for the teacher (or later the school Mac)
function SayFeedback({ feedback, lang, aside = null }) {
  const v = VERDICT[feedback.verdict] || VERDICT.said;
  return (
    <div className={`pr-feedback${aside ? ' has-aside' : ''}`} role="status" aria-live="polite">
      {aside ? <div className="pr-feedback__aside" aria-hidden="true">{aside}</div> : null}
      <p className="pr-feedback__head">{feedback.verdict === 'said' ? <Check size={20} strokeWidth={3} aria-hidden="true" /> : null}<strong>{v.et}</strong>{lang !== 'et' && v[lang] ? <span lang={lang}> {v[lang]}</span> : null}</p>
      <p className="pr-feedback__answer" lang="et">{feedback.expected}</p>
      {feedback.verdict === 'said' ? <p className="pr-own__when">{SAY_NOTE.et}{lang !== 'et' ? <span lang={lang}> · {SAY_NOTE[lang] || SAY_NOTE.ru}</span> : null}</p> : null}
    </div>
  );
}
const OWN_AGAIN = { et: 'See lause tuleb täna veel kord', ru: 'Повторим сегодня ещё раз', en: 'This sentence comes again today' };
// after his own lesson sentence (mockup harjuta-own 01): the rule card of its topic (none → only the right sentence) and
// when it comes back (ownSchedule.js: wrong → again in this practice and tomorrow; right → in 3, then 7 days, then learned)
function OwnAfter({ item, lang, verdict }) {
  const card = item.rule ? RULE_CARDS[item.rule] : null;
  const local = lang !== 'et';
  const days = Number(item.nextDays) || 0;
  const when = verdict === 'wrong'
    ? [OWN_AGAIN.et, OWN_AGAIN[lang] || OWN_AGAIN.ru]
    : days ? [`Järgmine kordus ${days} päeva pärast`, lang === 'en' ? `Next time in ${days} days` : `Повтор через ${days} ${days < 5 ? 'дня' : 'дней'}`]
      : ['Selle lause oled selgeks saanud', lang === 'en' ? 'You have learned this sentence' : 'Эту фразу ты выучил'];
  return <>
    {card ? <div className="pr-own__rule">
      <b>Reegel</b>
      <p lang="et">{card.et}</p>
      {local && card[lang] ? <p className="pr-own__rule-local" lang={lang}>{card[lang]}</p> : null}
    </div> : null}
    <p className="pr-own__when">{when[0]}{local ? <span lang={lang}> · {when[1]}</span> : null}</p>
  </>;
}

export function LessonSummary({ summary, lang = 'ru', onExit, onRestart, doneLabel = 'Valmis' }) {
  const share = summary.total ? Math.round((summary.correct / summary.total) * 100) : 0;
  const praise = share >= 80 ? 'Väga hea!' : share >= 50 ? 'Hea töö!' : 'Harjutame veel!';
  const ru = share >= 80 ? 'Отлично!' : share >= 50 ? 'Хорошо!' : 'Потренируемся ещё!';
  return (
    <section className="pr-summary" aria-label="Tulemus">
      <div className="pr-ring" style={{ '--pr-share': `${share}%` }} aria-hidden="true"><span>{share}%</span></div>
      <h2>{praise}{lang === 'ru' ? <small lang="ru">{ru}</small> : null}</h2>
      <dl className="pr-stats">
        <div><dt>Õigesti kohe</dt><dd>{summary.correct} / {summary.total}</dd></div>
        {summary.almost ? <div><dt>Peaaegu (täpitähed)</dt><dd>{summary.almost}</dd></div> : null}
        {summary.retried ? <div><dt>Parandatud kordamisel</dt><dd>{summary.fixed} / {summary.retried}</dd></div> : null}
        <div><dt>Aeg</dt><dd>{summary.minutes < 1 ? '< 1 min' : `${Math.round(summary.minutes)} min`}</dd></div>
      </dl>
      {summary.grammarPoints.length ? (
        <ul className="pr-points" aria-label="Grammatika">
          {summary.grammarPoints.slice(0, 6).map((g) => <li key={g} className={summary.missed.includes(g) ? 'is-missed' : ''}>{grammarLabel(g, 'et')}</li>)}
        </ul>
      ) : null}
      <div className="pr-summary__actions">
        {onRestart ? <button type="button" className="pr-cta pr-cta--ghost" onClick={onRestart}>Uus harjutus</button> : null}
        {onExit ? <button type="button" className="pr-cta" onClick={onExit}>{doneLabel}</button> : null}
      </div>
    </section>
  );
}
