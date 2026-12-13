import { Link2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Modal, Select } from '../../components/ui/index.js';
import { studentsService } from '../../services/firebase/students.js';
import { worksheetLinkService } from '../../services/firebase/worksheetLink.js';
import './worksheetLink.css';

export const LINK_DAYS = [1, 3, 7, 14];
const dayMonth = (ms) => new Date(ms).toLocaleDateString('et-EE', { day: 'numeric', month: 'numeric', year: 'numeric' });
const daysLabel = (days) => (days === 1 ? '1 päev' : `${days} päeva`);

async function copyText(text) {
  try { await globalThis.navigator.clipboard.writeText(text); return true; } catch { return false; }
}

const shareText = (note, url) => [String(note || '').trim(), url].filter(Boolean).join('\n');
export const whatsappUrl = (note, url) => `https://wa.me/?text=${encodeURIComponent(shareText(note, url))}`;
export const mailtoUrl = (title, note, url) => `mailto:?subject=${encodeURIComponent(`Tööleht: ${title}`)}&body=${encodeURIComponent(shareText(note, url))}`;

// „Saada link” in the worksheet constructor (functions/worksheet-link.js): the published sheet goes as a link to a child
// without a login — by default to no card (the child writes a name; one link may go to a whole group), or to one of the
// teacher's cards (then it is that card's homework too). The sheet's earlier links are listed with their hand-ins.
export default function WorksheetLinkDialog({ open, onClose, sheet, user, service = worksheetLinkService, students = studentsService }) {
  const isAdmin = Boolean(user?.roles?.includes?.('admin'));
  const [cards, setCards] = useState([]);
  const [links, setLinks] = useState([]);
  const [studentId, setStudentId] = useState('');
  const [days, setDays] = useState('7');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !user?.uid) return undefined;
    let alive = true;
    Promise.resolve(students.list({ status: 'active', pageSize: 500, exhaustive: true, ...(isAdmin ? {} : { scopeTeacherUid: user.uid }) }))
      .then((result) => { if (alive) setCards([...(result?.items || [])].sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'et'))); })
      .catch(() => { if (alive) setCards([]); });
    Promise.resolve(service.list({ sheetKey: sheet.sheetKey }))
      .then((result) => { if (alive) setLinks(result?.links || []); })
      .catch(() => { if (alive) setLinks([]); });
    return () => { alive = false; };
  }, [open, user?.uid, isAdmin, students, service, sheet.sheetKey]);

  if (!open) return null;

  const make = async () => {
    setBusy(true); setError('');
    try {
      const result = await service.create({ ...sheet, studentId, days: Number(days), note: note.trim() });
      setCreated(result);
      setCopied(false);
      setLinks((current) => [{ id: result.id, url: result.url, title: result.title, studentName: cards.find((card) => card.id === studentId)?.name || '', expiresAt: result.expiresAt, state: 'active', attemptCount: 0, submittedCount: 0 }, ...current]);
    } catch (failure) { setError(failure.message || 'Linki ei saanud luua.'); }
    finally { setBusy(false); }
  };

  const copy = async () => {
    const ok = await copyText(created.url);
    if (!ok) globalThis.prompt?.('Kopeeri link:', created.url);
    setCopied(ok);
  };

  const footer = created
    ? <><Button variant="secondary" onClick={() => { setCreated(null); setNote(''); }}>Uus link</Button><Button onClick={onClose}>Valmis</Button></>
    : <><Button variant="secondary" onClick={onClose}>Loobu</Button><Button loading={busy} onClick={make}><Link2 size={16} /> Loo link</Button></>;

  return (
    <Modal open title="Link töölehele" onClose={onClose} footer={footer}>
      <div className="worksheet-link-dialog">
        {created ? (
          <>
            <div className="worksheet-link-row">
              <input className="worksheet-link-url" readOnly value={created.url} aria-label="Link" onFocus={(event) => event.target.select()} />
            </div>
            <div className="worksheet-link-row">
              <Button variant="secondary" onClick={copy}>{copied ? 'Kopeeritud' : 'Kopeeri'}</Button>
              <a className="button button--secondary" href={whatsappUrl(note, created.url)} target="_blank" rel="noreferrer">WhatsApp</a>
              <a className="button button--secondary" href={mailtoUrl(created.title || sheet.title, note, created.url)}>E-kiri</a>
            </div>
            <p className="worksheet-link-note">Kehtib kuni {dayMonth(created.expiresAt)}.</p>
          </>
        ) : (
          <>
            <Select label="Õpilane" value={studentId} onChange={(event) => setStudentId(event.target.value)}>
              <option value="">Ilma kaardita (laps kirjutab oma nime)</option>
              {cards.map((card) => <option key={card.id} value={card.id}>{card.name || 'Õpilane'}</option>)}
            </Select>
            <Select label="Kehtib kuni" value={days} onChange={(event) => setDays(event.target.value)}>
              {LINK_DAYS.map((value) => <option key={value} value={String(value)}>{daysLabel(value)}</option>)}
            </Select>
            <label className="textarea-field"><span>Märkus õpilasele</span><textarea rows="2" maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Näiteks: tee see enne järgmist tundi" /></label>
          </>
        )}
        <ul className="worksheet-link-hints">
          <li>Laps avab lingi ilma kontota{studentId ? '' : ' ja kirjutab ainult oma nime'}; ühe lingi võib saata ka tervele grupile.</li>
          <li>{studentId ? 'Vastused salvestuvad kaardile nagu tavaline kodutöö.' : 'Vastused salvestuvad ja on näha nupust „Vaata vastuseid”.'}</li>
          <li>Kui laps vastused esitab, saad teavituse.</li>
          <li>Pärast tähtaega link enam ei tööta.</li>
        </ul>
        {error ? <p className="worksheet-link-error" role="alert">{error}</p> : null}
        {links.length ? (
          <section aria-label="Selle lehe lingid">
            <strong>Selle lehe lingid</strong>
            <ul className="worksheet-link-list">
              {links.map((link) => (
                <li key={link.id}>
                  <span>{link.studentName || 'Ilma kaardita'}<small> · {link.state === 'active' ? `kehtib kuni ${dayMonth(link.expiresAt)}` : link.state === 'expired' ? 'aegunud' : 'tühistatud'} · avatud {link.attemptCount} · esitatud {link.submittedCount}</small></span>
                  <Link className="button button--secondary" to={`/library/lingid/${link.id}`} onClick={onClose}>Vaata vastuseid</Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </Modal>
  );
}
