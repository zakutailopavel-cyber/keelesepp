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

const key = (w) => w.toLocaleLowerCase('et').replace(/[.,!?;:…"„“”]+/g, '');
const words = (s) => String(s || '').split(/\s+/).filter(Boolean);
// the same words in another order (a word-order fix): marking words in place reads „teen ma ~~teen~~”, so the whole
// said line is struck and the moved words are marked in the right one
export const isReorder = (said, correct) => {
  const a = words(said).map(key).sort().join(' ');
  return a === words(correct).map(key).sort().join(' ') && words(said).map(key).join(' ') !== words(correct).map(key).join(' ');
};

export default function FixDiff({ said = '', correct = '' }) {
  if (!correct) return <span className="pf-fix">{said}</span>;
  if (isReorder(said, correct)) {
    const moved = new Set(wordDiff(said, correct).filter((t) => t.type === 'ins').map((t) => t.text));
    return (
      <span className="pf-fix" aria-label={`${said} → ${correct}`}>
        <s>{said}</s> <span aria-hidden="true">→</span> {words(correct).map((w, i) => (moved.has(w) ? <b key={i}>{w} </b> : <span key={i}>{w} </span>))}
      </span>
    );
  }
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
