'use strict';
// Warm whisper models for the live text (owner 2026-12-21, „Kakskeelne tuvastus”): whisper-cli loads its model on
// every short file (0.5–0.7 s of the ~1.5 s per file on the M5 Pro) and the live text now needs two models per file
// (large-v3-turbo tells Russian from Estonian, TalTech's model writes the Estonian). One whisper.cpp `whisper-server`
// per model keeps it in memory; it is started when a recorded lesson begins and stopped after LIVE_SERVER_IDLE_MIN
// minutes without one (the night jobs need the memory for Ollama). When a server is not there the caller falls back
// to whisper-cli, so the live text never depends on it.
//
// Measured 2026-12-22 (whisper.cpp 1.9.4, M5 Pro): language detection ≈ 0.3 s, but ≈ 0.75 s when the answer carries
// the probabilities (`verbose_json`: the server encodes the audio a second time for them) — so `detect()` asks for the
// plain answer and reads the probability from the line the server prints anyway („auto-detected language: ru (p =
// 0.99)”, the same line whisper-cli prints), falling back to `verbose_json` when that line does not come. TalTech decode
// of a 5–8 s file with `-nlp` ≈ 0.5–0.65 s. Node's FormData is not used: the body is one buffer with a Content-Length.
const http = require('node:http');
const fs = require('node:fs');

// whisper.cpp names the detected language in full; the probabilities use the codes
const LANG_CODES = Object.freeze({ estonian: 'et', russian: 'ru', english: 'en', finnish: 'fi', ukrainian: 'uk', latvian: 'lv', lithuanian: 'lt', polish: 'pl', german: 'de' });

