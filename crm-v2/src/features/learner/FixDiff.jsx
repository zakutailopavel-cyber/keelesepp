import { wordDiff } from '../lesson-recording/lessonTimeline.js';

// One fix with only the changed words marked (owner 2026-12-16: „не все предложение неправильное а лишь одно слово”):
// „Ma tahan ~~ostma~~ **osta** uue telefoni.” Each run of changes shows the learner's words struck first, then the
// right ones; unchanged words stay plain. Without a correction the line is shown as said.
export function fixRuns(said = '', correct = '') {
  const runs = [];
  let change = null;
  for (const t of wordDiff(said, correct)) {
    if (t.type === 'same') { if (change) { runs.push(change); change = null; } runs.push({ type: 'same', text: t.text }); continue; }
    change = change || { type: 'change', del: [], ins: [] };
    change[t.type].push(t.text);
  }
  if (change) runs.push(change);
  return runs;
}

export default function FixDiff({ said = '', correct = '' }) {
  if (!correct) return <span className="pf-fix">{said}</span>;
  return (
    <span className="pf-fix" aria-label={`${said} → ${correct}`}>
      {fixRuns(said, correct).map((r, i) => (r.type === 'same' ? <span key={i}>{r.text} </span> : (
        <span key={i} className="pf-fix__change">
          {r.del.length ? <s>{r.del.join(' ')}</s> : null}
          {r.del.length && r.ins.length ? ' ' : null}
          {r.ins.length ? <b>{r.ins.join(' ')}</b> : null}{' '}
        </span>
      )))}
    </span>
  );
}
