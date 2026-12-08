import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Badge, Card, EmptyState, ErrorState, LoadingState, PageHeader } from '../../components/ui/index.js';
import { worksheetLinkService } from '../../services/firebase/worksheetLink.js';
import { DocWorksheetSubmissionPreview } from '../worksheet-studio/DocWorksheetPlayer.jsx';
import './worksheetLink.css';

const dateTime = (iso) => (iso ? new Date(iso).toLocaleString('et-EE', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const dayMonth = (ms) => new Date(ms).toLocaleDateString('et-EE', { day: 'numeric', month: 'numeric', year: 'numeric' });
// a handed-in work the teacher opens: its bell notice goes away (server) and its badge turns calm (here)
function markSeen(attempts, opened, service) {
  if (opened.status !== 'done' || opened.seen) return attempts;
  Promise.resolve(service.seen({ attemptId: opened.id })).catch(() => {});
  return attempts.map((attempt) => (attempt.id === opened.id ? { ...attempt, seen: true } : attempt));
}
const scoreText = (score) => (score?.total ? `${score.correct}/${score.total}` : '');

// /library/lingid/:linkId — „Vaata vastuseid” of a „Saada link” link (functions/worksheet-link.js): every child who
// opened it, with the score; a click shows that child's sheet read-only with right/wrong marks (the homework review
// preview). Opening a handed-in work clears its bell notice. `?katse=<id>` (from the bell) opens that work.
export default function WorksheetLinkAttemptsPage({ service = worksheetLinkService }) {
  const { linkId = '' } = useParams();
  const [params] = useSearchParams();
  const [state, setState] = useState({ loading: true, error: '', link: null, attempts: [] });
  const [selectedId, setSelectedId] = useState(params.get('katse') || '');

  useEffect(() => {
    let alive = true;
    service.attempts({ linkId })
      .then(({ link, attempts }) => {
        if (!alive) return;
        const opened = attempts.find((attempt) => attempt.id === selectedId);
        setState({ loading: false, error: '', link, attempts: opened ? markSeen(attempts, opened, service) : attempts });
      })
      .catch((error) => { if (alive) setState({ loading: false, error: error.message || 'Vastuseid ei saanud laadida.', link: null, attempts: [] }); });
    return () => { alive = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- `?katse=` is read once, with the first load
  }, [linkId, service]);

  const selected = state.attempts.find((attempt) => attempt.id === selectedId) || null;

  if (state.loading) return <LoadingState page label="Laen vastuseid…" />;
  if (state.error) return <ErrorState title="Vastuseid ei saa näidata" message={state.error} />;
  const { link, attempts } = state;

  return (
    <div className="page-content worksheet-link-attempts">
      <PageHeader compact eyebrow="Link töölehele" title={link.title}
        description={`${link.studentName || 'Ilma kaardita'} · ${link.state === 'active' ? `kehtib kuni ${dayMonth(link.expiresAt)}` : link.state === 'expired' ? 'aegunud' : 'tühistatud'} · avatud ${link.attemptCount} · esitatud ${link.submittedCount}`} />
      {!attempts.length ? <EmptyState title="Keegi pole linki veel avanud" description="Kui laps lingi avab, ilmub ta siia." /> : (
        <div className="worksheet-link-attempts__layout">
          <ul className="worksheet-link-attempts__list">
            {attempts.map((attempt) => (
              <li key={attempt.id}><button type="button" aria-pressed={attempt.id === selectedId} onClick={() => { setSelectedId(attempt.id); setState((current) => ({ ...current, attempts: markSeen(current.attempts, attempt, service) })); }}>
                <span><strong>{attempt.childName || 'Nimeta'}</strong><small>{attempt.status === 'done' ? `Esitatud ${dateTime(attempt.submittedAt)}` : 'Täitmisel'}</small></span>
                {attempt.status === 'done' ? <Badge tone={attempt.seen ? 'success' : 'info'}>{scoreText(attempt.score) || 'Esitatud'}</Badge> : <Badge tone="neutral">pooleli</Badge>}
              </button></li>
            ))}
          </ul>
          <Card>
            {selected
              ? <>
                <p><strong>{selected.childName || 'Nimeta'}</strong>{selected.score?.total ? ` · ${selected.score.pct ?? Math.round((selected.score.correct / selected.score.total) * 100)}% · ${scoreText(selected.score)} õiget` : ''}{selected.status !== 'done' ? ' · veel esitamata' : ''}</p>
                <DocWorksheetSubmissionPreview key={selected.id} worksheetDoc={link.worksheetDoc} answers={selected.answers} answerKey />
              </>
              : <EmptyState title="Vali laps" description="Klõpsa nimel, et näha tema vastuseid." />}
          </Card>
        </div>
      )}
    </div>
  );
}
