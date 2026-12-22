// The judges of the topics after „Tutvumine” (which lives in engine/match.js): step id → judge, topic id → „ask Liis”.
import * as pere from './pere.js';
import * as paev from './paev.js';
import * as kodu from './kodu.js';
import * as kohvik from './kohvik.js';

export const TOPIC_JUDGES = Object.freeze({
  steps: { ...pere.STEP_JUDGES, ...paev.STEP_JUDGES, ...kodu.STEP_JUDGES, ...kohvik.STEP_JUDGES },
  ask: { pere: pere.ASK, paev: paev.ASK, kodu: kodu.ASK, kohvik: kohvik.ASK },
});
