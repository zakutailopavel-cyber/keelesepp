// One search over every picture source, in the order the owner asked for (2026-12-04): pictures the school already
// chose for this word, colour icons, open photos (Openverse + Wikimedia), then Pexels/Unsplash once the keys exist.
import { bankItems, interleave, searchCommons } from '../board/mediaSearch.js';
import { searchIcons, searchOpenverseSafe, searchStock } from './sources.js';

const settle = (promise) => promise.then((value) => ({ ok: true, value }), (error) => ({ ok: false, error }));
const none = { items: [], next: null };

/** The school bank pictures saved for this word: found by the Estonian words or by the English ones. */
export function bankMatches(assets, estonian, english) {
  if (!String(estonian || '').trim() && !String(english || '').trim()) return [];
  const seen = new Set();
  return [...bankItems(assets, estonian), ...(english ? bankItems(assets, english) : [])]
    .filter((item) => (seen.has(item.id) ? false : seen.add(item.id)));
}

/**
 * The open sources for one page. `cursor` null = the first page (icons included); else { openverse, commons, stock }.
 * `kind`: '' all, 'photograph', 'illustration' (Wikimedia and the photo stock have no drawings filter: only for photos).
 */
export async function webPage(english, cursor, { kind = '', fetcher = globalThis.fetch, stock = {} } = {}) {
  const first = !cursor;
  const wantPhotos = kind !== 'illustration';
  const [icons, open, commons, stockPage] = await Promise.all([
    first && kind !== 'photograph' ? settle(searchIcons(english, { fetcher })) : Promise.resolve({ ok: true, value: [] }),
    first || cursor.openverse ? settle(searchOpenverseSafe(english, cursor?.openverse || 1, { kind, fetcher })) : Promise.resolve({ ok: true, value: none }),
    wantPhotos && (first || cursor.commons != null) ? settle(searchCommons(english, cursor?.commons || 0, fetcher)) : Promise.resolve({ ok: true, value: none }),
    wantPhotos && (first || cursor.stock) ? settle(searchStock(english, cursor?.stock || 1, { fetcher, ...stock })) : Promise.resolve({ ok: true, value: none }),
  ]);
  const value = (result, empty) => (result.ok ? result.value : empty);
  const errors = [icons, open, commons, stockPage].filter((result) => !result.ok).map((result) => result.error?.message || 'Otsing ebaõnnestus.');
  const a = value(open, none);
  const b = value(commons, none);
  const s = value(stockPage, none);
  const next = {
    ...(a.next ? { openverse: a.next } : {}),
    ...(b.next != null ? { commons: b.next } : {}),
    ...(s.next ? { stock: s.next } : {}),
  };
  return {
    icons: value(icons, []).slice(0, 6),
    photos: [...s.items, ...interleave(a.items, b.items)],
    next: Object.keys(next).length ? next : null,
    errors,
    allFailed: errors.length > 0 && !value(icons, []).length && !s.items.length && !a.items.length && !b.items.length,
  };
}
