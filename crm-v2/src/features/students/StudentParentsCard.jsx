import { GitMerge, Link2, Search, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Input } from '../../components/ui/index.js';
import { parentContactsOf, parentIdsOf, parentsService } from '../../services/firebase/parents.js';
import { firebaseErrorMessage } from '../../utils/firebaseErrors.js';
import ArchivedLinkAsk from '../parents/ArchivedLinkAsk.jsx';
import ParentMergeDialog from '../parents/ParentMergeDialog.jsx';
import { accountApprovalsService } from '../../services/firebase/accountApprovals.js';
import './directions.css';

const norm = (value) => String(value || '').trim().toLocaleLowerCase('et');

// „Lapsevanemad” on the student card (owner 2026-10-24): the administrator links an existing parent account, adds a
// parent without an account (name / e-mail / phone) or removes a wrong link. A child may have several parents, a
// parent several children; every linked account sees the child (firestore.rules ownsStudentProfile).
// „Liida kaardid…” (2026-12-22): a linked parent's card merged with another parent card found by search — the
// duplicates queue proposes a pair only when names, e-mails, phones or children match.
export default function StudentParentsCard({ student, user, service = parentsService, mergeService = accountApprovalsService, onChanged }) {
  const [parents, setParents] = useState(null);
  const [mode, setMode] = useState('');
  const [query, setQuery] = useState('');
  const [contact, setContact] = useState({ name: '', email: '', phone: '' });
  const [busy, setBusy] = useState('');
  const [ask, setAsk] = useState('');
  const [error, setError] = useState('');
  // an archived card (Oleksiy 2026-11-06): the parent chosen to link waits for „Taasta ja seo” / „Seo arhiveerituna”
  const [archivedAsk, setArchivedAsk] = useState(null);
  const archived = student.active === false;

  const linkedIds = parentIdsOf(student);
  const linkedKey = linkedIds.join('|');
  // the card names its linked parents; every account is read only when the search for a parent is opened
  const [linkedAccounts, setLinkedAccounts] = useState(null);
  const [mergeId, setMergeId] = useState('');
  const readAll = mode === 'link' || Boolean(mergeId) || !service.listByIds;
  useEffect(() => {
    if (!readAll || parents) return undefined;
    let alive = true;
    Promise.resolve(service.list()).then((items) => { if (alive) setParents(items || []); }).catch(() => { if (alive) setParents([]); });
    return () => { alive = false; };
  }, [service, readAll, parents]);
  useEffect(() => {
    if (!service.listByIds) return undefined;
    let alive = true;
    Promise.resolve(service.listByIds(linkedKey ? linkedKey.split('|') : [])).then((items) => { if (alive) setLinkedAccounts(items || []); }).catch(() => { if (alive) setLinkedAccounts([]); });
    return () => { alive = false; };
  }, [service, linkedKey]);

  const byId = new Map([...(linkedAccounts || []), ...(parents || [])].map((parent) => [parent.id, parent]));
  const linked = linkedIds.map((id) => byId.get(id) || { id, displayName: '', email: '' });
  const linkedMails = new Set(linked.map((parent) => norm(parent.email)).filter(Boolean));
  const contacts = parentContactsOf(student).filter((item) => !item.email || !linkedMails.has(item.email));
  const results = useMemo(() => {
    const needle = norm(query);
    if (!needle) return [];
    return (parents || []).filter((parent) => !linkedIds.includes(parent.id)
      && [parent.displayName, parent.email, parent.phone, parent.childName].some((value) => norm(value).includes(needle))).slice(0, 8);
  }, [parents, query, linkedIds]);

  const run = async (key, action) => {
    setBusy(key); setError('');
    try { await action(); await onChanged?.(); return true; } catch (err) { setError(firebaseErrorMessage(err)); return false; } finally { setBusy(''); }
  };
  const link = (parent, { confirmed = false, restore = false } = {}) => {
    if (archived && !confirmed) { setError(''); setArchivedAsk(parent); return Promise.resolve(); }
    return run(confirmed ? (restore ? 'archived:restore' : 'archived:keep') : `link:${parent.id}`, () => service.linkStudent(parent, student, user, ...(restore ? [{ restore: true }] : [])))
      .then((ok) => { if (ok) { setMode(''); setQuery(''); setArchivedAsk(null); } });
  };
  const unlink = (id) => run(`unlink:${id}`, () => service.unlinkStudent(id, student, user)).then(() => setAsk(''));
  const addContact = () => run('contact', () => service.addContact(student, contact, user)).then((ok) => { if (ok) { setMode(''); setContact({ name: '', email: '', phone: '' }); } });
  const removeContact = (item) => run(`contact:${item.email || item.phone || item.name}`, () => service.removeContact(student, item, user)).then(() => setAsk(''));

  return (
    <Card className="student-parents">
      <div className="student-directions__head"><h2>Lapsevanemad</h2><Badge tone={linked.length ? 'success' : contacts.length ? 'warning' : 'danger'}>{linked.length ? `${linked.length} kontoga` : contacts.length ? 'kontota' : 'sidumata'}</Badge></div>
      <ul className="student-parents__list">
        {linked.map((parent) => {
          const key = `unlink:${parent.id}`;
          return <li key={parent.id}>
            <div><strong>{parent.displayName || parent.email || (parents || linkedAccounts ? 'Konto (nimi puudub)' : 'Laen…')}</strong><small>{[parent.email, parent.phone].filter(Boolean).join(' · ') || 'konto'}</small></div>
            <div className="student-parents__actions">
              <Link className="button button--secondary" to={`/parents?parent=${encodeURIComponent(parent.id)}`}>Ava kaart</Link>
              {mergeService?.mergeParentCards ? <Button variant="secondary" disabled={Boolean(busy)} onClick={() => setMergeId(parent.id)}><GitMerge size={15} /> Liida kaardid…</Button> : null}
              {ask === key ? <Button variant="danger" loading={busy === key} onClick={() => unlink(parent.id)}>Kinnita eemaldamine</Button> : <Button variant="secondary" disabled={Boolean(busy)} onClick={() => setAsk(key)}>Eemalda seos</Button>}
            </div>
          </li>;
        })}
        {contacts.map((item) => {
          const key = `contact:${item.email || item.phone || item.name}`;
          return <li key={key}>
            <div><strong>{item.name || item.email || item.phone}</strong><small>{[item.email, item.phone].filter(Boolean).join(' · ') || '—'} · <Badge tone="neutral">kontot pole</Badge></small></div>
            <div className="student-parents__actions">
              {ask === key ? <Button variant="danger" loading={busy === key} onClick={() => removeContact(item)}>Kinnita eemaldamine</Button> : <Button variant="secondary" disabled={Boolean(busy)} onClick={() => setAsk(key)}>Eemalda</Button>}
            </div>
          </li>;
        })}
      </ul>
      {!linked.length && !contacts.length ? <p className="form-hint">Lapsevanemat pole seotud.</p> : null}
      <div className="student-parents__buttons">
        <Button variant={mode === 'link' ? 'primary' : 'secondary'} onClick={() => setMode(mode === 'link' ? '' : 'link')}><Link2 size={16} /> Seo lapsevanem</Button>
        <Button variant={mode === 'contact' ? 'primary' : 'secondary'} onClick={() => setMode(mode === 'contact' ? '' : 'contact')}><UserPlus size={16} /> Lisa kontakt ilma kontota</Button>
      </div>
      {mode === 'link' ? <div className="student-parents__panel">
        <div className="search-field"><Search size={16} /><input aria-label="Otsi lapsevanemat" placeholder="Nimi, e-post või telefon" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
        {query && !results.length ? <p className="form-hint">{parents ? 'Sellist lapsevanema kontot ei leitud. Lisa kontakt ilma kontota või kutsu lapsevanem (konto kaart).' : 'Laen lapsevanemaid…'}</p> : null}
        <ul className="student-parents__list">{results.map((parent) => <li key={parent.id}><div><strong>{parent.displayName || parent.email}</strong><small>{[parent.email, parent.phone, parent.childName ? `lapsed: ${parent.childName}` : ''].filter(Boolean).join(' · ')}</small></div><Button variant="secondary" loading={busy === `link:${parent.id}`} disabled={Boolean(busy) || archivedAsk?.id === parent.id} onClick={() => link(parent)}>Seo</Button>{archivedAsk?.id === parent.id ? <ArchivedLinkAsk name={student.name} busy={busy === 'archived:restore' ? 'restore' : busy === 'archived:keep' ? 'keep' : false} onRestore={() => link(parent, { confirmed: true, restore: true })} onKeep={() => link(parent, { confirmed: true })} onCancel={() => setArchivedAsk(null)} /> : null}</li>)}</ul>
      </div> : null}
      {mode === 'contact' ? <div className="student-parents__panel form-grid">
        <Input label="Lapsevanema nimi" value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} />
        <Input label="E-post" type="email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} />
        <Input label="Telefon" value={contact.phone} onChange={(event) => setContact({ ...contact, phone: event.target.value })} />
        <p className="form-hint form-grid__wide">Kui lapsevanem registreerub hiljem sama e-postiga, seotakse laps tema kontoga.</p>
        <div className="form-grid__wide"><Button loading={busy === 'contact'} disabled={Boolean(busy)} onClick={addContact}>Salvesta kontakt</Button></div>
      </div> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {mergeId ? <ParentMergeDialog open rows={[...new Map([...(linkedAccounts || []), ...(parents || [])].map((parent) => [parent.id, { parent }])).values()]} parentId={mergeId} service={mergeService}
        onClose={() => setMergeId('')} onMerged={async () => { setMergeId(''); setParents(null); await onChanged?.(); }} /> : null}
    </Card>
  );
}
