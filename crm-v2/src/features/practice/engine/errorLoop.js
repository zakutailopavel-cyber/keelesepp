// „Vea ring” (2026-12-21, docs/PRACTICE_ENGINE.md § Vea ring): an error the teacher CONFIRMED („✓ Vigade hulka” in the
// live speech card / Abiline, „Vea ringi” in „Tunni analüüs”) becomes a small personal card set in the learner's Harjuta:
//   1 vali   his own sentence („Tunnis ütlesid nii: Ma lähen poes”) → pick the right form (ownSentences.js choice)
//   2 ütle   say the right sentence aloud 🎙 — the recording is stored (Storage homework/{studentId}/vearing_…), never
//            graded in the browser; the teacher (or later the school Mac) listens to it from „Profiil”
//   3 uus    the same form in a NEW sentence (transfer): a sentence of a course lesson he has HAD (coveredPool) or of his
//            other corrected lesson sentences that holds the very same word form — nothing is invented; none found → the
//            set has two cards and the staff page says so
// Schedule: the existing own-sentence schedule (ownSchedule.js, users/{uid}.practice.own) with its own gaps: first the
// next morning (+1 day, `visibleFrom`), right → +7 days, right → +21 days, right on day 21 → learned (`done`). A wrong
// answer of card 1 or 3 starts again the next day. Card 2 never moves the schedule.
// Mastery for staff („Profiil” → Rääkimine): „Parandatud ✓” = the day-21 review passed AND no later analysed lesson has
// the same error again (same wrong word → same right word); a later lesson with it → „Kordub”. Pure; no Firebase.
//
// Data: `practiceErrors/{id}` (firestore.rules): { studentId, teacherUid, said, corrected, span: { said: [a, b],
// corrected: [a, b] }, kind?, rule?, date, visibleFrom, invitationId?, recordingId?, createdAt } — the teacher of the
// card or an admin creates / deletes; the learner's own account reads (never a parent); nothing is updated.
import { createSeededRandom } from '../../worksheet-generator/engine/seed.js';
import { normalizeAnswer } from './compare.js';

