import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { familyContactsService } from '../../services/firebase/familyContacts.js';
import { homeSummary } from './familyContactsModel.js';
import './familyContacts.css';

// The admin home card „N peret ilma kontaktita” (owner OK 2026-12-22, mockup puuduvad-andmed-home.png): the active
// cards the dashboard already read, the contact log for „ootab vastust”; the button opens „Puuduvad andmed”.
export default function FamilyContactsHomeCard({ students = [], service = familyContactsService }) {
  const [log, setLog] = useState(null);
  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => service.log()).then((entries) => { if (alive) setLog(entries); }).catch(() => { if (alive) setLog(false); });
    return () => { alive = false; };
  }, [service]);
  const summary = useMemo(() => homeSummary(students, log || []), [students, log]);
  const families = summary.noContact.length;
  return (
    <section className="fc-card fc-home" aria-label="Puuduvad andmed">
      <div className="fc-home__hdr"><h2 className="fc-home__ttl">Puuduvad andmed</h2><span className="fc-chip">{summary.active} õpilast</span></div>
      <div className="fc-home__big">{families} <span>{families === 1 ? 'pere' : 'peret'} ilma kontaktita</span></div>
      {families ? <ul className="fc-home__list">
        {summary.noContact.slice(0, 3).map((row) => <li key={row.id}><span>{row.name}{row.grade ? ` · ${row.grade}` : ''}</span><span className="fc-muted">{row.teacher || '—'}</span></li>)}
        {families > 3 ? <li className="fc-muted">+ veel {families - 3}</li> : null}
      </ul> : <p className="fc-muted fc-home__list">Igal perel on telefon või e-post. ✓</p>}
      <div className="fc-chips fc-home__chips">
        <span className="fc-chip">{summary.counts.email} ilma e-postita</span>
        {log ? <span className="fc-chip">{summary.waiting} ootab vastust</span> : null}
        <span className="fc-chip">{summary.counts.account} ilma vanema kontota</span>
      </div>
      <Link className="fc-btn fc-btn--p" to="/puuduvad-andmed">Ava Puuduvad andmed →</Link>
    </section>
  );
}
