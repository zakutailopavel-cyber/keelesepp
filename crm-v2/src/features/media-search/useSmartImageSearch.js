/* global fetch */
// The state of one smart picture search (sheet builder and live board share it): the Estonian words, the English sent
// out (shown, editable), the kind (all / photos / drawings), results split into „fits” and „Vähem sobivad” by the
// in-browser model, „Ei sobi” hiding, paging.
import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaBankService } from '../../services/firebase/mediaBank.js';
import { cleanResults, hideResult, readHidden } from './results.js';
import { createClipScorer, rankItems, rankable } from './rank.js';
import { CLIP_DISTRACTORS, clipPrompt, toEnglish } from './searchQuery.js';
import { bankMatches, webPage } from './smartSearch.js';

// the school bank is read at most once per 5 minutes (a few thousand small documents)
let bankCache = { at: 0, assets: null, service: null };
export async function loadBank(service) {
  if (!service?.list) return [];
  if (bankCache.assets && bankCache.service === service && Date.now() - bankCache.at < 5 * 60 * 1000) return bankCache.assets;
  const assets = await service.list();
  bankCache = { at: Date.now(), assets, service };
  return assets;
}

const EMPTY = { estonian: '', english: '', via: '', good: [], weak: [], next: null, ranked: false };
const asEnglish = async (translate, text, fetcher) => {
  if (translate) { const out = await translate(text); return typeof out === 'string' ? { english: out, via: 'translator' } : out; }
  return toEnglish(text, { fetcher });
};

/**
 * @param {{ initial?: string, autoRun?: boolean, fetcher?: Function, translate?: Function, bank?: { list: Function },
 *   scorer?: object|null, stock?: object }} options — `scorer` null turns the ranking off; default: the page's CLIP worker
 */
