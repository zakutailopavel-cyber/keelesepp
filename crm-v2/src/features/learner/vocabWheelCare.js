// The teacher's side of the vocabulary wheel (Astra review 2026-12-18, owner „Делай как Астра сказал”,
// docs/VOCAB_WHEEL.md §8): confirm what the learner wanted to say (or did not understand), give one short Harno-style
// speaking task per topic and mark how he managed. Both are stored as ordinary `learnerObservations` records (staff
// only, no new collection, no rules change):
//   intent  ruleId `vw-i:<intent id>` — „Õige” / „Muuda” = a goal (goal: true) with the full Estonian sentence in
//           `correct`; „Pole vaja” = goal: false (hidden from the goals block); mastered by the usual later checks.
//   task    ruleId `vw-t:<SECTOR>` — one record per topic, each mark a check (help self / hint / wrong).
// Pure: no Firebase here.
import { checkPatch, dayLesson, newObservation } from './observationModel.js';

export const INTENT_PREFIX = 'vw-i:';
export const TASK_PREFIX = 'vw-t:';
export const KIND = { say: { label: 'Tahtis öelda', skill: 'raakimine' }, understand: { label: 'Ei saanud aru', skill: 'kuulamine' } };
export const TASK_RESULTS = [
  { key: 'self', label: 'Sai hakkama' },
  { key: 'hint', label: 'Abiga' },
  { key: 'wrong', label: 'Ei saanud' },
];

// one short speaking task per Harno topic, in the exam's oral formats (situation dialogue, phone call, questions,
// reaching an agreement); level B1, the teacher plays the other side
export const HARNO_TASKS = {
  ISIK: { format: 'Ankeet suuliselt', text: 'Sa registreerid end keelekursusele telefoni teel. Ütle oma nimi, vanus, kust sa pärit oled ja miks sa eesti keelt õpid. Küsi kaks küsimust kursuse kohta.' },
  SUHE: { format: 'Rollimäng', text: 'Sõber kutsub sind sünnipäevale, aga sul on samal ajal teine plaan. Vabanda, selgita põhjust ja leppige kokku uus aeg.' },
  KODU: { format: 'Telefonikõne', text: 'Helista korteri omanikule kuulutuse peale. Küsi üüri, kõrvalkulude, tubade ja vaatamise aja kohta. Leppige vaatamise aeg kokku.' },
  YMB: { format: 'Teejuhatus', text: 'Turist küsib sinu kodu lähedal teed raamatukokku. Juhata teed ja soovita veel üht kohta, mida külastada.' },
  PAEV: { format: 'Küsimused', text: 'Räägi, milline on sinu tavaline tööpäev ja nädalavahetus. Mis on sinu päevas kõige raskem ja mida tahaksid muuta?' },
  VABA: { format: 'Kokkulepe', text: 'Te planeerite sõbraga reedeõhtut. Paku kaks varianti (kino, kontsert, matk …), arutage plusse ja miinuseid ning leppige kokku.' },
  REIS: { format: 'Telefonikõne', text: 'Helista hotelli. Broneeri tuba kaheks ööks, küsi hommikusöögi, parkimise ja hilise saabumise kohta.' },
  TERV: { format: 'Telefonikõne', text: 'Helista perearstikeskusesse. Küsi, kas perearsti nimistus on vabu kohti, kuidas saab nimistusse ja milliseid dokumente on vaja.' },
  HARI: { format: 'Küsimused', text: 'Räägi, kuidas sa eesti keelt õpid. Mis on kerge, mis raske? Mida soovitaksid uuele õppijale?' },
  OST: { format: 'Rollimäng', text: 'Ostsid poest jope, aga see on liiga väike ja tšekk on kadunud. Selgita müüjale olukorda ja küsi, mida saab teha.' },
  TEEN: { format: 'Telefonikõne', text: 'Su internet ei tööta kolmandat päeva. Helista teenusepakkujale, kirjelda probleemi ja leppige kokku, millal tehnik tuleb.' },
  TOIT: { format: 'Rollimäng', text: 'Oled restoranis. Küsi menüü kohta, ütle, mida sa ei söö (allergia või taimetoit), telli ja maksa.' },
  ILM: { format: 'Küsimused', text: 'Milline ilm sulle meeldib ja miks? Mida sina teed keskkonna heaks? Too kaks näidet.' },
  TOO: { format: 'Tööintervjuu', text: 'Kandideerid tööle. Räägi oma kogemusest ja tugevatest külgedest ning küsi töögraafiku ja palga kohta.' },
};

