// Hooks around Liis (docs/RAAGI_APP.md „Elav Liis”): reduced motion, her voice on/off, a short reaction, hello.
import { useEffect, useRef, useState } from 'react';
import { isSpeaking, onLiisSignal } from '../media.js';
import { REACTION_MS, reactionFor } from './liisState.js';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(() => Boolean(globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches));
  useEffect(() => {
    const mq = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return undefined;
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

// her voice on/off from the media bus (the screens need not pass it)
export function useLiisSpeaking() {
  const [speaking, setSpeaking] = useState(isSpeaking);
  useEffect(() => onLiisSignal((m) => { if ('speaking' in m) setSpeaking(m.speaking); }), []);
  return speaking;
}

// true for the first moments on a screen: she waves hello once (skipped with reduced motion by liisView)
export function useHello(ms = 2800) {
  const [hello, setHello] = useState(true);
  useEffect(() => { const t = globalThis.setTimeout(() => setHello(false), ms); return () => globalThis.clearTimeout(t); }, [ms]);
  return hello;
}

// a verdict → her short reaction (✓ + smile + nod, or the friendly „hmm”), gone after REACTION_MS
export function useLiisReaction() {
  const [reaction, setReaction] = useState(null);
  const timer = useRef(0);
  useEffect(() => () => globalThis.clearTimeout(timer.current), []);
  const react = (verdict) => {
    const r = reactionFor(verdict);
    globalThis.clearTimeout(timer.current);
    setReaction(r);
    if (r) timer.current = globalThis.setTimeout(() => setReaction(null), REACTION_MS);
    return r;
  };
  return [reaction, react];
}
