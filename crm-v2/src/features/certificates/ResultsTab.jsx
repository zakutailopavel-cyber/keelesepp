import { ClipboardCopy, Download, Lock, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, Select } from '../../components/ui/index.js';
import { studentCertificatesService } from '../../services/firebase/studentCertificates.js';
import { EXAM_SHORT, FILTER_ALL, LEVELS, dateEt, filterRows, maskName, missingCertificates, requestMessage, resultFigures, resultRows, yearLevelCounts } from './certificateModel.js';
import { EXPORTS, buildExport, exportable, reportFileName } from './certificateReport.js';
import './certificates.css';

// „Kursused ja EHIS” → „Tulemused” (owner 2026-12-18): the state exams our learners passed, as evidence for the
// licence and Töötukassa (koolituskaart). Administrator only (the page and the rules). docs/STUDENT_CERTIFICATES.md.
const MISSING_SHOWN = 5;

function saveFile(bytes, name, type) {
  const url = URL.createObjectURL(new globalThis.Blob([bytes], { type }));
  const link = document.createElement('a');
  link.href = url; link.download = name;
  document.body.appendChild(link); link.click(); link.remove();
  globalThis.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function MessagePanel({ item, today, onClose, onMarked, repository, user }) {
  const message = requestMessage({ name: item.name, level: item.level });
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(message.text); setNote('Tekst kopeeritud — saada see ise e-posti või WhatsAppiga.'); } catch { setNote('Kopeerimine ei õnnestunud — vali tekst käsitsi.'); }
  };
  const mark = async () => {
    setBusy(true);
    try { onMarked(await repository.markRequested({ id: item.studentId, name: item.name, level: item.level }, user, item.request)); setNote(`Märgitud: palutud ${dateEt(today)}.`); } catch (failure) { setNote(failure.message || 'Ei saanud märkida.'); }
    setBusy(false);
  };
  return <Card className="cert-message" aria-label={`Sõnum: ${item.name}`}>
    <div className="cert-message__head"><h3>Sõnum: {item.name}</h3><button type="button" className="tr-icon" aria-label="Sulge sõnum" onClick={onClose}><X size={15} /></button></div>
    <p className="form-hint">CRM ise midagi ei saada. Kopeeri tekst ja saada see ise e-posti või WhatsAppiga.</p>
    <pre className="cert-message__text" lang="et">{message.et}</pre>
    <pre className="cert-message__text" lang="ru">{message.ru}</pre>
    {note ? <p className="form-hint" role="status">{note}</p> : null}
    <div className="cert-actions"><Button onClick={copy}><ClipboardCopy size={15} /> Kopeeri tekst</Button><Button variant="secondary" loading={busy} onClick={mark}>Märgi: palutud {dateEt(today)}</Button></div>
  </Card>;
}

