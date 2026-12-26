import { CalendarClock } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Card } from '../../components/ui/index.js';
import { isAbsenceOnly, slotLabel } from './rescheduleModel.js';
import { noticeLabel, requestNotice } from './lessonCancellation.js';

/**
 * Calendar: the teacher's pending „Ei saa tulla?” requests. „Kinnita” moves that one lesson to the chosen time (the
 * normal calendar move) and answers the student; „Keeldu” keeps the lesson and answers with an optional note.
 * A notice of absence (no new time wanted) gets „Märgi puudumine”: 24 h or more before the lesson it is marked
 * „Puudus (teatas ette)” (not charged); later „Puudus, ei teatanud” (charged, tingimused p 5). An admin (`canWaive`)
 * may instead mark „Erand: ei arvesta tasu” with a short reason.
 */
export default function ChangeRequestsPanel({ requests = [], focusId = '', busy = '', onAccept, onDecline, onAbsent, canWaive = false }) {
  const [notes, setNotes] = useState({});
  const [waiving, setWaiving] = useState({});
  if (!requests.length) return null;
  const when = (request) => `${new Date(`${request.occurrenceDate}T12:00:00`).toLocaleDateString('et-EE', { weekday: 'short', day: 'numeric', month: 'numeric' })} kell ${request.occurrenceTime}`;
  return <Card className="cal2-requests">
    <div className="section-heading"><div><span className="eyebrow">Õpilaste palved</span><h2>Ei saa tulla ({requests.length})</h2></div><CalendarClock size={20} aria-hidden="true" /></div>
    <div className="simple-list">{requests.map((request) => { const notice = requestNotice(request); const absence = isAbsenceOnly(request) && onAbsent; const why = waiving[request.id]; return <div key={request.id} className={request.id === focusId ? 'is-focused' : ''}>
      <div>
        <strong>{request.studentName} · {when(request)}{notice.late ? <> <Badge tone="danger">vähem kui 24 h</Badge></> : null}</strong>
        <span>{[isAbsenceOnly(request) ? 'Ei tule, uut aega ei soovi' : '', noticeLabel(notice.hours), request.reason, request.other ? `Sobiks: ${request.other}` : '', request.requestedByRole === 'parent' ? `küsis ${request.requestedByName}` : ''].filter(Boolean).join(' · ') || 'Põhjust ei lisatud'}</span>
        <div className="form-actions">
          {(request.proposals || []).map((slot) => <Button key={`${slot.date} ${slot.time}`} loading={busy === `${request.id}|${slot.date} ${slot.time}`} onClick={() => onAccept(request, slot)}>Kinnita {slotLabel(slot)}</Button>)}
          {absence && !notice.late ? <Button loading={busy === `${request.id}|absent`} onClick={() => onAbsent(request)}>Märgi puudumine</Button> : null}
          {absence && notice.late ? <Button loading={busy === `${request.id}|absent`} onClick={() => onAbsent(request)}>Märgi puudumine · tund arvestatakse</Button> : null}
          {absence && notice.late && canWaive && why === undefined ? <Button variant="secondary" onClick={() => setWaiving({ ...waiving, [request.id]: '' })}>Erand: ei arvesta tasu</Button> : null}
          {!request.proposals?.length ? <Button variant="secondary" loading={busy === `${request.id}|manual`} onClick={() => onAccept(request, null)}>Liigutasin ise · kinnita</Button> : null}
          <input className="field__input" aria-label="Vastus õpilasele" placeholder="Vastus (soovi korral)" value={notes[request.id] || ''} onChange={(event) => setNotes({ ...notes, [request.id]: event.target.value })} />
          <Button variant="secondary" loading={busy === `${request.id}|decline`} onClick={() => onDecline(request, notes[request.id] || '')}>Keeldu</Button>
        </div>
        {absence && notice.late && canWaive && why !== undefined ? <div className="form-actions">
          <input className="field__input" aria-label="Erandi põhjus" placeholder="Erandi põhjus (kohustuslik)" maxLength={300} value={why} onChange={(event) => setWaiving({ ...waiving, [request.id]: event.target.value })} />
          <Button disabled={!why.trim()} loading={busy === `${request.id}|waive`} onClick={() => onAbsent(request, { waive: true, reason: why.trim() })}>Märgi puudumine · ei arvesta</Button>
          <Button variant="secondary" onClick={() => { const next = { ...waiving }; delete next[request.id]; setWaiving(next); }}>Loobu</Button>
        </div> : null}
        {absence && notice.late && !canWaive ? <small className="form-hint">Teade tuli vähem kui 24 h enne tundi: tund arvestatakse. Erandi saab teha administraator.</small> : null}
      </div>
    </div>; })}</div>
  </Card>;
}
