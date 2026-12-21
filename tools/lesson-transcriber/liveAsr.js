// „Kakskeelne tuvastus” for the live text (owner 2026-12-21): the learner switches to Russian to ask or think aloud,
// and TalTech's Estonian-only model then writes Russian in Latin letters („Nii zda, što kohan de kusest”) or as
// invented fluent Estonian — 53 % of the bad live hints on 21.12.2026 (printimiseks/abiline-analuus/raport.md) were
// such noise. Each short file is first given to large-v3-turbo's language detection; when it says Russian with
// p ≥ RU_SURE, large-v3-turbo also reads the file in Russian, and the line is Russian only when that reading is sure
// (lib.js russianVerdict — the detector alone calls a Russian speaker's Estonian „Russian”, see the doc):
//   - 'ru' → the line is the Russian text (Cyrillic), `lang: 'ru'`; liveTranscript marks it `foreign`: no GEC, never a
//     hint, shown grey with „RU” in the card;
//   - 'doubt' → Estonian as before but `langUnsure` (also no GEC / hint);
//   - otherwise Estonian with TalTech's model, exactly as before.
// Both models are kept warm (whisperServer.js); when a server is not there the Estonian line comes from whisper-cli
// (the old path, `via: 'cli'`) and the file is not language-checked.
const { serverToCli, parseDetection } = require('./whisperServer');
const { parseWhisperJson, isEnglishNoise, russianVerdict, meanWordP, languageNote, RU_SURE, RU_CONF } = require('./lib');

/**
 * One live file → { lines, lang: 'et'|'ru', langP?, langUnsure?, via: 'server'|'cli', ms: { lid, ru, asr } }.
 *   wav: the 16-kHz file; startMs: where the file starts in the lesson (ms)
 *   lid / et: whisper servers ({ infer(fields, wav) }) or null; cli(wav) → the old whisper-cli lines (fallback)
 */
async function liveTranscribe(wav, { startMs = 0, lid = null, et = null, cli, beam = '5', ruSure = RU_SURE, ruConf = RU_CONF, log = () => {}, now = Date.now } = {}) {
  const ms = { lid: 0, ru: 0, asr: 0 };
  let det = null;
  if (lid) {
    const t = now();
    try {
      det = typeof lid.detect === 'function' ? await lid.detect(wav)
        : parseDetection(await lid.infer({ language: 'auto', detect_language: 'true', response_format: 'verbose_json' }, wav));
    } catch (err) { log('live lid error', err.message); }
    ms.lid = now() - t;
  }
  const pRu = det ? det.ru : NaN;
  let verdict = 'et';
  if (det && pRu >= ruSure) {
    const t = now();
    try {
      const json = serverToCli(await lid.infer({ language: 'ru', response_format: 'verbose_json' }, wav));
      ms.ru = now() - t;
      verdict = russianVerdict(pRu, meanWordP(json), { sure: ruSure, conf: ruConf });
      if (verdict === 'ru') {
        const lines = parseWhisperJson(json, { speaker: 'student', offsetMs: startMs }).map(({ unsure, ...l }) => l);
        const text = lines.map((l) => l.text).join(' ').trim();
        const one = text ? [{ speaker: 'student', startMs: lines[0]?.startMs ?? startMs, endMs: Math.max(...lines.map((l) => l.endMs)), text }] : [];
        return { lines: one, lang: 'ru', ...languageNote('ru', pRu), via: 'server', ms };
      }
    } catch (err) { verdict = 'doubt'; log('live ru error', err.message); }
  }
  const note = languageNote(verdict, pRu);
  const t = now();
  if (et) {
    try {
      const json = await et.infer({ language: 'et', beam_size: beam, best_of: beam, response_format: 'verbose_json' }, wav);
      ms.asr = now() - t;
      const lines = parseWhisperJson(serverToCli(json), { speaker: 'student', offsetMs: startMs }).filter((l) => !isEnglishNoise(l.text, 'et'));
      return { lines, lang: 'et', ...note, via: 'server', ms };
    } catch (err) { log('live et server error', err.message); }
  }
  const lines = await cli(wav);
  ms.asr = now() - t;
  return { lines, lang: 'et', ...note, via: 'cli', ms };
}

module.exports = { liveTranscribe };
