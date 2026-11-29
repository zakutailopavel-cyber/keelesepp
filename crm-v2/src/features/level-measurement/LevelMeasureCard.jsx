import { useEffect, useRef, useState } from 'react';
import { Button, Card } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { HARNO_SHARE, MEASURE_LEVELS, MEASURE_MAX, levelMeasurementsService } from '../../services/firebase/levelMeasurements.js';
import { itemSubject } from '../students/subjects.js';
import MeasureDialog from './MeasureDialog.jsx';
import { curvePoints, measurementSlots, rubricMarks, shortDate, signed } from './levelMeasurement.js';
import './levelMeasurement.css';

const listSheets = (studentId) => homeworkService.listWorksheetAssignmentsByStudentIds([studentId]);
const levelOf = (student = {}) => [student.targetLevel, student.level].map((value) => String(value || '').toUpperCase().slice(0, 2)).find((value) => MEASURE_LEVELS.includes(value)) || 'B1';

// the curve: the measurements and the rubric marks in their order, the Harno line at 60 % (12 / 20)
// drawn at the width it really has, so its words stay readable on a phone (as ProficiencyChart.jsx)
function useWidth(fallback = 640) {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof globalThis.ResizeObserver !== 'function') return undefined;
    const observer = new globalThis.ResizeObserver(([entry]) => { const next = Math.round(entry.contentRect.width); if (next > 0) setWidth(next); });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

export function MeasureCurve({ points = [] }) {
  const [ref, width] = useWidth();
  // the box is there from the first render, so its width is known when the points arrive
  if (points.length < 2) return <div className="lm-chart" ref={ref} />;
  const W = Math.max(260, width);
  const H = 150;
  const left = 34;
  const right = 18;
  const top = 18;
  const bottom = 26;
  const x = (index) => left + (points.length === 1 ? 0 : (index / (points.length - 1)) * (W - left - right));
  const y = (percent) => top + (H - top - bottom) * (1 - percent / 100);
  const line = points.map((point, index) => `${x(index).toFixed(1)},${y(point.percent).toFixed(1)}`).join(' ');
  const summary = points.map((point) => `${point.label} ${point.kind === 'measure' ? `${point.total} / ${MEASURE_MAX}` : `${Math.round(point.percent)} %`}`).join('; ');
  return <div className="lm-chart" ref={ref}>
    <svg viewBox={`0 0 ${W} ${H}`} height={H} role="img" aria-label={`Tasememõõdu kõver: ${summary}`}>
      <line className="lm-base" x1={left} x2={W - right} y1={y(0)} y2={y(0)} />
      <line className="lm-harno" x1={left} x2={W - right} y1={y(HARNO_SHARE * 100)} y2={y(HARNO_SHARE * 100)} />
      <polyline className="lm-line" points={line} />
      {points.map((point, index) => <g key={`${point.kind}-${point.id || index}`}>
        <circle className={`lm-dot ${point.kind === 'rubric' ? 'is-rubric' : ''}`} cx={x(index)} cy={y(point.percent)} r="5"><title>{`${point.label} · ${shortDate(point.date)} · ${point.kind === 'measure' ? `${point.total} / ${MEASURE_MAX}` : `${Math.round(point.percent)} %`}`}</title></circle>
        <text className="lm-value" x={x(index)} y={y(point.percent) - 9} textAnchor="middle">{point.kind === 'measure' ? point.total : `${Math.round(point.percent)}%`}</text>
        <text className="lm-axis" x={x(index)} y={H - 6} textAnchor={index === 0 ? 'start' : index === points.length - 1 ? 'end' : 'middle'}>{point.label.length > (W < 480 ? 9 : 16) ? `${point.label.slice(0, W < 480 ? 8 : 15)}…` : point.label}</text>
      </g>)}
    </svg>
    <ul className="lm-legend">
      <li><i aria-hidden="true" />Tasememõõt (punktid / 20)</li>
      {points.some((point) => point.kind === 'rubric') ? <li><i className="is-rubric" aria-hidden="true" />Hindamisjuhend (kontrolltöö, proovieksam)</li> : null}
      <li><i className="is-harno" aria-hidden="true" />Harno lävi ≈ {HARNO_SHARE * MEASURE_MAX} / {MEASURE_MAX} (60 %)</li>
    </ul>
  </div>;
}

