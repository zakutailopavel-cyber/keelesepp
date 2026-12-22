'use strict';
// „Räägi” on the school Mac (docs/RAAGI_APP.md „Maci pakkuja”): one learner turn → Liis' answer. Pure orchestration;
// every tool comes in as a function so the tests run without whisper, Ollama or Firebase.
//   1. the learner's recording → 16 kHz wav (ffmpeg)
//   2. speech → text: Russian/Estonian detection + the Estonian model (the live-lesson code, liveAsr.js)
//   3. the sentence is judged by the SAME rules as the app's offline tutor (crm-v2 …/raagi/engine, scripted respond)
//   4. only when the rules cannot tell (an answer outside the topic's patterns) the local language model is asked
//      whether the sentence is right and what the right one is — short, with a time limit; on any trouble Liis
//      keeps the rules' answer
// The answer document: { status: 'done', heard, lang, judgement, reply, say, advance, together?, answer?, choices?,
//   ms: { download, wav, lid, ru, asr, judge, llm, total }, models }

const RU_COACH = Object.freeze({ et: 'Proovi eesti keeles! Ütle veel kord.', ru: 'Попробуй по-эстонски! Скажи ещё раз.' });

function llmPrompt({ question, answer }) {
  return [
    'Sa oled eesti keele õpetaja. Õppija tase on A2. Küsimus ja õppija vastus on allpool.',
    'Otsusta, kas vastus on grammatiliselt õige eesti keel ja sobib küsimusele. Kui ei ole, kirjuta sama mõttega õige lause,',
    'muuda võimalikult vähe ja ära lisa uut sisu. Kui lause on õige, siis ok: true ka siis, kui vastus on lühike või kaudne.',
    'Vasta AINULT JSON-iga: {"ok": true|false, "corrected": "õige lause või tühi"}',
    `Küsimus: ${question}`,
    `Vastus: ${answer}`,
  ].join('\n');
}

// the model sometimes „corrects” a right sentence by adding content: the learner's whole sentence at the start of the
// correction (punctuation aside) is not an error
const flat = (s) => String(s || '').toLocaleLowerCase('et').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function sameStart(heard, corrected) { const h = flat(heard); return Boolean(h) && (flat(corrected) === h || flat(corrected).startsWith(`${h} `)); }

function parseLlm(text) {
  const m = String(text || '').match(/\{[\s\S]*\}/);
  if (!m) return null;
  try {
    const j = JSON.parse(m[0]);
    if (typeof j.ok !== 'boolean') return null;
    const corrected = String(j.corrected || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    return { ok: j.ok, corrected };
  } catch { return null; }
}

/**
 * @param turn   the tutorTurns document ({ step, attempt, audioPath?, text?, format })
 * @param deps   { download(path) → file, toWav(file) → wav, hear(wav) → { text, lang, p?, ms }, engine: { respond, stepById,
 *               diffSpan }, llm?(prompt) → text, now(), log() }
 */
async function processTurn(turn, deps) {
  const now = deps.now || Date.now;
  const t0 = now();
  const ms = {};
  const step = deps.engine.stepById(turn.step);
  if (!step) return { status: 'failed', error: 'unknown step', ms: { total: now() - t0 } };
  let heard = String(turn.text || '').trim();
  let lang = 'et';
  if (!heard && turn.audioPath) {
    let t = now();
    const file = await deps.download(turn.audioPath);
    ms.download = now() - t;
    t = now();
    const wav = await deps.toWav(file);
    ms.wav = now() - t;
    const out = await deps.hear(wav);
    Object.assign(ms, out.ms || {});
    heard = String(out.text || '').replace(/\s+/g, ' ').trim();
    lang = out.lang || 'et';
  }
  if (!heard) return { status: 'done', heard: '', choices: [...step.examples], ms: { ...ms, total: now() - t0 } };
  if (lang === 'ru') {
    const judgement = { verdict: 'unclear', said: heard, rule: '' };
    if ((turn.attempt || 0) > 0) {
      return { status: 'done', heard, lang, judgement, reply: { et: `Ütleme koos: ${step.model}`, ru: `Скажем вместе: ${step.model}` }, say: ['Ütleme koos:', step.model], advance: true, together: step.model, ms: { ...ms, total: now() - t0 } };
    }
    return { status: 'done', heard, lang, judgement, reply: RU_COACH, say: [], advance: false, ms: { ...ms, total: now() - t0 } };
  }
  let t = now();
  let result = await deps.engine.respond({ stepId: turn.step, text: heard, attempt: turn.attempt || 0, lenient: false });
  ms.judge = now() - t;
  let model = '';
  // outside the rules the local model may find an error; it never makes a sentence „unclear”: no answer, an unsure
  // answer or an answer without a real correction → the sentence counts as right (owner 22.12.2026)
  let llmError = null;
  if (result.judgement.verdict === 'unclear' && deps.llm && turn.step !== 'nimi') {
    t = now();
    const verdict = parseLlm(await deps.llm(llmPrompt({ question: step.ask.et, answer: heard })).catch((err) => { deps.log?.('llm', err.message); return ''; }));
    ms.llm = now() - t;
    model = deps.llmModel || 'llm';
    if (verdict && !verdict.ok && verdict.corrected && !sameStart(heard, verdict.corrected)) llmError = verdict.corrected;
  }
  if (llmError) {
    const judgement = { verdict: 'error', said: heard, corrected: llmError, span: deps.engine.diffSpan(heard, llmError), rule: step.rule && step.rule !== 'kysi' ? step.rule : '', via: 'llm' };
    const base = await deps.engine.respond({ stepId: turn.step, text: '', attempt: turn.attempt || 0, lenient: false }).catch(() => null);
    result = (turn.attempt || 0) > 0
      ? { judgement, reply: { et: `Ütleme koos: ${llmError}`, ru: `Скажем вместе: ${llmError}` }, say: ['Ütleme koos:', llmError], advance: true, together: llmError }
      : { judgement, reply: base?.reply || { et: `Peaaegu! ${step.retry.et}`, ru: `Почти! ${step.retry.ru}` }, say: base?.say || ['Peaaegu!', step.retry.et], advance: false };
  } else if (result.judgement.verdict === 'unclear') {
    result = await deps.engine.respond({ stepId: turn.step, text: heard, attempt: turn.attempt || 0, lenient: true });
    if (model && result.judgement.verdict === 'ok') result = { ...result, judgement: { ...result.judgement, via: 'llm' } };
  }
  return { status: 'done', heard, lang, ...result, ms: { ...ms, total: now() - t0 }, ...(model ? { models: { llm: model } } : {}) };
}

module.exports = { processTurn, llmPrompt, parseLlm, sameStart, RU_COACH };
