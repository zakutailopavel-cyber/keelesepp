// Liis' fixed lines → JSON for tts/pregen.py: [{ key, text }] (content/voiceLines.js, the same keys the app plays)
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const engineDir = process.env.RAAGI_ENGINE_DIR || path.join(import.meta.dirname, '..', '..', 'crm-v2', 'src', 'features', 'raagi');
const { voiceLines, voiceKey } = await import(pathToFileURL(path.join(engineDir, 'content', 'voiceLines.js')).href);
console.log(JSON.stringify(voiceLines().map((text) => ({ key: voiceKey(text), text })), null, 1));
