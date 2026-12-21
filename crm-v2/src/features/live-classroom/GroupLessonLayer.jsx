import { useMemo, useState } from 'react';
import { Check, MoreHorizontal, Plus } from 'lucide-react';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { NowCard } from './LessonLayer.jsx';
import { CELL_LABEL, commonErrors, explainText, groupMatrix, harjutaCard } from './groupMatrix.js';
import './liveLayers.css';
import './groupLayers.css';

const CELL_MARK = { ok: '●', wrong: '○', help: '○', partial: '…', idle: '·', none: '' };

/**
 * „Rühma vastused” (mockup C): members × tasks of the current sheet, live from each member's own copy. A row's name
 * picks whose sheet the teacher sees on the board (`watching`).
 */
export function GroupMatrixCard({ sheets = [], sheetKey = '', onSheet, members = [], watching = '', onWatch, onAddSheet }) {
  const sheet = sheets.find((item) => item.key === sheetKey) || sheets[0] || null;
  const matrix = useMemo(() => groupMatrix(sheet, members), [sheet, members]);
  if (!sheet) {
    return <section className="ll-card lg-matrix" aria-label="Rühma vastused">
      <p className="ll-kicker">Rühma vastused</p>
      <p className="ll-muted">Tunnis pole veel töölehte. Pane leht kõigile — iga õpilane täidab oma koopiat, siin näed kõigi vastuseid korraga.</p>
      {onAddSheet ? <button type="button" className="ll-btn is-primary" onClick={onAddSheet}><Plus size={15} aria-hidden="true" /> Tööleht kõigile</button> : null}
    </section>;
  }
  return <section className="ll-card lg-matrix" aria-label="Rühma vastused">
    <header className="lg-matrix__head">
      {sheets.length > 1
        ? <select className="lg-matrix__pick" aria-label="Tööleht" value={sheet.key} onChange={(event) => onSheet?.(event.target.value)}>{sheets.map((item) => <option key={item.key} value={item.key}>{item.title}</option>)}</select>
        : <strong className="lg-matrix__title">{sheet.title}</strong>}
      <span className="lg-matrix__count" role="status">{`${matrix.done}/${matrix.total} valmis`}</span>
    </header>
    {matrix.tasks.length ? <div className="lg-matrix__scroll">
      <table className="lg-matrix__table">
        <thead><tr><th scope="col"><span className="sr-only">Õpilane</span></th>{matrix.tasks.map((task) => <th key={task.id} scope="col" title={task.title}>{task.num || '·'}</th>)}</tr></thead>
        <tbody>{matrix.rows.map((row) => <tr key={row.studentId} className={row.studentId === watching ? 'is-watched' : ''}>
          <th scope="row"><button type="button" className="lg-matrix__who" aria-pressed={row.studentId === watching} title={`Näita tahvlil ${row.name} lehte`} onClick={() => onWatch?.(row.studentId)}>{row.name}</button></th>
          {matrix.tasks.map((task) => {
            const state = row.cells[task.id];
            return <td key={task.id}><span className={`lg-cell is-${state}`} role="img" aria-label={`${row.name}, ülesanne ${task.num}: ${CELL_LABEL[state]}`}>{CELL_MARK[state]}</span></td>;
          })}
        </tr>)}</tbody>
      </table>
    </div> : <p className="ll-muted">Sellel lehel pole kontrollitavaid ülesandeid.</p>}
    {watching ? <p className="ll-muted">Tahvlil: <b>{matrix.rows.find((row) => row.studentId === watching)?.name || '—'}</b> leht · klõpsa nimel, et vaadata teise lehte</p> : null}
    <p className="lg-legend"><span className="lg-cell is-ok">●</span> õige · <span className="lg-cell is-wrong">○</span> paranda · <span className="lg-cell is-help">○</span> vajab abi · <span className="lg-cell is-partial">…</span> pooleli · <span className="lg-cell is-idle">·</span> alustamata</p>
  </section>;
}

/**
 * „Abiline” of a group (one hint at a time): the group's common errors — the same wrong answer by 2+ members — first,
 * then a task where 2+ members need help. „Selgita kõigile” writes the right form on the group board; „→ Nende
 * Harjutasse” gives each of those members the „Sinu lause” card (studentWords → Harjuta „Minu vead”, the same card the
 * lesson analysis and goals add). Nothing is written without the teacher's click.
 */
