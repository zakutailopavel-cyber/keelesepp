import { Download, ExternalLink, FileText, Lock, Plus, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState, Select } from '../../components/ui/index.js';
import { studentCertificatesService } from '../../services/firebase/studentCertificates.js';
import { CONSENT_SOURCES, EXAMS, LEVELS, MAX_FILE_BYTES, SKILLS, SKILL_MAX, blankCertificate, cardSummary, dateEt, examTitle, isCertificate, isRequest, maskNumber, totalOf, validateCertificate, validatePdf } from './certificateModel.js';
import './certificates.css';

// „Tunnistused” on the student card (owner 2026-12-18): administrator only — StudentProfilePage shows the tab to
// admins alone and the rules refuse everyone else. A state exam certificate as a PDF with its points, number,
// Harno check and the learner's consent. docs/STUDENT_CERTIFICATES.md.
const todayIso = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn' }).format(new Date());
const EIS_URL = 'https://eis.ekk.edu.ee/eis/';
const pointsText = (value) => (value < 0 ? '' : String(value));

// open or download the PDF through the Storage SDK: an object URL that lives one minute in this page
async function showFile(repository, certificate, download) {
  const blob = await repository.fileBlob(certificate);
  const url = URL.createObjectURL(blob);
  if (download) {
    const link = document.createElement('a');
    link.href = url; link.download = certificate.file.name || 'tunnistus.pdf';
    document.body.appendChild(link); link.click(); link.remove();
  } else {
    window.open(url, '_blank', 'noopener');
  }
  globalThis.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function CertificateForm({ initial, repository, user, today, onSaved, onCancel }) {
  const [form, setForm] = useState(() => ({
    ...initial,
    examDate: initial.examDate || '',
    scores: Object.fromEntries(SKILLS.map(([key]) => [key, pointsText(initial.scores[key])])),
    total: pointsText(initial.total),
    consent: initial.consent.given ? initial.consent : { given: false, date: today, source: 'email' },
  }));
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const input = useRef(null);
  const set = (patch) => setForm((current) => ({ ...current, ...patch }));
  const setScore = (key, value) => setForm((current) => ({ ...current, scores: { ...current.scores, [key]: value } }));
  const sum = SKILLS.every(([key]) => String(form.scores[key]).trim() !== '') ? SKILLS.reduce((total, [key]) => total + (Number(form.scores[key]) || 0), 0) : null;
  const pick = (chosen) => {
    if (!chosen) return;
    const problem = validatePdf(chosen);
    if (problem) { setError(problem); setFile(null); return; }
    setError(''); setFile(chosen);
  };
  const save = async (event) => {
    event.preventDefault();
    const values = { ...form, total: sum === null ? form.total : String(sum), consent: form.consent.given ? form.consent : { given: false } };
    const problem = validateCertificate(values, { hasFile: Boolean(file) || Boolean(initial.file) });
    if (problem) { setError(problem); return; }
    setSaving(true); setError('');
    try { onSaved(await repository.save(values, file, user, initial.id ? initial : null)); } catch (failure) { setError(failure.message || 'Ei saanud salvestada.'); setSaving(false); }
  };
  return <Card className="cert-form">
    <form onSubmit={save} aria-label="Tunnistus">
      <div className="cert-form__head"><h2>{initial.examDate ? 'Muuda tunnistust' : 'Lisa tunnistus'}</h2><span className="cert-lock"><Lock size={13} /> ainult admin</span></div>
      <p className="form-hint">Tunnistuse PDF, mille õppija saatis e-posti või WhatsAppiga. Andmed täida tunnistuse pealt. Isikukoodi ei sisestata.</p>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <button type="button" className={`cert-drop${file ? ' is-chosen' : ''}`} onClick={() => input.current?.click()}
        onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); pick(event.dataTransfer?.files?.[0]); }}>
        <Upload size={16} />
        <strong>{file ? file.name : initial.file ? `Asenda fail (${initial.file.name})` : 'Lohista PDF siia või vali arvutist'}</strong>
        <small>Ainult PDF · kuni {MAX_FILE_BYTES / 1024 / 1024} MB · mitte foto</small>
      </button>
      <input ref={input} type="file" accept="application/pdf,.pdf" hidden aria-label="Tunnistuse PDF-fail" onChange={(event) => pick(event.target.files?.[0])} />
      <Select label="Eksam" id="cert-exam" value={form.exam} onChange={(event) => set({ exam: event.target.value })}>{Object.entries(EXAMS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</Select>
      {form.exam === 'other' ? <Input label="Eksami nimetus" id="cert-exam-label" value={form.examLabel} maxLength={120} onChange={(event) => set({ examLabel: event.target.value })} /> : null}
      <div className="cert-grid">
        <div className="field"><span className="field__label">Tase</span><div className="cert-seg" role="group" aria-label="Tase">{LEVELS.map((level) => <button key={level} type="button" aria-pressed={form.level === level} className={form.level === level ? 'is-on' : ''} onClick={() => set({ level })}>{level}</button>)}</div></div>
        <Input label="Eksami kuupäev" id="cert-date" type="date" value={form.examDate} onChange={(event) => set({ examDate: event.target.value })} />
        <Input label="Tunnistuse nr" id="cert-no" value={form.certificateNo} maxLength={40} onChange={(event) => set({ certificateNo: event.target.value })} />
        <Select label="Tase enne meie kursust" id="cert-before" value={form.levelBefore} onChange={(event) => set({ levelBefore: event.target.value })}><option value="">—</option>{['A0', 'A1', ...LEVELS].map((level) => <option key={level} value={level}>{level}</option>)}</Select>
      </div>
      <span className="field__label">Punktid oskuse kaupa (max {SKILL_MAX})</span>
      <div className="cert-scores">{SKILLS.map(([key, label]) => <Input key={key} label={label} id={`cert-${key}`} inputMode="numeric" value={form.scores[key]} onChange={(event) => setScore(key, event.target.value)} />)}</div>
      {sum === null
        ? <Input label={`Kokku (max ${form.maxTotal})`} id="cert-total" inputMode="numeric" value={form.total} onChange={(event) => set({ total: event.target.value })} />
        : <p className="form-hint">Kokku {sum} / {form.maxTotal} · arvutatakse ise</p>}
      <label className="cert-check"><input type="checkbox" checked={form.verified} onChange={(event) => set({ verified: event.target.checked })} /> Kontrollitud Harno registrist</label>
      <fieldset className="cert-consent">
        <label className="cert-check"><input type="checkbox" checked={form.consent.given} onChange={(event) => set({ consent: { ...form.consent, given: event.target.checked } })} /> Õppija on nõus, et kool kasutab tunnistust tegevusloa ja Töötukassa aruandluses</label>
        {form.consent.given ? <div className="cert-grid">
          <Input label="Nõusoleku kuupäev" id="cert-consent-date" type="date" value={form.consent.date} onChange={(event) => set({ consent: { ...form.consent, date: event.target.value } })} />
          <div className="field"><span className="field__label">Allikas</span><div className="cert-seg" role="group" aria-label="Nõusoleku allikas">{Object.entries(CONSENT_SOURCES).map(([value, label]) => <button key={value} type="button" aria-pressed={form.consent.source === value} className={form.consent.source === value ? 'is-on' : ''} onClick={() => set({ consent: { ...form.consent, source: value } })}>{label}</button>)}</div></div>
        </div> : null}
        <small>Ilma nõusolekuta jääb tunnistus kaardile, kuid ei lähe ekspordi ega tegevusloa lisasse.</small>
      </fieldset>
      <div className="cert-actions"><Button type="submit" loading={saving}>Salvesta</Button><Button variant="secondary" disabled={saving} onClick={onCancel}>Loobu</Button></div>
    </form>
  </Card>;
}

function CertificateItem({ item, repository, user, onEdit, onArchived }) {
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const run = async (kind, action) => {
    setBusy(kind); setError('');
    try { await action(); } catch (failure) { setError(failure.message || 'Faili ei saanud avada.'); }
    setBusy('');
  };
  const total = totalOf(item);
  return <li className="cert-item">
    <span className="cert-item__file" aria-hidden="true"><FileText size={22} /><small>PDF</small></span>
    <span className="cert-item__level">{item.level || '—'}</span>
    <div className="cert-item__body">
      <strong>{examTitle(item)}</strong>
      <span>Eksam {dateEt(item.examDate)}{item.certificateNo ? ` · tunnistus nr ${maskNumber(item.certificateNo)}` : ''}{item.file ? ` · üles laaditud ${dateEt(item.file.uploadedAt.slice(0, 10))}` : ''}{item.createdByName ? ` (${item.createdByName})` : ''}</span>
      <div className="cert-chips">{SKILLS.map(([key, label]) => (item.scores[key] >= 0 ? <span key={key}>{label} <b>{item.scores[key]}</b>/{SKILL_MAX}</span> : null))}</div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </div>
    <div className="cert-item__side">
      {total >= 0 ? <p className="cert-total"><b>{total}</b> / {item.maxTotal} p</p> : null}
      {item.verified ? <Badge tone="success">✓ Kontrollitud Harno registrist</Badge> : <Badge tone="warning">Kontrollimata</Badge>}
      {item.verified && item.verifiedAt ? <small>kontrollis {item.verifiedByName || 'admin'} · {dateEt(item.verifiedAt.slice(0, 10))}</small> : null}
      {item.consent.given ? <Badge tone="info">Nõus · {CONSENT_SOURCES[item.consent.source]} {dateEt(item.consent.date)}</Badge> : <Badge tone="neutral">Nõusolek puudub</Badge>}
      <div className="cert-item__buttons">
        {item.file ? <Button variant="secondary" loading={busy === 'open'} onClick={() => run('open', () => showFile(repository, item, false))}>Ava fail</Button> : null}
        {item.file ? <Button variant="secondary" loading={busy === 'download'} aria-label="Laadi PDF alla" onClick={() => run('download', () => showFile(repository, item, true))}><Download size={15} /></Button> : null}
        {!item.verified ? <a className="button button--secondary" href={EIS_URL} target="_blank" rel="noreferrer">Kontrolli Harno registrist <ExternalLink size={13} /></a> : null}
        <Button variant="secondary" onClick={() => onEdit(item)}>Muuda</Button>
        <Button variant="secondary" loading={busy === 'archive'} onClick={() => { if (window.confirm('Eemaldan tunnistuse: PDF kustutatakse, kirje jääb arhiivi. Jätkan?')) run('archive', async () => onArchived(await repository.archive(item, user))); }}>Eemalda</Button>
      </div>
    </div>
  </li>;
}

export default function CertificatesTab({ student, user, repository = studentCertificatesService, today = todayIso() }) {
  const state = useAsyncData(() => repository.listForStudent(student.id), [student.id, repository]);
  const [editing, setEditing] = useState(null);
  const [notice, setNotice] = useState('');
  if (state.loading && !state.data) return <LoadingState label="Laen tunnistusi…" />;
  if (state.error) return <ErrorState message={state.error.message || 'Tunnistusi ei saanud lugeda.'} onRetry={state.reload} />;
  const items = state.data || [];
  const real = items.filter(isCertificate).sort((a, b) => b.examDate.localeCompare(a.examDate));
  const request = items.find((item) => !item.archived && isRequest(item));
  const summary = cardSummary(items);
  const replace = (saved) => state.mutate((current) => [...current.filter((item) => item.id !== saved.id), saved]);
  const startNew = () => { setNotice(''); setEditing(request ? { ...blankCertificate(student), id: request.id, requestedAt: request.requestedAt, createdByName: request.createdByName } : blankCertificate(student)); };

  return <div className="cert-tab">
    <div className="cert-main">
      <section className="cert-figures" aria-label="Tunnistuste kokkuvõte">
        <Card><span>Tunnistusi</span><strong>{summary.count}</strong></Card>
        <Card><span>Kõrgeim tase</span><strong>{summary.highest || '—'}</strong></Card>
        <Card><span>Aruandes kasutada</span><strong className={summary.consent ? 'is-yes' : ''}>{summary.consent ? 'Jah ✓' : 'Ei'}</strong>{summary.consentDate ? <small>nõusolek {dateEt(summary.consentDate)}</small> : null}</Card>
      </section>
      {notice ? <div className="success-notice" role="status">{notice}<button aria-label="Sulge teade" onClick={() => setNotice('')}>×</button></div> : null}
      <Card className="cert-list">
        <div className="cert-list__head">
          <div><h2>Riigieksamite tunnistused</h2><p className="form-hint">Harno tasemeeksamid ja kooli lõpueksamid. Tõendavad õpitulemust tegevusloa ja Töötukassa aruandes.</p></div>
          <Button onClick={startNew}><Plus size={16} /> Lisa tunnistus</Button>
        </div>
        {request ? <p className="cert-request">Tunnistust on palutud {dateEt(request.requestedAt.slice(0, 10))} — faili veel pole.</p> : null}
        {real.length ? <ul className="cert-items">{real.map((item) => <CertificateItem key={item.id} item={item} repository={repository} user={user} onEdit={(chosen) => { setNotice(''); setEditing(chosen); }} onArchived={(saved) => { replace(saved); setNotice('Tunnistus eemaldatud.'); }} />)}</ul>
          : <EmptyState title="Tunnistusi pole" description="Kui õppija saadab riigieksami tunnistuse PDF-i, lisa see siia koos punktide ja nõusolekuga." />}
        <p className="cert-foot"><Lock size={13} /> Kogu „Tunnistused” plokk on nähtav ja muudetav ainult administraatorile — õpetaja ega õpilane seda vahekaarti ei näe. Isikukoodi ei salvestata.</p>
      </Card>
    </div>
    {editing ? <CertificateForm key={editing.id || 'new'} initial={editing} repository={repository} user={user} today={today}
      onSaved={(saved) => { replace(saved); setEditing(null); setNotice(`Salvestatud: ${examTitle(saved)}`); }} onCancel={() => setEditing(null)} /> : null}
  </div>;
}
