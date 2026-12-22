// The SCRIPTED tutor provider (docs/RAAGI_APP.md „Mootor”): Liis answers with pre-written lines of the topic, the
// learner's sentence is checked by engine/match.js. Works fully offline — no speech recognition, no language model,
// no paid service. The same interface will be implemented by the server provider (functions/raagi-tutor-core.js)
// once the cost study is approved:
//   provider.id                         'scripted' | 'server'
//   provider.turn({ stepId, attempt, blob?, text?, seconds, format, session })
//        → { heard: string, judgement, reply: { et, ru }, say: [line], advance, together?, answer?, audioUrl?, via, ms? }
//          (`say` = the reply as lines of the pre-recorded voice bank, content/voiceLines.js; played one after another)
//        | { heard: null, choices: string[] }   (the recording was not understood: the learner chooses / types)
//   provider.speak(text, { rate })      → Promise<boolean>  (true = it was spoken aloud)
// The school Mac provider (engine/macProvider.js) answers the same way; `respond()` below is also what the Mac worker
// runs after its speech recognition (tools/raagi-worker), so both judge a sentence identically.
import { ALL_RULES as RULES, ALMOST, PRAISE, TOGETHER, stepById, topicOfStep } from '../content/topics.js';
import { askedBack, judge } from './match.js';

// the device's own Estonian voice, when it has one (most phones do not): nothing is sent anywhere
function estonianVoice(synth) {
  try { return (synth?.getVoices?.() || []).find((v) => /^et(-|_|$)/i.test(v.lang)) || null; } catch { return null; }
}

export function speakWithDevice(text, { rate = 1, synth = globalThis.speechSynthesis, Utterance = globalThis.SpeechSynthesisUtterance } = {}) {
  const voice = estonianVoice(synth);
  if (!voice || !Utterance || !text) return Promise.resolve(false);
  return new Promise((resolve) => {
    try {
      synth.cancel();
      const u = new Utterance(text);
      u.voice = voice; u.lang = voice.lang; u.rate = rate;
      u.onend = () => resolve(true); u.onerror = () => resolve(false);
      synth.speak(u);
    } catch { resolve(false); }
  });
}

const pick = (list, seed) => list[Math.abs(seed) % list.length];

export function createScriptedProvider({ speak = speakWithDevice } = {}) {
  let turn = 0;
  return {
    id: 'scripted',
    // no speech recognition offline: a recording → the learner picks (or types) what he said
    async turn({ stepId, attempt = 0, blob = null, text = '' }) {
      if (!String(text || '').trim()) return blob ? { heard: null, choices: [...(stepById(stepId)?.examples || [])] } : null;
      return { heard: String(text).trim(), via: 'scripted', ...(await this.respond({ stepId, text, attempt })) };
    },
    // `lenient` (default): a sentence the rules cannot decide and that has no known error counts as right — a correct
    // sentence is never „Peaaegu!”. The Mac worker passes lenient: false and asks its language model first.
    async respond({ stepId, text, attempt = 0, lenient = true }) {
      const step = stepById(stepId);
      let judgement = judge(stepId, text);
      turn += 1;
      // a question back to Liis inside an answer step: right; she answers it and asks again (the step stays open)
      const answers = topicOfStep(stepId)?.LIIS_ANSWERS || {};
      const back = step?.kind !== 'ask' && judgement.verdict === 'unclear' ? askedBack(text, stepId) : null;
      if (back) {
        const answer = answers[back.topic] || answers.other;
        return { judgement: { ...back, asked: true }, reply: { et: `${answer.et} ${step?.ask?.et || ''}`.trim(), ru: `${answer.ru} ${step?.ask?.ru || ''}`.trim() }, say: [answer.et, step?.ask?.et].filter(Boolean), advance: false, stay: true, answer: true };
      }
      if (judgement.verdict === 'unclear' && lenient && !/\p{Script=Cyrillic}/u.test(String(judgement.said)) && String(judgement.said).split(/\s+/).filter(Boolean).length >= 2) {
        judgement = { ...judgement, verdict: 'ok', lenient: true };
      }
      if (judgement.verdict === 'ok') {
        if (step?.kind === 'ask') {
          const answer = answers[judgement.topic] || answers.other;
          return { judgement, reply: answer, say: [answer.et], advance: true, answer: true };
        }
        const praise = attempt > 0 ? { et: 'Nüüd on õige!', ru: 'Теперь правильно!' } : pick(PRAISE, turn);
        const line = step?.reply && attempt === 0 ? step.reply : null;
        const reply = !line ? praise : line.et === praise.et ? line : { et: `${praise.et} ${line.et}`, ru: `${praise.ru} ${line.ru}` };
        return { judgement, reply, say: !line || line.et === praise.et ? [reply.et] : [praise.et, line.et], advance: true };
      }
      if (attempt === 0) {
        // „Peaaegu! Kust sa pärit oled? Ütle veel kord.” — the right form is shown under „Sina”
        return { judgement, reply: { et: `${ALMOST.et} ${step?.retry?.et || ''}`.trim(), ru: `${ALMOST.ru} ${step?.retry?.ru || ''}`.trim() }, say: [ALMOST.et, step?.retry?.et].filter(Boolean), advance: false };
      }
      // the second miss: Liis says it together with him and goes on
      const model = judgement.corrected || step?.model || '';
      return { judgement, reply: { et: `${TOGETHER.et} ${model}`, ru: `${TOGETHER.ru} ${model}` }, say: [TOGETHER.et, model], advance: true, together: model };
    },
    speak,
  };
}

export const ruleLine = (key) => (RULES[key] ? `${RULES[key].et} · ${RULES[key].ru}` : '');
