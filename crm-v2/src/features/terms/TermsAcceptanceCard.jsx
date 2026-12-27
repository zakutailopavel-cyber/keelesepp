import { useEffect, useState } from 'react';
import { Badge, Card, LoadingState } from '../../components/ui/index.js';
import { termsService } from '../../services/firebase/terms.js';
import { CURRENT_TERMS_VERSION, TERMS_URL, missingSince, when } from './termsVersions.js';
import './terms.css';

// „Kasutustingimused” on the student card and the parent card (administrator; mock-up docs/mockups/terms-versions/):
// which version of the terms each linked account accepted, when and how (registration / „Nõustun” in an announcement),
// and whether the confirmation e-mail went out. An account on an older version gets a plain note what it has not
// accepted yet. docs/TERMS_VERSIONS.md.
const ROLE = { student: 'Õpilane', parent: 'Lapsevanem', trial: 'Proovija' };
const EMAIL = { sent: 'kinnitus saadetud e-postile', failed: 'kinnituskiri ebaõnnestus', 'no-email': 'e-post puudub', skipped: 'e-post vale' };

export default function TermsAcceptanceCard({ studentId = '', uid = '', service = termsService }) {
  const key = studentId ? `s:${studentId}` : `u:${uid}`;
  // { key, data, error } of the last answer: an answer for another card is not shown
  const [state, setState] = useState({ key: '', data: null, error: '' });
  useEffect(() => {
    let alive = true;
    Promise.resolve(service.status(studentId ? { studentId } : { uid }))
      .then((value) => { if (alive) setState({ key, data: value, error: '' }); })
      .catch((err) => { if (alive) setState({ key, data: null, error: err.message || 'Tingimuste andmeid ei saanud laadida.' }); });
    return () => { alive = false; };
  }, [service, studentId, uid, key]);
  const data = state.key === key ? state.data : null;
  const error = state.key === key ? state.error : '';

  const rows = data?.rows || [];
  // inside the parent card (its own h2 is the parent's name) the heading is one level lower
  const Heading = uid && !studentId ? 'h3' : 'h2';
  return (
    <Card className="terms-card">
      <div className="terms-card__head"><Heading>Kasutustingimused</Heading><Badge>kehtiv versioon {data?.current || CURRENT_TERMS_VERSION}</Badge></div>
      <p className="terms-card__sub">Milline tingimuste versioon on {studentId ? 'kaardiga seotud kontodel' : 'sellel kontol'} kinnitatud ja millal.</p>
      {error ? <p className="form-error" role="alert">{error}</p> : !data ? <LoadingState inline label="Laen…" /> : !rows.length
        ? <p className="form-hint">Kaardiga pole seotud ühtegi kontot — tingimustega nõustumist pole kirjas.</p>
        : <ul className="terms-card__list">
          {rows.map((row) => {
            const missing = row.version && !row.current ? missingSince(row.version) : [];
            return <li key={row.uid} className="terms-card__row">
              <div className="terms-card__who"><strong>{[ROLE[row.role], row.name].filter(Boolean).join(' · ') || 'Konto'}</strong>{row.email ? <small>{row.email}</small> : null}</div>
              <div>{!row.version ? <Badge tone="warning">nõustumine puudub</Badge> : row.current ? <Badge tone="info">kehtiv versioon</Badge> : <span className="terms-card__old">vana versioon</span>}</div>
              {row.history.length ? <ul className="terms-card__hist">
                {row.history.map((item, index) => <li key={`${item.version}-${item.source}-${index}`}>
                  <span className="terms-card__when">{when(item.at)}</span>
                  <span>{item.label}{item.announcementTitle ? ` „${item.announcementTitle}”` : ''} · <code>{item.version}</code>{item.derived ? ' (tuletatud kuupäevast)' : ''}{EMAIL[item.email] ? ` · ${EMAIL[item.email]}` : ''}</span>
                </li>)}
              </ul> : null}
              {missing.length ? <p className="terms-card__warn">Konto kinnitas versiooni <code>{row.version}</code>. Hiljem lisatut see konto veel kinnitanud ei ole: {missing.join('; ')}.</p> : null}
            </li>;
          })}
        </ul>}
      <p className="form-hint">Kehtiv tekst: <a href={TERMS_URL} target="_blank" rel="noreferrer">epkoolitus.ee/tingimused</a>. Iga versiooni tekst on hoiul (functions/terms-versions.json).</p>
    </Card>
  );
}
