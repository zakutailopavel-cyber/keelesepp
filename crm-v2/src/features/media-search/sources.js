/* global URLSearchParams */
// The picture sources of the one search used by the sheet builder and the live board (owner 2026-12-04). Each source
// returns `MediaItem`s (board/mediaSearch.js), so the grids, the drag and the upload do not care where a picture is from.
//  1. the school bank (pictures already picked for this word) — board/mediaSearch.js bankItems
//  2. colour icons — Iconify, sets whose licences allow use in a paid school (MIT, Apache 2.0, CC BY-SA with credit)
//  3. Openverse + Wikimedia Commons — only licences that allow commercial use (a paid course is commercial)
//  4. Pexels / Unsplash — through our own Cloud Function (the keys stay on the server); off until the owner's keys
//     are set (STOCK_ENABLED), see docs/IMAGE_SEARCH.md
import { getFirebaseClient } from '../../services/firebase/client.js';
import { OPENVERSE_API, OPENVERSE_LICENSES, PAGE_SIZE, creditLine, openverseItem } from '../board/mediaSearch.js';

// ── Openverse (licences that allow commercial use AND changes: CC0, PDM, BY, BY-SA) ──
export const OPENVERSE_KINDS = Object.freeze([['', 'Kõik'], ['photograph', 'Fotod'], ['illustration', 'Joonistused']]);
export function openverseUrl(words, page = 1, kind = '') {
  const params = new URLSearchParams({ q: words, page_size: String(PAGE_SIZE), page: String(page), mature: 'false', license_type: OPENVERSE_LICENSES });
  if (kind) params.set('category', kind);
  return `${OPENVERSE_API}?${params}`;
}
export async function searchOpenverseSafe(words, page = 1, { kind = '', fetcher = globalThis.fetch } = {}) {
  const response = await fetcher(openverseUrl(words, page, kind));
  if (!response?.ok) throw new Error(`Openverse vastas veaga ${response?.status || ''}.`.replace(' .', '.'));
  const data = await response.json();
  const items = (data.results || []).filter((item) => !item.mature).map(openverseItem).filter(Boolean);
  return { items, next: page < (Number(data.page_count) || 1) && items.length ? page + 1 : null };
}

// ── Iconify colour icons ─────────────────────────────────────────
export const ICONIFY_API = 'https://api.iconify.design';
// only sets that need no credit line on the sheet (owner's sheets print no author under an icon): OpenMoji (CC BY-SA)
// was dropped 2026-12-04 for that reason
export const ICON_SETS = Object.freeze({
  'fluent-emoji-flat': { name: 'Fluent Emoji (Microsoft)', license: 'MIT' },
  noto: { name: 'Noto Emoji (Google)', license: 'Apache 2.0' },
});
const ICON_SIZE = 512;
export function iconItem(name) {
  const [prefix, icon] = String(name || '').split(':');
  const set = ICON_SETS[prefix];
  if (!set || !/^[a-z0-9-]+$/.test(icon || '')) return null;
  const base = `${ICONIFY_API}/${prefix}/${icon}.svg`;
  return {
    id: `icon:${prefix}:${icon}`, source: 'icons', thumb: base, full: `${base}?height=${ICON_SIZE}`,
    width: ICON_SIZE, height: ICON_SIZE, title: icon.replace(/-/g, ' '), author: set.name, license: set.license,
    sourceUrl: `https://icon-sets.iconify.design/${prefix}/${icon}/`, credit: creditLine({ author: set.name, license: set.license, origin: 'Iconify' }),
    vector: true,
  };
}
async function iconSearch(words, fetcher, limit) {
  const params = new URLSearchParams({ query: words, limit: String(limit), prefixes: Object.keys(ICON_SETS).join(',') });
  const response = await fetcher(`${ICONIFY_API}/search?${params}`);
  if (!response?.ok) throw new Error(`Ikoonide otsing vastas veaga ${response?.status || ''}.`.replace(' .', '.'));
  return response.json();
}
// icon names are one or two words: „riding a bicycle” finds nothing, its last word (the thing itself) does
const headWord = (words) => String(words || '').trim().split(/\s+/).filter((word) => word.length > 2).pop() || '';
export async function searchIcons(words, { fetcher = globalThis.fetch, limit = 32 } = {}) {
  let data = await iconSearch(words, fetcher, limit);
  const head = headWord(words);
  if (!(data.icons || []).length && head && head !== String(words).trim()) data = await iconSearch(head, fetcher, limit);
  // „no bicycles” signs are not a bicycle; the icon named exactly like the word comes first („dog” before „hot dog”),
  // then names starting with it, then the rest; the same picture in three sets: the first set's copy first
  const word = (head || String(words).trim()).toLowerCase();
  const closeness = (item) => { const name = item.id.split(':')[2]; return name === word ? 0 : name.startsWith(`${word}-`) ? 1 : 2; };
  const order = Object.keys(ICON_SETS);
  return (data.icons || []).map(iconItem).filter(Boolean)
    .filter((item) => !/(^|-)(no|not|prohibited|forbidden|cross-mark)(-|$)/.test(item.id.split(':')[2]))
    .map((item, index) => ({ item, index }))
    .sort((a, b) => closeness(a.item) - closeness(b.item) || order.indexOf(a.item.id.split(':')[1]) - order.indexOf(b.item.id.split(':')[1]) || a.index - b.index)
    .map((entry) => entry.item);
}

