import { useState } from 'react';
import { Button, Input, Modal, Select } from '../../components/ui/index.js';
import { AUDIENCES, COURSE_SUBJECTS, LESSON_SHAPES, levelOptions, validateCourseForm } from './courseModel.js';
import './courseBuilder.css';

const START = { title: '', subject: 'et', levelFrom: 'A2', levelTo: 'B1', audience: 'adults', lessonMinutes: 60, plannedLessons: 40, lessonShape: 'three' };

function Chips({ label, options, value, onChange }) {
  return (
    <div className="field cb-chips-field">
      <span className="field__label">{label}</span>
      <div className="cb-chips" role="radiogroup" aria-label={label}>
        {options.map((option) => <button type="button" role="radio" key={option.key} aria-checked={value === option.key} className={value === option.key ? 'is-on' : ''} onClick={() => onChange(option.key)}>{option.label}</button>)}
      </div>
    </div>
  );
}

// „Uus kursus” (Õppevara → Loo uus → Kursus). `takenTitles`: the levels Õppevara already has (the course title becomes
// its lessons' level chip). onCreated(course) gets the saved course; the caller opens its page.
export default function NewCourseDialog({ repository, user, takenTitles = [], onClose, onCreated }) {
  const [form, setForm] = useState(START);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [failure, setFailure] = useState('');
  const set = (changes) => setForm((current) => ({ ...current, ...changes }));
  const levels = levelOptions(form.subject);
  const changeSubject = (subject) => {
    const next = levelOptions(subject);
    set({ subject, levelFrom: next.includes(form.levelFrom) ? form.levelFrom : next[0], levelTo: next.includes(form.levelTo) ? form.levelTo : next[Math.min(1, next.length - 1)], ...(subject === 'ek' ? { audience: 'school' } : {}) });
  };
  const submit = async (event) => {
    event?.preventDefault?.();
    const found = validateCourseForm(form, { takenTitles });
    setErrors(found);
    if (Object.keys(found).length) return;
    setSaving(true);
    setFailure('');
    try {
      const course = await repository.create(form, { user });
      onCreated(course);
    } catch (error) {
      setFailure(error?.message || 'Kursust ei saanud luua.');
      setSaving(false);
    }
  };
  return (
    <Modal open title="Uus kursus" className="cb-dialog" onClose={onClose} footer={<><Button variant="secondary" disabled={saving} onClick={onClose}>Tühista</Button><Button className="cb-blue" loading={saving} onClick={submit}>Loo kursus</Button></>}>
      <form className="cb-form" onSubmit={submit}>
        <Input label="Kursuse nimi" name="cb-title" value={form.title} error={errors.title} placeholder="nt Eesti keel A2 → B1 · õhtugrupp" maxLength={120} onChange={(event) => set({ title: event.target.value })} />
        <div className="cb-two">
          <Select label="Aine" name="cb-subject" value={form.subject} error={errors.subject} onChange={(event) => changeSubject(event.target.value)}>
            {COURSE_SUBJECTS.map((subject) => <option key={subject.key} value={subject.key}>{subject.label}</option>)}
          </Select>
          <div className="field cb-level">
            <span className="field__label">Tase</span>
            <div className="cb-level-row">
              <select aria-label="Algtase" value={form.levelFrom} onChange={(event) => set({ levelFrom: event.target.value })}>{levels.map((level) => <option key={level}>{level}</option>)}</select>
              <span aria-hidden="true">→</span>
              <select aria-label="Sihttase" value={form.levelTo} onChange={(event) => set({ levelTo: event.target.value })}>{levels.map((level) => <option key={level}>{level}</option>)}</select>
            </div>
            {errors.level ? <span className="field__error" role="alert">{errors.level}</span> : null}
          </div>
        </div>
        <Chips label="Kellele" options={AUDIENCES} value={form.audience} onChange={(audience) => set({ audience })} />
        <div className="cb-two">
          <Input label="Tunni pikkus (min)" name="cb-minutes" type="number" min={15} max={240} step={5} value={form.lessonMinutes} error={errors.lessonMinutes} onChange={(event) => set({ lessonMinutes: event.target.value })} />
          <Input label="Tunde kokku (plaan)" name="cb-planned" type="number" min={1} max={400} value={form.plannedLessons} error={errors.plannedLessons} onChange={(event) => set({ plannedLessons: event.target.value })} />
        </div>
        <Chips label="Tunni kuju" options={LESSON_SHAPES} value={form.lessonShape} onChange={(lessonShape) => set({ lessonShape })} />
        <p className="form-hint">{form.lessonShape === 'single' ? 'Igal tunnil on üks leht.' : form.lessonShape === 'free' ? 'Tunnil võib olla 1–3 lehte: tee ainult need, mida vajad.' : 'Igal tunnil on kolm lehte: Avasta, Harjuta ja Kasuta.'} Lehed kirjutad tavalises töölehe konstruktoris.</p>
        {failure ? <div className="action-error" role="alert">{failure}</div> : null}
        <button type="submit" hidden aria-hidden="true" tabIndex={-1} />
      </form>
    </Modal>
  );
}
