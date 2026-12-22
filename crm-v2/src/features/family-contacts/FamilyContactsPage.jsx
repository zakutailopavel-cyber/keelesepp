import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { studentsService } from '../../services/firebase/students.js';
import { familyContactsService } from '../../services/firebase/familyContacts.js';
import {
  KINDS, KIND_FILTER, KIND_LABELS, KIND_SHORT, STATUS_LABELS, TEMPLATES, contactStatus, filterRows, groupByTeacher, isListedCard,
  kindCounts, latestContacts, messageParts, messageText, rowsOf, statusCounts, waLink,
} from './familyContactsModel.js';
import './familyContacts.css';

// „Puuduvad andmed” (owner 2026-12-22, mockup printimiseks/puuduvad-andmed/): admin only. Which families miss an
// e-mail, a phone, a name, a parent account or the EHIS data; the admin writes to them in WhatsApp (the link opens
// WhatsApp with the text — nothing is sent from here) and marks the row sent; the card is fixed on the student page.
const defaultServices = { students: studentsService, contacts: familyContactsService };
const LANGS = [['auto', 'Automaatne'], ['ru', 'RU'], ['et', 'EE']];

export function WaIcon() {
  return <svg className="fc-wa" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2s.2-1.1.2-1.2-.2-.2-.4-.3z" /></svg>;
}

function Chips({ row }) {
  return <div className="fc-chips">
    {row.missing.map((item) => <span key={item.key} className={`fc-chip${item.black ? ' fc-chip--k' : ''}`}>{item.label}</span>)}
    {row.warn.map((text) => <span key={text} className="fc-chip fc-chip--w">? {text}</span>)}
  </div>;
}

function Status({ status }) {
  return <div className={`fc-st fc-st--${status.code}`}><span className="fc-dot" aria-hidden="true" />{status.title}{status.note ? <small>{status.note}</small> : null}</div>;
}