function multipart(fields = {}, file = Buffer.alloc(0), boundary = `----ks${Date.now().toString(16)}${Math.random().toString(16).slice(2, 8)}`) {
  const parts = [];
  for (const [k, v] of Object.entries(fields)) {
    if (v === undefined || v === null) continue;
    parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${k}"\r\n\r\n${v}\r\n`));
  }
  parts.push(Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="file"; filename="audio.wav"\r\nContent-Type: audio/wav\r\n\r\n`), file, Buffer.from(`\r\n--${boundary}--\r\n`));
  return { body: Buffer.concat(parts), type: `multipart/form-data; boundary=${boundary}` };
}

// one POST /inference → the parsed JSON; rejects on a non-200, bad JSON or the timeout
function postInference({ port, host = '127.0.0.1', fields, file, timeoutMs = 20000, request = http.request }) {
  const { body, type } = multipart(fields, file);
  return new Promise((resolve, reject) => {
    const req = request({ host, port, path: '/inference', method: 'POST', headers: { 'Content-Type': type, 'Content-Length': body.length } }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        if (res.statusCode !== 200) return reject(new Error(`whisper-server ${res.statusCode}: ${text.slice(0, 200)}`));
        try { resolve(JSON.parse(text)); } catch { reject(new Error(`whisper-server bad JSON: ${text.slice(0, 200)}`)); }
      });
    });
    req.setTimeout(timeoutMs, () => req.destroy(new Error(`whisper-server timeout ${timeoutMs} ms`)));
    req.on('error', reject);
    req.end(body);
  });
}

/**
 * verbose_json of whisper-server → whisper-cli's `-ojf` shape ({ transcription: [{ text, offsets, tokens[{ text, p,
 * offsets }] }] }), so lib.js parseWhisperJson gives the same lines (and `unsure` words) as before. The server may end a
 * segment inside a word („koost” | „ööd.”): a segment that does not start with a space is glued to the one before.
 */
function serverToCli(json) {
  const out = [];
  for (const s of Array.isArray(json?.segments) ? json.segments : []) {
    const text = String(s?.text || '');
    if (!text.trim()) continue;
    const tokens = (Array.isArray(s.words) ? s.words : []).map((w) => ({
      text: String(w?.word || ''), p: Number.isFinite(w?.probability) ? w.probability : 1,
      offsets: { from: Math.round(Number(w?.start || 0) * 1000), to: Math.round(Number(w?.end || 0) * 1000) },
    }));
    const from = Math.round(Number(s.start || 0) * 1000); const to = Math.round(Number(s.end || 0) * 1000);
    const last = out[out.length - 1];
    if (last && !/^\s/.test(text)) {
      last.text += text; last.tokens.push(...tokens); last.offsets.to = Math.max(last.offsets.to, to);
    } else out.push({ text, offsets: { from, to }, tokens });
  }
  return { transcription: out };
}

/**
 * The detection answer (`language=auto`, `detect_language=true`, `verbose_json`) → { lang, p, ru, et, probs } with
 * two-letter codes; `ru` / `et` = the probability of Russian / Estonian (0 when whisper does not list it — it lists
 * only the languages above a floor, all of them when it is unsure). null when the answer has no language.
 */
function parseDetection(json) {
  const name = String(json?.detected_language || json?.language || '').toLowerCase();
  if (!name) return null;
  const probs = json?.language_probabilities && typeof json.language_probabilities === 'object' ? json.language_probabilities : {};
  const p = Number(json?.detected_language_probability);
  let lang = LANG_CODES[name] || (name.length <= 3 ? name : '');
  if (!lang) lang = Object.entries(probs).find(([, v]) => Math.abs(v - p) < 1e-9)?.[0] || name.slice(0, 2);
  const prob = (code) => (lang === code && Number.isFinite(p) ? p : Number(probs[code]) || 0);
  return { lang, p: Number.isFinite(p) ? p : 0, ru: prob('ru'), et: prob('et'), probs };
}

/**
 * One kept-warm whisper-server. `ensure()` starts it (if it is not running) and resolves when /health says ok;
 * `infer(fields, wavPath)` posts a file; `stop()` ends it. A crashed server is started again by the next `ensure()`,
 * at most once per `retryMs`. Everything outside is injected for the tests.
 */
function createWhisperServer({ bin, model, port, args = [], spawn, log = () => {}, startTimeoutMs = 30000, retryMs = 60000, now = Date.now, wait = (ms) => new Promise((r) => setTimeout(r, ms)), health = defaultHealth, post = postInference, read = (p) => fs.readFileSync(p) }) {
  let child = null;
  const detections = []; // the server's „auto-detected language: xx (p = …)” lines, newest last (at most 20 kept)
  let detectionCount = 0;
  let tail = '';
  let ready = null; // the promise of the running start
  let failedAt = 0;
  let lastUsed = 0;
  async function start() {
    // stderr is read (and must be: a full pipe would stop the server) only for the detection lines
    const proc = spawn(bin, ['-m', model, '--host', '127.0.0.1', '--port', String(port), ...args], { stdio: ['ignore', 'ignore', 'pipe'] });
    child = proc;
    tail = '';
    proc.stderr?.on?.('data', (chunk) => {
      const text = tail + chunk.toString('utf8');
      const lines = text.split('\n');
      tail = lines.pop();
      for (const line of lines) {
        const m = /auto-detected language:\s*([a-z]{2,3})\s*\(p\s*=\s*([\d.]+)\)/i.exec(line);
        if (m) { detections.push({ lang: m[1].toLowerCase(), p: Number(m[2]) }); detectionCount += 1; if (detections.length > 20) detections.shift(); }
      }
    });
    proc.on?.('exit', (code) => { if (child === proc) { child = null; ready = null; log('whisper-server stopped', port, code); } });
    proc.on?.('error', (err) => { if (child === proc) { child = null; ready = null; log('whisper-server error', port, err.message); } });
    const started = now();
    while (now() - started < startTimeoutMs) {
      if (!child) throw new Error(`whisper-server ${port} exited`);
      if (await health(port).catch(() => false)) { log('whisper-server ready', port, `${now() - started} ms`); return true; }
      await wait(250);
    }
    proc.kill?.();
    throw new Error(`whisper-server ${port} did not start in ${startTimeoutMs} ms`);
  }
  function ensure() {
    lastUsed = now();
    if (ready) return ready;
    if (failedAt && now() - failedAt < retryMs) return Promise.reject(new Error(`whisper-server ${port} failed recently`));
    ready = start().catch((err) => { failedAt = now(); ready = null; child?.kill?.(); child = null; throw err; });
    return ready;
  }
  async function infer(fields, wavPath, { timeoutMs = 20000 } = {}) {
    await ensure();
    lastUsed = now();
    return post({ port, fields, file: read(wavPath), timeoutMs });
  }
  /**
   * Language detection of one file → parseDetection's shape ({ lang, p, ru, et, probs }) or null. The plain answer
   * (≈ 0.3 s) + the probability from the server's own log line; when that line does not come within ~150 ms, the
   * `verbose_json` answer with the probabilities (≈ 0.75 s). Requests must not overlap (the live loop is sequential).
   */
  async function detect(wavPath, { timeoutMs = 20000 } = {}) {
    const before = detectionCount;
    const json = await infer({ language: 'auto', detect_language: 'true', response_format: 'json' }, wavPath, { timeoutMs });
    for (let i = 0; i < 15 && detectionCount === before; i += 1) await wait(10);
    if (detectionCount > before) {
      const d = detections[detections.length - 1];
      const named = LANG_CODES[String(json?.language || '').toLowerCase()];
      if (!named || named === d.lang) return { lang: d.lang, p: d.p, ru: d.lang === 'ru' ? d.p : 0, et: d.lang === 'et' ? d.p : 0, probs: { [d.lang]: d.p } };
    }
    return parseDetection(await infer({ language: 'auto', detect_language: 'true', response_format: 'verbose_json' }, wavPath, { timeoutMs }));
  }
  function stop() {
    const proc = child;
    child = null; ready = null;
    if (proc) { proc.kill?.(); log('whisper-server stopped (idle)', port); }
  }
  return { ensure, infer, detect, stop, get running() { return Boolean(child); }, get lastUsed() { return lastUsed; } };
}

function defaultHealth(port) {
  return new Promise((resolve) => {
    const req = http.get({ host: '127.0.0.1', port, path: '/health', timeout: 1000 }, (res) => { res.resume(); resolve(res.statusCode === 200); });
    req.on('timeout', () => req.destroy());
    req.on('error', () => resolve(false));
  });
}

module.exports = { multipart, postInference, serverToCli, parseDetection, createWhisperServer, LANG_CODES };