// ── Pexels / Unsplash (through our function; quiet when it does not answer) ─
// The browser never sees a key: it asks our function `stockImageSearch` (functions/stock-image-search.js, secret
// UNSPLASH_ACCESS_KEY, optional PEXELS_API_KEY), which returns MediaItems with the photographer's credit. On by
// default (VITE_STOCK_IMAGES=0 turns it off). The banks show only when the function answers: no token, an error, a
// timeout or a missing (not yet deployed) function = no stock photos, the other sources as before; after a failure
// the function is not asked again in this tab.
export const STOCK_ENABLED = String(import.meta.env?.VITE_STOCK_IMAGES ?? '') !== '0';
export const STOCK_ENDPOINT = 'https://us-central1-keelesepp-5136b.cloudfunctions.net/stockImageSearch';
const STOCK_TIMEOUT_MS = 6000;
const none = { items: [], next: null };
let stockDown = false;
export const resetStockForTests = () => { stockDown = false; };

/** The signed-in teacher's Firebase ID token, or null (no Firebase / nobody signed in). */
export async function currentIdToken() {
  try {
    const user = getFirebaseClient()?.auth?.currentUser;
    return user ? await user.getIdToken() : null;
  } catch {
    return null;
  }
}

async function askStock(query, { fetcher, token }) {
  const controller = typeof globalThis.AbortController === 'function' ? new globalThis.AbortController() : null;
  const timer = controller ? globalThis.setTimeout(() => controller.abort(), STOCK_TIMEOUT_MS) : 0;
  try {
    const response = await fetcher(`${STOCK_ENDPOINT}?${new URLSearchParams(query)}`, { headers: { Authorization: `Bearer ${token}` }, ...(controller ? { signal: controller.signal } : {}) });
    if (!response?.ok) return null;
    return await response.json();
  } finally {
    if (timer) globalThis.clearTimeout(timer);
  }
}

export async function searchStock(words, page = 1, { fetcher = globalThis.fetch, idToken = null, enabled = STOCK_ENABLED } = {}) {
  if (!enabled || stockDown) return none;
  const token = await (idToken || currentIdToken)().catch(() => null);
  if (!token) return none; // nobody signed in (or tests): no request, and the function is not marked as down
  try {
    const data = await askStock({ q: words, page: String(page) }, { fetcher, token });
    if (!data) { stockDown = true; return none; }
    const items = (Array.isArray(data.items) ? data.items : []).filter((item) => item?.id && item.credit && /^https:\/\//.test(item.thumb || '') && /^https:\/\//.test(item.full || ''));
    return { items, next: data.next || null };
  } catch {
    stockDown = true;
    return none;
  }
}

/** Unsplash asks to be told when a photo is really used: fire and forget, through our function (it holds the key). */
export function trackStockPick(item, { fetcher = globalThis.fetch, idToken = null } = {}) {
  if (!item?.downloadLocation || !/^https:\/\/api\.unsplash\.com\//.test(item.downloadLocation)) return Promise.resolve(false);
  return (idToken || currentIdToken)()
    .then((token) => (token ? askStock({ track: item.downloadLocation }, { fetcher, token }) : null))
    .then((data) => Boolean(data?.tracked), () => false);
}
