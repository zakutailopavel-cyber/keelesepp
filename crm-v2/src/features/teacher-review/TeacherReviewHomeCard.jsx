import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/index.js';
import { teacherReviewsService } from '../../services/firebase/teacherReviews.js';
import { dayLabel, latestDay, LIGHT_LABEL, responseStatus, timeOf } from './teacherReviewModel.js';
import './teacherReview.css';

// „Minu eilsed tunnid · tagasiside” (owner 2026-12-20): ONE compact card on the teacher's home page — a dot and one
// line per lesson of the latest lesson day (normally yesterday). The rest of the home page stays as it is. Nothing is
// shown when there is no review (or the file cannot be read); the owner also gets the link to every teacher's list.
export default function TeacherReviewHomeCard({ uid, owner = false, service = teacherReviewsService, now = () => new Date() }) {
  const [state, setState] = useState(null);
  useEffect(() => {
    if (!uid) return undefined;
    let alive = true;
    (async () => {
      const day = latestDay(await service.myIndex(uid), now());
      if (!day) return { day: null, statuses: {} };
      const answers = await Promise.all(day.items.map((item) => service.response(item.recordingId).catch(() => null)));
      return { day, statuses: Object.fromEntries(day.items.map((item, i) => [item.recordingId, responseStatus(answers[i])])) };
    })().then((value) => { if (alive) setState(value); }, () => { if (alive) setState({ day: null, statuses: {} }); });
    return () => { alive = false; };
    // `now` is a clock, not a dependency
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, service]);
  if (!state || (!state.day && !owner)) return null;
  const { day, statuses } = state;
  return (
    <Card as="section" className="calm-card tlr-home" aria-label="Minu eilsed tunnid · tagasiside">
      <div className="calm-card__head"><h2>Minu eilsed tunnid · tagasiside{day && dayLabel(day.day, now()) !== 'eile' ? <small> · {dayLabel(day.day, now())}</small> : null}</h2></div>
      {day ? <ul className="tlr-home__list">
        {day.items.map((item) => <li key={item.recordingId}>
          <Link className="tlr-home__item" to={`/tagasiside/${encodeURIComponent(item.recordingId)}`}>
            <b><span className={`tlr-dot tlr-dot--${item.light || 'grey'}`} title={LIGHT_LABEL[item.light] || ''} aria-hidden="true" />{item.studentLabel} · {timeOf(item.startedAt)}{item.title ? ` · ${item.title}` : ''}
              {statuses[item.recordingId] === 'new' ? <span className="tlr-home__new">uus</span> : null}</b>
            <small>{item.line}</small>
          </Link>
        </li>)}
      </ul> : <p className="calm-empty">Eilsete tundide tagasisidet ei ole.</p>}
      <div className="tlr-home__foot">
        <p className="tlr-lock">🔒 Näed ainult sina (ja juhataja)</p>
        {owner ? <Link to="/tagasiside">Kõigi õpetajate tagasiside →</Link> : <Link to="/tagasiside">Kõik minu tunnid →</Link>}
      </div>
    </Card>
  );
}
