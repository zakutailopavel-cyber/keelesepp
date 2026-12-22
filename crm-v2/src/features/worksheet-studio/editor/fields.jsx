import { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { lazyComponent } from '../../../app/lazyComponent.js';
import { ASPECTS } from '../engine/schema.js';
import { ORIGINAL_ASPECT, aspectOfCrop, aspectRatioOf, editImage, findImageMargins, objectPosition } from '../engine/image.js';
import { useAssets } from '../engine/assets.jsx';
import ImageEdit from './ImageEdit.jsx';

// the smart picture search is its own chunk: block editors are also bundled with the sheet viewer
const ImageSearch = lazyComponent(() => import('./ImageSearch.jsx'));

// Small form controls for the block inspector. Values are plain strings/objects stored in block.data.

export function Field({ label, hint, children }) {
  return (
    <label className="ed-field">
      <span className="ed-label">{label}</span>
      {children}
      {hint && <span className="ed-hint">{hint}</span>}
    </label>
  );
}

export const Text = ({ label, value, onChange, hint, placeholder }) => (
  <Field label={label} hint={hint}>
    <input className="ed-input" value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
  </Field>
);

// One sentence that may be long (a statement, a wrong sentence, a sentence to translate): a field that grows with its
// text so the teacher sees the whole sentence (owner 2026-10-22: one-line fields cut the sentences off). Enter does not
// add a line — the sentence stays one line on the sheet.
export function SentenceInput({ value, onChange, placeholder, className = '', ariaLabel }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return (
    <textarea ref={ref} rows={1} className={`ed-input ed-sentence ${className}`} value={value ?? ''} placeholder={placeholder} aria-label={ariaLabel}
      onChange={(e) => onChange(e.target.value.replace(/\n/g, ' '))} onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }} />
  );
}

export const Sentence = ({ label, value, onChange, hint, placeholder }) => (
  <Field label={label} hint={hint}>
    <SentenceInput value={value} onChange={onChange} placeholder={placeholder} />
  </Field>
);

