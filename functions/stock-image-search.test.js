"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { createHandler, pexelsItem, unsplashItem, interleave, _cache } = require("./stock-image-search");

const pexelsPhoto = { id: 7, width: 800, height: 600, alt: "Kass", photographer: "Ann", url: "https://www.pexels.com/photo/7/", src: { medium: "https://images.pexels.com/m.jpg", large2x: "https://images.pexels.com/l.jpg" } };
const unsplashPhoto = { id: "ab", width: 900, height: 600, alt_description: "a cat", user: { name: "Bo", links: { html: "https://unsplash.com/@bo" } }, urls: { small: "https://images.unsplash.com/s", regular: "https://images.unsplash.com/r" }, links: { html: "https://unsplash.com/photos/ab", download_location: "https://api.unsplash.com/photos/ab/download?ixid=M3abc" } };

function fakeRes() {
  return { code: 0, body: null, headers: {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; return this; }, send(b) { this.body = b; return this; }, set(k, v) { this.headers[k] = v; } };
}
const deps = (over = {}) => ({ requireStaffUser: async () => ({}), applyCors: () => {}, sendError: (res, err) => res.status(err.status || 500).json({ error: err.message }), ...over });

test("maps Pexels and Unsplash photos to MediaItems with a credit", () => {
  const p = pexelsItem(pexelsPhoto);
  assert.equal(p.id, "pexels:7");
  assert.equal(p.full, "https://images.pexels.com/l.jpg");
  assert.equal(p.credit, "Autor: Ann · Pexels");
  const u = unsplashItem(unsplashPhoto);
  assert.equal(u.id, "unsplash:ab");
  assert.equal(u.credit, "Photo by Bo on Unsplash");
  assert.equal(u.hotlink, true);
  assert.equal(u.full, "https://images.unsplash.com/r");
  assert.equal(u.sourceUrl, "https://unsplash.com/photos/ab?utm_source=keelesepp&utm_medium=referral");
  assert.equal(u.authorUrl, "https://unsplash.com/@bo?utm_source=keelesepp&utm_medium=referral");
  assert.equal(u.downloadLocation, "https://api.unsplash.com/photos/ab/download?ixid=M3abc");
  assert.equal(unsplashItem({ ...unsplashPhoto, user: { name: "" } }), null);
  assert.equal(pexelsItem({ id: 1, src: { medium: "http://x" } }), null);
});

test("interleaves the two banks", () => {
  assert.deepEqual(interleave([1, 2, 3], ["a"]), [1, "a", 2, 3]);
});

test("asks both banks with the server keys and merges them", async () => {
  _cache.clear();
  const calls = [];
  const fetcher = async (url, { headers }) => {
    calls.push({ url, headers });
    const body = url.includes("pexels") ? { photos: [pexelsPhoto] } : { results: [unsplashPhoto] };
    return { ok: true, json: async () => body };
  };
  const handler = createHandler(deps({ fetcher, env: { PEXELS_API_KEY: "pk", UNSPLASH_ACCESS_KEY: "uk" } }));
  const res = fakeRes();
  await handler({ method: "GET", query: { q: "kass", page: "1" } }, res);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body.items.map((i) => i.id), ["pexels:7", "unsplash:ab"]);
  assert.equal(res.body.next, null);
  assert.equal(calls.find((c) => c.url.includes("pexels")).headers.Authorization, "pk");
  assert.equal(calls.find((c) => c.url.includes("unsplash")).headers.Authorization, "Client-ID uk");
});

test("one failing bank does not break the other; no keys = empty answer", async () => {
  _cache.clear();
  const fetcher = async (url) => (url.includes("pexels") ? { ok: false } : { ok: true, json: async () => ({ results: [unsplashPhoto] }) });
  const res = fakeRes();
  await createHandler(deps({ fetcher, env: { PEXELS_API_KEY: "pk", UNSPLASH_ACCESS_KEY: "uk" } }))({ method: "GET", query: { q: "koer" } }, res);
  assert.deepEqual(res.body.items.map((i) => i.id), ["unsplash:ab"]);
  const empty = fakeRes();
  await createHandler(deps({ fetcher: () => { throw new Error("must not call"); }, env: {} }))({ method: "GET", query: { q: "koer" } }, empty);
  assert.deepEqual(empty.body, { items: [], next: null });
});

test("refuses people who are not staff and empty queries", async () => {
  const denied = fakeRes();
  const err = Object.assign(new Error("Teacher or admin access required"), { status: 403 });
  await createHandler(deps({ requireStaffUser: async () => { throw err; } }))({ method: "GET", query: { q: "x" } }, denied);
  assert.equal(denied.code, 403);
  const blank = fakeRes();
  await createHandler(deps())({ method: "GET", query: { q: "  " } }, blank);
  assert.equal(blank.code, 400);
});

test("works with the Unsplash key alone (no Pexels secret bound)", async () => {
  _cache.clear();
  const urls = [];
  const fetcher = async (url) => { urls.push(url); return { ok: true, json: async () => ({ results: [unsplashPhoto] }) }; };
  const res = fakeRes();
  await createHandler(deps({ fetcher, env: { UNSPLASH_ACCESS_KEY: "uk" } }))({ method: "GET", query: { q: "maja" } }, res);
  assert.deepEqual(res.body.items.map((i) => i.id), ["unsplash:ab"]);
  assert.ok(urls.every((u) => !u.includes("pexels")));
});

test("track: reports an Unsplash download with the server key, refuses any other address", async () => {
  const calls = [];
  const fetcher = async (url, opts) => { calls.push({ url, opts }); return { ok: true, json: async () => ({}) }; };
  const handler = createHandler(deps({ fetcher, env: { UNSPLASH_ACCESS_KEY: "uk" } }));
  const ok = fakeRes();
  await handler({ method: "GET", query: { track: "https://api.unsplash.com/photos/ab/download?ixid=M3abc" } }, ok);
  assert.deepEqual(ok.body, { tracked: true });
  assert.equal(calls[0].opts.headers.Authorization, "Client-ID uk");
  for (const bad of ["https://evil.example.com/photos/ab/download", "https://api.unsplash.com/users/x", "http://api.unsplash.com/photos/ab/download"]) {
    const res = fakeRes();
    await handler({ method: "GET", query: { track: bad } }, res);
    assert.equal(res.code, 400);
  }
  assert.equal(calls.length, 1);
  const denied = fakeRes();
  const err = Object.assign(new Error("Teacher or admin access required"), { status: 403 });
  await createHandler(deps({ fetcher, requireStaffUser: async () => { throw err; } }))({ method: "GET", query: { track: "https://api.unsplash.com/photos/ab/download" } }, denied);
  assert.equal(denied.code, 403);
});
