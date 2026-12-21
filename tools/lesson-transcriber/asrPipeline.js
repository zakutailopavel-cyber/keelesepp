'use strict';
// The chunks of one track segment → transcript lines (used by index.js; the commands are passed in, so the ASR audit
// set can run the same code). Per chunk: language detection (general model), then the chunk in its language
// (Estonian → TalTech's verbatim model). For the learner (owner 2026-12-18, ASR audit):
//   - an Estonian chunk is read a second time cut differently (its finer VAD parts one by one, `chunk.parts`, lib.js
//     withParts; one part: beam 8); words the two readings heard differently are `unsure` (markDisagreement) — `secondPass`;
//   - a doubtful Russian chunk (detection < 0.95 or Latin letters, lib.js mixedCandidate) is also run through the
//     Estonian model, and runs of real Estonian words are kept as an extra Estonian line `mixed: true` (estonianRuns);
//   - a long English sentence in an Estonian lesson gets all its words `unsure` (lib.js markEnglish).
const fs = require('node:fs');
const { parseWhisperJson, isEnglishNoise, parseDetectedLanguage, chooseLanguage, languageNote, russianVerdict, meanWordP, RU_DOUBT, markDisagreement, estonianRuns, markEnglish, mixedCandidate } = require('./lib');

const ALT_ARGS = ['-bs', '8', '-bo', '8'];
const rawText = (json) => (Array.isArray(json?.transcription) ? json.transcription : []).map((x) => String(x?.text || '').trim()).filter(Boolean).join(' ');

