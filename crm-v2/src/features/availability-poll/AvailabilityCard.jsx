import { CalendarClock, Check, Pencil } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Badge, Button, Card, LoadingState } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { needsReview, studentAvailabilityService } from '../../services/firebase/studentAvailability.js';
import PollGrid from './PollGrid.jsx';
import { PER_WEEK_MAX, PRESETS, cellsOf, cleanPerWeek, perWeekDraft, perWeekFields, perWeekText, pollPayload, summaryOf, timesForWeek, upcomingWeeks, withPreset } from './pollModel.js';
import './availabilityPoll.css';

const DAYS = { Mon: 'E', Tue: 'T', Wed: 'K', Thu: 'N', Fri: 'R', Sat: 'L', Sun: 'P' };
const DAY_NAMES = { Mon: 'Esmaspäev', Tue: 'Teisipäev', Wed: 'Kolmapäev', Thu: 'Neljapäev', Fri: 'Reede', Sat: 'Laupäev', Sun: 'Pühapäev' };
const PRESET_LABELS = { weekdayEvenings: 'Tööpäeva õhtud 17–21', weekdayDays: 'Tööpäeviti 9–17', weekend: 'Nädalavahetus 10–18' };
const when = (iso) => (iso ? new Date(iso).toLocaleString('et-EE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '');
const short = (date) => { const [, month, day] = date.split('-').map(Number); return `${day}.${month}`; };
const weekLabel = (week, index) => `${index === 0 ? 'See nädal' : index === 1 ? 'Järgmine nädal' : 'Nädal'} ${short(week.monday)}–${short(week.sunday)}`;
const localToday = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; };
const summaryText = (cells) => summaryOf(cells).map((row) => `${DAY_NAMES[row.day]} ${row.ranges.join(', ')}${row.best.length ? ` (★ ${row.best.join(', ')})` : ''}`);

// „Millal sulle tund sobib?” on the student's / parent's page and „Sobivad ajad” on the card (owner 2026-10-21).
// `mode`: 'own' (the student or parent edits), 'admin' (edits and marks a change reviewed), 'view' (a teacher reads).
// Week by week (owner 2026-10-29): „Tavaline nädal” plus this week and the next three; a dated week may get its own
// times (a shift worker), otherwise the usual week holds (pollModel.js timesForWeek).
// Lessons a week (team 2026-10-29): one „Mitu korda nädalas?” field per course of the card (`subjects`, subjects.js
// subjectsOf), stored as studentAvailability.perWeek; it belongs to the card, not to a week.
export default function AvailabilityCard({ studentId, studentName = '', user, mode = 'own', service = studentAvailabilityService, compact = false, today = localToday(), subjects = [], onlySubjects = false, editRequest = 0, onSaved }) {
  const state = useAsyncData(() => service.get(studentId), [service, studentId]);
  const [editing, setEditing] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const saved = state.data;
  const [week, setWeek] = useState('');
  const weeks = upcomingWeeks(today);
  const times = timesForWeek(saved, week);
  const cells = saved ? cellsOf(times.slots, times.preferred) : {};
  const ownWeeks = weeks.filter((item) => saved?.weeks?.[item.monday]);
  const chosen = weeks.find((item) => item.monday === week);
  const lines = summaryText(cells);
  const changed = mode === 'admin' && needsReview(saved);
  const canEdit = mode !== 'view';
  const perWeekLine = perWeekText(saved?.perWeek, subjects, { only: onlySubjects });
  const countFields = perWeekFields(subjects);
  const title = mode === 'own' ? 'Millal sulle tund sobib?' : 'Sobivad ajad';
  const startEditing = () => { setNotice(''); setEditing({ cells, message: saved?.message || '', perWeek: perWeekDraft(saved?.perWeek, subjects) }); };
  // „Märgi ajad” elsewhere on the page (the parent's blue box, owner 2026-12-13): each new request opens the editor once
  const handled = useRef(0);
  const cardRef = useRef(null);
  useEffect(() => {
    if (!editRequest || handled.current === editRequest || state.loading || !canEdit) return;
    handled.current = editRequest;
    startEditing();
    try { cardRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' }); } catch { /* no scrolling here */ }
  });

  const save = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      await service.save(studentId, { ...pollPayload(editing.cells), message: editing.message, week, perWeek: cleanPerWeek(editing.perWeek) }, user, saved);
      setEditing(null); setNotice(mode === 'own' ? 'Salvestatud. Kool näeb sinu aegu ja pakub vajadusel uue tunniaja.' : 'Salvestatud.');
      await state.reload();
      onSaved?.();
    } catch (caught) { setError(caught.message || 'Salvestamine ebaõnnestus.'); } finally { setBusy(false); }
  };
  const reset = async () => {
    setBusy(true); setError(''); setNotice('');
    try {
      await service.save(studentId, { message: saved?.message || '', week, reset: true }, user, saved);
      setEditing(null); setNotice('Sel nädalal kehtib jälle tavaline nädal.');
      await state.reload();
    } catch (caught) { setError(caught.message || 'Ei õnnestunud.'); } finally { setBusy(false); }
  };
  const review = async () => {
    setBusy(true); setError('');
    try { await service.markReviewed(studentId, user); await state.reload(); } catch (caught) { setError(caught.message || 'Ei õnnestunud.'); } finally { setBusy(false); }
  };

  return (
    <Card className={`availability-card ${changed ? 'is-changed' : ''}`} id="sobivad-ajad" ref={cardRef}>
      <div className="section-heading">
        <div><span className="eyebrow"><CalendarClock size={13} /> {studentName || 'Tunniplaan'}</span><h2>{title}</h2></div>
        {changed ? <Badge tone="warning">Muutunud {when(saved.changedAt)}</Badge> : null}
        {canEdit && !editing ? <Button variant="secondary" onClick={startEditing}><Pencil size={15} /> {saved ? 'Muuda' : 'Märgi ajad'}{chosen ? ` (${short(chosen.monday)}–${short(chosen.sunday)})` : ''}</Button> : null}
      </div>
      {state.loading ? <LoadingState inline className="form-hint" label="Laen…" /> : null}
      {!state.loading && (saved || canEdit) ? <div className="availability-weeks" role="group" aria-label="Milline nädal">
        {[{ monday: '', label: 'Tavaline nädal' }, ...weeks.map((item, index) => ({ ...item, label: weekLabel(item, index) }))].map((item) => (
          <button type="button" key={item.monday || 'usual'} className={`availability-weeks__chip ${week === item.monday ? 'is-active' : ''} ${saved?.weeks?.[item.monday] ? 'is-own' : ''}`}
            aria-pressed={week === item.monday} disabled={Boolean(editing)} onClick={() => { setWeek(item.monday); setNotice(''); }}>
            {item.label}{saved?.weeks?.[item.monday] ? <span className="availability-weeks__dot" aria-label="eraldi ajad"> ●</span> : null}
          </button>
        ))}
      </div> : null}
      {!state.loading && !editing && chosen ? <p className="form-hint">{times.own ? `Nädalal ${short(chosen.monday)}–${short(chosen.sunday)} on eraldi ajad.` : `Nädalal ${short(chosen.monday)}–${short(chosen.sunday)} kehtib tavaline nädal.${canEdit ? ' Kui see nädal on teistsugune (nt vahetustega töö), vajuta „Muuda” ja märgi selle nädala ajad.' : ''}`}</p> : null}
      {!state.loading && !editing && !chosen && ownWeeks.length ? <p className="form-hint">Eraldi ajad: {ownWeeks.map((item) => `${short(item.monday)}–${short(item.sunday)}`).join(', ')}.</p> : null}
      {!state.loading && !saved && !editing ? <p className="form-hint">{mode === 'own' ? 'Märgi kõik ajad, mil saad tunnis tegelikult osaleda — nii saab kool pakkuda sulle sobiva tunniaja ka siis, kui tunniplaan muutub.' : 'Õpilane ei ole veel sobivaid aegu märkinud.'}</p> : null}

      {!editing && perWeekLine ? <p className="availability-card__per-week"><strong>{mode === 'own' ? 'Soovid õppida' : 'Soovib õppida'}:</strong> {perWeekLine}</p> : null}
      {!editing && saved ? <>
        <ul className="availability-card__lines">{lines.map((line) => <li key={line}>{line}</li>)}</ul>
        {saved.message ? <p className="availability-card__note">„{saved.message}”</p> : null}
        <p className="form-hint">Uuendatud {when(saved.changedAt)}{saved.changedByName ? ` · ${saved.changedByName}` : ''}</p>
        {changed && saved.previousSlots.length ? <details className="availability-card__before"><summary>Mis oli enne</summary><ul>{summaryText(cellsOf(saved.previousSlots, saved.previousPreferred)).map((line) => <li key={line}>{line}</li>)}</ul></details> : null}
        {!compact ? <div className="availability-card__grid"><PollGrid cells={cells} dayNames={DAYS} label={`${studentName || 'Õpilane'}: sobivad ajad`} /></div> : null}
        {changed ? <Button loading={busy} onClick={review}><Check size={16} /> Vaadatud</Button> : null}
      </> : null}

      {editing ? <div className="availability-card__edit">
        {chosen ? <p className="poll-week">Märgid aegu ainult nädalaks <strong>{short(chosen.monday)}–{short(chosen.sunday)}</strong>. Teised nädalad jäävad nii, nagu on.</p> : <p className="poll-week">Tavaline nädal: need ajad kehtivad igal nädalal, kui mõnel nädalal pole eraldi aegu märgitud.</p>}
        <p className="poll-important">Märgi KÕIK ajad, mil saad tunnis tegelikult olla — mitte ainult kõige meelepärasemad. Puuduta tundi: sobib; uuesti: ★ sobib kõige paremini.</p>
        <div className="poll-quick"><span>Kiirvalik:</span>{Object.entries(PRESETS).map(([key, preset]) => <button type="button" key={key} onClick={() => setEditing((current) => ({ ...current, cells: withPreset(current.cells, preset) }))}>{PRESET_LABELS[key]}</button>)}<button type="button" className="is-clear" onClick={() => setEditing((current) => ({ ...current, cells: {} }))}>Tühjenda</button></div>
        <PollGrid cells={editing.cells} onChange={(next) => setEditing((current) => ({ ...current, cells: next }))} dayNames={DAYS} partNames={{ morning: 'Hommik', day: 'Päev', evening: 'Õhtu' }} label="Märgi sobivad ajad" />
        <fieldset className="availability-card__per-week-edit">
          <legend>Mitu korda nädalas soovid õppida? · Сколько раз в неделю?</legend>
          {countFields.map((field) => (
            <label key={field.key}><span>{countFields.length > 1 || field.subject ? field.subject : 'Tunde nädalas'}</span>
              <select aria-label={`Mitu korda nädalas${field.subject ? `: ${field.subject}` : ''}`} value={editing.perWeek?.[field.key] ?? ''} onChange={(event) => setEditing((current) => ({ ...current, perWeek: { ...current.perWeek, [field.key]: event.target.value } }))}>
                <option value="">—</option>
                {Array.from({ length: PER_WEEK_MAX }, (_, index) => index + 1).map((count) => <option key={count} value={String(count)}>{count}× nädalas</option>)}
              </select>
            </label>
          ))}
        </fieldset>
        <label className="availability-card__comment"><span>Kommentaar (valikuline)</span><textarea rows={2} maxLength={1000} placeholder="Nt alates millal uus aeg sobib" value={editing.message} onChange={(event) => setEditing((current) => ({ ...current, message: event.target.value }))} /></label>
        <div className="availability-card__actions"><Button loading={busy} disabled={!Object.values(editing.cells).some(Boolean)} onClick={save}>Salvesta ajad</Button><Button variant="secondary" disabled={busy} onClick={() => setEditing(null)}>Loobu</Button>{chosen && times.own ? <Button variant="secondary" disabled={busy} onClick={reset}>Kasuta tavalist nädalat</Button> : null}</div>
      </div> : null}
      {notice ? <p className="form-hint" role="status">{notice}</p> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </Card>
  );
}
