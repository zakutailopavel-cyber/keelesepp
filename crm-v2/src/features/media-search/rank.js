/* global Worker */
// Ordering found pictures by how well they show the searched words (CLIP in the browser, clipWorker.js). The ordering
// itself is pure (rankItems) and tested with made-up scores; the model is loaded only in a real browser, on the first
// ranked search, and if it cannot load (old browser, no WebAssembly, offline) the results simply stay unranked.

// a picture "fits" when the searched words beat every distractor (text, logo, document, chart, blur) and the
// similarity is at least this; CLIP ViT-B/32 gives ~0.27–0.33 for a clear match and ~0.15–0.22 for an unrelated photo
export const FIT_THRESHOLD = 0.24;

/** Only photos from the open sources are checked: our own pictures were chosen by a teacher, icons are drawn to fit. */
export const rankable = (item) => !item.own && !item.vector && ['openverse', 'commons', 'stock'].includes(item.source);

/**
 * items + scores ({ [id]: [targetSimilarity, ...distractorSimilarities] }) → { good, weak }.
 * Unchecked items (own pictures, icons) keep their place at the front; checked ones that fit follow, best first;
 * the rest (or pictures the model could not open) go to „Vähem sobivad”.
 */
export function rankItems(items, scores, threshold = FIT_THRESHOLD) {
  const fixed = [];
  const fitting = [];
  const weak = [];
  for (const item of items) {
    if (!rankable(item)) { fixed.push(item); continue; }
    const row = scores?.[item.id];
    if (!row) { weak.push(item); continue; }
    const [target, ...others] = row;
    if (target >= threshold && others.every((other) => target > other)) fitting.push({ item, target });
    else weak.push({ item, target });
  }
  fitting.sort((a, b) => b.target - a.target);
  const weakItems = weak.map((entry) => entry.item || entry);
  return { good: [...fixed, ...fitting.map((entry) => entry.item)], weak: weakItems };
}

let shared = null;
/**
 * The one CLIP worker of the page. Returns { score(prompts, images, onProgress) → Promise<scores|null> } or null when
 * workers are not available. `score` resolves null on any failure: the caller shows the results unranked.
 */
// Vite bundles the worker (and transformers.js with it) only from this literal `new Worker(new URL(…))` form
const clipWorker = () => new Worker(new URL('./clipWorker.js', import.meta.url), { type: 'module' });
export function createClipScorer({ makeWorker = typeof globalThis.Worker === 'function' ? clipWorker : null } = {}) {
  if (shared) return shared;
  if (typeof makeWorker !== 'function') return null;
  let worker = null;
  let failed = false;
  let ready = false;
  let loadMs = null;
  let seq = 0;
  const waiting = new Map();
  const listeners = new Set();
  const start = () => {
    if (worker || failed) return worker;
    try {
      worker = makeWorker();
    } catch {
      failed = true;
      return null;
    }
    worker.onmessage = ({ data }) => {
      if (data?.type === 'progress' || data?.type === 'partial') { listeners.forEach((listener) => listener(data)); return; }
      if (data?.type === 'ready') { ready = true; loadMs = data.ms; listeners.forEach((listener) => listener(data)); return; }
      const job = waiting.get(data?.id);
      if (data?.type === 'error' && data.id == null) { failed = true; waiting.forEach((entry) => entry(null)); waiting.clear(); return; }
      if (!job) return;
      waiting.delete(data.id);
      job(data.type === 'scores' ? { scores: data.scores, ms: data.ms } : null);
    };
    worker.onerror = () => { failed = true; waiting.forEach((entry) => entry(null)); waiting.clear(); };
    return worker;
  };
  shared = {
    get ready() { return ready; },
    get failed() { return failed; },
    get loadMs() { return loadMs; },
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener); },
    score(prompts, images) {
      if (!images.length) return Promise.resolve({ scores: {}, ms: 0 });
      if (!start()) return Promise.resolve(null);
      seq += 1;
      const id = seq;
      return new Promise((resolve) => {
        waiting.set(id, resolve);
        worker.postMessage({ type: 'score', id, prompts, images });
      });
    },
  };
  return shared;
}
export function resetClipScorerForTests() { shared = null; }
