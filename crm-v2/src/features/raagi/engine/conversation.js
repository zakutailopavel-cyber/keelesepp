// One conversation of „Räägi” (docs/RAAGI_APP.md „Mootor”): the same engine for Kõne (all steps) and Vestlus (the
// quick review). Provider-agnostic: the scripted provider now, the server provider later. Pure state + async provider
// calls; the screens only render `state` and call `answer()`.
//   const talk = createConversation({ format: 'kone', stepIds, provider });
//   talk.state            → { format, stepIds, index, attempt, log, startedAt, endedAt, done }
//   talk.current()        → the step (content STEPS) to ask now, or null when done
//   await talk.turn({ blob | text }) → { heard, judgement, reply, advance, together?, answer?, audioUrl? } | { needsChoice, choices }
import { stepById, topicById } from '../content/topics.js';

export function createConversation({ format, topic = 'tutvumine', stepIds = topicById(topic).STEPS.map((s) => s.id), provider, now = () => Date.now() }) {
  const state = { format, topic: topicById(topic).id, stepIds: [...stepIds], index: 0, attempt: 0, log: [], startedAt: now(), endedAt: null, done: false };
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn(state));
  return {
    state,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    current() { return state.done ? null : stepById(state.stepIds[state.index]); },
    // one turn: a recording (`blob`) or a typed / chosen sentence (`text`). A provider that cannot hear the recording
    // (scripted, or the Mac did not answer in time) returns { heard: null, choices } — nothing is logged, the screen
    // asks „Mida sa ütlesid?” and calls turn({ text }) with the choice.
    async turn({ blob = null, text = '', seconds = 0 } = {}) {
      const step = this.current();
      if (!step || (!blob && !String(text || '').trim())) return null;
      const result = await provider.turn({ stepId: step.id, attempt: state.attempt, blob, text: String(text || '').trim(), seconds, format: state.format, session: state.startedAt });
      if (!result || result.heard === null) return { needsChoice: true, choices: result?.choices || step.examples };
      state.log.push({ step: step.id, attempt: state.attempt, text: result.heard, at: now(), ...result.judgement, ...(result.together ? { together: result.together } : {}), ...(result.via ? { via: result.via } : {}) });
      if (result.stay) {
        // a question back to Liis: logged, but the step is still open and no try is used
        state.log[state.log.length - 1].asked = true;
      } else if (result.advance) {
        state.index += 1;
        state.attempt = 0;
        if (state.index >= state.stepIds.length) { state.done = true; state.endedAt = now(); }
      } else {
        state.attempt += 1;
      }
      emit();
      return result;
    },
    answer(text) { return this.turn({ text }); },
    // leave early (the ✕): what was answered still counts
    stop() { if (!state.done) { state.done = true; state.endedAt = now(); emit(); } },
  };
}

// per step: the first try and, after an error, the second
export function stepOutcomes(log = []) {
  const byStep = new Map();
  log.filter((entry) => !entry.asked).forEach((entry) => {
    const item = byStep.get(entry.step) || { step: entry.step, tries: [] };
    item.tries.push(entry);
    byStep.set(entry.step, item);
  });
  return [...byStep.values()].map(({ step, tries }) => {
    const first = tries[0];
    const second = tries[1];
    return {
      step,
      first: first.verdict === 'ok',
      fixed: first.verdict !== 'ok' && second?.verdict === 'ok',
      error: first.verdict === 'error' ? first : second?.verdict === 'error' ? second : null,
      tries,
    };
  });
}
