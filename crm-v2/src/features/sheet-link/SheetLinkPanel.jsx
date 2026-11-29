import { Link2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/ui/index.js';
import { sheetLinkService } from '../../services/firebase/sheetLink.js';
import './guestSheet.css';

const LINK_PHASES = ['discover', 'practice', 'transfer'];
const dayMonth = (ms) => new Date(ms).toLocaleDateString('et-EE', { day: 'numeric', month: 'numeric', year: 'numeric' });

async function copyText(text) {
  try { await globalThis.navigator.clipboard.writeText(text); return true; } catch { return false; }
}

// „Link õpilasele” in the Õppevara lesson preview (functions/sheet-link.js, docs/SHEET_LINK.md): pick a published
// sheet, the server makes (or shows again) the lesson's one link for it, the link is copied. Whoever opens it fills
// the sheet without a login. „Tühista” ends the link at once.
export default function SheetLinkPanel({ lessonId, phases = [], service = sheetLinkService }) {
  const published = phases.filter((phase) => !phase.extra && LINK_PHASES.includes(phase.id) && phase.state === 'published');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState('');
  const [link, setLink] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');
  if (!lessonId || !published.length) return null;

  const make = async (phase) => {
    setBusy(phase.id); setError('');
    try {
      const result = await service.create({ lessonId, phase: phase.id });
      setLink({ ...result, label: result.phaseLabel || phase.label });
      setCopied(await copyText(result.url));
    } catch (failure) { setError(failure.message || 'Linki ei saanud teha.'); }
    finally { setBusy(''); }
  };

  const cancel = async () => {
    setBusy('cancel'); setError('');
    try { await service.cancel({ lessonId, phase: link.phase }); setLink(null); setOpen(false); setCopied(false); }
    catch (failure) { setError(failure.message || 'Linki ei saanud tühistada.'); }
    finally { setBusy(''); }
  };

  return (
    <section className="sheet-link-panel" aria-label="Link õpilasele">
      {!link ? (
        <div className="sheet-link-panel__row">
          <Button variant="secondary" onClick={() => setOpen((value) => !value)} aria-expanded={open}><Link2 size={16} /> Link õpilasele</Button>
          {open ? <>
            <span>Vali leht:</span>
            {published.map((phase) => <Button key={phase.id} variant="secondary" loading={busy === phase.id} disabled={Boolean(busy)} onClick={() => make(phase)}>{phase.label}</Button>)}
          </> : null}
        </div>
      ) : (
        <>
          <div className="sheet-link-panel__row">
            <strong>{link.label}</strong>
            <input className="sheet-link-panel__url" readOnly value={link.url} aria-label="Link" onFocus={(event) => event.target.select()} />
            {!copied ? <Button variant="secondary" onClick={async () => setCopied(await copyText(link.url))}>Kopeeri</Button> : null}
            <Button variant="secondary" loading={busy === 'cancel'} onClick={cancel}>Tühista</Button>
            <Button variant="secondary" onClick={() => { setLink(null); setCopied(false); }}>Teine leht</Button>
          </div>
          <p className="sheet-link-panel__note">{copied ? 'Kopeeritud. ' : ''}{link.reused ? `Kehtib kuni ${dayMonth(link.expiresAt)}` : 'Kehtib 30 päeva'}{link.workCount ? ` · töid: ${link.workCount}` : ''}</p>
        </>
      )}
      {error ? <p className="sheet-link-panel__error" role="alert">{error}</p> : null}
    </section>
  );
}
