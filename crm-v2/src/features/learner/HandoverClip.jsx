import { useEffect, useRef, useState } from 'react';
import { handoverClipService } from '../../services/firebase/handoverClip.js';

export const CLIP_BUTTON = '▶ Kuula viimast katset (20 s)';
export const NO_CLIP = 'Salvestust pole';

const dm = (date) => (/^\d{4}-\d{2}-\d{2}$/.test(date || '') ? `${date.slice(8, 10)}.${date.slice(5, 7)}` : '');

// „▶ Kuula viimast katset (20 s)” (owner 2026-12-18, docs/HANDOVER_CARD.md „Heli asendajale”): the learner's last ~20 s
// of speech in their newest recorded lesson, learner's voice only. Loaded on the tap, never before; the server checks
// the card each time. No clip (none cut, or the 60-day deletion) → „Salvestust pole”.
export default function HandoverClip({ cardId, service = handoverClipService }) {
  const [state, setState] = useState({ step: 'idle' });
  const urlRef = useRef('');
  useEffect(() => () => { service?.release?.(urlRef.current); urlRef.current = ''; }, [service]);
  if (!cardId || !service) return null;
  const load = async () => {
    setState({ step: 'loading' });
    try {
      const clip = await service.fetch(cardId);
      if (!clip || clip.none || !clip.url) { setState({ step: 'none' }); return; }
      service.release?.(urlRef.current);
      urlRef.current = clip.url;
      setState({ step: 'ready', url: clip.url, date: clip.date || '' });
    } catch (error) {
      setState({ step: 'error', message: error?.message || 'Heli ei saanud avada.' });
    }
  };
  if (state.step === 'ready') {
    return <div className="hc-clip">
      <audio controls autoPlay preload="auto" src={state.url} aria-label="Õpilase viimane katse" />
      <span className="hc-sub">{dm(state.date) ? `Tund ${dm(state.date)} · ` : ''}ainult õpilase hääl, viimased ~20 s</span>
    </div>;
  }
  return <div className="hc-clip">
    <button type="button" className="hc-btn" disabled={state.step === 'loading'} onClick={load}>{state.step === 'loading' ? 'Laen…' : CLIP_BUTTON}</button>
    {state.step === 'none' ? <span className="hc-sub" role="status">{NO_CLIP}</span> : null}
    {state.step === 'error' ? <span className="hc-error" role="alert">{state.message}</span> : null}
  </div>;
}
