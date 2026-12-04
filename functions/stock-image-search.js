"use strict";
// Photo banks for the worksheet / board image search (docs/IMAGE_SEARCH.md, owner 2026-12-03). The browser never sees a
// key: a teacher or administrator calls GET ?q=<words>&page=<n> with a Firebase ID token, this function asks Pexels and
// Unsplash with the server secrets PEXELS_API_KEY / UNSPLASH_ACCESS_KEY (set by the owner's own script, never in the
// repo) and returns `{ items: MediaItem[], next }` in the shape crm-v2/src/features/media-search uses. A bank whose key
// is missing or that fails is skipped; the other one still answers. Every item carries the photographer's credit.

const PER_BANK = 12;
const MAX_QUERY = 80;
const CACHE_MS = 10 * 60 * 1000;
const cache = new Map();

const str = (value, max = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const https = (value) => (/^https:\/\//.test(String(value || "")) ? String(value) : "");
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
  return {
    id: `unsplash:${photo.id}`, source: "unsplash", thumb, full,
    width: Number(photo.width) || 0, height: Number(photo.height) || 0,
    title: str(photo.alt_description || photo.description), author, license: "Unsplash License",
    sourceUrl: https(photo.links?.html), credit: credit(author, "Unsplash"),
    // Unsplash asks apps to ping this when a photo is actually used; the client may call it through us later.
    downloadLocation: https(photo.links?.download_location),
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
      const q = str(req.query?.q, MAX_QUERY);
      if (!q) return res.status(400).json({ error: "q required" });
      const page = Math.min(Math.max(Number.parseInt(req.query?.page, 10) || 1, 1), 20);
      const keys = { pexels: str(env.PEXELS_API_KEY, 200), unsplash: str(env.UNSPLASH_ACCESS_KEY, 200) };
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

module.exports = { createHandler, pexelsItem, unsplashItem, interleave, searchBanks, _cache: cache };
