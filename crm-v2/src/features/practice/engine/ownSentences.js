// The learner's own wrong sentences as practice items (owner 2026-11-09 „Täna”: „my mistakes” had two sources and two
// drills). Both sources merge here, one sentence once:
//   words   „Sinu lause” cards in studentWords (the teacher saves them after a lesson: word = right, translation =
//           „Sinu lause: <what he said>”) — these are on the SRS, so an answer here moves their schedule (wordId)
//   lesson  pairs { said, corrected } of his recorded lessons (pets.lessonStats → practice), the pet's old „Paranda”
// Each becomes a „Paranda viga” item (transform + fix): his sentence is shown, he builds the right one from its words
// (typed when it is long). Nothing invented: the right sentence is the teacher's / the model's correction. Pure.
//
// „Harjuta õpilase enda lausetest” (owner 2026-12-09, mockup harjuta-own 01, PR 3 of 3): a lesson item the school Mac
// wrote with `key` / `span` / `rule` (tools/lesson-transcriber/analysis.js petPractice) is shown as „Paranda oma lause”:
//   - only from the lesson's `visibleFrom` on (the next morning 8:00) and not when the teacher turned it off (`hidden`)
//   - only when due on its own schedule (ownSchedule.js: 1 → 3 → 7 days, users/{uid}.practice.own)
//   - the changed place is framed in his sentence; one word changed → pick the right form of 3 (a short sentence) or
//     type the word (a longer one); more words → tiles / typed as before
//   - after the answer the whole right sentence and the rule card of `rule` (ruleCards.js; no card → no rule)
// „Vea ring” (errorLoop.js, 2026-12-21): a sentence of a teacher-confirmed error (`loop`) comes as up to three cards —
// the choice above, „Ütle valjusti” (type 'say') and the same form in a new sentence — on the +1 → +7 → +21 schedule.
// Old documents ({ said, corrected } only, no visibleFrom) work as before.
import { createSeededRandom } from '../../worksheet-generator/engine/seed.js';
import { normalizeAnswer } from './compare.js';
import { tilesOf } from './items.js';
import { RULE_CARDS } from './ruleCards.js';
import { nextGap, ownDue } from './ownSchedule.js';
import { LOOP_GAPS, LOOP_MAX, transferPair } from './errorLoop.js';

export const OWN_PREFIX = 'Sinu lause:';
export const OWN_MAX = 3;
const TILE_MAX = 10;
export const CHOICE_MAX_WORDS = 8; // a one-word fix in a sentence of at most this many words is a choice of 3
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const time = (value) => Date.parse(value || '') || 0;
const wordsOf = (text) => String(text || '').split(/\s+/).filter(Boolean);
const EDGE_START = /^[.,!?;:„”“"«»‚‘’'()[\]…–—-]+/;
const EDGE_END = /[.,!?;:„”“"«»‚‘’'()[\]…–—-]+$/;
const KEY = /^[a-z0-9]{1,40}$/;

// the lesson's sentences are the learner's from `visibleFrom` on (an old document without it: at once)
export function visibleNow(stat, now = Date.now()) {
  const from = Date.parse(stat?.visibleFrom || '');
  return !Number.isFinite(from) || from <= now;
}

const isRange = (r, max) => Array.isArray(r) && r.length === 2 && Number.isInteger(r[0]) && Number.isInteger(r[1]) && r[0] >= 0 && r[0] <= r[1] && r[1] <= max;
// the Mac's `span` when it fits the two sentences, else null
export function spanOf(pair) {
  const span = pair?.span;
  if (!span || typeof span !== 'object') return null;
  if (!isRange(span.said, wordsOf(pair.said).length) || !isRange(span.corrected, wordsOf(pair.corrected).length)) return null;
  return { said: [...span.said], corrected: [...span.corrected] };
}

// how a lesson sentence is practised: 'choice' (one word, short sentence), 'word' (one word, longer), 'tiles', 'type'
export function ownTaskKind(pair) {
  const span = spanOf(pair);
  const right = wordsOf(pair?.corrected);
  if (span && span.said[1] - span.said[0] === 1 && span.corrected[1] - span.corrected[0] === 1 && span.said[0] === span.corrected[0]) {
    return right.length <= CHOICE_MAX_WORDS ? 'choice' : 'word';
  }
  const tiles = tilesOf(pair?.corrected);
  return tiles.length >= 2 && tiles.length <= TILE_MAX ? 'tiles' : 'type';
}

/**
 * [{ said, corrected, wordId?, word?, source, key?, span?, rule?, topic?, date?, lessonId?, step? }] — „Sinu lause”
 * cards first (due first), then lesson pairs; one sentence once. `schedule` = users/{uid}.practice.own (null: no
 * schedule filter, as „Minu vead” and the pet), `today` = 'YYYY-MM-DD'. A lesson sentence the teacher turned off
 * (`hidden`) or not yet visible (`visibleFrom`) never comes.
 */
export function ownSentencePairs({ words = [], stats = [], now = Date.now(), schedule = null, today = '' } = {}) {
  const seen = new Set();
  const out = [];
  const add = (pair) => {
    const key = normalizeAnswer(pair.corrected);
    if (!pair.said || !pair.corrected || !key || seen.has(key) || normalizeAnswer(pair.said) === key) return;
    seen.add(key);
    out.push(pair);
  };
  const due = (word) => !Number.isFinite(Date.parse(word?.dueAt || '')) || Date.parse(word.dueAt) <= now;
  words
    .filter((word) => clean(word?.translation).startsWith(OWN_PREFIX) && clean(word?.word))
    .sort((a, b) => Number(due(b)) - Number(due(a)) || time(a.dueAt) - time(b.dueAt))
    .forEach((word) => add({ said: clean(clean(word.translation).slice(OWN_PREFIX.length)), corrected: clean(word.word), wordId: word.id, word, source: 'words' }));
  stats.forEach((stat) => {
    if (!stat || !visibleNow(stat, now)) return;
    const hidden = stat.hidden && typeof stat.hidden === 'object' ? stat.hidden : {};
    (Array.isArray(stat.practice) ? stat.practice : []).forEach((pair) => {
      const key = KEY.test(String(pair?.key || '')) ? pair.key : '';
      if (key && hidden[key]) return;
      if (key && schedule && !ownDue(schedule[key], today)) return;
      const base = { said: clean(pair?.said), corrected: clean(pair?.corrected), source: 'lesson' };
      if (!key) { add(base); return; }
      add({
        ...base, key, span: spanOf(pair), rule: RULE_CARDS[pair.rule] ? pair.rule : '', topic: String(pair.topic || ''),
        date: String(stat.date || ''), lessonId: String(stat.id || ''), step: schedule?.[key]?.step || 0,
        ...(stat.loop || pair.loop ? { loop: true } : {}),
      });
    });
  });
  return out;
}

function mixed(tiles, random) {
  if (tiles.length < 2) return [...tiles];
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const out = [...tiles];
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.join(' ') !== tiles.join(' ')) return out;
  }
  return [...tiles].reverse();
}

