'use strict';
// POST JSON → JSON over node:http, for the local Ollama calls of index.js (2026-12-10, analyzer check).
// Node's global fetch (undici) drops a response whose headers do not come within 300 s (undici headersTimeout; with
// `stream: false` Ollama sends the headers only when the whole answer is ready) and a body silent for 300 s (bodyTimeout).
// The code asked for 8–10 min (AbortSignal.timeout), but the second look failed after 301.9 s with „fetch failed” while
// the model was loading. node:http has no such hidden limits: only our own `timeoutMs` ends the request. No dependency.
const http = require('node:http');
const https = require('node:https');

// → { status, ok, json() } like fetch's Response (json() parses the body read so far; the body is at most maxBytes)
function postJson(url, body, { timeoutMs = 10 * 60 * 1000, maxBytes = 20 * 1024 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const payload = Buffer.from(JSON.stringify(body));
    const req = (u.protocol === 'https:' ? https : http).request(u, {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': payload.length },
    }, (res) => {
      const chunks = []; let size = 0;
      res.on('data', (c) => { size += c.length; if (size > maxBytes) { req.destroy(new Error('response too large')); return; } chunks.push(c); });
      res.on('end', () => {
        clearTimeout(timer);
        const text = Buffer.concat(chunks).toString('utf8');
        resolve({ status: res.statusCode, ok: res.statusCode >= 200 && res.statusCode < 300, json: async () => JSON.parse(text), text: async () => text });
      });
      res.on('error', (e) => { clearTimeout(timer); reject(e); });
    });
    // our own limit for the whole request (headers + body); the word „timeout” keeps index.js PASSING retries working
    const timer = setTimeout(() => req.destroy(new Error(`timeout ${Math.round(timeoutMs / 1000)} s`)), timeoutMs);
    // a network error reads „fetch failed: …” as with fetch, so analysis.js PASSING still sees a passing failure
    req.on('error', (e) => { clearTimeout(timer); reject(/^timeout /.test(e.message) ? e : new Error(`fetch failed: ${e.code || e.message}`)); });
    req.end(payload);
  });
}

module.exports = { postJson };
