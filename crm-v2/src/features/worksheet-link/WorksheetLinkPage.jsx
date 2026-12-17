import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { lazyComponent } from '../../app/lazyComponent.js';
import { Card, ErrorState, Input, LoadingState } from '../../components/ui/index.js';
import { linkAttemptStore, worksheetLinkGuestService } from '../../services/firebase/worksheetLink.js';
import '../sheet-link/guestSheet.css';
import './worksheetLink.css';

const DocWorksheetPlayer = lazyComponent(() => import('../worksheet-studio/DocWorksheetPlayer.jsx'));

// the child fills the sheet as nobody: no student's words, streak or watermark, also when a teacher tests the link
// while signed in (the player reads the signed-in person from AuthContext)
const NOBODY = { user: null };
const MAX_NAME = 60;
const NAME_MISSING = 'Kirjuta lehe ülaossa oma nimi.';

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

const dayMonth = (ms) => new Date(ms).toLocaleDateString('et-EE', { day: 'numeric', month: 'numeric' });

// /leht/:token — „Saada link” (functions/worksheet-link.js): the sheet opens at once, no account. The server gives this
// device its own attempt on the first open (id + secret kept in localStorage), so a whole group can use one link and
// opening it again continues the same work. Only a name is asked, at the top, and checked at „Esita vastused”.
export default function WorksheetLinkPage({ service = worksheetLinkGuestService, store = linkAttemptStore }) {
  const { token = '' } = useParams();
  useNoIndex();
  const [state, setState] = useState({ loading: true, error: '', sheet: null, attempt: null, attemptId: '', secret: '' });
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const nameRef = useRef('');
  const nameInput = useRef(null);
  const typeName = (value) => { nameRef.current = value; setName(value); };

  useEffect(() => {
    let alive = true;
    const kept = store.read(token);
    service.open({ token, attemptId: kept?.attemptId || '', secret: kept?.secret || '' })
      .then(({ sheet, attempt }) => {
        if (!alive) return;
        // a new attempt comes with its secret: this device keeps it (an older one is replaced)
        const secret = attempt.secret || kept?.secret || '';
        if (attempt.secret) store.write(token, { attemptId: attempt.id, secret });
        nameRef.current = attempt.childName || '';
        setName(nameRef.current);
        setSubmitted(attempt.status === 'done');
        setState({ loading: false, error: '', sheet, attempt, attemptId: attempt.id, secret });
      })
      .catch((error) => { if (alive) setState((current) => ({ ...current, loading: false, error: error.message || 'Lehte ei saanud avada.' })); });
    return () => { alive = false; };
  }, [token, service, store]);

  // the name typed so far goes with every save and the hand-in (read when the player calls, not during render)
  const repository = useMemo(() => {
    if (!state.attemptId) return null;
    const base = service.repository({ token, attemptId: state.attemptId, secret: state.secret });
    return {
      ...base,
      saveWorksheetDraft: (args) => base.saveWorksheetDraft({ ...args, childName: nameRef.current }),
      submitWorksheet: (args) => base.submitWorksheet({ ...args, childName: nameRef.current }),
    };
  }, [service, token, state.attemptId, state.secret]);
  const forCard = Boolean(state.sheet?.studentFirstName);
  const assignment = useMemo(() => {
    if (!state.sheet || !state.attempt) return null;
    const { sheet, attempt } = state;
    return {
      id: `link-${state.attemptId}`,
      title: sheet.title,
      subject: sheet.subject,
      level: sheet.level,
      topic: sheet.title,
      note: sheet.note,
      worksheetDoc: sheet.worksheetDoc,
      // the server sends the learner's copy and checks the hand-in itself (DocWorksheetPlayer serverMode)
      learnerCopy: Boolean(sheet.learnerCopy),
      serverCheck: attempt.check || null,
      reviewDoc: attempt.reviewDoc || null,
      status: attempt.status,
      answers: attempt.answers || {},
      score: attempt.score,
      selfAssessment: attempt.selfAssessment,
    };
  }, [state]);

  // „Esita vastused” without a name: the field at the top says so and gets the focus
  const checkSubmit = () => {
    if (forCard) return '';
    const clean = name.replace(/\s+/g, ' ').trim();
    const problem = !clean ? 'Kirjuta oma nimi.' : clean.length > MAX_NAME ? `Nimi on liiga pikk (kuni ${MAX_NAME} märki).` : '';
    setNameError(problem);
    if (!problem) return '';
    nameInput.current?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    nameInput.current?.focus?.({ preventScroll: true });
    return problem === 'Kirjuta oma nimi.' ? NAME_MISSING : problem;
  };

  if (state.loading) return <main className="guest-sheet-page"><LoadingState page label="Laen lehte…" /></main>;
  if (state.error) return <main className="guest-sheet-page is-center"><ErrorState title="Lehte ei saa avada" message={state.error} /></main>;

  return (
    <main className="guest-sheet-page is-player worksheet-link-page">
      <Card className="worksheet-link-name">
        <h1>{state.sheet.title}</h1>
        {forCard
          ? <p className="worksheet-link-hello">Tere, {state.sheet.studentFirstName}!</p>
          : submitted
            ? <p className="worksheet-link-hello">Esitas: {name}</p>
            : <Input ref={nameInput} label="Sinu nimi" value={name} maxLength={MAX_NAME + 10} autoComplete="name" error={nameError}
              onChange={(event) => { typeName(event.target.value); if (nameError) setNameError(''); }} />}
        <p className="guest-sheet-hint">
          {submitted ? 'Vastused on õpetajale saadetud.' : `Vastused salvestuvad ise. Lõpus vajuta „Esita vastused”.${state.sheet.expiresAt ? ` Link kehtib kuni ${dayMonth(state.sheet.expiresAt)}.` : ''}`}
        </p>
      </Card>
      <AuthContext.Provider value={NOBODY}>
        <Suspense fallback={<LoadingState page label="Laen lehte…" />}>
          <DocWorksheetPlayer assignment={assignment} repository={repository} inline submitLabel="Esita vastused" checkSubmit={checkSubmit} onSubmitted={() => setSubmitted(true)} />
        </Suspense>
      </AuthContext.Provider>
    </main>
  );
}