export const LOOP_GAPS = Object.freeze([7, 21]); // after the first time (+1 day): +7, then +21, then learned
export const LOOP_MAX = 2; // at most this many error sets in one practice (3 cards each)
export const LOOP_FIELDS = Object.freeze(['studentId', 'teacherUid', 'said', 'corrected', 'span', 'kind', 'rule', 'date', 'visibleFrom', 'invitationId', 'recordingId', 'createdAt']);
const TRANSFER_MAX_WORDS = 14;
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const ID = /^[a-z0-9]{1,40}$/;
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const wordsOf = (text) => clean(text).split(' ').filter(Boolean);
const PUNCT = /^[.,!?;:„”“"«»‚‘’'()[\]…–—-]+|[.,!?;:„”“"«»‚‘’'()[\]…–—-]+$/g;
const bare = (token) => String(token || '').replace(PUNCT, '').toLocaleLowerCase('et');
// the live error kind → its „Miks?” rule card (ruleCards.js); other kinds have no single card
const KIND_RULE = { sõnajärg: 'word-order' };

// a new document id that is also a valid own-sentence key (practice.own keys: [a-z0-9]{1,40})
export function newLoopId(random = Math.random) {
  let out = 'v';
  while (out.length < 20) out += Math.floor(random() * 36).toString(36);
  return out;
}
// the id of the set of one „Tunni analüüs” sentence: one per sentence, so a second press finds it („juba ringis”)
export const analysisLoopId = (key) => (ID.test(String(key || '')) ? `a${key}`.slice(0, 40) : '');

// the morning after `now` at 08:00 Tallinn winter time (06:00 UTC; 09:00 in summer) — the same „next morning” as the
// lesson sentences of the school Mac
export function nextMorning(now = Date.now()) {
  const day = new Date(Number(now) + 2 * 3600000).toISOString().slice(0, 10); // the Tallinn date (EET)
  return new Date(Date.parse(`${day}T06:00:00.000Z`) + 86400000).toISOString();
}

const isRange = (r, max) => Array.isArray(r) && r.length === 2 && Number.isInteger(r[0]) && Number.isInteger(r[1]) && r[0] >= 0 && r[0] <= r[1] && r[1] <= max;

/**
 * The document to create for one confirmed error, or null when it cannot make a practice (no sentence, nothing changed,
 * the place of the error does not fit). `said` / `corrected` = his sentence and the right one; `span` = the changed
 * words [from, to) in each.
 */
export function loopRecord({ studentId, teacherUid, said, corrected, span, kind = '', rule = '', date, visibleFrom, invitationId = '', recordingId = '', createdAt }) {
  const s = clean(said).slice(0, 300);
  const c = clean(corrected).slice(0, 300);
  if (!studentId || !teacherUid || !s || !c || normalizeAnswer(s) === normalizeAnswer(c)) return null;
  if (!isRange(span?.said, wordsOf(s).length) || !isRange(span?.corrected, wordsOf(c).length)) return null;
  if (!ISO.test(String(date || ''))) return null;
  return {
    studentId: String(studentId), teacherUid: String(teacherUid), said: s, corrected: c,
    span: { said: [...span.said], corrected: [...span.corrected] },
    ...(kind ? { kind: String(kind).slice(0, 40) } : {}),
    ...(rule || KIND_RULE[kind] ? { rule: String(rule || KIND_RULE[kind]).slice(0, 40) } : {}),
    date, visibleFrom: String(visibleFrom || ''),
    ...(invitationId ? { invitationId: String(invitationId).slice(0, 200) } : {}),
    ...(recordingId ? { recordingId: String(recordingId).slice(0, 200) } : {}),
    createdAt: String(createdAt || new Date().toISOString()),
  };
}

/**
 * The stored sets as the lesson-stats shape ownSentencePairs() reads: one pseudo-lesson per set, its one sentence keyed
 * by the set's id and marked `loop`. Sets with an id that is not a valid key are left out.
 */
export function loopStats(docs = []) {
  return (Array.isArray(docs) ? docs : [])
    .filter((d) => d && ID.test(String(d.id || '')) && clean(d.said) && clean(d.corrected))
    .map((d) => ({
      id: d.id, date: String(d.date || ''), visibleFrom: String(d.visibleFrom || ''), loop: true,
      practice: [{ key: d.id, said: d.said, corrected: d.corrected, span: d.span || null, rule: d.rule || '', topic: '', loop: true }],
    }));
}

// the right word and his wrong word of a one-word set (punctuation off), or null
export function loopWords(pair) {
  const span = pair?.span;
  if (!span || span.said?.[1] - span.said?.[0] !== 1 || span.corrected?.[1] - span.corrected?.[0] !== 1) return null;
  const right = bare(wordsOf(pair.corrected)[span.corrected[0]]);
  const wrong = bare(wordsOf(pair.said)[span.said[0]]);
  return right && wrong && right !== wrong ? { right, wrong } : null;
}

/**
 * The transfer sentence: another sentence (course sentences he has had, his other corrected sentences) that holds the
 * same right word form, ≤ TRANSFER_MAX_WORDS words, not his own sentence. → a pair { said, corrected, span } where `said`
 * has his wrong word in that place (for the choice), or null.
 */
export function transferPair(pair, sentences = [], seed = 'uus') {
  const w = loopWords(pair);
  if (!w) return null;
  const own = new Set([normalizeAnswer(pair.corrected), normalizeAnswer(pair.said)]);
  const seen = new Set();
  const found = [];
  sentences.forEach((text) => {
    const sentence = clean(text);
    const key = normalizeAnswer(sentence);
    if (!sentence || seen.has(key) || own.has(key)) return;
    seen.add(key);
    const tokens = wordsOf(sentence);
    if (tokens.length < 3 || tokens.length > TRANSFER_MAX_WORDS) return;
    const at = tokens.findIndex((t) => bare(t) === w.right);
    if (at >= 0) found.push({ sentence, at });
  });
  if (!found.length) return null;
  const pick = found[Math.floor(createSeededRandom(`loop|${seed}|${pair.key || ''}`)() * found.length)];
  const tokens = wordsOf(pick.sentence);
  const lead = tokens[pick.at].match(/^[.,!?;:„”“"«»‚‘’'()[\]…–—-]+/)?.[0] || '';
  const tail = tokens[pick.at].match(/[.,!?;:„”“"«»‚‘’'()[\]…–—-]+$/)?.[0] || '';
  const original = wordsOf(pair.said)[pair.span.said[0]].replace(PUNCT, '');
  const said = [...tokens.slice(0, pick.at), `${lead}${original}${tail}`, ...tokens.slice(pick.at + 1)].join(' ');
  return { said, corrected: pick.sentence, span: { said: [pick.at, pick.at + 1], corrected: [pick.at, pick.at + 1] } };
}

// whether a later analysed lesson has the same error again: the same wrong word corrected to the same right word
function recursIn(loop, recordings = []) {
  const w = loopWords(loop);
  if (!w) return null;
  for (const rec of recordings) {
    const date = String(rec?.date || rec?.startedAt || rec?.createdAt || '').slice(0, 10);
    if (!date || date <= String(loop.date || '')) continue;
    const errors = Array.isArray(rec?.analysis?.errors) ? rec.analysis.errors : [];
    const hit = errors.find((e) => {
      const said = wordsOf(e?.said).map(bare);
      const right = wordsOf(e?.corrected).map(bare);
      return said.includes(w.wrong) && right.includes(w.right) && !right.includes(w.wrong);
    });
    if (hit) return { date, said: clean(hit.said) };
  }
  return null;
}

/**
 * The staff state of one set: { key, state: 'waiting' | 'practising' | 'fixed' | 'recurs', label, step, next, voice,
 * again } — `own` = users/{uid}.practice.own of the learner, `recordings` = his analysed lessons (any order).
 *   waiting     not practised yet (shown from `visibleFrom`)
 *   practising  on the schedule (step 1 = passed +1 day, 2 = passed +7 days)
 *   fixed       the day-21 review passed and no later lesson has it again („Parandatud ✓”)
 *   recurs      a later analysed lesson has the same error („Kordub”) — whatever the practice says
 */
export function loopStatus(loop, own = {}, recordings = []) {
  const entry = own && typeof own === 'object' ? own[loop?.id] : null;
  const step = Math.max(0, Math.floor(Number(entry?.step) || 0));
  const again = recursIn(loop, recordings);
  const voice = typeof entry?.voice === 'string' ? entry.voice : '';
  const base = { key: loop?.id || '', step, next: entry?.next || '', at: entry?.at || '', voice, again };
  if (again) return { ...base, state: 'recurs', label: 'Kordub' };
  if (entry?.done && step >= LOOP_GAPS.length + 1) return { ...base, state: 'fixed', label: 'Parandatud ✓' };
  if (!entry) return { ...base, state: 'waiting', label: 'Ootab harjutamist' };
  return { ...base, state: 'practising', label: `Harjutab · ${Math.min(step, LOOP_GAPS.length)}/${LOOP_GAPS.length + 1} kordust` };
}
