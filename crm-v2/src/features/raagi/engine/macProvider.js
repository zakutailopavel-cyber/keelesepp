// The school Mac as Liis (docs/RAAGI_APP.md „Maci pakkuja”): the learner's recording goes to the Mac
// (tools/raagi-worker), which hears it (whisper, Estonian + Russian detection), judges it with the SAME rules as the
// scripted provider (engine/match.js via scriptedProvider.respond), asks the local language model only when the
// sentence is outside the rules, and answers within seconds. When the Mac does not answer in time (switched off,
// busy) the turn falls back to the scripted provider: the learner picks what he said — the lesson never stops.
import { createScriptedProvider } from './scriptedProvider.js';
import { sessionId } from './session.js';

const EXT = (type) => (/mp4|m4a|aac/.test(type) ? 'm4a' : /ogg/.test(type) ? 'ogg' : 'webm');

export function createMacProvider({ studentId, studentUid, api, fallback = createScriptedProvider(), timeoutMs = 12000, now = () => Date.now() }) {
  return {
    id: 'mac',
    speak: fallback.speak,
    async turn({ stepId, attempt = 0, blob = null, text = '', format = 'kone', session }) {
      const t0 = now();
      const id = sessionId(studentId, t0);
      let answer = null;
      try {
        const audioPath = blob ? `homework/${studentId}/raagi_${id}.${EXT(String(blob.type || ''))}` : '';
        if (blob) await api.upload(audioPath, blob);
        await api.create(id, {
          studentId, studentUid, session: sessionId(studentId, session || t0), format, step: stepId, attempt,
          audioPath, ...(text ? { text: String(text).slice(0, 300) } : {}), status: 'new', createdAt: new Date(t0).toISOString(),
        });
        answer = await api.waitFor(id, timeoutMs);
      } catch { answer = null; }
      if (!answer || answer.status !== 'done') {
        const out = await fallback.turn({ stepId, attempt, blob, text });
        return out ? { ...out, via: 'scripted-fallback' } : out;
      }
      if (!String(answer.heard || '').trim()) return { heard: null, choices: answer.choices || [], via: 'mac' };
      let audioUrl = '';
      if (answer.replyAudioPath) audioUrl = await api.audioUrl(answer.replyAudioPath).catch(() => '');
      return {
        heard: answer.heard, judgement: answer.judgement, reply: answer.reply, say: answer.say || [], advance: Boolean(answer.advance),
        ...(answer.together ? { together: answer.together } : {}), ...(answer.answer ? { answer: true } : {}), ...(answer.stay ? { stay: true } : {}),
        ...(audioUrl ? { audioUrl } : {}), lang: answer.lang || 'et', via: 'mac', ms: { ...(answer.ms || {}), total: now() - t0 },
      };
    },
  };
}