/**
 * The lexicon's forms of one word (worksheet-generator/lexicon, loaded only when a choice needs a third option):
 * `entries` = lexemes() → (word) → every form of every lexeme that has this word as a form.
 */
export function formsFinder(entries = []) {
  const byForm = new Map();
  entries.forEach((entry) => {
    const forms = [...new Set(Object.values(entry?.forms || {}).flat().filter(Boolean))];
    forms.forEach((form) => {
      const k = form.toLocaleLowerCase('et');
      if (!byForm.has(k)) byForm.set(k, []);
      byForm.get(k).push(forms);
    });
  });
  return (word) => [...new Set((byForm.get(String(word || '').toLocaleLowerCase('et')) || []).flat())];
}

// one word of a sentence split into its punctuation and the word itself („juurde.” → ['', 'juurde', '.'])
function splitWord(token = '') {
  const lead = (token.match(EDGE_START) || [''])[0];
  const rest = token.slice(lead.length);
  const tail = (rest.match(EDGE_END) || [''])[0];
  return [lead, rest.slice(0, rest.length - tail.length), tail];
}
const sameCase = (form, like) => (/^\p{Lu}/u.test(like) ? form.charAt(0).toLocaleUpperCase('et') + form.slice(1) : form);

// a one-word fix as a gap: before / the right word / after, his wrong word and up to one more form of the lexicon
function gapOf(pair, span, { formsOf, random }) {
  const right = wordsOf(pair.corrected);
  const said = wordsOf(pair.said);
  const at = span.corrected[0];
  const [lead, word, tail] = splitWord(right[at]);
  const [, wrong] = splitWord(said[span.said[0]]);
  if (!word || !wrong || normalizeAnswer(word) === normalizeAnswer(wrong)) return null;
  const before = `${right.slice(0, at).join(' ')}${lead ? ` ${lead}` : ''}`.trim();
  const after = `${tail}${right.length > at + 1 ? ` ${right.slice(at + 1).join(' ')}` : ''}`.trim();
  const others = (formsOf ? formsOf(word) : [])
    .map((form) => sameCase(form, word))
    .filter((form) => ![word, wrong].some((x) => normalizeAnswer(x) === normalizeAnswer(form)));
  const third = others.length ? others[Math.floor(random() * others.length)] : '';
  return { before, word, wrong: sameCase(wrong.toLocaleLowerCase('et'), word), after, third };
}

