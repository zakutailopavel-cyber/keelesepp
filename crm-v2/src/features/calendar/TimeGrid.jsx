import { Check, StickyNote, Video, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { PX_PER_MIN, SNAP, canMove, gridRange, layoutColumn, snapMinutes, teacherTone, toClock, toMinutes } from './calendarGrid.js';
import SubjectTag from './SubjectTag.jsx';
import { LESSON_MARKS, LESSON_STATE_LABELS, lessonMark, lessonState } from './calendarView.js';
import { holidayFor, holidayLine, holidayRuns, holidaySpan, holidayTitle, isHatched } from './schoolHolidays.js';

const statusOf = lessonState;
// the mark in the top right corner: a coloured tag with a symbol per state (calendarView.js LESSON_MARKS, calendarV2.css .tg-mark)
const Ribbon = ({ item, today }) => {
  const key = lessonMark(item, today);
  if (!key) return null;
  return <i className={`tg-mark is-${key}`} title={LESSON_MARKS[key].label} aria-label={LESSON_MARKS[key].label}>{LESSON_MARKS[key].symbol}</i>;
};

// online lesson vs a teacher's red (unavailable) hours (Oleksiy 2026-11-03: „бекграунд онлайн уроков совпадает с красными
// часами учителей”): a small key with a sample of each, the same classes as in the grid (calendarV2.css)
export function LessonKindsLegend() {
  return (
    <span className="cal2-kinds" aria-label="Veebitund ja õpetaja hõivatud aeg">
      <span><i className="cal2-kind-sample tg-kind-online" aria-hidden="true"><Video className="tg-online-icon" size={11} /></i>Veebitund (täpid, katkendjoon, kaamera; värv = õpetaja)</span>
      <span><i className="cal2-kind-sample tg-kind-busy" aria-hidden="true" />Punased triibud: õpetaja ei ole saadaval</span>
    </span>
  );
}

const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };

/**
 * Time grid for the week (columns = days) and day (columns = teachers) views.
 * columns: [{ key, title, subtitle, date, isToday, items }]
 * Drag a block to move it (other column allowed only if allowColumnChange), drag its bottom edge to resize.
 */
// In the week view (several narrow columns) three or more lessons side by side become unreadable slivers.
const CROWDED = 3;
function crowdedIds(laid, columnCount) {
  if (columnCount < 2) return new Set();
  return new Set(laid.filter((entry) => !entry.outside && entry.lanes >= CROWDED).map((entry) => entry.cluster));
}
function crowdedClusters(laid, columnCount) {
  const ids = crowdedIds(laid, columnCount);
  return [...ids].map((id) => {
    const items = laid.filter((entry) => entry.cluster === id && !entry.outside).sort((a, b) => a.top - b.top || String(a.item.studentName).localeCompare(String(b.item.studentName), 'et'));
    const top = Math.min(...items.map((entry) => entry.top));
    const bottom = Math.max(...items.map((entry) => entry.top + entry.height));
    return { id, items, top, height: bottom - top };
  });
}

// bands(column) → [{ id, kind: 'free' | 'busy', start, end }] in minutes: a teacher's green/red windows behind the lessons.
// paint: { kind } turns on painting windows: drag in a column → onPaint(column, startMinutes, endMinutes); a click on a
// window → onBandClick(column, band).
// Planner (2026-10-25): `item.blockClass` adds classes to a block (draft / flags); onDragChange(item | null) tells which
// lesson is being dragged (the planner colours the cells for it); onDropItem(column, time) takes a dragged chip from
// outside the grid (HTML drag and drop, half-hour snap).
// holidays (owner 2026-12-12): the staff calendar shows Estonian school holidays — a band under the day heads that starts
// on the first holiday day, and lightly hatched day columns (holidays I–IV only; the summer gets the band alone).
export function HolidayBand({ run, wide }) {
  const { holiday } = run;
  return (
    <div className={`tg-holiday${isHatched(holiday) ? '' : ' is-summer'}`} style={{ gridColumn: `${run.start + 2} / span ${run.span}` }} title={holidayLine(holiday)} role="note" aria-label={holidayLine(holiday)}>
      <span aria-hidden="true">{holiday.emoji}</span>
      {wide ? <><b>Koolivaheaeg · {holiday.name}</b><span className="tg-holiday__rest">{holidaySpan(holiday)} · koolides tunde pole{holiday.note ? ` (${holiday.note})` : ''}</span></>
        : <b>{holidayTitle(holiday)}{run.startsHere ? ' algab' : ''}</b>}
    </div>
  );
}