const DAY = (v) => String(v || '').slice(0, 10);
const tokens = (s) => String(s || '').toLocaleLowerCase('et').split(/[^a-zõäöüšž-]+/u).filter((t) => t.length >= 4);

/** the teacher's record of one intent, if any */
export const intentRecord = (observations = [], intent = {}) =>
  (observations || []).find((o) => o?.ruleId === `${INTENT_PREFIX}${intent.id}`) || null;

/**
 * where an intent stands: 'check' (a guess, nobody confirmed), 'confirmed' (a goal), 'dismissed' (not needed),
 * 'closed' (the goal is mastered by the teacher's later checks in „Eesmärgid”). A topic word of the sentence that he
 * said himself after the confirmation is only a hint for the teacher (`heard`), never a close (Astra review 2).
 * → { state, record, heard: { w, date } | null }
 */
export function intentState(intent = {}, observations = [], words = []) {
  const record = intentRecord(observations, intent);
  if (!record) return { state: 'check', record: null, heard: null };
  if (record.status === 'mastered') return { state: 'closed', record, heard: null };
  if (!record.goal) return { state: 'dismissed', record, heard: null };
  const since = DAY(record.createdAt);
  const toks = tokens(record.correct);
  for (const w of words || []) {
    const lemma = String(w?.w || '').toLocaleLowerCase('et');
    if (lemma.length < 4 || !Array.isArray(w.d)) continue;
    // a word he could not say at the intent's date: first said after it, and said again after the confirmation
    if (intent.date && w.d[0] <= DAY(intent.date)) continue;
    const said = w.d.find((d) => d > since);
    if (!said) continue;
    const hit = lemma.includes(' ') ? toks.some((t) => lemma.split(' ').some((p) => p.length >= 4 && t.startsWith(p.slice(0, -2))))
      : toks.some((t) => t.startsWith(lemma.length > 5 ? lemma.slice(0, -2) : lemma));
    if (hit) return { state: 'confirmed', record, heard: { w: w.w, date: said } };
  }
  return { state: 'confirmed', record, heard: null };
}

/** „say” or „understand” of an intent: the teacher's choice when confirmed, else „say” */
export const intentKind = (st) => (st?.record?.skill === 'kuulamine' ? 'understand' : 'say');

/** the ready speaking task for a difficulty: a situation in which he must say (or understand) that sentence */
export function needTask(intent = {}, st = null) {
  const sentence = st?.record?.correct || intent.et || '';
  return intentKind(st) === 'understand'
    ? { format: 'Kuulamine', text: `Ütle talle ise lause „${sentence}” uues olukorras ja kontrolli küsimusega, kas ta sai aru (ta ei saanud varem aru: ${intent.ru}).` }
    : { format: 'Rollimäng', text: `Loo olukord, kus ta peab ise ütlema: „${sentence}” (varem ei leidnud sõnu: ${intent.ru}). Ära ütle lauset ette — anna olukord ja oota.` };
}

/** id → state for all intents of a wheel document */
export function intentStates(doc, observations = []) {
  return Object.fromEntries((doc?.intents || []).filter((i) => i?.id).map((i) => [i.id, intentState(i, observations, doc.words)]));
}

/**
 * the weight of an intent in the topic choice („Kinnista”, the next topic): only a teacher-confirmed need counts (3);
 * a guess (nobody confirmed it), a set-aside or a closed one weighs 0 — a guess is shown only in „Kontrolli”
 * (Astra 2026-12-18: four guesses in one topic must not outweigh one confirmed need in another)
 */
export const stateWeight = (s) => (s?.state === 'confirmed' ? 3 : 0);

/**
 * a teacher's answer to an intent → { add } (new record) or { update: [id, patch] }.
 * action: 'confirm' (Õige, with the sentence shown) | 'edit' (Muuda, with the teacher's sentence) | 'dismiss' (Pole vaja).
 */