export function useSmartImageSearch({ initial = '', autoRun = false, fetcher = fetch, translate = null, bank = mediaBankService, scorer, stock } = {}) {
  const [query, setQuery] = useState(initial);
  const [english, setEnglish] = useState('');
  const [kind, setKindState] = useState('');
  const [state, setState] = useState(EMPTY);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [rank, setRank] = useState({ phase: 'idle', loaded: 0, total: 0, loadMs: null, rankMs: null });
  const hidden = useRef(readHidden());
  const seen = useRef(new Set());
  const request = useRef(0);
  const clip = useRef(scorer === undefined ? undefined : scorer);
  const getScorer = () => {
    if (clip.current === undefined) clip.current = createClipScorer();
    return clip.current;
  };

  // the context word changes (another row, another block): a fresh prefill unless the teacher typed their own words
  const touched = useRef(false);
  useEffect(() => { if (!touched.current) setQuery(initial); }, [initial]);

  const scoreAndSplit = useCallback(async (id, english_, items, previous) => {
    const model = getScorer();
    const candidates = items.filter(rankable);
    if (!model || !candidates.length) return null;
    const unsubscribe = model.subscribe?.((event) => {
      if (event.type === 'progress') setRank((current) => ({ ...current, phase: 'loading', loaded: event.loaded, total: event.total }));
      if (event.type === 'ready') setRank((current) => ({ ...current, phase: 'ranking', loadMs: event.ms }));
    });
    setRank((current) => ({ ...current, phase: model.ready ? 'ranking' : 'loading' }));
    try {
      const result = await model.score([clipPrompt(english_), ...CLIP_DISTRACTORS], candidates.map((item) => ({ id: item.id, url: item.thumb })));
      if (id !== request.current) return null;
      if (!result) { setRank((current) => ({ ...current, phase: 'failed' })); return null; }
      setRank((current) => ({ ...current, phase: 'done', loadMs: current.loadMs ?? model.loadMs ?? null, rankMs: result.ms }));
      const split = rankItems(items, result.scores);
      return previous ? { good: [...previous.good, ...split.good], weak: [...previous.weak, ...split.weak] } : split;
    } finally {
      unsubscribe?.();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /** Search: the Estonian words (translated) or, when the teacher fixed it, the English as given. */
  const run = useCallback(async ({ text = query, englishOverride = '', kindOverride = kind } = {}) => {
    const words = String(text || '').trim();
    if (!words && !englishOverride.trim()) { setState(EMPTY); return; }
    const id = ++request.current;
    setBusy('search'); setError('');
    seen.current = new Set();
    try {
      const translated = englishOverride.trim() ? { english: englishOverride.trim().toLowerCase(), via: 'teacher' } : await asEnglish(translate, words, fetcher);
      if (id !== request.current) return;
      setEnglish(translated.english);
      const [assets, page] = await Promise.all([
        loadBank(bank).catch(() => []),
        webPage(translated.english, null, { kind: kindOverride, fetcher, stock }),
      ]);
      if (id !== request.current) return;
      const own = bankMatches(assets, words, translated.english).slice(0, 12);
      const items = cleanResults([...own, ...page.icons, ...page.photos], { hidden: hidden.current, seen: seen.current });
      setState({ estonian: words, english: translated.english, via: translated.via, good: items, weak: [], next: page.next, ranked: false });
      if (page.allFailed) setError(page.errors[0]);
      else if (!items.length) setError('Pilte ei leitud. Proovi teist sõna või paranda ingliskeelset otsingut.');
      setBusy('');
      const split = await scoreAndSplit(id, translated.english, items, null);
      if (split && id === request.current) setState((current) => ({ ...current, good: split.good, weak: split.weak, ranked: true }));
    } catch (searchError) {
      if (id === request.current) setError(searchError?.message || 'Otsing ebaõnnestus.');
    } finally {
      if (id === request.current) setBusy((current) => (current === 'search' ? '' : current));
    }
  }, [bank, fetcher, kind, query, scoreAndSplit, stock, translate]);

  const more = useCallback(async () => {
    if (busy || !state.next) return;
    const id = request.current;
    setBusy('more');
    try {
      const page = await webPage(state.english, state.next, { kind, fetcher, stock });
      if (id !== request.current) return;
      const items = cleanResults(page.photos, { hidden: hidden.current, seen: seen.current });
      const before = { good: state.good, weak: state.weak };
      setState((current) => ({ ...current, good: [...current.good, ...items], next: page.next }));
      setBusy('');
      if (state.ranked) {
        const split = await scoreAndSplit(id, state.english, items, before);
        if (split && id === request.current) setState((current) => ({ ...current, good: split.good, weak: split.weak }));
      }
    } catch (moreError) {
      setError(moreError?.message || 'Rohkem pilte ei saanud laadida.');
    } finally {
      setBusy((current) => (current === 'more' ? '' : current));
    }
  }, [busy, fetcher, kind, scoreAndSplit, state, stock]);

  const hide = useCallback((id) => {
    hidden.current = hideResult(id);
    setState((current) => ({ ...current, good: current.good.filter((item) => item.id !== id), weak: current.weak.filter((item) => item.id !== id) }));
  }, []);

  const setKind = useCallback((next) => {
    setKindState(next);
    if (state.estonian || state.english) run({ text: state.estonian, englishOverride: state.via === 'teacher' ? state.english : '', kindOverride: next });
  }, [run, state.english, state.estonian, state.via]);

  const autoRan = useRef(false);
  useEffect(() => {
    if (autoRun && !autoRan.current && String(initial).trim()) { autoRan.current = true; run({ text: initial }); }
  }, [autoRun, initial, run]);

  return {
    query, setQuery: (value) => { touched.current = true; setQuery(value); },
    english, setEnglish, kind, setKind, run, more, hide,
    estonian: state.estonian, via: state.via, good: state.good, weak: state.weak, ranked: state.ranked,
    hasMore: Boolean(state.next), busy, error, rank,
  };
}
