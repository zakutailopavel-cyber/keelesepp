'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { postJson } = require('./httpJson');

// a local server that answers after `delayMs` (headers and body together, like Ollama with stream: false)
function server(delayMs, status = 200) {
  const srv = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => setTimeout(() => { res.writeHead(status, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ response: `got ${JSON.parse(body).prompt}` })); }, delayMs));
  });
  return new Promise((resolve) => srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}/api/generate` })));
}

test('postJson: the answer of a slow model comes back (no hidden fetch limit, only our own timeout)', async () => {
  const { srv, url } = await server(300);
  try {
    const res = await postJson(url, { prompt: 'tere' }, { timeoutMs: 5000 });
    assert.equal(res.ok, true);
    assert.deepEqual(await res.json(), { response: 'got tere' });
  } finally { srv.close(); }
});

test('postJson: our own timeout ends the request with „timeout” (index.js retries such a failure later)', async () => {
  const { srv, url } = await server(2000);
  try {
    await assert.rejects(postJson(url, { prompt: 'x' }, { timeoutMs: 200 }), /timeout 0 s/);
  } finally { srv.closeAllConnections(); srv.close(); }
});

test('postJson: a server error is a status, not a throw (index.js tries a 5xx again)', async () => {
  const { srv, url } = await server(0, 500);
  try {
    const res = await postJson(url, { prompt: 'x' });
    assert.equal(res.ok, false);
    assert.equal(res.status, 500);
  } finally { srv.close(); }
});

test('postJson: Ollama not running → „fetch failed” (a passing failure, as with fetch)', async () => {
  const { srv, url } = await server(0);
  srv.close();
  await new Promise((r) => setTimeout(r, 50));
  await assert.rejects(postJson(url, { prompt: 'x' }, { timeoutMs: 2000 }), /fetch failed: ECONNREFUSED/);
});

test('index.js asks Ollama through postJson with 8–10 min limits, not through global fetch', () => {
  const src = require('node:fs').readFileSync(require.resolve('./index.js'), 'utf8');
  const ollama = src.slice(src.indexOf('async function ollama('), src.indexOf('async function ollamaModels('));
  assert.match(ollama, /postJson\(`\$\{OLLAMA\}\/api\/generate`/);
  assert.doesNotMatch(ollama, /fetch\(/);
  assert.match(ollama, /timeoutMs = 10 \* 60 \* 1000/);
  assert.match(src, /model: REVIEW_MODEL, prompt[^\n]*8 \* 60 \* 1000/);
});