// cfg: { run, whisper, ffmpeg, threads, generalModel, modelFor(lang), isKnownEt(word)|null, secondPass, mixed, stats,
//        ruSure? (0.8), ruConf? (off) — the learner's Russian rule, lib.js russianVerdict }
async function transcribeChunks(wav, chunks, { speaker: trackSpeaker, lessonLang = 'et', offsetMs = 0, onChunk = () => {} }, cfg) {
  const { run, whisper, ffmpeg, threads, generalModel, modelFor } = cfg;
  const stats = cfg.stats || {};
  const src = wav.replace(/\.wav$/, '');
  const lines = [];
  const decode = async (piece, lang, extra = [], tag = '') => {
    const out = `${piece}${tag}`;
    await run(whisper, ['-m', modelFor(lang), '-l', lang, '-t', threads, '-f', piece, '-ojf', '-of', out, '-np', '-mc', '0', '-sns', ...extra], { maxBuffer: 64 * 1024 * 1024 });
    const json = JSON.parse(fs.readFileSync(`${out}.json`, 'utf8'));
    fs.rmSync(`${out}.json`, { force: true });
    return json;
  };
  for (const [index, chunk] of chunks.entries()) {
    if (chunk.endMs - chunk.startMs < 400) continue;
    const speaker = chunk.speaker || trackSpeaker;
    const learner = speaker === 'student' && lessonLang === 'et';
    const piece = `${src}.${index}.wav`;
    await run(ffmpeg, ['-y', '-loglevel', 'error', '-ss', String(chunk.startMs / 1000), '-t', String((chunk.endMs - chunk.startMs) / 1000), '-i', wav, '-c', 'copy', piece]);
    const detect = await run(whisper, ['-m', generalModel, '-l', 'auto', '-dl', '-t', threads, '-f', piece], { maxBuffer: 16 * 1024 * 1024 }).catch((err) => err);
    const detected = parseDetectedLanguage(`${detect?.stderr || ''}${detect?.stdout || ''}`);
    // „Kakskeelne tuvastus” (2026-12-21): the learner's chunk is Russian when the detector says so with p ≥ ruSure (0.8,
    // as since the ASR audit); the teacher's from 0.5. Optional (cfg.ruConf, env NIGHT_RU_CONF, off by default): a
    // learner chunk is Russian only when large-v3-turbo's Russian reading is also sure (lib.js russianVerdict, the live
    // rule), else it is read in Estonian (`langUnsure` when half sure). Measured 22.12.2026 on 60 min of learner audio:
    // on the night's long chunks this rule read 44 Russian chunks as Estonian and only ~10 of them were Estonian, so
    // the night keeps the detector rule; the live text (short files) uses the full rule.
    const ruSure = learner ? (cfg.ruSure ?? 0.8) : 0.5;
    let lang = chooseLanguage(detected, lessonLang, { ruMin: ruSure });
    // -ojf: token probabilities, so words whisper was unsure of are marked in the transcript
    let json = await decode(piece, lang);
    let verdict = lang === 'ru' ? 'ru' : 'et';
    if (learner && lang === 'ru' && Number.isFinite(cfg.ruConf)) {
      verdict = russianVerdict(detected?.p, meanWordP(json), { sure: ruSure, conf: cfg.ruConf, doubt: cfg.ruDoubt ?? RU_DOUBT });
      if (verdict !== 'ru') {
        stats.ruToEt = (stats.ruToEt || 0) + 1;
        lang = 'et';
        json = await decode(piece, 'et');
      }
    }
    const note = languageNote(verdict, detected?.lang === 'ru' ? detected.p : NaN);
    if (note.langUnsure) stats.langUnsure = (stats.langUnsure || 0) + 1;
    if (lang === 'ru') stats.ruChunks = (stats.ruChunks || 0) + 1;
    stats.chunks = (stats.chunks || 0) + 1;
    // the learner's word times (MEASURES_SPEC F1–F5), not the teacher's: the document stays small
    let got = parseWhisperJson(json, { speaker, offsetMs: offsetMs + chunk.startMs, wordTimes: speaker === 'student' }).filter((line) => !isEnglishNoise(line.text, lang)).map((line) => ({ ...line, lang, ...note }));
    if (learner && lang === 'et') {
      got = got.map(markEnglish);
      if (cfg.secondPass && got.length) {
        // the second reading cuts the sound differently: the chunk's finer parts (the default grouping, as before
        // 2026-12-18) one by one — the audit's main source of unstable words; a chunk of one part: another beam
        const parts = Array.isArray(chunk.parts) ? chunk.parts.filter((p) => p.endMs - p.startMs >= 400) : [];
        let alt = '';
        if (parts.length >= 2) {
          const texts = [];
          for (const [k, p] of parts.entries()) {
            const sub = `${src}.${index}.p${k}.wav`;
            await run(ffmpeg, ['-y', '-loglevel', 'error', '-ss', String(p.startMs / 1000), '-t', String((p.endMs - p.startMs) / 1000), '-i', wav, '-c', 'copy', sub]);
            texts.push(rawText(await decode(sub, 'et', [], '.alt')));
            fs.rmSync(sub, { force: true });
          }
          alt = texts.join(' ');
          stats.secondPassCut = (stats.secondPassCut || 0) + 1;
        } else {
          alt = rawText(await decode(piece, 'et', ALT_ARGS, '.alt'));
        }
        got = markDisagreement(got, alt);
        stats.secondPass = (stats.secondPass || 0) + 1;
      }
    }
    if (learner && lang === 'ru' && cfg.mixed && cfg.isKnownEt && mixedCandidate(detected, got.map((l) => l.text).join(' '))) {
      const runs = estonianRuns(rawText(await decode(piece, 'et', [], '.et')), cfg.isKnownEt);
      stats.mixedTried = (stats.mixedTried || 0) + 1;
      if (runs.length) {
        const text = runs.join(' … ');
        stats.mixedLines = (stats.mixedLines || 0) + 1;
        stats.mixedWords = (stats.mixedWords || 0) + text.split(/\s+/).filter((w) => /\p{L}/u.test(w)).length;
        // a little after the Russian line, so the dialogue keeps the Russian line first
        got.push({ speaker, startMs: offsetMs + chunk.startMs + 1, endMs: offsetMs + chunk.endMs, text, lang: 'et', mixed: true });
      }
    }
    fs.rmSync(piece, { force: true });
    lines.push(...got);
    onChunk();
  }
  return lines;
}

module.exports = { transcribeChunks, ALT_ARGS, rawText };