export function GroupAssistantCard({ sheets = [], sheetKey = '', members = [], user, onExplain, words = studentWordsService }) {
  const sheet = sheets.find((item) => item.key === sheetKey) || sheets[0] || null;
  const errors = useMemo(() => commonErrors(sheet, members), [sheet, members]);
  const matrix = useMemo(() => groupMatrix(sheet, members), [sheet, members]);
  const helpTasks = useMemo(() => matrix.tasks.map((task) => ({ task, who: matrix.rows.filter((row) => row.cells[task.id] === 'help') }))
    .filter((item) => item.who.length >= 2), [matrix]);
  const hints = useMemo(() => [
    ...errors.map((error) => ({ kind: 'common', key: `c:${error.key}`, error })),
    ...helpTasks.map((item) => ({ kind: 'help', key: `h:${item.task.id}`, ...item })),
  ], [errors, helpTasks]);
  const [skipped, setSkipped] = useState({});
  const [done, setDone] = useState({});
  const [busy, setBusy] = useState('');
  const [note, setNote] = useState('');
  const [pinned, setPinned] = useState('');
  const open = hints.filter((item) => !skipped[item.key]);
  // the hint on screen stays until „Järgmine” (a new common error never pushes it away; derived state while rendering)
  const at = open.findIndex((item) => item.key === pinned);
  const hint = open[at >= 0 ? at : 0] || null;
  if (hint && hint.key !== pinned) setPinned(hint.key);
  const next = () => { setNote(''); setSkipped((current) => ({ ...current, [hint.key]: true })); };
  const explain = async () => {
    setBusy('explain'); setNote('');
    try {
      await onExplain?.(explainText(hint.error));
      setDone((current) => ({ ...current, [`${hint.key}:explain`]: true }));
    } catch (err) { setNote(err?.message || 'Tahvlile ei saanud kirjutada.'); } finally { setBusy(''); }
  };
  const toPractice = async () => {
    const card = harjutaCard(hint.error);
    if (!card || typeof words?.addSheetErrors !== 'function') return;
    setBusy('practice'); setNote('');
    try {
      for (const student of hint.error.students) await words.addSheetErrors({ studentId: student.studentId, cards: [card], user });
      setDone((current) => ({ ...current, [`${hint.key}:practice`]: true }));
    } catch (err) { setNote(err?.message || 'Harjutusse ei saanud lisada.'); } finally { setBusy(''); }
  };
  return <section className="ll-card ll-assist" aria-label="Abiline">
    <header className="ll-assist__head"><p className="ll-kicker">Abiline</p><span className="ll-assist__status"><i aria-hidden="true" />Vaatab vastuseid</span></header>
    {hint?.kind === 'common' ? <div className="ll-hint lg-hint" role="status">
      <p className="ll-hint__where"><b>Ülesanne {hint.error.num || '?'}</b> · {hint.error.students.length} õpilast eksisid samamoodi{open.length > 1 ? <span> · 1 / {open.length}</span> : null}</p>
      <p className="lg-hint__fix"><span className="lg-said">{hint.error.said}</span>{hint.error.right ? <> → <b>{hint.error.right}</b></> : null}</p>
      <p className="ll-muted">{hint.error.students.map((item) => item.name).join(', ')}</p>
      <div className="ll-hint__actions">
        <button type="button" className="ll-btn is-primary" disabled={Boolean(busy) || !onExplain} onClick={explain}>{done[`${hint.key}:explain`] ? <><Check size={14} aria-hidden="true" /> Tahvlil</> : 'Selgita kõigile'}</button>
        {harjutaCard(hint.error) ? <button type="button" className="ll-btn" disabled={Boolean(busy) || done[`${hint.key}:practice`]} onClick={toPractice}>{done[`${hint.key}:practice`] ? <><Check size={14} aria-hidden="true" /> Harjutuses</> : '→ Nende Harjutasse'}</button> : null}
        <button type="button" className="ll-btn" onClick={next}>{open.length > 1 ? 'Järgmine' : 'Hiljem'}</button>
      </div>
      {note ? <p className="lr-error" role="alert">{note}</p> : null}
    </div> : hint?.kind === 'help' ? <div className="ll-hint lg-hint" role="status">
      <p className="ll-hint__where"><b>Ülesanne {hint.task.num || '?'}</b> · {hint.who.length} õpilast vajavad abi{open.length > 1 ? <span> · 1 / {open.length}</span> : null}</p>
      <p className="ll-hint__text">{hint.who.map((row) => row.name).join(', ')}: rohkem valesid kui õigeid. Vaata koos üks näide läbi, enne kui nad jätkavad.</p>
      <div className="ll-hint__actions"><button type="button" className="ll-btn" onClick={next}>{open.length > 1 ? 'Järgmine' : 'Hiljem'}</button></div>
    </div> : <p className="ll-muted">Praegu pole ühist viga. Kui 2+ õpilast vastavad samas kohas samamoodi valesti, tuleb vihje siia.</p>}
  </section>;
}

/**
 * Kiht 1 „Tund” of a group lesson (teacher, desktop / tablet): „Praegu”, the group matrix, „Abiline” from the common
 * errors, „⋯ Rohkem” (Kiht 2: the room's other tools) and „Lõpeta tund” (Kiht 3).
 */
export default function GroupLessonLayer({ planState, sheets, sheetKey, onSheet, members, watching, onWatch, user, onExplain, onAddSheet, onMore, onEnd, words }) {
  return <div className="ll-layer lg-layer">
    <NowCard planState={planState} onMore={onMore} onEnd={onEnd} />
    <GroupMatrixCard sheets={sheets} sheetKey={sheetKey} onSheet={onSheet} members={members} watching={watching} onWatch={onWatch} onAddSheet={onAddSheet} />
    <GroupAssistantCard sheets={sheets} sheetKey={sheetKey} members={members} user={user} onExplain={onExplain} {...(words ? { words } : {})} />
    <button type="button" className="ll-more" onClick={() => onMore?.()}><MoreHorizontal size={16} aria-hidden="true" /> Tööleht, vestlus, taimer, kiirküsimus, plaan, materjalid</button>
  </div>;
}