export default function TimeGrid({ tones = null, columns, allowColumnChange = true, canDrag = canMove, onSlot, onOpen, onQuickDone, onMove, showTeacher = true, bands = null, marks = null, paint = null, onPaint, onBandClick, onDragChange, onDropItem, holidays = false }) {
  const bodyRef = useRef(null);
  const columnRefs = useRef(new Map());
  const [drag, setDrag] = useState(null);
  const [painting, setPainting] = useState(null);
  // the half hour under the pointer (Oleksiy 2026-10-17): a thin frame shows which cell a click would choose
  const [hover, setHover] = useState(null);
  const [now, setNow] = useState(nowMinutes);
  const { start: GRID_START, end: GRID_END } = gridRange(columns.flatMap((column) => column.items));
  // colour: always by teacher, one colour per teacher (owner, 2026-10-11); the legend is about free slots only
  const toneOf = (item) => teacherTone(item.teacherUid || item.teacher, tones);
  const manyTeachers = new Set(columns.flatMap((column) => column.items).map((item) => item.teacherUid || item.teacher || '')).size > 1;
  const HOURS = Array.from({ length: (GRID_END - GRID_START) / 60 + 1 }, (_, index) => GRID_START / 60 + index);
  const firstRange = useRef({ start: GRID_START, end: GRID_END });

  useLayoutEffect(() => {
    const { start, end } = firstRange.current;
    const target = Math.max(0, (Math.min(Math.max(nowMinutes(), start + 60), end) - start - 90) * PX_PER_MIN);
    if (bodyRef.current) bodyRef.current.scrollTop = target;
  }, []);
  useEffect(() => {
    const timer = globalThis.setInterval(() => setNow(nowMinutes()), 60000);
    return () => globalThis.clearInterval(timer);
  }, []);

  const columnAt = (clientX) => {
    for (const [key, element] of columnRefs.current) {
      const rect = element.getBoundingClientRect();
      if (clientX >= rect.left && clientX <= rect.right) return key;
    }
    return null;
  };

  const startDrag = (event, item, column, mode) => {
    if (event.button !== 0 || !canDrag(item)) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const start = toMinutes(item.time);
    setDrag({ item, mode, fromColumn: column.key, column: column.key, x: event.clientX, y: event.clientY, start, duration: Number(item.duration) || 60, origStart: start, origDuration: Number(item.duration) || 60, moved: false });
  };

  const moveDrag = (event) => {
    if (!drag) return;
    const delta = snapMinutes((event.clientY - drag.y) / PX_PER_MIN);
    const moved = drag.moved || Math.abs(event.clientY - drag.y) > 4 || Math.abs(event.clientX - drag.x) > 4;
    // the planner colours the cells for the lesson being dragged (once the pointer really moved)
    if (moved && !drag.moved) onDragChange?.(drag.item);
    if (drag.mode === 'resize') {
      setDrag({ ...drag, moved, duration: Math.max(SNAP, Math.min(GRID_END - drag.origStart, drag.origDuration + delta)) });
      return;
    }
    const start = Math.max(GRID_START, Math.min(GRID_END - drag.duration, drag.origStart + delta));
    const column = allowColumnChange ? (columnAt(event.clientX) || drag.column) : drag.column;
    setDrag({ ...drag, moved, start, column });
  };

  const endDrag = () => {
    if (!drag) return;
    const current = drag;
    setDrag(null);
    if (!current.moved) { onOpen(current.item); return; }
    onDragChange?.(null);
    const changed = current.start !== current.origStart || current.duration !== current.origDuration || current.column !== current.fromColumn;
    if (changed) {
      const column = columns.find((entry) => entry.key === current.column);
      Promise.resolve().then(() => onMove({ item: current.item, column, time: toClock(current.start), duration: current.duration }));
    }
  };

  useEffect(() => {
    if (!drag) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') { setDrag(null); onDragChange?.(null); } };
    globalThis.addEventListener('keydown', onKey);
    return () => globalThis.removeEventListener('keydown', onKey);
  }, [drag, onDragChange]);

  const minutesAt = (element, clientY) => {
    const rect = element.getBoundingClientRect();
    return Math.max(GRID_START, Math.min(GRID_END, GRID_START + snapMinutes((clientY - rect.top) / PX_PER_MIN, 30)));
  };
  const startPaint = (event, column) => {
    if (!paint || event.button !== 0) return;
    const element = columnRefs.current.get(column.key);
    if (!element) return;
    event.preventDefault();
    const at = minutesAt(element, event.clientY);
    const band = event.target.closest?.('.tg-band');
    setPainting({ column, from: at, to: Math.min(GRID_END, at + 30), y: event.clientY, moved: false, bandId: band?.dataset.band || '' });
  };
  const movePaint = (event) => {
    if (!painting) return;
    const element = columnRefs.current.get(painting.column.key);
    const at = minutesAt(element, event.clientY);
    const moved = painting.moved || Math.abs(event.clientY - painting.y) > 6;
    setPainting({ ...painting, moved, to: at === painting.from ? Math.min(GRID_END, at + 30) : at });
  };
  const endPaint = () => {
    if (!painting) return;
    const current = painting;
    setPainting(null);
    if (!current.moved && current.bandId) {
      const band = (bands?.(current.column) || []).find((entry) => String(entry.id) === current.bandId);
      if (band) { onBandClick?.(current.column, band); return; }
    }
    const start = Math.min(current.from, current.to);
    const end = Math.max(current.from, current.to);
    if (end > start) onPaint?.(current.column, start, end);
  };

  const hoverSlot = (event, column) => {
    if (!onSlot || paint || drag || event.target.closest?.('.tg-block, .tg-cluster')) { if (hover) setHover(null); return; }
    const rect = event.currentTarget.getBoundingClientRect();
    const minutes = Math.min(GRID_START + Math.floor(((Number.isFinite(event.clientY) ? event.clientY : rect.top) - rect.top) / PX_PER_MIN / 30) * 30, GRID_END - 30);
    if (hover?.column !== column.key || hover.minutes !== minutes) setHover({ column: column.key, minutes });
  };

  const slotClick = (event, column) => {
    if (paint || drag || event.target !== event.currentTarget) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const minutes = GRID_START + snapMinutes((event.clientY - rect.top) / PX_PER_MIN, 30);
    onSlot(column, toClock(Math.min(minutes, GRID_END - 30)), { x: event.clientX, y: event.clientY });
  };

  const height = (GRID_END - GRID_START) * PX_PER_MIN;
  const holidayRunList = holidays ? holidayRuns(columns) : [];
  const hatched = (column) => holidays && isHatched(holidayFor(column.date));
  return (
    <div className={`tg ${paint ? `is-painting paint-${paint.kind}` : ''}`} style={{ '--tg-cols': columns.length }}>
      <div className="tg-head" aria-hidden="false">
        <div className="tg-gutter" />
        {columns.map((column) => (
          <div className={`tg-colhead ${column.isToday ? 'is-today' : ''}`} key={column.key}>
            <span>{column.subtitle}</span><strong>{column.title}</strong>
          </div>
        ))}
        {holidayRunList.map((run) => <HolidayBand key={`${run.holiday.id}-${run.start}`} run={run} wide={run.span >= 3 || columns.length <= 2} />)}
      </div>
      <div className="tg-body" ref={bodyRef} onPointerMove={(event) => { moveDrag(event); movePaint(event); }} onPointerUp={() => { endDrag(); endPaint(); }} onPointerCancel={() => { if (drag?.moved) onDragChange?.(null); setDrag(null); setPainting(null); }}>
        <div className="tg-inner" style={{ height }}>
          <div className="tg-hours" aria-hidden="true">
            {HOURS.map((hour) => <span key={hour} style={{ top: (hour * 60 - GRID_START) * PX_PER_MIN }}>{String(hour).padStart(2, '0')}:00</span>)}
          </div>
          {columns.map((column) => {
            const laid = layoutColumn(column.items, { start: GRID_START, end: GRID_END });
            const ghost = drag && drag.moved && drag.column === column.key ? drag : null;
            return (
              <div
                className={`tg-col ${column.isToday ? 'is-today' : ''}${hatched(column) ? ' is-holiday' : ''}`}
                key={column.key}
                ref={(element) => { if (element) columnRefs.current.set(column.key, element); else columnRefs.current.delete(column.key); }}
                onClick={(event) => slotClick(event, column)}
                onPointerDown={(event) => startPaint(event, column)}
                onPointerMove={(event) => hoverSlot(event, column)}
                onPointerLeave={() => setHover(null)}
                onDragOver={onDropItem ? (event) => event.preventDefault() : undefined}
                onDrop={onDropItem ? (event) => { event.preventDefault(); const rect = event.currentTarget.getBoundingClientRect(); onDropItem(column, toClock(Math.max(GRID_START, Math.min(GRID_START + Math.floor(((Number.isFinite(event.clientY) ? event.clientY : rect.top) - rect.top) / PX_PER_MIN / 30) * 30, GRID_END - 30)))); } : undefined}
                role="group"
                aria-label={`${column.subtitle} ${column.title}`}
              >
                {(bands?.(column) || []).filter((band) => band.end > GRID_START && band.start < GRID_END).map((band) => {
                  const top = Math.max(band.start, GRID_START) - GRID_START;
                  const bottom = Math.min(band.end, GRID_END) - GRID_START;
                  return <div key={band.id} data-band={band.id} className={`tg-band is-${band.kind}${band.date ? ' is-dated' : ''}`} style={{ top: top * PX_PER_MIN, height: (bottom - top) * PX_PER_MIN }} title={`${band.kind === 'busy' ? 'Hõivatud' : band.kind === 'online' ? 'Ainult veebitunnid' : 'Vaba'} ${toClock(band.start)}–${toClock(band.end)}${band.date ? ' (ainult see päev)' : ' (iga nädal)'}`} />;
                })}
                {(marks?.(column) || []).filter((mark) => mark.end > GRID_START && mark.start < GRID_END).map((mark) => {
                  // „Sobivad ajad”: the chosen students' suitable time (★ stronger) and their lessons elsewhere
                  const top = Math.max(mark.start, GRID_START) - GRID_START;
                  const bottom = Math.min(mark.end, GRID_END) - GRID_START;
                  return <i key={`fit-${mark.kind}-${mark.start}`} className={`tg-fit is-${mark.kind}`} aria-hidden="true" style={{ top: top * PX_PER_MIN, height: (bottom - top) * PX_PER_MIN }} title={mark.title || ''} />;
                })}
                {painting && painting.column.key === column.key ? <div className={`tg-band is-${paint.kind} is-preview`} style={{ top: (Math.min(painting.from, painting.to) - GRID_START) * PX_PER_MIN, height: Math.abs(painting.to - painting.from) * PX_PER_MIN }} /> : null}
                {hover && hover.column === column.key && !drag && !paint ? <i className="tg-hover" aria-hidden="true" style={{ top: (hover.minutes - GRID_START) * PX_PER_MIN, height: 30 * PX_PER_MIN }} /> : null}
                {HOURS.slice(1).map((hour) => <i className="tg-line" key={hour} style={{ top: (hour * 60 - GRID_START) * PX_PER_MIN }} />)}
                {column.isToday && now >= GRID_START && now <= GRID_END ? <i className="tg-now" style={{ top: (now - GRID_START) * PX_PER_MIN }} aria-label="Praegu" /> : null}
                {crowdedClusters(laid, columns.length).map((group) => (
                  // three or more lessons at once in a narrow week column: one card listing them, each opens its lesson
                  <div key={`cluster-${group.id}`} className="tg-cluster" style={{ top: group.top * PX_PER_MIN, height: Math.max(44, group.height * PX_PER_MIN - 2) }} role="list" aria-label={`${group.items.length} tundi korraga`}>
                    {group.items.map(({ item }) => {
                      const status = statusOf(item);
                      const movable = canDrag(item);
                      // a lesson in a crowded slot moves like any other (owner 2026-10-27: „если на одно время больше 1
                      // ученика, перетаскивание не работает”); a plain click still opens it
                      return (
                        <button key={item.occurrenceId} type="button" role="listitem" data-entity="lesson" data-entity-action="open" data-schedule-id={item.id} data-date={item.occurrenceDate} data-entity-title={`${item.time} · ${item.studentName || 'Tund'}`} data-student-id={item.isGroup ? undefined : item.studentId || undefined} className={`tg-cluster-item tone-${toneOf(item)} is-${status} ${item.blockClass || ''} ${item.online ? 'is-online' : 'is-onsite'} ${movable ? 'is-movable' : ''} ${drag?.moved && drag.item.occurrenceId === item.occurrenceId ? 'is-dragging' : ''}`} onPointerDown={(event) => startDrag(event, item, column, 'move')} title={`${item.time} · ${item.studentName || 'Õpilane'}${item.subject ? ` · ${item.subject}` : ''}${item.online ? ' · veebitund' : ' · kohapeal'}${item.teacher ? ` · ${item.teacher}` : ''}`} aria-label={`${item.time} ${item.studentName || 'Õpilane'}${item.online ? ', veebitund' : ''}`} onClick={(event) => { event.stopPropagation(); if (!movable || event.detail === 0) onOpen(item); }}>
                          <span>{item.online ? <Video className="tg-online-icon" size={11} aria-hidden="true" /> : null}{item.time}</span><strong><SubjectTag subject={item.subject} />{item.studentName || 'Õpilane'}{item.adminNote ? <StickyNote className="tg-note" size={11} aria-label="Admini märkus" /> : null}</strong>{status === 'done' ? <Check size={11} /> : status === 'absent' ? <X size={11} /> : null}
                          <Ribbon item={item} today={column.today} />
                        </button>
                      );
                    })}
                  </div>
                ))}
                {laid.filter((entry) => !entry.outside && !crowdedIds(laid, columns.length).has(entry.cluster)).map(({ item, top, height: blockHeight, lane, lanes }) => {
                  const status = statusOf(item);
                  const movable = canDrag(item);
                  return (
                    <div
                      key={item.occurrenceId}
                      data-entity="lesson"
                      data-schedule-id={item.id}
                      data-date={item.occurrenceDate}
                      data-entity-title={`${item.time} · ${item.studentName || 'Tund'}`}
                      data-student-id={item.isGroup ? undefined : item.studentId || undefined}
                      className={`tg-block tone-${toneOf(item)} is-${status} ${item.blockClass || ''} ${item.isGroup ? 'is-group' : ''} ${item.online ? 'is-online' : 'is-onsite'} ${movable ? 'is-movable' : ''} ${blockHeight < 40 ? 'is-short' : ''} ${drag?.moved && drag.item.occurrenceId === item.occurrenceId ? 'is-dragging' : ''}`}
                      style={{ top: top * PX_PER_MIN, height: Math.max(22, blockHeight * PX_PER_MIN - 2), left: `calc(${(lane / lanes) * 100}% + 2px)`, width: `calc(${100 / lanes}% - 4px)` }}
                      onPointerDown={(event) => startDrag(event, item, column, 'move')}
                      title={`${item.time} · ${item.studentName || 'Õpilane'}${item.subject ? ` · ${item.subject}` : ''}${item.online ? ' · veebitund' : ' · kohapeal'}${item.teacher ? ` · ${item.teacher}` : ''}`}
                    >
                      <button
                        type="button"
                        className="tg-open"
                        data-entity-action="open"
                        aria-label={`${item.time} ${item.studentName || 'Tund'}${item.isGroup ? ' (grupp)' : ''}${item.online ? ', veebitund' : ''}${status === 'planned' ? '' : `, ${LESSON_STATE_LABELS[status].toLowerCase()}`}`}
                        onClick={(event) => { event.stopPropagation(); if (!movable || event.detail === 0) onOpen(item); }}
                      >
                        <span className="tg-time">{item.online ? <Video className="tg-online-icon" size={13} aria-hidden="true" /> : null}{item.time}{item.adminNote ? <span className="tg-note" title={`Admini märkus: ${item.adminNote}`} aria-label="Admini märkus"><StickyNote size={12} /></span> : null}{!item.online && item.roomName ? <span className="tg-room" title={`Kabinet: ${item.roomName}`}>{item.roomName}</span> : null}{status === 'done' ? <Check size={12} /> : status === 'absent' || status === 'cancelled' ? <X size={12} /> : null}</span>
                        <strong><SubjectTag subject={item.subject} />{item.studentName || 'Õpilane'}{item.online ? <span className="tg-online" title="Veebitund">veeb</span> : null}</strong>
                        {item.recordTopic ? <small className="tg-topic">{item.recordTopic}</small> : showTeacher && manyTeachers ? <small>{item.teacher}</small> : null}
                      </button>
                      {onQuickDone && status === 'planned' && !item.isGroup && item.occurrenceDate <= column.today ? (
                        <button type="button" className="tg-quick" data-entity-action="done" aria-label={`Märgi toimunuks: ${item.studentName || 'Õpilane'}`} onPointerDown={(event) => event.stopPropagation()} onClick={(event) => { event.stopPropagation(); onQuickDone(item); }}><Check size={14} /></button>
                      ) : null}
                      <Ribbon item={item} today={column.today} />
                      {movable ? <span className="tg-resize" aria-hidden="true" onPointerDown={(event) => startDrag(event, item, column, 'resize')} /> : null}
                    </div>
                  );
                })}
                {ghost ? (
                  <div className="tg-ghost" style={{ top: (ghost.start - GRID_START) * PX_PER_MIN, height: ghost.duration * PX_PER_MIN - 2 }}>
                    {toClock(ghost.start)}–{toClock(ghost.start + ghost.duration)} · {ghost.item.studentName}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