// a text area grows with its text up to ~420 px (then it scrolls), so an instruction or a short text is seen whole
export function Area({ label, value, onChange, hint, rows = 3, placeholder }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(420, el.scrollHeight + 2)}px`;
  }, [value]);
  return (
    <Field label={label} hint={hint}>
      <textarea ref={ref} className="ed-input" rows={rows} value={value ?? ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export const Num = ({ label, value, onChange, min = 1, max = 20 }) => (
  <Field label={label}>
    <input className="ed-input" type="number" min={min} max={max} value={value ?? min} onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || min)))} />
  </Field>
);

export const Select = ({ label, value, onChange, options }) => (
  <Field label={label}>
    <select className="ed-input" value={value} onChange={(e) => onChange(e.target.value)}>
      {options.map(([v, l]) => (
        <option key={v} value={v}>{l}</option>
      ))}
    </select>
  </Field>
);

// Photo picker with focal point: click on the preview to choose which part stays visible in the slot.
// `word`: the row's word or caption — with it (and a host that allows searching) „Otsi” finds a fitting picture.
export function ImagePick({ label = 'Foto', value, onChange, aspect = '4:3', onAspect, allowAspect = true, word }) {
  const input = useRef(null);
  const assets = useAssets();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [editing, setEditing] = useState(false);
  const [searching, setSearching] = useState(false);
  const canSearch = word !== undefined && Boolean(assets.imageSearch);
  // white / one-colour bands in the picture file itself (owner 2026-12-22): the button shows only when they are found
  const src = value?.src || '';
  const [found, setFound] = useState({ src: '', bands: null });
  const bands = found.src === src ? found.bands : null;
  useEffect(() => {
    let alive = true;
    if (src) findImageMargins(src).then((result) => { if (alive) setFound({ src, bands: result }); });
    return () => { alive = false; };
  }, [src]);
  // a trimmed copy is a new upload (the old file stays); one change = one undo step; `trim` = the part that stayed
  const trimBands = async () => {
    if (!bands) return;
    setBusy(true);
    setErr('');
    try {
      const file = await editImage(src, { crop: bands.rect }, 'aareta');
      const img = await assets.image(file);
      if (!img?.src) throw new Error('Pilti ei saanud üles laadida.');
      onChange({ ...img, focus: { x: 50, y: 50 } }, { trim: bands.rect });
    } catch (e) {
      setErr(e?.message || 'Ääri ei saanud eemaldada.');
    } finally {
      setBusy(false);
    }
  };
  const pickFound = async ({ file, img, credit, tags = [], item }) => {
    const uploaded = img || await assets.image(file, { caption: credit.caption, credit: credit.credit, source: item?.source || 'search', words: tags });
    onChange({ focus: { x: 50, y: 50 }, ...uploaded });
    setSearching(false);
  };
  // a cut / turned picture is a new upload; a free cut makes the slot take the picture's own shape
  const applyEdit = async (file, ratioKey) => {
    const img = await assets.image(file);
    onChange({ ...img, focus: { x: 50, y: 50 } });
    if (onAspect && allowAspect) onAspect(aspectOfCrop(ratioKey));
    setEditing(false);
  };
  const pick = async (file) => {
    if (!file) return;
    setBusy(true);
    setErr('');
    try {
      onChange({ focus: { x: 50, y: 50 }, ...(await assets.image(file)) });
    } catch (e) {
      setErr(e?.message || 'Foto üleslaadimine ebaõnnestus.');
    } finally {
      setBusy(false);
    }
  };
  const setFocus = (e) => {
    if (!value?.src) return;
    const r = e.currentTarget.getBoundingClientRect();
    onChange({ ...value, focus: { x: Math.round(((e.clientX - r.left) / r.width) * 100), y: Math.round(((e.clientY - r.top) / r.height) * 100) } });
  };
  return (
    <div className="ed-field">
      <span className="ed-label">{label}</span>
      <div className="ed-img" onClick={setFocus} title={value?.src ? 'Klõpsa, et valida fookus' : ''}>
        {value?.src ? (
          <>
            <img src={value.src} alt="" style={{ objectPosition: objectPosition(value), aspectRatio: String(aspectRatioOf(aspect, value)) }} />
            <span className="ed-focus" style={{ left: `${value.focus?.x ?? 50}%`, top: `${value.focus?.y ?? 50}%` }} />
          </>
        ) : (
          <span className="ed-img-empty">Foto puudub</span>
        )}
      </div>
      <div className="ed-row">
        <button type="button" className="ed-btn" disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Laadin…' : value?.src ? 'Vaheta foto' : 'Lisa foto'}</button>
        {canSearch ? <button type="button" className="ed-btn ghost" aria-expanded={searching} onClick={() => setSearching(!searching)}>Otsi pilti</button> : null}
        {value?.src && <button type="button" className="ed-btn ghost" aria-expanded={editing} onClick={() => setEditing(!editing)}>Lõika / pööra</button>}
        {value?.src && bands ? <button type="button" className="ed-btn ghost" disabled={busy} onClick={trimBands} title="Pildifailil on ümber tühjad valged (või ühevärvilised) ribad. Tehakse uus koopia ilma nendeta.">Eemalda valged ääred</button> : null}
        {value?.src && <button type="button" className="ed-btn ghost" onClick={() => onChange(null)}>Eemalda</button>}
        {allowAspect && onAspect && (
          <select className="ed-input small" value={aspect} onChange={(e) => onAspect(e.target.value)} aria-label="Kuvasuhe">
            {Object.keys(ASPECTS).map((a) => <option key={a} value={a}>{a}</option>)}
            <option value={ORIGINAL_ASPECT}>Originaal</option>
          </select>
        )}
      </div>
      {searching ? (
        <Suspense fallback={<span className="ed-hint">Laen otsingut…</span>}>
          <ImageSearch compact autoRun context={{ word, topic: assets.imageSearch.topic }} bank={assets.imageSearch.bank} onPick={pickFound} />
        </Suspense>
      ) : null}
      {editing && value?.src ? <ImageEdit src={value.src} onApply={applyEdit} onCancel={() => setEditing(false)} /> : null}
      {value?.src && <span className="ed-hint">Klõpsa pildil, et valida, milline osa jääb nähtavaks.</span>}
      {err && <span className="ed-hint ed-err">{err}</span>}
      <input ref={input} type="file" accept="image/*" aria-label="Pildifail" hidden onChange={(e) => { pick(e.target.files?.[0]); e.target.value = ''; }} />
    </div>
  );
}

// Editable list of rows (each row = object). `render(row, set)` draws the row editor.
export function Rows({ label, rows, onChange, make, render, max = 20, addLabel = 'Lisa rida' }) {
  const set = (i, patch) => onChange(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const del = (i) => onChange(rows.filter((_, j) => j !== i));
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= rows.length) return;
    const next = [...rows];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="ed-field">
      <span className="ed-label">{label}</span>
      <div className="ed-rows">
        {rows.map((row, i) => (
          <div className="ed-rowitem" key={i}>
            <span className="ed-rownum">{i + 1}</span>
            <div className="ed-rowbody">{render(row, (patch) => set(i, patch), i)}</div>
            <div className="ed-rowtools">
              <button type="button" onClick={() => move(i, -1)} aria-label="Üles">↑</button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Alla">↓</button>
              <button type="button" onClick={() => del(i)} aria-label="Kustuta">×</button>
            </div>
          </div>
        ))}
      </div>
      {rows.length < max && <button type="button" className="ed-btn ghost" onClick={() => onChange([...rows, make()])}>+ {addLabel}</button>}
    </div>
  );
}
