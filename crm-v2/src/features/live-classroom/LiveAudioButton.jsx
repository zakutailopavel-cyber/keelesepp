import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import './liveLayers.css';

/**
 * ▶ the learner's own short file of a live line (2026-12-20): what was really said next to what the machine heard. The
 * URL is asked only on the first press (`audioUrl(line)` from useLiveLines); playback starts where the speech starts
 * in the file (`audioOffsetMs`). Teacher only, like the cards it sits in.
 */
export default function LiveAudioButton({ line, audioUrl, className = 'lr-live__play' }) {
  const [state, setState] = useState('idle'); // idle | loading | playing | error
  const audio = useRef(null);
  useEffect(() => () => { audio.current?.pause(); }, []);
  if (!line?.audio || typeof audioUrl !== 'function') return null;
  const toggle = async () => {
    if (state === 'playing') { audio.current?.pause(); setState('idle'); return; }
    if (state === 'loading') return;
    try {
      if (!audio.current) {
        setState('loading');
        const url = await audioUrl(line);
        const player = new globalThis.Audio(url);
        player.addEventListener('ended', () => setState('idle'));
        player.addEventListener('pause', () => setState((current) => (current === 'playing' ? 'idle' : current)));
        audio.current = player;
      }
      const player = audio.current;
      player.currentTime = (line.audioOffsetMs || 0) / 1000;
      await player.play();
      setState('playing');
    } catch {
      setState('error');
    }
  };
  const label = state === 'error' ? 'Heli ei saa mängida' : state === 'playing' ? 'Peata õpilase heli' : 'Kuula õpilase heli';
  return <button type="button" className={`${className}${state === 'error' ? ' is-error' : ''}`} aria-label={label} title={label} aria-pressed={state === 'playing'} disabled={state === 'loading'} onClick={toggle}>
    {state === 'playing' ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
  </button>;
}
