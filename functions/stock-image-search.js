"use strict";
// Photo banks for the worksheet / board image search (docs/IMAGE_SEARCH.md, owner 2026-12-03). The browser never sees a
// key: a teacher or administrator calls GET ?q=<words>&page=<n> with a Firebase ID token, this function asks Pexels and
// Unsplash with the server secrets PEXELS_API_KEY / UNSPLASH_ACCESS_KEY (set by the owner's own script, never in the
// repo) and returns `{ items: MediaItem[], next }` in the shape crm-v2/src/features/media-search uses. A bank whose key
// is missing or that fails is skipped; the other one still answers. Every item carries the photographer's credit.
// Unsplash API guidelines: the pictures are hotlinked (`hotlink: true`: the client keeps `urls.regular`, no copy of
// its own), credit „Photo by X on Unsplash” with links that carry `utm_source=keelesepp&utm_medium=referral`, and a
// picked photo is reported once with `?track=<links.download_location>` (the key stays here).
// Openverse is NOT here on purpose: the browser asks it directly (media-search/sources.js), so the anonymous rate limit
// is per teacher, not one shared server address.

const PER_BANK = 12;
const MAX_QUERY = 80;
const CACHE_MS = 10 * 60 * 1000;
const cache = new Map();

const str = (value, max = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const https = (value) => (/^https:\/\//.test(String(value || "")) ? String(value) : "");
const UTM = "utm_source=keelesepp&utm_medium=referral";
const withUtm = (url) => (url ? `${url}${url.includes("?") ? "&" : "?"}${UTM}` : "");
const UNSPLASH_DOWNLOAD = /^https:\/\/api\.unsplash\.com\/photos\/[A-Za-z0-9_-]{1,64}\/download(\?[A-Za-z0-9_=&%.-]{0,400})?$/;
const credit = (author, origin) => [author ? `Autor: ${author}` : "", origin].filter(Boolean).join(" · ").slice(0, 300);

function pexelsItem(photo) {
  const thumb = https(photo?.src?.medium);
  const full = https(photo?.src?.large2x) || https(photo?.src?.large);
  if (!photo?.id || !thumb || !full) return null;
  const author = str(photo.photographer, 120);
  return {
    id: `pexels:${photo.id}`, source: "pexels", thumb, full,
    width: Number(photo.width) || 0, height: Number(photo.height) || 0,
    title: str(photo.alt), author, license: "Pexels License",
    sourceUrl: https(photo.url), credit: credit(author, "Pexels"),
  };
}

function unsplashItem(photo) {
  const thumb = https(photo?.urls?.small);
  const full = https(photo?.urls?.regular);
  if (!photo?.id || !thumb || !full) return null;
  const author = str(photo.user?.name, 120);
  if (!author) return null;
  return {
    id: `unsplash:${photo.id}`, source: "unsplash", thumb, full,
    width: Number(photo.width) || 0, height: Number(photo.height) || 0,
    title: str(photo.alt_description || photo.description), author, license: "Unsplash License",
    sourceUrl: withUtm(https(photo.links?.html)), authorUrl: withUtm(https(photo.user?.links?.html)),
    credit: `Photo by ${author} on Unsplash`,
    hotlink: true,
    // reported through this function (`?track=`) when a teacher actually picks the photo
    downloadLocation: UNSPLASH_DOWNLOAD.test(String(photo.links?.download_location || "")) ? photo.links.download_location : "",
  };
}

// Pexels, Unsplash, Pexels, … so neither bank fills the first row alone.
function interleave(a, b) {
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    if (a[i]) out.push(a[i]);
    if (b[i]) out.push(b[i]);
  }
  return out;
}

async function searchBanks({ q, page, keys, fetcher }) {
  const ask = async (url, headers, pick, map) => {
    try {
      const response = await fetcher(url, { headers });
      if (!response?.ok) return { items: [], more: false };
      const data = await response.json();
      const list = pick(data) || [];
      return { items: list.map(map).filter(Boolean), more: list.length >= PER_BANK };
    } catch {
      return { items: [], more: false };
    }
  };
  const params = (extra) => new URLSearchParams({ query: q, page: String(page), per_page: String(PER_BANK), ...extra });
  const [pexels, unsplash] = await Promise.all([
    keys.pexels
      ? ask(`https://api.pexels.com/v1/search?${params({})}`, { Authorization: keys.pexels }, (d) => d.photos, pexelsItem)
      : { items: [], more: false },
    keys.unsplash
      ? ask(`https://api.unsplash.com/search/photos?${params({ content_filter: "high" })}`,
        { Authorization: `Client-ID ${keys.unsplash}`, "Accept-Version": "v1" }, (d) => d.results, unsplashItem)
      : { items: [], more: false },
  ]);
  return { items: interleave(pexels.items, unsplash.items), next: pexels.more || unsplash.more ? page + 1 : null };
}

function createHandler({ requireStaffUser, applyCors, sendError, fetcher = globalThis.fetch, env = process.env, now = Date.now }) {
  return async (req, res) => {
    applyCors(req, res);
    if (req.method === "OPTIONS") return res.status(204).send("");
    try {
      if (req.method !== "GET") return res.status(405).json({ error: "GET only" });
      await requireStaffUser(req);
      const unsplashKey = str(env.UNSPLASH_ACCESS_KEY, 200);
      if (req.query?.track != null) {
        // Unsplash „track a download”: only its own download_location addresses, never any other URL
        const target = String(req.query.track || "");
        if (!UNSPLASH_DOWNLOAD.test(target)) return res.status(400).json({ error: "bad track" });
        if (!unsplashKey) return res.status(200).json({ tracked: false });
        const response = await fetcher(target, { headers: { Authorization: `Client-ID ${unsplashKey}`, "Accept-Version": "v1" } }).catch(() => null);
        return res.status(200).json({ tracked: Boolean(response?.ok) });
      }
      const q = str(req.query?.q, MAX_QUERY);
      if (!q) return res.status(400).json({ error: "q required" });
      const page = Math.min(Math.max(Number.parseInt(req.query?.page, 10) || 1, 1), 20);
      // PEXELS_API_KEY is optional (Pexels gives no new keys now): read only when the environment has it
      const keys = { pexels: str(env.PEXELS_API_KEY, 200), unsplash: unsplashKey };
      if (!keys.pexels && !keys.unsplash) return res.status(200).json({ items: [], next: null });
      const cacheKey = `${q.toLowerCase()}|${page}`;
      const hit = cache.get(cacheKey);
      if (hit && now() - hit.at < CACHE_MS) return res.status(200).json(hit.body);
      const body = await searchBanks({ q, page, keys, fetcher });
      cache.set(cacheKey, { at: now(), body });
      if (cache.size > 500) cache.delete(cache.keys().next().value);
      res.set("Cache-Control", "private, max-age=600");
      return res.status(200).json(body);
    } catch (err) {
      return sendError(res, err);
    }
  };
}

module.exports = { createHandler, pexelsItem, unsplashItem, interleave, searchBanks, UNSPLASH_DOWNLOAD, _cache: cache };