/**
 * „Tasememõõt” on „Õpilase pilt” (owner 2026-11-29, staff only): per subject the three measurements — algus, keskel,
 * lõpp — with the points / 20, kiri X · kõne Y and the change from the one before; an empty one has „Hinda”. Under them
 * the curve of the measurements and the rubric points the teacher gave on the learner's sheets. `subjects` are the
 * subjects this user sees (a teacher only his own); `keep` filters the sheets the same way as the card's works.
 */
export default function LevelMeasureCard({ student, user, subjects = [], keep = null, service = levelMeasurementsService, loadSheets = listSheets, className = 'profile-wide' }) {
  const studentId = student?.id;
  const measures = useAsyncData(() => (studentId ? service.listForStudent(studentId) : Promise.resolve([])), [service, studentId]);
  const sheets = useAsyncData(() => (studentId ? Promise.resolve().then(() => loadSheets(studentId)).catch(() => []) : Promise.resolve([])), [loadSheets, studentId]);
  const [dialog, setDialog] = useState(null);
  // a fresh dialog (its own form state) for every „Hinda”
  const opened = useRef(0);
  if (!studentId) return null;
  const all = measures.data || [];
  const shown = subjects.length ? subjects : ['Eesti keel'];
  const visibleSheets = (sheets.data || []).filter((item) => !keep || keep(item));
  const marks = rubricMarks(visibleSheets).map((mark) => ({ ...mark, subject: itemSubject(visibleSheets.find((item) => item.id === mark.id) || {}, student) }));

  async function save(form) {
    await service.save({ ...form, studentId }, user, all);
    setDialog(null);
    measures.reload();
  }
  const open = (subject, slot) => setDialog({ key: `${subject}-${slot.point}-${++opened.current}`, subject, point: slot.point, ...(slot.item ? { date: slot.item.date, level: slot.item.level, scores: slot.item.scores } : { level: all.find((item) => item.subject === subject)?.level || levelOf(student) }) });

  return <Card className={`${className} lm-card`}>
    <div className="section-heading"><div><span className="eyebrow">Õpetajale ja administraatorile</span><h2>Tasememõõt</h2></div><small>kiri 120 sõna + 1 minut kõnet · {MEASURE_MAX} punkti</small></div>
    {measures.error ? <p className="form-hint" role="alert">Tasememõõte ei saanud laadida.</p> : null}
    {shown.map((subject) => {
      const slots = measurementSlots(all, subject);
      const points = curvePoints(all.filter((item) => item.subject === subject), marks.filter((mark) => !mark.subject || mark.subject === subject || shown.length === 1));
      return <section key={subject} className="lm-card" aria-label={`Tasememõõt: ${subject}`}>
        {shown.length > 1 ? <p className="lm-subject">{subject}</p> : null}
        <div className="lm-slots">
          {slots.map((slot) => (slot.item
            ? <button key={slot.point} type="button" className="lm-slot" onClick={() => open(subject, slot)} aria-label={`${slot.label} ${shortDate(slot.item.date)}: ${slot.item.total} / ${MEASURE_MAX}. Muuda`}>
              <span>{slot.label} · {shortDate(slot.item.date)}{slot.item.level ? ` · ${slot.item.level}` : ''}</span>
              <strong>{slot.item.total}<small> / {MEASURE_MAX}</small></strong>
              <em>{slot.change !== null ? <><b className={slot.change > 0 ? 'is-up' : slot.change < 0 ? 'is-down' : ''}>{signed(slot.change)}</b> · </> : null}kiri {slot.item.kiri} · kõne {slot.item.kone}</em>
            </button>
            : <div key={slot.point} className="lm-slot is-empty">
              <span>{slot.label}</span>
              <strong>—</strong>
              <Button variant="secondary" disabled={measures.loading} onClick={() => open(subject, slot)} aria-label={`Hinda: ${slot.label}${shown.length > 1 ? ` · ${subject}` : ''}`}>Hinda</Button>
            </div>))}
        </div>
        <MeasureCurve points={points} />
      </section>;
    })}
    <p className="lm-note">Kõveral on tasememõõdud ja hindamisjuhendi punktid, mille õpetaja on pannud õpilase lehele (kontrolltööd, proovieksamid). Õpilane näeb ainult värve, lapsevanem tasememõõtu ei näe.</p>
    {dialog ? <MeasureDialog key={dialog.key} open initial={dialog} subjects={shown} onClose={() => setDialog(null)} onSave={save} /> : null}
  </Card>;
}
