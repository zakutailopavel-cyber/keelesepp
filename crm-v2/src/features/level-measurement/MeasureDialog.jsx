import { useState } from 'react';
import { Button, Modal } from '../../components/ui/index.js';
import { MEASURE_CRITERIA, MEASURE_LEVELS, MEASURE_MAX, MEASURE_POINTS } from '../../services/firebase/levelMeasurements.js';
import { localDate } from '../../utils/localDate.js';

const SCALE = [0, 1, 2, 3, 4, 5];

/**
 * „Hinda” (owner 2026-11-29): four rows of circles 0–5 (kiri · sisu, kiri · keel, kõne · sisu, kõne · keel), the date,
 * the measurement (algus / keskel / lõpp), the course level and the subject; one press saves. „näidis” beside each row
 * will open the sample works for 2, 3 and 5 points (the teachers write them; until then a short note).
 */
export default function MeasureDialog({ open, initial, subjects = [], onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    date: initial?.date || localDate(),
    point: initial?.point || 'algus',
    level: MEASURE_LEVELS.includes(initial?.level) ? initial.level : 'B1',
    subject: initial?.subject || subjects[0] || 'Eesti keel',
    scores: Array.isArray(initial?.scores) && initial.scores.every((value) => Number.isInteger(value)) ? [...initial.scores] : [null, null, null, null],
  }));
  const [sample, setSample] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const pick = (index, value) => setForm((current) => ({ ...current, scores: current.scores.map((old, i) => (i === index ? value : old)) }));
  const complete = form.scores.every((value) => value !== null);
  const total = complete ? form.scores.reduce((sum, value) => sum + value, 0) : null;

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try { await onSave(form); } catch (failure) { setError(failure?.message || 'Salvestamine ebaõnnestus.'); setBusy(false); }
  }

  return <Modal open={open} title="Hinda tasememõõtu" className="modal--measure" onClose={onClose}
    footer={<><Button variant="secondary" onClick={onClose}>Loobu</Button><Button type="submit" form="lm-form" loading={busy} disabled={!complete}>Salvesta</Button></>}>
    <form id="lm-form" className="lm-form" onSubmit={save} aria-label="Tasememõõdu hinded">
      <div className="lm-fields">
        <label>Mõõt<select value={form.point} onChange={set('point')}>{MEASURE_POINTS.map((point) => <option key={point.id} value={point.id}>{point.label}</option>)}</select></label>
        <label>Kuupäev<input type="date" value={form.date} onChange={set('date')} required /></label>
        <label>Kursus<select value={form.level} onChange={set('level')}>{MEASURE_LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}</select></label>
        {subjects.length > 1
          ? <label>Õppeaine<select value={form.subject} onChange={set('subject')}>{subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}</select></label>
          : <label>Õppeaine<input type="text" value={form.subject} readOnly /></label>}
      </div>
      <div className="lm-rows">
        {MEASURE_CRITERIA.map((criterion, index) => <div key={criterion.id} className="lm-row">
          <span id={`lm-${criterion.id}`}>{criterion.label}</span>
          <span className="lm-scale" role="group" aria-labelledby={`lm-${criterion.id}`}>
            {SCALE.map((value) => <button key={value} type="button" aria-pressed={form.scores[index] === value} aria-label={`${criterion.label}: ${value}`} onClick={() => pick(index, value)}>{value}</button>)}
          </span>
          <button type="button" className="lm-sample" aria-expanded={sample === criterion.id} onClick={() => setSample((current) => (current === criterion.id ? '' : criterion.id))}>näidis</button>
          {sample === criterion.id ? <p className="lm-sample-note" role="note">Näidised tulekul: õpetaja lisab siia näidistööd 2, 3 ja 5 punkti kohta, et kõik õpetajad hindaksid ühtemoodi.</p> : null}
        </div>)}
      </div>
      <p className="lm-total" aria-live="polite">{complete
        ? <>Kokku <strong>{total} / {MEASURE_MAX}</strong> · kiri {form.scores[0] + form.scores[1]} · kõne {form.scores[2] + form.scores[3]}</>
        : 'Pane kõik neli hinnet (0–5).'}</p>
      <p className="lm-note">Õpilane näeb ainult värvi (punane / kollane / roheline), mitte punkte. Lapsevanem tasememõõtu ei näe.</p>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </form>
  </Modal>;
}
