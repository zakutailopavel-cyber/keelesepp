// Liis' voice bank (docs/RAAGI_APP.md „Hääl”): every fixed line the tutor says, recorded ONCE on the school Mac with a
// local open TTS model (tools/raagi-worker/tts/pregen.py) and shipped as static files (public/raagi/voice/<key>.m4a,
// index public/raagi/voice/index.json). A reply is played as a list of these lines (`say`); a line that is not in the
// bank (a learner's own sentence, a name) is shown as text only. No voice service is called while learning.
import { ALMOST, FINISH, HOME_PLACES, LIIS_ANSWERS, NOTEBOOK, ORIGIN_PLACES, PRAISE, STEPS, TOGETHER } from './tutvumine.js';

const COUNTRIES = ['Ukraina', 'Venemaa', 'Eesti', 'Läti', 'Leedu', 'Soome', 'Poola', 'Saksamaa', 'Valgevene', 'Moldova', 'Gruusia', 'Armeenia', 'Kasahstan', 'Usbekistan'];

export function voiceLines() {
  const lines = new Set();
  const add = (s) => { const t = String(s || '').trim(); if (t) lines.add(t); };
  STEPS.forEach((s) => { add(s.ask.et); add(s.retry.et); add(s.reply?.et); add(s.model); add(s.examples[0]); });
  PRAISE.forEach((p) => add(p.et));
  add(ALMOST.et); add(TOGETHER.et); add('Nüüd on õige!'); add(FINISH.et);
  Object.values(LIIS_ANSWERS).forEach((a) => add(a.et));
  HOME_PLACES.forEach((p) => add(`Ma elan ${p.ine}.`));
  ORIGIN_PLACES.filter((p) => COUNTRIES.includes(p.nom)).forEach((p) => add(`Ma olen pärit ${p.ela}.`));
  NOTEBOOK.forEach((page) => { page.lines.forEach((l) => add(l.text)); page.checks.forEach((c) => add(c.full)); });
  add('Mul on kaks last.'); add('Mul ei ole lapsi.'); add('Ma räägin eesti keelt.'); add('Ma töötan.'); add('Ma õpin.');
  return [...lines];
}

// the file of a line: a short stable hash (FNV-1a) of the text
export function voiceKey(text) {
  let h = 0x811c9dc5;
  for (const ch of String(text).trim()) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