export default function FamilyContactsPage({ services = defaultServices, now = () => Date.now() }) {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, error: '', students: [], ehis: {}, log: [] });
  const [filters, setFilters] = useState({ kind: 'email', teacher: '', status: 'no', search: '' });
  const [template, setTemplate] = useState('email');
  const [lang, setLang] = useState('auto');
  const [previewId, setPreviewId] = useState('');
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: '' }));
    try {
      const [students, ehis, log] = await Promise.all([
        services.students.list({ status: 'active', pageSize: 500, exhaustive: true }).then((result) => result.items || []),
        services.contacts.ehisAll(),
        services.contacts.log(),
      ]);
      setState({ loading: false, error: '', students, ehis, log });
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error: error.message || 'Andmeid ei saanud laadida.' }));
    }
  }, [services]);
  useEffect(() => { load(); }, [load]);

  const rows = useMemo(() => rowsOf(state.students, { ehisById: state.ehis }), [state.students, state.ehis]);
  const latest = useMemo(() => latestContacts(state.log), [state.log]);
  const statusById = useMemo(() => Object.fromEntries(rows.map((row) => [row.id, contactStatus(row, latest[row.id], now())])), [rows, latest, now]);
  const counts = useMemo(() => kindCounts(rows), [rows]);
  const teachers = useMemo(() => [...new Set(rows.map((row) => row.teacher).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'et')), [rows]);
  const filtered = useMemo(() => filterRows(rows, filters), [rows, filters]);
  const perStatus = useMemo(() => statusCounts(filtered, statusById), [filtered, statusById]);
  const visible = useMemo(() => (filters.status === 'all' ? filtered : filtered.filter((row) => statusById[row.id]?.code === filters.status)), [filtered, filters.status, statusById]);
  const groups = useMemo(() => groupByTeacher(visible, statusById), [visible, statusById]);
  const active = state.students.filter(isListedCard).length;
  const previewRow = visible.find((row) => row.id === previewId) || visible[0] || null;
  const langOf = (row) => (lang === 'auto' ? row.language : lang);

  // a counter picks the kind and the template that asks for it
  const pickKind = (kind) => {
    setFilters((current) => ({ ...current, kind: current.kind === kind ? '' : kind }));
    const fit = TEMPLATES.find((item) => item.fits === kind);
    if (fit && filters.kind !== kind) setTemplate(fit.id);
  };
  const mark = async (row, kind = 'sent') => {
    setBusy(row.id); setNotice('');
    try {
      const entry = await services.contacts.mark({ studentId: row.id, kind, template, language: langOf(row) }, user);
      setState((current) => ({ ...current, log: [...current.log, entry] }));
      setNotice(kind === 'answered' ? `${row.name}: märgitud vastatuks.` : `${row.name}: märgitud saadetuks (${TEMPLATES.find((item) => item.id === template)?.label}).`);
    } catch (error) {
      setNotice(error.message || 'Ei õnnestunud.');
    } finally { setBusy(''); }
  };

  const actions = (row) => {
    const code = statusById[row.id]?.code || 'no';
    const link = waLink(row.phone, messageText(template, langOf(row), row, user?.displayName));
    return <div className="fc-acts">
      {link
        ? <a className="fc-btn fc-btn--p" href={link} target="_blank" rel="noopener noreferrer" onClick={() => setPreviewId(row.id)}><WaIcon /> WhatsApp</a>
        : <button type="button" className="fc-btn fc-btn--off" disabled>Telefon puudub</button>}
      <button type="button" className="fc-btn" disabled={busy === row.id} onClick={() => mark(row)}>{code === 'no' ? 'Märgi saadetuks' : 'Uuesti'}</button>
      {code === 'sent' ? <button type="button" className="fc-btn fc-btn--g" disabled={busy === row.id} onClick={() => mark(row, 'answered')}>Vastas</button> : null}
      <Link className="fc-btn fc-btn--g fc-open" to={`/students/${encodeURIComponent(row.id)}`}>Ava kaart</Link>
    </div>;
  };

  const templateLabel = TEMPLATES.find((item) => item.id === template)?.label;
  return (
    <div className="page-content fc-page">
      <header className="fc-head">
        <h1>Puuduvad andmed</h1>
        <p className="fc-sub">{active} aktiivset õpilast · igal õppijal peab olema vanema konto (litsentsid, EHIS). Kirjuta perele WhatsAppis, märgi saadetuks, paranda kaardil.</p>
        {/* phone: the template and the language in one line (mockup „Mall: … · RU ▾”) */}
        <div className="fc-phone-mall">
          <label>Mall: <select aria-label="Sõnumi mall" value={template} onChange={(event) => setTemplate(event.target.value)}>{TEMPLATES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}</select></label>
          <span aria-hidden="true">·</span>
          <select aria-label="Keel" value={lang} onChange={(event) => setLang(event.target.value)}>{LANGS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
        </div>
      </header>

      {state.error ? <p className="form-error" role="alert">{state.error} <button type="button" className="fc-btn" onClick={load}>Proovi uuesti</button></p> : null}
      {state.loading ? <p className="fc-muted" role="status">Laen…</p> : null}

      <section className="fc-kpis" aria-label="Mis puudub">
        {KINDS.map((kind) => <button key={kind} type="button" className={`fc-card fc-kpi${filters.kind === kind ? ' is-on' : ''}`} aria-pressed={filters.kind === kind} onClick={() => pickKind(kind)}>
          <span className="fc-kpi__n">{counts[kind]}</span><span className="fc-kpi__l fc-wide">{KIND_LABELS[kind]}</span><span className="fc-kpi__l fc-narrow">{KIND_SHORT[kind]}</span>
        </button>)}
      </section>

      <div className="fc-filters">
        <label className="fc-sel"><span className="fc-sr">Õpetaja</span><select value={filters.teacher} onChange={(event) => setFilters((current) => ({ ...current, teacher: event.target.value }))}>
          <option value="">Õpetaja: kõik</option>{teachers.map((name) => <option key={name} value={name}>Õpetaja: {name}</option>)}</select></label>
        <label className="fc-sel"><span className="fc-sr">Puudub</span><select value={filters.kind} onChange={(event) => setFilters((current) => ({ ...current, kind: event.target.value }))}>
          <option value="">Puudub: kõik</option>{KINDS.map((kind) => <option key={kind} value={kind}>Puudub: {KIND_FILTER[kind]}</option>)}</select></label>
        <div className="fc-seg" role="group" aria-label="Olek">
          {['no', 'sent', 'answered', 'all'].map((code) => <button key={code} type="button" className={filters.status === code ? 'is-on' : ''} aria-pressed={filters.status === code} onClick={() => setFilters((current) => ({ ...current, status: code }))}>
            {STATUS_LABELS[code]}{code === 'all' ? '' : ` ${perStatus[code]}`}</button>)}
        </div>
        <div className="fc-grow" />
        <input className="fc-inp" type="search" placeholder="Otsi õpilast või vanemat" aria-label="Otsi õpilast või vanemat" value={filters.search} onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))} />
      </div>
      <div className="fc-legend"><span><span className="fc-chip fc-chip--k">must</span> ei ühtegi kontakti</span><span><span className="fc-chip fc-chip--w">? kriipsjoon</span> kontrolli üle</span></div>

      <section className="fc-card fc-msgbar" aria-label="WhatsApp-sõnumi mall">
        <div>
          <div className="fc-lab">WhatsApp-sõnumi mall</div>
          <div className="fc-chips">{TEMPLATES.map((item) => <button key={item.id} type="button" className={`fc-tpl${template === item.id ? ' is-on' : ''}`} aria-pressed={template === item.id} onClick={() => setTemplate(item.id)}>{item.label}{template === item.id ? ' ✓' : ''}</button>)}</div>
          <div className="fc-lab">Keel</div>
          <div className="fc-seg" role="group" aria-label="Keel">{LANGS.map(([value, label]) => <button key={value} type="button" className={lang === value ? 'is-on' : ''} aria-pressed={lang === value} onClick={() => setLang(value)}>{label}</button>)}</div>
        </div>
        <div>
          <div className="fc-lab">Eelvaade{previewRow ? ` · ${previewRow.name}` : ''}</div>
          {previewRow
            ? <div className="fc-bubble" data-testid="fc-preview">{messageParts(template, langOf(previewRow), previewRow, user?.displayName).map((part, index) => (part.value ? <span key={index} className="fc-var">{part.value}</span> : <span key={index}>{part.text}</span>))}</div>
            : <div className="fc-bubble fc-muted">Vali rida, et näha sõnumit.</div>}
          <p className="fc-note">WhatsApp avaneb valmis tekstiga, saadab administraator ise. „Märgi saadetuks” paneb kuupäeva ja malli ({templateLabel}) õpilase ajalukku.</p>
        </div>
      </section>

      {notice ? <p className="fc-notice" role="status">{notice}</p> : null}
      {!state.loading && !groups.length ? <div className="fc-card fc-empty">Selle valikuga peresid pole. ✓</div> : null}

      {groups.map((group) => <section key={group.teacher} className="fc-card fc-grp" aria-label={group.teacher}>
        <div className="fc-gh"><span className="fc-av" aria-hidden="true">{group.initials || '—'}</span><strong>{group.teacher}</strong><span className="fc-muted">{group.rows.length} õpilast · {group.unsent} saatmata</span></div>
        {group.rows.map((row) => <article key={row.id} className={`fc-row${previewRow?.id === row.id ? ' is-preview' : ''}`}>
          <button type="button" className="fc-who" onClick={() => setPreviewId(row.id)} title="Näita sõnumi eelvaadet">
            <span className="fc-nm">{row.name}</span><span className="fc-gr">{row.grade || 'klass —'}</span>
          </button>
          <div className="fc-parent">
            <span>{row.child ? (row.parentName || <span className="fc-muted">vanem —</span>) : <span className="fc-muted">vanem —</span>}</span>
            <span className="fc-mono fc-muted">{row.phone || '—'}</span>
          </div>
          <Chips row={row} />
          <Status status={statusById[row.id]} />
          {actions(row)}
        </article>)}
      </section>)}
    </div>
  );
}