export function intentAction({ studentId, intent = {}, sectorName = '', action = 'confirm', correct = '', kind = 'say', observations = [], user = {}, now = Date.now() }) {
  const k = KIND[kind] ? kind : 'say';
  const goal = action !== 'dismiss';
  const sentence = String(correct || intent.et || '').trim();
  const context = `${KIND[k].label}: ${intent.ru || ''}${intent.date ? ` (${DAY(intent.date).slice(8, 10)}.${DAY(intent.date).slice(5, 7)})` : ''}`;
  const existing = intentRecord(observations, intent);
  if (existing) {
    return { update: [existing.id, { goal, correct: sentence.slice(0, 300), skill: KIND[k].skill, context: context.slice(0, 300), nextCheck: goal ? DAY(new Date(now).toISOString()) : '', updatedAt: new Date(now).toISOString() }] };
  }
  return {
    add: newObservation({ studentId, skill: KIND[k].skill, said: '', correct: sentence, ruleId: `${INTENT_PREFIX}${intent.id}`, ruleTitle: sectorName,
      context, source: 'recording', recordingId: intent.lesson || '', help: 'na', goal, user, now }),
  };
}

/** the task record of a topic, if any */
export const taskRecord = (observations = [], key = '') => (observations || []).find((o) => o?.ruleId === `${TASK_PREFIX}${key}`) || null;

/** a task mark → { add } or { update: [id, patch] } (one mark per day; a second tap the same day replaces it) */
export function taskAction({ studentId, sector = {}, result = 'self', observations = [], user = {}, now = Date.now() }) {
  const task = HARNO_TASKS[sector.key] || { format: '', text: '' };
  const existing = taskRecord(observations, sector.key);
  const lesson = dayLesson(now);
  if (existing) return { update: [existing.id, { ...checkPatch(existing, result, { user, now, lesson }), goal: false }] };
  const rec = newObservation({ studentId, skill: 'raakimine', ruleId: `${TASK_PREFIX}${sector.key}`, ruleTitle: `Harno ülesanne: ${sector.name || sector.key}`,
    context: `${task.format}: ${task.text}`, source: 'teacher', help: result, goal: false, user, now });
  return { add: { ...rec, ...checkPatch(rec, result, { user, now, lesson }), goal: false } };
}

/** the last mark of a topic's task: { result, at } or null */
export function taskLast(observations = [], key = '') {
  const r = taskRecord(observations, key);
  const c = (r?.checks || []).at(-1);
  return c ? { result: c.result, at: DAY(c.at) } : null;
}

/**
 * the two recommendations of the main screen (Astra): 1) „Kinnista” — the topic with the most confirmed needs (guesses
 * do not count; else the view's next topic, chosen by the words); 2) „Uuri” — a diagnostic talk on the thinnest other topic.
 */
export function recommendations(view, states = {}) {
  if (!view) return [];
  const need = (b) => b.intents.reduce((a, it) => a + stateWeight(states[it.id]), 0);
  const withNeed = [...view.sectors].filter((b) => need(b) > 0).sort((a, b) => need(b) - need(a) || a.score - b.score);
  const first = withNeed[0] || view.next;
  const probe = [...view.sectors].filter((b) => b.key !== first.key).sort((a, b) => a.score - b.score)[0];
  const open = first.intents.filter((it) => stateWeight(states[it.id]) > 0);
  const und = open.filter((it) => intentKind(states[it.id]) === 'understand').length;
  const parts = [open.length - und ? `${open.length - und}× ei leidnud sõna` : '', und ? `${und}× ei saanud aru` : ''].filter(Boolean);
  // the confirmed need to work on first: the newest
  const top = [...open].sort((a, b) => String(b.date).localeCompare(String(a.date)))[0] || null;
  return [
    { kind: 'need', label: 'Kinnista', sector: first, need: top,
      why: open.length ? `${parts.join(', ')} (kinnitatud)` : `${first.words.length} sõna kõnes, kõige õhem teema` },
    ...(probe ? [{ kind: 'probe', label: 'Uuri', sector: probe,
      why: probe.words.length ? `${probe.words.length} sõna, aktiivseid ${probe.active.length} — diagnostiline vestlus: kui vabalt ta sellest räägib?` : 'pole sellest rääkinud — diagnostiline vestlus' }] : []),
  ];
}
