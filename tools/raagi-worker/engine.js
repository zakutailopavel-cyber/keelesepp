'use strict';
// the app's tutor engine (ES modules in crm-v2/src/features/raagi) for the worker: the same rules, the same lines.
// RAAGI_ENGINE_DIR points to the copy install-mac.sh makes next to the worker (default: the repo's crm-v2 folder).
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const ENGINE_DIR = process.env.RAAGI_ENGINE_DIR || path.join(__dirname, '..', '..', 'crm-v2', 'src', 'features', 'raagi');

async function loadEngine(dir = ENGINE_DIR) {
  const url = (p) => pathToFileURL(path.join(dir, p)).href;
  const [{ createScriptedProvider }, { stepById, TOPICS }, { diffSpan, judge }] = await Promise.all([
    import(url('engine/scriptedProvider.js')), import(url('content/topics.js')), import(url('engine/match.js')),
  ]);
  const scripted = createScriptedProvider({ speak: async () => false });
  return { respond: (args) => scripted.respond(args), stepById, TOPICS, STEPS: TOPICS.flatMap((t) => t.STEPS), diffSpan, judge };
}

module.exports = { loadEngine, ENGINE_DIR };