export default function ResultsTab({ courses, students, today, user, repository = studentCertificatesService, lessonsOf }) {
  const loaded = useAsyncData(async () => {
    const items = await repository.list();
    const ids = [...new Set(items.map((item) => item.studentId))];
    const lessons = lessonsOf ? await lessonsOf(ids).catch(() => []) : [];
    return { items, lessons };
  }, [repository]);
  const state = loaded.data || { items: [], lessons: [] };
  const [filters, setFilters] = useState({ ...FILTER_ALL, year: today.slice(0, 4) });
  const [asking, setAsking] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [exporting, setExporting] = useState('');
  const [ready, setReady] = useState(null);
  const [error, setError] = useState('');
  const allRows = useMemo(() => resultRows(state.items, { courses, lessons: state.lessons, students }), [state.items, state.lessons, courses, students]);
  const rows = useMemo(() => filterRows(allRows, filters), [allRows, filters]);
  const counts = useMemo(() => yearLevelCounts(filterRows(allRows, { ...filters, year: '' })), [allRows, filters]);
  const missing = useMemo(() => missingCertificates({ certificates: state.items, courses, students, today }), [state.items, courses, students, today]);
  const figures = resultFigures(rows);
  const years = useMemo(() => [...new Set([today.slice(0, 4), ...allRows.map((row) => row.certificate.examDate.slice(0, 4))])].sort().reverse(), [allRows, today]);
  const courseChoices = useMemo(() => courses.filter((course) => course.status !== 'archived'), [courses]);
  if (loaded.loading && !loaded.data) return <LoadingState label="Laen tulemusi…" />;
  if (loaded.error) return <ErrorState message={loaded.error.message || 'Tunnistusi ei saanud lugeda.'} onRetry={loaded.reload} />;

  const set = (patch) => { setReady(null); setFilters((current) => ({ ...current, ...patch })); };
  const filtersLine = [filters.year ? `Aasta ${filters.year}` : 'Kõik aastad', filters.level ? `tase ${filters.level}` : '', filters.course ? `kursus: ${filters.course === 'none' ? 'ilma kursuseta' : courses.find((course) => course.id === filters.course)?.title || ''}` : '', filters.verified === 'yes' ? 'ainult kontrollitud' : filters.verified === 'no' ? 'ainult kontrollimata' : ''].filter(Boolean).join(' · ');
  const runExport = async (kind) => {
    setExporting(kind); setError(''); setReady(null);
    try {
      const result = await buildExport(kind, rows, { readFile: (certificate) => repository.fileBytes(certificate), filtersLine, today, year: filters.year });
      setReady({ kind, ...result });
    } catch (failure) { setError(failure.message || 'Eksport ebaõnnestus.'); }
    setExporting('');
  };
  const replace = (saved) => loaded.mutate((current) => ({ ...current, items: [...current.items.filter((item) => item.id !== saved.id), saved] }));
  const shownMissing = showAll ? missing : missing.slice(0, MISSING_SHOWN);

  return <div className="cert-results">
    <div className="cert-results__bar">
      <p className="form-hint">Meie õppijate sooritatud riigieksamid — tõendid tegevusloa ja Töötukassa (koolituskaart) jaoks. Ekspordis on ainult nõusolekuga tunnistused ({exportable(rows).length}).</p>
      <div className="cert-actions">
        <Button variant="secondary" loading={exporting === 'tegevusluba'} disabled={Boolean(exporting)} onClick={() => runExport('tegevusluba')}><Download size={15} /> Ekspordi tegevusloa lisa</Button>
        <Button loading={exporting === 'tootukassa'} disabled={Boolean(exporting)} onClick={() => runExport('tootukassa')}><Download size={15} /> Ekspordi Töötukassale</Button>
      </div>
    </div>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {ready ? <Card className="cert-ready" aria-label="Eksport valmis">
      <strong>{EXPORTS[ready.kind].title}: {ready.count} tunnistust</strong>
      {ready.failed.length ? <p className="form-error" role="alert">Faili ei saanud lugeda: {ready.failed.join(', ')}</p> : null}
      <div className="cert-actions">
        <Button onClick={() => saveFile(ready.pdf, reportFileName(ready.kind, filters.year, today), 'application/pdf')}><Download size={15} /> Kokkuvõte (PDF)</Button>
        <Button variant="secondary" onClick={() => saveFile(ready.zip, reportFileName(ready.kind, filters.year, today).replace(/\.pdf$/, '.zip'), 'application/zip')}><Download size={15} /> Tunnistused (ZIP)</Button>
      </div>
    </Card> : null}

    <Card className="cert-filters">
      <Select label="Aasta" id="cert-f-year" value={filters.year} onChange={(event) => set({ year: event.target.value })}><option value="">Kõik aastad</option>{years.map((year) => <option key={year} value={year}>{year}</option>)}</Select>
      <Select label="Tase" id="cert-f-level" value={filters.level} onChange={(event) => set({ level: event.target.value })}><option value="">Kõik tasemed</option>{LEVELS.map((level) => <option key={level} value={level}>{level}</option>)}</Select>
      <Select label="Kursus" id="cert-f-course" value={filters.course} onChange={(event) => set({ course: event.target.value })}><option value="">Kõik kursused</option>{courseChoices.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}<option value="none">Ilma kursuseta</option></Select>
      <Select label="Kontroll" id="cert-f-verified" value={filters.verified} onChange={(event) => set({ verified: event.target.value })}><option value="">Kõik</option><option value="yes">Kontrollitud</option><option value="no">Kontrollimata</option></Select>
      <span className="cert-lock"><Lock size={13} /> ainult administraator</span>
    </Card>

    <section className="metric-grid" aria-label="Tulemuste arvud">
      <Card className="metric-card metric-card--blue"><div className="metric-card__top"><span>Sooritatud eksameid{filters.year ? ` ${filters.year}` : ''}</span></div><strong>{figures.passed}</strong></Card>
      <Card className="metric-card metric-card--green"><div className="metric-card__top"><span>Kontrollitud Harno registrist</span></div><strong>{figures.verified}</strong><small>{figures.passed - figures.verified} kontrollimata</small></Card>
      <Card className="metric-card metric-card--purple"><div className="metric-card__top"><span>Nõusolekuga (ekspordis)</span></div><strong>{figures.consent}</strong><small>{figures.passed - figures.consent} ootab nõusolekut või faili</small></Card>
      <Card className="metric-card metric-card--amber"><div className="metric-card__top"><span>Puuduvad tunnistused</span></div><strong>{missing.length}</strong><small>lõpetanud, tunnistust pole</small></Card>
    </section>

    {counts.length ? <Card className="cert-counts"><div className="students-table-wrap"><table className="students-table tr-table" aria-label="Aasta ja tase">
      <thead><tr><th>Aasta</th>{LEVELS.map((level) => <th key={level}>{level}</th>)}<th>neist kooli eksam</th><th>Kokku</th></tr></thead>
      <tbody>{counts.map((row) => <tr key={row.year}><td><b>{row.year}</b></td>{LEVELS.map((level) => <td key={level}>{row[level]}</td>)}<td>{row.school}</td><td><b>{row.total}</b></td></tr>)}</tbody>
    </table></div></Card> : null}

    <div className="cert-results__grid">
      <Card className="cert-passed">
        <h2>Sooritanud õppijad{filters.year ? ` · ${filters.year}` : ''}</h2>
        {rows.length ? <div className="students-table-wrap"><table className="students-table tr-table">
          <thead><tr><th>Õppija</th><th>Meie kursus</th><th>Ak t meiega</th><th>Tase enne → tunnistus</th><th>Punktid</th><th>Seis</th></tr></thead>
          <tbody>{rows.map((row) => {
            const item = row.certificate;
            return <tr key={item.id}>
              <td><strong>{maskName(row.name)}</strong><span>{EXAM_SHORT[item.exam]}</span></td>
              <td>{row.courseTitle || '—'}</td>
              <td>{row.hours || '—'}</td>
              <td><b>{item.levelBefore || '?'} → {item.level || '?'}</b></td>
              <td>{row.total >= 0 ? `${row.total}/${item.maxTotal}` : '—'}<span>{dateEt(item.examDate)}</span></td>
              <td>{item.verified ? <Badge tone="success">✓ Harno</Badge> : <Badge tone="warning">Kontrollimata</Badge>}{item.consent.given ? <Badge tone="info">Nõus</Badge> : <Badge tone="neutral">Nõusolek puudub</Badge>}{!item.file ? <Badge tone="neutral">Fail puudub</Badge> : null}</td>
            </tr>;
          })}</tbody>
        </table></div> : <EmptyState title="Tunnistusi pole" description="Tunnistused lisatakse õpilase kaardil (vahekaart „Tunnistused”)." />}
        <p className="form-hint">Näidatud {rows.length} / {allRows.length} · „Nõusolek puudub” ei lähe eksporti ega ZIP-i.</p>
      </Card>
      <div className="cert-side">
        <Card className="cert-missing">
          <div className="cert-missing__head"><h2>Puuduvad tunnistused</h2><Badge tone="warning">{missing.length}</Badge></div>
          <p className="form-hint">Lõpetasid kursuse või lahkusid sihttasemega, tunnistust kaardil pole.</p>
          {missing.length ? <ul>{shownMissing.map((item) => <li key={item.studentId}>
            <div><strong>{item.name}</strong><span>{item.line}{item.request ? ` · palutud ${dateEt(item.request.requestedAt.slice(0, 10))}` : ''}</span></div>
            <Button variant="secondary" onClick={() => setAsking(item)}>Palu tunnistust</Button>
          </li>)}</ul> : <p className="form-hint">Kõigil on tunnistus või pole kedagi oodata.</p>}
          {missing.length > MISSING_SHOWN ? <button type="button" className="tr-link" onClick={() => setShowAll(!showAll)}>{showAll ? 'Näita vähem' : `+ ${missing.length - MISSING_SHOWN} veel`}</button> : null}
        </Card>
        {asking ? <MessagePanel key={asking.studentId} item={asking} today={today} repository={repository} user={user} onClose={() => setAsking(null)} onMarked={(saved) => { replace(saved); setAsking((current) => ({ ...current, request: saved })); }} /> : null}
      </div>
    </div>
  </div>;
}
