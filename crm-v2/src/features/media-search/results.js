// Cleaning the found pictures before they are shown (owner 2026-12-04: „картинки всегда должны подходить”):
// no duplicates, nothing the teacher marked „Ei sobi”, nothing too small to print (under 400 px on the short side),
// landscape and square before tall portraits (they fit a sheet cell and the board better).
export const MIN_SIDE = 400;

const HIDDEN_KEY = 'ks.imageSearch.hidden';
const HIDDEN_MAX = 1000;
export function readHidden(storage = globalThis.localStorage) {
  try { return new Set(JSON.parse(storage?.getItem(HIDDEN_KEY) || '[]')); } catch { return new Set(); }
}
/** „Ei sobi”: this picture is not shown again in this browser (kept to the last 1000). */
export function hideResult(id, storage = globalThis.localStorage) {
  const hidden = [...readHidden(storage)].filter((entry) => entry !== id);
  hidden.push(id);
  try { storage?.setItem(HIDDEN_KEY, JSON.stringify(hidden.slice(-HIDDEN_MAX))); } catch { /* storage full or blocked */ }
  return new Set(hidden);
}

const shape = (item) => {
  const w = Number(item.width) || 0;
  const h = Number(item.height) || 0;
  if (!w || !h) return 0; // unknown size: not pushed back
  return w / h >= 0.9 ? 0 : 1; // landscape or square first, portrait after
};
const tooSmall = (item, minSide) => {
  if (item.own || item.vector) return false;
  const w = Number(item.width) || 0;
  const h = Number(item.height) || 0;
  return Boolean(w && h && Math.min(w, h) < minSide);
};
// open collections are big: a title that says it is not for a classroom is enough to drop the picture
const ADULT = /\b(nude|naked|nudity|underwear|lingerie|bikini|sexy|erotic|topless|beer|vodka|cigarette|smoking)\b/i;
const urlKey = (value) => String(value || '').replace(/\?.*$/, '').replace(/\/\d+px-/, '/');

export function cleanResults(items, { hidden = new Set(), minSide = MIN_SIDE, seen = new Set() } = {}) {
  const out = [];
  for (const item of items || []) {
    if (!item?.id || hidden.has(item.id) || ADULT.test(item.title || '')) continue;
    const keys = [item.id, urlKey(item.full), urlKey(item.thumb)].filter(Boolean);
    if (keys.some((key) => seen.has(key))) continue;
    if (tooSmall(item, minSide)) continue;
    keys.forEach((key) => seen.add(key));
    out.push(item);
  }
  // stable: own pictures and icons keep their place, photos are grouped by shape
  return out.map((item, index) => ({ item, index })).sort((a, b) => {
    const fixedA = a.item.own || a.item.vector ? 0 : 1;
    const fixedB = b.item.own || b.item.vector ? 0 : 1;
    if (fixedA !== fixedB) return fixedA - fixedB;
    if (fixedA === 0) return a.index - b.index;
    return shape(a.item) - shape(b.item) || a.index - b.index;
  }).map((entry) => entry.item);
}
