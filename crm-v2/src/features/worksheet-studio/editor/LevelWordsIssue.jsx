// The sheet-wide warning „N sõna üle kursuse taseme” in the constructor's quality list (3/3, owner mockup 2026-12-21):
// the words as chips with their level; a click on a chip brings the word into view on the sheet (and marks it), „Ava
// „Täpsemalt”” opens the level panel, „Jäta see sõna lubatuks” leaves the picked word allowed on this sheet. A warning,
// never an error: publishing is never stopped by it.
export default function LevelWordsIssue({ issue, focus, onFocus, onOpen, onAllow, mark, onMark }) {
  const picked = focus ? issue.words.find((w) => w.base === focus.base) : null;
  const tip = issue.level === 'tip';
  return (
    <div className="wl-issue">
      <p>{tip ? issue.text : <><b>{issue.words.length} sõna üle kursuse taseme.</b> Õpilane ei ole neid sõnu veel õppinud. Asenda lihtsamaga või lisa „Tunni sõnadesse” selgitusega.</>}</p>
      <div className="wl-issue-chips">
        {issue.words.map((w) => (
          <button type="button" key={w.base} className={`wl-issue-chip ${picked?.base === w.base ? 'is-on' : ''}`} aria-pressed={picked?.base === w.base}
            onClick={() => onFocus({ base: w.base, blockId: w.blockId })} title={`Näita lehel: ${w.base}`}>
            {w.text} <i className={`lv-${(w.level || 'unk').toLowerCase()}`}>{w.level || '?'}</i>
          </button>
        ))}
      </div>
      {!tip ? (
        <div className="wl-issue-acts">
          <button type="button" className="wl-btn" onClick={() => onOpen(picked)}>Ava „Täpsemalt”</button>
          <button type="button" className="wl-btn" disabled={!picked} onClick={() => onAllow(picked.base)} title={picked ? '' : 'Vali enne sõna'}>Jäta see sõna lubatuks (sellel lehel)</button>
          <label className="wl-switch"><input type="checkbox" checked={mark} onChange={(e) => onMark(e.target.checked)} /> Märgi tekstis</label>
        </div>
      ) : null}
    </div>
  );
}
