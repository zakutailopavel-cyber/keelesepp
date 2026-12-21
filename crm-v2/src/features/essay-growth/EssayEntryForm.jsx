import { useMemo, useState } from 'react';
import { Button, Modal } from '../../components/ui/index.js';
import { essayRecord, gradeConfig, marksOf } from './essayScore.js';
import { shortDate } from './essayGrowthView.js';
import './essayGrowth.css';

// „Lisa kirjand” — the teacher marks one essay in ~20 seconds: lesson, title, words, errors and the Harno criteria;
// spelling points and the total are computed (essayScore.js). Staff only (the profile card and the lesson card).
// `lessons`: the card's held lessons; `lessonId` pre-chosen from the lesson card; `record`: an existing result to edit.
const held = (l) => l && l.date && (!l.status || l.status === 'Toimunud');

// `inline`: the form without its own dialog (inside the lesson card, which is already a dialog)
export default function EssayEntryForm({ inline = false, open = true, student, grade = '9', lessons = [], lessonId = '', record = null, user = {}, onSave, onClose, now = null }) {
  const [openedAt] = useState(() => now ?? Date.now());
  const choices = useMemo(() => [...lessons].filter(held).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 40), [lessons]);
  const start = record || {};
  const [form, setForm] = useState(() => ({
    grade: String(start.grade || grade) === '12' ? '12' : '9',
    lessonId: start.lessonId || lessonId || choices[0]?.id || '',
    title: start.title || '', words: start.words ?? '', errors: start.errors ?? '', note: start.note || '',
    marks: record ? marksOf(record) : {},
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const cfg = gradeConfig(form.grade);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const setMark = (key) => (e) => setForm((f) => ({ ...f, marks: { ...f.marks, [key]: Number(e.target.value) } }));
  const lesson = choices.find((l) => l.id === form.lessonId) || lessons.find((l) => l.id === form.lessonId) || null;
  const preview = essayRecord({ studentId: student?.id, lessonId: form.lessonId, date: lesson?.date || start.date, title: form.title, words: form.words,
    errors: form.errors, marks: form.marks, note: form.note, grade: form.grade, user, now: openedAt });
  const ready = form.title.trim() && form.words !== '' && form.errors !== '' && (lesson || start.date);

  const save = async () => {
    if (!ready) { setError('Täida tund, pealkiri, sõnade ja vigade arv.'); return; }
    setBusy(true); setError('');
    try {
      await onSave?.(record ? { ...preview, released: Boolean(record.released), createdByUid: record.createdByUid, createdAt: record.createdAt } : preview, record);
      onClose?.();
    } catch (err) {
      setError(err?.message || 'Salvestamine ei õnnestunud.');
      setBusy(false);
    }
  };

  const buttons = <><Button variant="secondary" onClick={onClose}>Loobu</Button><Button onClick={save} loading={busy} disabled={!ready}>Salvesta</Button></>;
  const body = <div className="ka-form">
      <div className="ka-form__row">
        <label>Tund<select value={form.lessonId} onChange={set('lessonId')}>
          {!choices.length && !lesson ? <option value="">— toimunud tunde pole —</option> : null}
          {lesson && !choices.includes(lesson) ? <option value={lesson.id}>{shortDate(lesson.date)} · {lesson.topic || 'tund'}</option> : null}
          {choices.map((l) => <option key={l.id} value={l.id}>{shortDate(l.date)} · {l.topic || 'tund'}</option>)}
        </select></label>
        <label>Eksam<select value={form.grade} onChange={(e) => setForm((f) => ({ ...f, grade: e.target.value, marks: {} }))}>
          <option value="9">9. klass · lõpueksam</option><option value="12">12. klass · riigieksam</option>
        </select></label>
      </div>
      <label>Kirjandi pealkiri<input value={form.title} maxLength={160} onChange={set('title')} placeholder="nt Kas internet aitab mul õppida?" /></label>
      <div className="ka-form__row">
        <label>Sõnu<input type="number" inputMode="numeric" min="0" max="5000" value={form.words} onChange={set('words')} /></label>
        <label>Õigekirjavigu<input type="number" inputMode="numeric" min="0" max="500" value={form.errors} onChange={set('errors')} /></label>
      </div>
      <div className="ka-form__row">
        {cfg.criteria.filter((c) => !c.derived).map((c) => <label key={c.key}>{c.label}{c.weight ? ` (0–5 × ${c.weight})` : ` (max ${c.max})`}
          <select value={form.marks[c.key] ?? 0} onChange={setMark(c.key)}>
            {(c.weight ? [0, 1, 2, 3, 4, 5] : c.values).map((v) => <option key={v} value={v}>{v}</option>)}
          </select></label>)}
      </div>
      <label>Õpetaja märkus (üks rida, näeb ka pere, kui admin avab)<input value={form.note} maxLength={300} onChange={set('note')} /></label>
      <p className="ka-form__sum" aria-live="polite">
        {form.grade === '9' ? <>Õigekiri {preview.scores.oigekiri} p ({preview.errors} viga) · </> : null}
        Kokku <b>{preview.total} / {cfg.max}</b>
        {preview.words < cfg.minWords && form.words !== '' ? <> · alla {cfg.minWords} sõna = 0</> : null}
      </p>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {inline ? <div className="ka-form__buttons">{buttons}</div> : null}
    </div>;
  if (inline) return <section className="ka-inline" aria-label="Kirjandi tulemus"><h3>Kirjandi tulemus</h3>{body}</section>;
  return <Modal open={open} title={record ? 'Muuda kirjandi tulemust' : 'Lisa kirjand'} onClose={onClose} className="ka-modal" footer={buttons}>{body}</Modal>;
}
