import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '../../components/ui/index.js';
import { essayResultsService } from '../../services/firebase/essayResults.js';
import { learnerObservationsService } from '../../services/firebase/learnerObservations.js';
import EssayEntryForm from './EssayEntryForm.jsx';
import EssayGrowthCard from './EssayGrowthCard.jsx';
import { essayGoals, essayGrowthView, shortDate } from './essayGrowthView.js';
import { nativeGrade } from './essayScore.js';

// „Kirjandi areng” in the staff profile („Profiil”), only for learners of Estonian as a mother tongue (9. / 12. klass).
// Staff see every result; „Näita perele” (admin only) opens them to the family's cabinet with a snapshot of the
// writing goals — the family never reads learnerObservations (owner rule 2026-12-10: families see only what we open).
export default function EssayGrowthBlock({ student, lessons = [], user, isAdmin = false, service = essayResultsService, observationsApi = learnerObservationsService }) {
  const studentId = student?.id;
  const grade = nativeGrade(student);
  const [results, setResults] = useState(null);
  const [observations, setObservations] = useState([]);
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState('');
  const load = useCallback(() => {
    if (!studentId) return;
    Promise.resolve().then(() => service.listForStudent(studentId)).then((items) => setResults(items || [])).catch(() => setResults([]));
  }, [service, studentId]);
  useEffect(() => { if (grade) load(); }, [grade, load]);
  useEffect(() => {
    if (!grade || !studentId || !observationsApi?.subscribeForStudent) return undefined;
    try { return observationsApi.subscribeForStudent(studentId, setObservations, () => setObservations([])); } catch { return undefined; }
  }, [grade, observationsApi, studentId]);
  const view = useMemo(() => essayGrowthView(results || []), [results]);
  const goals = useMemo(() => essayGoals(observations), [observations]);
  if (!grade || !studentId) return null;

  const sorted = [...(results || [])].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const hidden = sorted.filter((r) => !r.released);
  const save = async (record, before) => {
    if (before?.id) await service.update(before.id, { ...record, updatedAt: new Date().toISOString() });
    else await service.add(record);
    setStatus('Salvestatud.');
    load();
  };
  const release = async () => {
    setStatus('');
    try {
      await service.release(hidden.length ? hidden.map((r) => r.id) : [sorted[0].id], { goals, newestId: sorted[0]?.id || '' });
      setStatus('Kirjandid on pere kabinetis nähtavad.');
      load();
    } catch (err) { setStatus(err?.message || 'Avamine ei õnnestunud.'); }
  };
  const hide = async (r) => {
    try { await service.hide(r.id); load(); } catch (err) { setStatus(err?.message || 'Peitmine ei õnnestunud.'); }
  };

  const actions = <>
    <Button variant="secondary" onClick={() => setForm({})}>＋ Lisa kirjand</Button>
    {isAdmin && hidden.length ? <Button variant="secondary" onClick={release}>Näita perele ({hidden.length})</Button> : null}
    {isAdmin && !hidden.length && sorted.length ? <Button variant="secondary" onClick={release}>Uuenda pere eesmärke</Button> : null}
  </>;
  return <>
    <EssayGrowthCard view={view} goals={goals} actions={actions}
      empty={<p className="ka-muted">Kirjandeid pole veel hinnatud. Lisa esimene: tund, sõnad, vead ja neli kriteeriumi — umbes 20 sekundit.</p>}>
      {status ? <p className="ka-muted" role="status">{status}</p> : null}
      {sorted.length ? <details className="ka-history">
        <summary className="ka-sec">Kõik kirjandid ({sorted.length})</summary>
        <ul className="ka-list">{sorted.map((r) => <li key={r.id}>
          <span>{shortDate(r.date)} · {r.title || 'kirjand'} · {r.total} p · {r.errors} viga · {r.words} sõna</span>
          <span className={`ka-chip${r.released ? ' is-open' : ''}`}>{r.released ? 'perele avatud' : 'ainult õpetajad'}</span>
          <button type="button" className="ka-link" onClick={() => setForm({ record: r })}>Muuda</button>
          {isAdmin && r.released ? <button type="button" className="ka-link" onClick={() => hide(r)}>Peida perelt</button> : null}
        </li>)}</ul>
      </details> : null}
    </EssayGrowthCard>
    {form ? <EssayEntryForm student={student} grade={grade} lessons={lessons} lessonId={form.lessonId || ''} record={form.record || null} user={user}
      onSave={save} onClose={() => setForm(null)} /> : null}
  </>;
}
