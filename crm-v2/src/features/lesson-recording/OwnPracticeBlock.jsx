import { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { Button } from '../../components/ui/index.js';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { practiceErrorsService } from '../../services/firebase/practiceErrors.js';
import { analysisLoopId, loopRecord, nextMorning } from '../practice/engine/errorLoop.js';
import { clock, practiceRows, whenVisible, words } from './ownPracticeRows.js';

// „Harjutusse lähevad” (owner 2026-12-09, mockup harjuta-own 02): in „Tunni analüüs” the teacher sees which of the
// learner's own sentences of this lesson go to his Harjuta („Paranda oma lause”, practice/engine/ownSentences.js) and
// turns any of them off — or all at once — before the learner sees them (`visibleFrom`, the next morning 8:00).
// Data: petLessonStats/{first part id} (written by the school Mac); the switch writes only `hidden.<key>` (rules: the
// lesson's teacher or an admin). The model's doubtful fixes and the „Pole viga” sentences are shown switched off.
// „＋ Vea ringi” (2026-12-21, practice/engine/errorLoop.js): the teacher confirms one sentence's error → its own set of
// three cards (choose · say aloud · new sentence) on +1 / +7 / +21 days instead of the plain 1 → 3 → 7 sentence.

// a sentence with the words of [from, to) marked (struck out in what he said, green in the right one)
function Marked({ text, range, as: Tag }) {
  const list = words(text);
  if (!range || range[0] >= range[1]) return text;
  const head = list.slice(0, range[0]).join(' ');
  const tail = list.slice(range[1]).join(' ');
  return <>{head ? `${head} ` : ''}<Tag>{list.slice(range[0], range[1]).join(' ')}</Tag>{tail ? ` ${tail}` : ''}</>;
}

export default function OwnPracticeBlock({ recording, studentName = '', isAdmin = false, service = lessonRecordingsService, loopService = practiceErrorsService, now: givenNow = 0 }) {
  const [openedAt] = useState(() => Date.now());
  const now = givenNow || openedAt;
  const user = useContext(AuthContext)?.user || null;
  const [stats, setStats] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  // a „Pole viga” mark changes the list: read again when the marks change
  const marks = Object.keys(recording?.errorReview || {}).sort().join(',');
  useEffect(() => {
    let alive = true;
    if (!recording?.id || !service?.lessonPractice) return undefined;
    Promise.resolve().then(() => service.lessonPractice(recording.id))
      .then((found) => { if (alive) setStats(found || null); })
      .catch(() => { if (alive) setStats(null); });
    return () => { alive = false; };
  }, [recording?.id, marks, service]);
  const rows = useMemo(() => practiceRows(stats, recording?.analysis), [stats, recording?.analysis]);
  // the sentences already in a „Vea ring” (ids analysisLoopId(key))
  const [inLoop, setInLoop] = useState({});
  useEffect(() => {
    let alive = true;
    if (!stats?.studentId || !loopService?.listForStudent) return undefined;
    Promise.resolve().then(() => loopService.listForStudent(stats.studentId))
      .then((list) => { if (alive) setInLoop(Object.fromEntries((list || []).map((d) => [d.id, true]))); })
      .catch(() => {});
    return () => { alive = false; };
  }, [stats?.studentId, loopService]);
  if (!stats || !rows.some((r) => r.corrected && (r.switchable || r.on))) return null;
  const canEdit = Boolean(user?.uid && service?.setPracticeHidden && (isAdmin || stats.teacherUid === user.uid));
  const going = rows.filter((r) => r.on).length;
  const when = whenVisible(stats.visibleFrom, now);
  const who = String(studentName || '').trim().split(/\s+/)[0] || 'Õpilane';
  const old = rows.length && !rows.some((r) => r.switchable);

  const toggle = async (keys, hidden) => {
    if (!keys.length) return;
    setBusy(keys.join(',')); setError('');
    const before = stats.hidden || {};
    const after = { ...before };
    keys.forEach((key) => { if (hidden) after[key] = { byUid: user.uid, at: new Date().toISOString() }; else delete after[key]; });
    setStats((current) => ({ ...current, hidden: after }));
    try {
      await service.setPracticeHidden({ id: stats.id, keys, hidden, user });
    } catch {
      setStats((current) => ({ ...current, hidden: before }));
      setError('Ei saanud salvestada. Proovi uuesti.');
    } finally {
      setBusy('');
    }
  };
  const allOn = rows.filter((r) => r.switchable && r.on).map((r) => r.key);
  const toLoop = async (r) => {
    const id = analysisLoopId(r.key);
    const record = id && loopRecord({ studentId: stats.studentId, teacherUid: user.uid, said: r.said, corrected: r.corrected, span: r.span, rule: r.rule,
      date: String(stats.date || '').slice(0, 10), visibleFrom: stats.visibleFrom && Date.parse(stats.visibleFrom) > now ? stats.visibleFrom : nextMorning(now), recordingId: recording?.id || '' });
    if (!record) { setError('Seda lauset ei saa vea ringi panna.'); return; }
    setBusy(`loop:${r.key}`); setError('');
    try { await loopService.create(id, record); setInLoop((current) => ({ ...current, [id]: true })); } catch { setError('Ei saanud vea ringi panna. Proovi uuesti.'); } finally { setBusy(''); }
  };
  const canLoop = (r) => canEdit && Boolean(loopService?.create && stats.studentId && r.key && r.span && r.on && r.corrected);

  return <section className="own-practice" aria-label="Harjutusse lähevad">
    <div className="own-practice__head">
      <div>
        <h3>Harjutusse lähevad · {going} {going === 1 ? 'lause' : 'lauset'}</h3>
        <p>{who === 'Õpilane' ? 'Õpilase' : `${who}`} enda laused selle tunni vigadega. Ta parandab need Harjutuses („Paranda oma lause”) ja näeb siis õiget lauset ja reeglit.</p>
        <p>{old ? 'Vana tund: lauseid ei saa siin välja lülitada.' : 'Lülita välja, mida ta näha ei tohi. Vanem neid lauseid ei näe.'}</p>
      </div>
      <div className="own-practice__when"><b>Õpilasele</b>{when.open ? <span>{when.text} Välja lülitatud lause kaob Harjutusest.</span> : <span>{when.text} Seni saad iga lauset välja lülitada.</span>}</div>
    </div>
    <div className="own-practice__table" role="table" aria-label="Laused">
      <div className="own-practice__row own-practice__row--head" role="row">
        <span role="columnheader">{who === 'Õpilane' ? 'Õpilane ütles' : `${who} ütles`}</span><span role="columnheader">Õige</span><span role="columnheader">Teema</span><span role="columnheader">Ülesanne</span><span role="columnheader">Harjutus</span>
      </div>
      {rows.map((r) => (
        <div key={r.key || r.said} className={`own-practice__row${r.on ? '' : ' is-off'}`} role="row">
          <span role="cell" lang="et">„<Marked text={r.said} range={r.span?.said} as="s" />” <small>· {clock(r.startMs)}</small>{r.why ? <em>{r.why}</em> : null}</span>
          <span role="cell" lang="et">{r.corrected ? <Marked text={r.corrected} range={r.span?.corrected} as="b" /> : '—'}</span>
          <span role="cell">{r.topic ? <i className="own-practice__chip">{r.topic}</i> : null}</span>
          <span role="cell">{r.on && r.task ? r.task : '—'}{inLoop[analysisLoopId(r.key)] ? <small className="own-practice__loop is-on">✓ Vea ringis</small>
            : canLoop(r) ? <button type="button" className="own-practice__loop" disabled={Boolean(busy)} onClick={() => toLoop(r)} title="Õpilane saab 3 kaarti: vali õige · ütle valjusti · uus lause; kordus 1, 7 ja 21 päeva pärast">＋ Vea ringi</button> : null}</span>
          <span role="cell">{r.switchable ? <button type="button" role="switch" aria-checked={r.on} className="own-practice__switch"
            aria-label={`${r.on ? 'Lülita välja' : 'Lülita sisse'}: ${r.corrected}`} disabled={!canEdit || Boolean(busy)} onClick={() => toggle([r.key], r.on)}><i aria-hidden="true" /></button>
            : <span className="own-practice__switch is-static" aria-label="Välja lülitatud"><i aria-hidden="true" /></span>}</span>
        </div>
      ))}
    </div>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    <div className="own-practice__foot">
      <span>Kõige rohkem 6 lauset tunnist · õpilane kordab neid nagu sõnakaarte (1 → 3 → 7 päeva)</span>
      {canEdit && allOn.length ? <Button variant="secondary" loading={busy === allOn.join(',')} disabled={Boolean(busy)} onClick={() => toggle(allOn, true)}>Lülita kõik välja</Button> : null}
    </div>
  </section>;
}
