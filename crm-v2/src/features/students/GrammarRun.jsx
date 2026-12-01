import { Suspense, useCallback, useState } from 'react';
import { lazyComponent } from '../../app/lazyComponent.js';
import { Button } from '../../components/ui/index.js';
import { PASS_PCT } from '../practice/grammarStats.js';
import { SessionShell } from './PracticeSession.jsx';
import './grammarPanel.css';

const PracticeLesson = lazyComponent(() => import('../practice/PracticeLesson.jsx'));
const LessonSummary = lazyComponent(() => import('../practice/PracticeLesson.jsx').then((module) => (module?.LessonSummary ? { default: module.LessonSummary } : module)));

const TITLES = { topic: 'Harjuta teemat', test: 'Kontrolltöö', mistakes: 'Minu vead' };

/**
 * One grammar practice from the grammar card on the whole screen (owner 2026-12-01): „Harjuta seda teemat”,
 * „Kontrolltöö” (no hints, no retry round; ≥ PASS_PCT % learns the topic) or „Minu vead”.
 *   run       { mode, topicId, label, loading, items, error }
 *   onFinish(results, summary)  the first answers (stored by the page: grammarStats.recordResults)
 *   onClose() back to the card / the topic
 */
export default function GrammarRun({ run, lang = 'ru', xp = 0, onFinish, onClose }) {
  const [part, setPart] = useState(0);
  const [result, setResult] = useState(null);
  const onStep = useCallback(({ progress }) => setPart(progress), []);
  if (!run) return null;
  const test = run.mode === 'test';
  const label = [TITLES[run.mode], run.label].filter(Boolean).join(': ');
  const pct = result?.summary?.total ? Math.round((result.summary.correct / result.summary.total) * 100) : 0;
  return <SessionShell label={label} progress={result ? 1 : part} xp={xp} onClose={onClose}>
    {run.loading ? <p className="form-hint" role="status">Teen sulle harjutuse valmis…</p>
      : run.error || !run.items?.length ? <div className="gp-result"><p role="alert">{run.error || 'Selle teema jaoks pole praegu uusi lauseid. Proovi homme uuesti.'}</p><Button onClick={onClose}>Tagasi</Button></div>
        : result ? <Suspense fallback={null}><div className="gp-result">
          {test ? <p className={`gp-result__verdict ${pct >= PASS_PCT ? 'is-pass' : 'is-fail'}`} role="status">
            {pct >= PASS_PCT ? `Kontrolltöö ${pct} % — teema on selge! Järgmine teema avanes.` : `Kontrolltöö ${pct} % — vaja ${PASS_PCT} %. Harjuta teemat ja proovi uuesti.`}
          </p> : null}
          <LessonSummary summary={result.summary} lang={lang} onExit={onClose} doneLabel="Tagasi" />
        </div></Suspense>
          : <Suspense fallback={<p className="form-hint" role="status">Laen…</p>}>
            <PracticeLesson key={`${run.mode}-${run.topicId}`} items={run.items} lang={lang} bare gain test={test} onStep={onStep}
              onExit={onClose} onDone={() => {}}
              onFinish={(summary, results) => { setResult({ summary }); onFinish?.(results, summary); }} />
          </Suspense>}
  </SessionShell>;
}
