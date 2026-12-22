import { ArrowLeftRight, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, LoadingState, Modal } from '../../components/ui/index.js';
import { accountApprovalsService } from '../../services/firebase/accountApprovals.js';
import { matchesParentSearch, parentFacts, parentKeepScore, parentLabel } from './parentDuplicates.js';
import './parentMerge.css';

const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';
// „Maria Tamme kaardile”: the Estonian genitive is not guessed — the full name stays as it is
const cardOf = (summary) => summary?.displayName || summary?.email || 'alles jääva';
const plural = (count, one, many) => `${count} ${count === 1 ? one : many}`;
const newOperationId = (sourceId) => `parent-merge-${String(sourceId).replace(/[^A-Za-z0-9_-]/g, '').slice(0, 60)}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

const words = (value) => String(value || '').toLocaleLowerCase('et').split(/[^\p{L}]+/u).filter((word) => word.length > 2);
const phone8 = (value) => String(value || '').replace(/\D/g, '').slice(-8);
function looksAlike(a = {}, b = {}) {
  if (!a) return false;
  if (a.email && String(a.email).toLowerCase() === String(b.email || '').toLowerCase()) return true;
  if (phone8(a.phone).length === 8 && phone8(a.phone) === phone8(b.phone)) return true;
  const own = words(a.displayName);
  return own.some((word) => words(b.displayName).includes(word));
}

function summaryLine(summary, row) {
  if (!summary) return row ? parentFacts(row) : '';
  const kids = summary.childCount || 0;
  return [summary.email || 'e-posti pole', summary.hasLogin ? 'sisselogimiskonto' : 'kontot pole', kids ? plural(kids, 'laps', 'last') : '0 last'].join(' · ');
}

/**
 * „Ühenda lapsevanema kaardid” (owner 2026-12-22, mockup printimiseks/vanemate-duplikaadid): two cards of one parent
 * become one. The administrator chooses the other card (or gets it from the duplicates queue), which card stays, sees
 * what moves and what stays (server preview, functions/parent-merge.js) and confirms with the check mark. Nothing is
 * deleted: the other card is archived with a link to the kept card and the merge can be reversed („Arhiiv”).
 */
export default function ParentMergeDialog({ open, rows = [], parentId, otherId: initialOther = '', keepId: initialKeep = '', service = accountApprovalsService, onClose, onMerged }) {
  const [otherId, setOtherId] = useState(initialOther);
  // '' = the default below; set when the administrator picks which card stays
  const [keepChoice, setKeepChoice] = useState(initialKeep);
  const [query, setQuery] = useState('');
  // the server preview of one pair: { key, preview, error }; busy while the shown pair has no answer yet
  const [answer, setAnswer] = useState({ key: '', preview: null, error: '' });
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState('');
  const [checked, setChecked] = useState(false);
  const operation = useRef('');

  const byId = useMemo(() => new Map(rows.map((row) => [row.parent.id, row])), [rows]);
  const self = byId.get(parentId);
  const other = byId.get(otherId);

  // the default: the stronger card stays (children, e-mail, a real name)
  const keepId = !otherId ? '' : [parentId, otherId].includes(keepChoice) ? keepChoice
    : (self && other && parentKeepScore(other) > parentKeepScore(self) ? otherId : parentId);
  const sourceId = keepId === parentId ? otherId : parentId;
  const pairKey = otherId ? `${keepId}>${sourceId}` : '';

  useEffect(() => {
    if (!open || !pairKey) return undefined;
    let alive = true;
    service.mergeParentCards({ keepId, sourceId })
      .then((result) => { if (alive) setAnswer({ key: pairKey, preview: result, error: '' }); })
      .catch((e) => { if (alive) setAnswer({ key: pairKey, preview: null, error: e.message || 'Eelvaadet ei saanud.' }); });
    return () => { alive = false; };
  }, [open, pairKey, keepId, sourceId, service]);

  const current = answer.key === pairKey;
  const preview = current ? answer.preview : null;
  const loading = Boolean(pairKey) && !current;
  const busy = loading || applying;
  const error = applyError || (current ? answer.error : '');
  const choosePair = (id) => { setOtherId(id); setKeepChoice(''); setChecked(false); setApplyError(''); operation.current = ''; };
  const chooseKeep = (id) => { setKeepChoice(id); setChecked(false); setApplyError(''); operation.current = ''; };

  // without a search: only the cards that look alike (a name word, the e-mail or the phone); a search finds any card
  const candidates = rows
    .filter((row) => row.parent.id !== parentId && row.parent.active !== false && !row.parent.mergedIntoParentId)
    .filter((row) => (query ? matchesParentSearch(row, query) : looksAlike(self?.parent, row.parent)))
    .slice(0, 12);

  const merge = async () => {
    setApplying(true); setApplyError('');
    operation.current = operation.current || newOperationId(sourceId);
    try {
      const result = await service.mergeParentCards({ keepId, sourceId, apply: true, confirmed: true, operationId: operation.current });
      onMerged?.({ ...result, keepId, sourceId });
    } catch (e) { setApplyError(e.message || 'Ühendamine ebaõnnestus.'); } finally { setApplying(false); }
  };

  const keepRow = byId.get(keepId);
  const sourceRow = byId.get(sourceId);
  const keepSummary = preview?.keep;
  const sourceSummary = preview?.source;
  const keepName = cardOf(keepSummary || keepRow?.parent);
  const sourceName = (sourceSummary?.displayName || sourceRow?.parent.displayName || 'teine kaart');
  const cards = preview?.move?.cards || [];
  const invoices = preview?.stays?.invoices;
  const childPairs = preview?.alsoFound?.childPairs || [];
  const named = preview?.alsoFound?.namedLikeParent || [];
  const swap = () => chooseKeep(sourceId);

  const choice = (id, row, summary) => {
    const keeps = id === keepId;
    return <label className={`parent-merge__card${keeps ? ' is-keep' : ''}`} key={id}>
      <input type="radio" name="parent-merge-keep" checked={keeps} onChange={() => chooseKeep(id)} />
      <span>
        <small>{keeps ? 'Jääb alles' : 'Arhiveeritakse'}</small>
        <strong>{summary?.displayName || (row ? parentLabel(row.parent) : id)}</strong>
        <em>{summaryLine(summary, row)}</em>
      </span>
    </label>;
  };

  return (
    <Modal open={open} title="Ühenda lapsevanema kaardid" className="modal--parent-merge" onClose={() => !busy && onClose()}
      footer={<><Button variant="secondary" disabled={busy} onClick={onClose}>Loobu</Button><Button disabled={!preview || !checked || busy} loading={applying} onClick={merge}>Ühenda kaardid</Button></>}>
      <div className="parent-merge">
        <p className="parent-merge__lead">Üks inimene = üks kaart. Enne salvestamist näed täpselt, mis muutub.</p>
        {!initialOther ? <div className="parent-merge__pick">
          <div className="search-field"><Search size={16} /><input aria-label="Otsi teist lapsevanema kaarti" placeholder="Otsi nime, e-posti, telefoni või lapse järgi" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
          <div className="parent-merge__results" role="radiogroup" aria-label="Teine kaart">
            {candidates.map((row) => <label key={row.parent.id} className={row.parent.id === otherId ? 'is-selected' : ''}>
              <input type="radio" name="parent-merge-other" checked={row.parent.id === otherId} onChange={() => choosePair(row.parent.id)} />
              <span><strong>{parentLabel(row.parent)}</strong><small>{parentFacts(row)}</small></span>
            </label>)}
            {!candidates.length ? <p className="form-hint">{query ? 'Sellist lapsevanema kaarti ei leitud.' : 'Otsi teist kaarti nime, e-posti või lapse järgi.'}</p> : null}
          </div>
        </div> : null}

        {otherId ? <div className="parent-merge__choice" role="radiogroup" aria-label="Kumb kaart jääb alles?">
          {/* the card that stays first, as in the mockup */}
          {choice(keepId, byId.get(keepId), keepSummary)}
          {choice(sourceId, byId.get(sourceId), sourceSummary)}
        </div> : null}

        {loading ? <LoadingState label="Kontrollin, mis liigub…" /> : null}
        {error ? <p className="action-error" role="alert">{error}</p> : null}

        {preview ? <>
          {preview.warnings?.includes('source_has_login') ? <div className="parent-merge__warn" role="note">
            <span><b>{sourceName}</b> logib sisse, <b>{keepName}</b> mitte. Tavaliselt jäetakse alles kaart, millega inimene sisse logib.</span>
            <Button variant="secondary" onClick={swap}><ArrowLeftRight size={15} /> Vaheta</Button>
          </div> : null}
          {preview.warnings?.includes('both_have_login') ? <p className="parent-merge__warn" role="note">Mõlemal kaardil on sisselogimiskonto. Arhiveeritava kaardi konto jääb alles, kuid ei näe enam ühtegi last.</p> : null}
          <div className="parent-merge__grid">
            <section>
              <h3>Liigub kaardile {keepName}</h3>
              <ul>
                {cards.map((card) => <li key={card.id}>Lapse seos: <b>{card.name || card.id}</b>{card.active ? '' : ' (arhiveeritud kaart)'}</li>)}
                {preview.move?.phone ? <li>Telefon {preview.move.phone} (alles jääval kaardil seda polnud)</li> : null}
                {preview.move?.notes ? <li>Märkmed ja teised kontaktid lisatakse märkmetesse</li> : null}
                {(preview.move?.childNames || []).length ? <li>Registreeringu laste nimed: {preview.move.childNames.join(', ')}</li> : null}
                {cards.some((card) => card.becomesMain) ? <li>Lapse kaardil lapsevanemaks saab {keepName}</li> : null}
                {!cards.length && !preview.move?.phone && !preview.move?.notes ? <li>Teisel kaardil pole lapsi ega kontakte, mida tõsta.</li> : null}
              </ul>
            </section>
            <section>
              <h3>Jääb nii, nagu on</h3>
              <ul>
                <li>Arved ja maksed: summad, numbrid ja olek ei muutu{invoices?.count ? <> {invoices.statuses.map((status) => <Badge key={status.label} tone="neutral">{plural(status.count, 'arve', 'arvet')} · {status.label}</Badge>)}</> : null}</li>
                {keepSummary?.hasLogin ? <li>{firstName(keepName)} sisselogimine ja parool</li> : null}
                {sourceSummary?.hasLogin ? <li>{sourceName} konto jääb alles (ei kustutata), kuid ei näe enam lapsi</li> : null}
                <li>Ajalugu ja logi — vana kaardi number jääb neisse alles</li>
              </ul>
            </section>
          </div>
          {childPairs.length || named.length ? <section className="parent-merge__found">
            <h3>Leitud ka</h3>
            {childPairs.map((pair) => <p key={`${pair.a.id}:${pair.b.id}`}><Badge tone="info">{pair.a.name} ja {pair.b.name} võivad olla üks laps</Badge> <Link to={`/students/${encodeURIComponent(pair.b.id)}?liida=${encodeURIComponent(pair.a.id)}`}>Liida lapse kaardid →</Link></p>)}
            {named.map((card) => <p key={card.id}><Badge tone="neutral">„{card.name}” on olemas ka õpilase kaardina{card.active ? '' : ' (arhiveeritud)'}</Badge> <Link to={`/students/${encodeURIComponent(card.id)}`}>Vaata kaarti →</Link></p>)}
          </section> : null}
          <p className="parent-merge__safe">Midagi ei kustutata. „{sourceName}” jääb arhiivi viitega kaardile {keepName}. Vea korral: <b>Lapsevanemad → Arhiiv → Võta ühendamine tagasi</b>.</p>
          <label className="parent-merge__confirm"><input type="checkbox" checked={checked} onChange={(event) => setChecked(event.target.checked)} /> <span>Kontrollisin: <b>{sourceName}</b> ja <b>{keepName}</b> on sama inimene.</span></label>
        </> : null}
      </div>
    </Modal>
  );
}
