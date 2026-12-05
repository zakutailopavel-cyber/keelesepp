/* global self, performance */
// The in-browser picture check (owner 2026-12-04: „А локальная модель не справится?” — it does). CLIP compares each
// found picture with the words searched for; nothing leaves the browser except the model download (~150 MB once, then
// the browser cache). Runs in its own worker and chunk: the page never waits for it and never loads it unless a search
// is ranked. Messages in: { type:'score', id, prompts:[target, ...distractors], images:[{ id, url }] }.
// Out: { type:'progress', loaded, total } while the model downloads, { type:'ready', ms }, { type:'scores', id, scores:
// { [imageId]: number[] } } (cosine similarity with each prompt), { type:'error', id, message }.
import { AutoProcessor, AutoTokenizer, CLIPTextModelWithProjection, CLIPVisionModelWithProjection, RawImage, env } from '@huggingface/transformers';

const MODEL = 'Xenova/clip-vit-base-patch32';
env.allowLocalModels = false;

let loading = null;
function load() {
  if (loading) return loading;
  const started = performance.now();
  const files = new Map();
  const progress_callback = (event) => {
    if (event?.status !== 'progress' || !event.file) return;
    files.set(event.file, { loaded: event.loaded || 0, total: event.total || 0 });
    let loaded = 0; let total = 0;
    for (const file of files.values()) { loaded += file.loaded; total += file.total; }
    self.postMessage({ type: 'progress', loaded, total });
  };
  loading = Promise.all([
    AutoTokenizer.from_pretrained(MODEL, { progress_callback }),
    CLIPTextModelWithProjection.from_pretrained(MODEL, { dtype: 'q8', progress_callback }),
    AutoProcessor.from_pretrained(MODEL, { progress_callback }),
    CLIPVisionModelWithProjection.from_pretrained(MODEL, { dtype: 'q8', progress_callback }),
  ]).then(([tokenizer, textModel, processor, visionModel]) => {
    self.postMessage({ type: 'ready', ms: Math.round(performance.now() - started) });
    return { tokenizer, textModel, processor, visionModel };
  });
  loading.catch(() => { loading = null; });
  return loading;
}

const unit = (row) => {
  const norm = Math.hypot(...row) || 1;
  return row.map((value) => value / norm);
};
const rows = (tensor) => {
  const [count, size] = tensor.dims;
  return Array.from({ length: count }, (_, index) => unit(Array.from(tensor.data.slice(index * size, (index + 1) * size))));
};
const dot = (a, b) => a.reduce((sum, value, index) => sum + value * b[index], 0);

const textCache = new Map();
async function textRows(models, prompts) {
  const key = prompts.join('\n');
  if (!textCache.has(key)) {
    const inputs = models.tokenizer(prompts, { padding: true, truncation: true });
    const { text_embeds: embeds } = await models.textModel(inputs);
    textCache.set(key, rows(embeds));
  }
  return textCache.get(key);
}

const BATCH = 8;
self.onmessage = async ({ data }) => {
  if (data?.type === 'load') { load().catch((error) => self.postMessage({ type: 'error', id: null, message: String(error?.message || error) })); return; }
  if (data?.type !== 'score') return;
  const { id, prompts, images } = data;
  try {
    const models = await load();
    const started = performance.now();
    const texts = await textRows(models, prompts);
    const scores = {};
    // every thumbnail starts downloading at once; the model works through them batch by batch as they arrive
    const downloads = images.map((image) => RawImage.fromURL(image.url).then((raw) => ({ id: image.id, raw }), () => null));
    for (let start = 0; start < images.length; start += BATCH) {
      const loaded = (await Promise.all(downloads.slice(start, start + BATCH))).filter(Boolean);
      if (!loaded.length) continue;
      const inputs = await models.processor(loaded.map((image) => image.raw));
      const { image_embeds: embeds } = await models.visionModel(inputs);
      rows(embeds).forEach((row, index) => { scores[loaded[index].id] = texts.map((text) => dot(row, text)); });
      self.postMessage({ type: 'partial', id, done: Math.min(images.length, start + BATCH), total: images.length });
    }
    self.postMessage({ type: 'scores', id, scores, ms: Math.round(performance.now() - started) });
  } catch (error) {
    self.postMessage({ type: 'error', id, message: String(error?.message || error) });
  }
};
