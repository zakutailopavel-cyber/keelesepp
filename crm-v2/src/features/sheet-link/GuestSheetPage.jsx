import { Suspense, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { lazyComponent } from '../../app/lazyComponent.js';
import { Button, Card, ErrorState, Input, LoadingState } from '../../components/ui/index.js';
import { guestSheetService, guestWorkStore } from '../../services/firebase/sheetLink.js';
import './guestSheet.css';

const DocWorksheetPlayer = lazyComponent(() => import('../worksheet-studio/DocWorksheetPlayer.jsx'));

// the guest fills the sheet as nobody: no student's words, streak or watermark, also when a teacher tests the link
// while signed in (the player reads the signed-in person from AuthContext)
const NOBODY = { user: null };
const MAX_NAME = 60;

// search engines never list a sheet link
function useNoIndex() {
  useEffect(() => {
    const meta = globalThis.document?.createElement('meta');
    if (!meta) return undefined;
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    globalThis.document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
}

// /l/:token — „Link õpilasele” (functions/sheet-link.js, docs/SHEET_LINK.md): whoever has the link writes a name and
// fills the lesson's sheet without a login, in the same player as the student cabinet. The work id and its secret stay
// on this device (localStorage), so opening the link again continues the same work.
export default function GuestSheetPage({ service = guestSheetService, store = guestWorkStore }) {
  const { token = '' } = useParams();
  useNoIndex();
  const [state, setState] = useState({ loading: true, error: '', sheet: null, work: null, workId: '', secret: '' });
  const [name, setName] = useState('');
  const [starting, setStarting] = useState(false);
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    let alive = true;
    const kept = store.read(token);
    service.open({ token, workId: kept?.workId || '', secret: kept?.secret || '' })
      .then(({ sheet, work }) => {
        if (!alive) return;
        if (kept && !work) store.clear(token); // the work of an older link, or a cleared one: start anew
        setState({ loading: false, error: '', sheet, work: work || null, workId: work ? kept.workId : '', secret: work ? kept.secret : '' });
      })
      .catch((error) => { if (alive) setState((current) => ({ ...current, loading: false, error: error.message || 'Lehte ei saanud avada.' })); });
    return () => { alive = false; };
  }, [token, service, store]);

  const start = async (event) => {
    event.preventDefault();
    const clean = name.replace(/\s+/g, ' ').trim();
    if (!clean) { setNameError('Kirjuta oma nimi.'); return; }
    if (clean.length > MAX_NAME) { setNameError(`Nimi on liiga pikk (kuni ${MAX_NAME} märki).`); return; }
    setStarting(true); setNameError('');
    try {
      const { workId, secret, work } = await service.start({ token, name: clean });
      store.write(token, { workId, secret });
      setState((current) => ({ ...current, work, workId, secret }));
    } catch (error) { setNameError(error.message || 'Alustamine ebaõnnestus.'); }
    finally { setStarting(false); }
  };

  const repository = useMemo(() => (state.workId ? service.repository({ token, workId: state.workId, secret: state.secret }) : null), [service, token, state.workId, state.secret]);
  const assignment = useMemo(() => {
    if (!state.sheet || !state.work) return null;
    const { sheet, work } = state;
    return {
      id: `guest-${state.workId}`,
      title: `${sheet.lessonTitle} · ${sheet.phaseLabel}`,
      subject: sheet.subject,
      level: sheet.level,
      topic: work.name,
      worksheetDoc: sheet.worksheetDoc,
      // the server sends the learner's copy and checks the hand-in itself (DocWorksheetPlayer serverMode)
      learnerCopy: Boolean(sheet.learnerCopy),
      serverCheck: work.check || null,
      reviewDoc: work.reviewDoc || null,
      status: work.status,
      answers: work.answers || {},
      score: work.score,
      selfAssessment: work.selfAssessment,
    };
  }, [state]);

  if (state.loading) return <main className="guest-sheet-page"><LoadingState page label="Laen lehte…" /></main>;
  if (state.error) return <main className="guest-sheet-page is-center"><ErrorState title="Lehte ei saa avada" message={state.error} /></main>;

  if (!assignment) {
    return (
      <main className="guest-sheet-page is-center">
        <Card className="guest-sheet-start">
          <span className="eyebrow">{state.sheet.subject}{state.sheet.level ? ` · ${state.sheet.level}` : ''}</span>
          <h1>{state.sheet.lessonTitle}</h1>
          <p className="guest-sheet-phase">{state.sheet.phaseLabel} tööleht</p>
          <form onSubmit={start} noValidate>
            <Input label="Sinu nimi" value={name} maxLength={MAX_NAME + 10} autoComplete="name" autoFocus error={nameError} onChange={(event) => setName(event.target.value)} />
            <Button type="submit" loading={starting}>Alusta</Button>
          </form>
          <p className="guest-sheet-hint">Nimi läheb koos vastustega õpetajale. Töö salvestub selles seadmes ise.</p>
        </Card>
      </main>
    );
  }

  return (
    <main className="guest-sheet-page is-player">
      <AuthContext.Provider value={NOBODY}>
        <Suspense fallback={<LoadingState page label="Laen lehte…" />}>
          <DocWorksheetPlayer assignment={assignment} repository={repository} inline />
        </Suspense>
      </AuthContext.Provider>
    </main>
  );
}
