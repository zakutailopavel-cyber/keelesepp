import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { Card, EmptyState, LoadingState, PageHeader } from '../../components/ui/index.js';
import { teacherReviewsService } from '../../services/firebase/teacherReviews.js';
import { isOwnerEmail } from '../../utils/roles.js';
import { dateOf, LIGHT_LABEL, recentItems, responseStatus, STATUS_LABEL, timeOf } from './teacherReviewModel.js';
import './teacherReview.css';

// „Tunni tagasiside” list (owner 2026-12-20): the owner sees every teacher's reviews of the last 30 days with read /
// disagree status (teacherReviews/index.json — storage.rules: the owner only); a teacher sees the own ones.
export default function TeacherReviewsListPage({ service = teacherReviewsService, now = () => new Date() }) {
  const user = useContext(AuthContext)?.user || null;
  const owner = isOwnerEmail(user?.email);
  const [state, setState] = useState({ loading: true, items: [], statuses: {}, error: '' });
  useEffect(() => {
    if (!user?.uid) return undefined;
    let alive = true;
    (async () => {
      const items = recentItems(owner ? await service.ownerIndex() : await service.myIndex(user.uid), now());
      const answers = await Promise.all(items.map((item) => service.response(item.recordingId).catch(() => null)));
      return { items, statuses: Object.fromEntries(items.map((item, i) => [item.recordingId, { status: responseStatus(answers[i]), text: answers[i]?.text || '' }])) };
    })().then((value) => { if (alive) setState({ loading: false, error: '', ...value }); },
      () => { if (alive) setState({ loading: false, items: [], statuses: {}, error: 'Nimekirja ei saanud laadida.' }); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, owner, service]);
  const counts = Object.values(state.statuses).reduce((acc, x) => ({ ...acc, [x.status]: (acc[x.status] || 0) + 1 }), {});
  return (
    <div className="page-content tlr-page">
      <PageHeader compact title="Tunni tagasiside" description={owner
        ? 'Kõigi õpetajate tundide tagasiside (30 päeva). Näevad ainult tunni õpetaja ja sina.'
        : 'Sinu salvestatud tundide tagasiside. Näed ainult sina (ja juhataja).'} />
      {state.loading ? <LoadingState label="Laen…" /> : null}
      {state.error ? <EmptyState title="Viga" description={state.error} /> : null}
      {!state.loading && !state.error && !state.items.length ? <EmptyState title="Tagasisidet veel ei ole" description="Tagasiside tehakse öösel pärast salvestatud tunni analüüsi." /> : null}
      {state.items.length ? <Card className="calm-card">
        <p className="tlr-legend">{STATUS_LABEL.new}: {counts.new || 0} · {STATUS_LABEL.read}: {counts.read || 0} · {STATUS_LABEL.disagree}: {counts.disagree || 0}</p>
        <table className="tlr-list">
          <thead><tr><th>Tund</th>{owner ? <th>Õpetaja</th> : null}<th>Õpilane</th><th>Olek</th><th>Kokkuvõte</th></tr></thead>
          <tbody>{state.items.map((item) => {
            const answer = state.statuses[item.recordingId] || { status: 'new' };
            return <tr key={item.recordingId}>
              <td><Link to={`/tagasiside/${encodeURIComponent(item.recordingId)}`}>{dateOf(item.startedAt)} {timeOf(item.startedAt)}</Link></td>
              {owner ? <td>{item.teacherName || '—'}</td> : null}
              <td><span className={`tlr-dot tlr-dot--${item.light || 'grey'}`} title={LIGHT_LABEL[item.light] || ''} aria-hidden="true" /> {item.studentLabel}</td>
              <td><span className={`tlr-badge tlr-badge--${answer.status}`}>{STATUS_LABEL[answer.status]}</span>{answer.status === 'disagree' && answer.text ? <span className="tlr-why">„{answer.text}”</span> : null}</td>
              <td>{item.line}</td>
            </tr>;
          })}</tbody>
        </table>
      </Card> : null}
    </div>
  );
}