/**
 * Practice items („Paranda viga”) from ownSentencePairs: at most `max`, deterministic for a seed. `formsOf(word)` →
 * other forms of a word (formsFinder), for the third option of a one-word choice; without it the choice has two.
 */
export function ownSentenceItems(pairs = [], { max = OWN_MAX, seed = 'own', formsOf = null, sentences = [] } = {}) {
  const random = createSeededRandom(`own|${seed}`);
  // at most LOOP_MAX „Vea ring” sets a day; a set beyond that waits for the next practice
  let loops = 0;
  const chosen = pairs.filter((pair) => !pair.loop || (loops += 1) <= LOOP_MAX).slice(0, max);
  return chosen.flatMap((pair, index) => {
    const item = ownItem(pair, index, { random, formsOf });
    return pair.loop && pair.key ? loopCards(pair, item, { random, formsOf, sentences, seed }) : [item];
  });
}

// „Vea ring”: the choice card (gaps 7 → 21), „Ütle valjusti” and the transfer card (when a sentence was found)
function loopCards(pair, first, { random, formsOf, sentences, seed }) {
  const step = pair.step || 0;
  const shared = { ownKey: pair.key, ownGaps: [...LOOP_GAPS], loop: true, rule: pair.rule || '', lessonDate: pair.date || '', nextDays: nextGap({ step }, LOOP_GAPS) };
  const choose = { ...first, ...shared, loopStep: 'vali' };
  const say = {
    id: `own/${pair.key}/say`, type: 'say', own: true, ...shared, loopStep: 'ütle', from: pair.said, saidSpan: pair.span?.said || null,
    sentence: pair.corrected, answers: [pair.corrected], grammar: [], level: '', moduleId: '', phase: '', source: pair.source,
  };
  const moved = transferPair(pair, sentences, seed);
  const gap = moved ? gapOf({ ...moved, key: pair.key }, moved.span, { formsOf, random }) : null;
  if (!gap) return [choose, say];
  const transfer = {
    id: `own/${pair.key}/uus`, type: 'form', fix: true, own: true, ...shared, loopStep: 'uus', source: pair.source, wordId: '',
    from: moved.said, saidSpan: null, before: gap.before, after: gap.after, base: '', answers: [gap.word],
    options: mixed([gap.word, gap.wrong, gap.third].filter(Boolean), random), orders: [], input: 'options', shown: undefined,
    cue: '', sentence: moved.corrected, grammar: [], level: '', moduleId: '', phase: '',
  };
  return [choose, say, transfer];
}

// one „Paranda viga” / „Paranda oma lause” item of a pair
function ownItem(pair, index, { random, formsOf }) {
  const tiles = tilesOf(pair.corrected);
  const byTiles = tiles.length >= 2 && tiles.length <= TILE_MAX;
  const base = {
    id: `own/${pair.wordId || pair.key || index}`,
    type: 'transform', fix: true, own: true, source: pair.source, wordId: pair.wordId || '',
    from: pair.said, cue: '', answers: [pair.corrected], sentence: pair.corrected,
    orders: byTiles ? [tiles] : [], input: byTiles ? 'tiles' : 'type', shown: byTiles ? mixed(tiles, random) : undefined,
    grammar: [], level: '', moduleId: '', phase: '',
    explain: { et: 'See on sinu lause tunnist. Nii on õige.', ru: 'Это твоя фраза с урока. Так правильно.', en: 'This is your sentence from the lesson. This is how to say it.' },
  };
  if (!pair.key) return base;
  // a sentence of the new lesson analysis: his own sentence with the place of the error, the rule, the schedule
  const own = {
    ...base, explain: undefined, ownKey: pair.key, rule: pair.rule || '', lessonDate: pair.date || '',
    saidSpan: pair.span?.said || null, nextDays: nextGap({ step: pair.step || 0 }),
  };
  const kind = ownTaskKind(pair);
  if (kind !== 'choice' && kind !== 'word') return own;
  const gap = gapOf(pair, pair.span, { formsOf: kind === 'choice' ? formsOf : null, random });
  if (!gap) return own;
  const options = kind === 'choice' ? mixed([gap.word, gap.wrong, gap.third].filter(Boolean), random) : null;
  return {
    ...own, type: 'form', before: gap.before, after: gap.after, base: '', answers: [gap.word],
    options, orders: [], input: kind === 'choice' ? 'options' : 'type', shown: undefined,
  };
}

// whether any pair needs the lexicon (a one-word choice): only then is it loaded
export const needsForms = (pairs = [], max = OWN_MAX) => pairs.slice(0, max).some((pair) => pair.key && ownTaskKind(pair) === 'choice');
