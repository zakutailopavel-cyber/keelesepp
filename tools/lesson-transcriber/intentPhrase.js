'use strict';
// Intent bank: the Estonian phrase `et_model` and its check `quality` (docs/INTENT_BANK.md „Fraasi allikas ja kvaliteet”,
// 18.12.2026). Before this, gemma4 alone wrote `et_model` and nobody checked it („See on hiljem.” for „поздно”).
// The source is chosen in this order:
//   1. the teacher's Estonian answer `et_teacher` — when it is Estonian, short and about the same thing (its words meet
//      the translation of the intent, or its back-translation meets the intent);
//   2. TartuNLP's machine translation of the intent (ru → et, the free public API, text only), checked by the local
//      GEC model (llammas-gec) and by the back-translation (et → ru must meet the intent);
//   3. gemma4 (local) with a strict prompt: one short sentence at the learner's level, three examples.
// `quality: "ok"` = the checks passed (GEC changed nothing, the meaning came back), `"check"` = a teacher looks first;
// `quality_why` says which check failed. The model's `meaning_ru` (what the learner wanted to say, short Russian) is
// used for the translation when the marker's words are noise („после парас кахском и таста эля мисс или”).
// Pure helpers + one async `enrich(c, clients)`; the clients (translate, gec, generate) are injected, so the tests run
// without any network.

const norm = (s) => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const cyr = (s) => /[а-яё]/i.test(String(s || ''));
const latin = (s) => /[a-zõäöüšž]/i.test(String(s || ''));
const tokens = (s) => norm(s).split(/[^\p{L}\p{N}-]+/u).filter(Boolean);

// short words that say nothing about the meaning
const STOP = new Set([
  'это', 'как', 'что', 'чтобы', 'когда', 'или', 'типа', 'просто', 'можно', 'нужно', 'было', 'быть', 'будет', 'есть',
  'они', 'она', 'оно', 'его', 'её', 'мне', 'меня', 'тебя', 'себя', 'свой', 'своё', 'свое', 'своя', 'там', 'тут', 'вот',
  'очень', 'тоже', 'уже', 'ещё', 'еще', 'если', 'потому', 'который', 'которые', 'этот', 'эта', 'эти', 'того', 'тому',
  'nii', 'see', 'seda', 'selle', 'need', 'neid', 'ning', 'ka', 'kui', 'et', 'on', 'ole', 'oli', 'olen', 'oled', 'ma',
  'mina', 'sa', 'sina', 'ta', 'tema', 'me', 'te', 'nad', 'mul', 'sul', 'tal', 'või', 'ja', 'aga', 'veel', 'juba', 'väga',
  'ei', 'mis', 'kes', 'kus', 'kas', 'oma', 'siis', 'nagu', 'mida', 'mitte',
  'после', 'перед', 'для', 'без', 'над', 'под', 'при', 'про', 'через', 'между', 'около', 'весь', 'все', 'всё', 'так',
  'мой', 'моя', 'мои', 'наш', 'ваш', 'вас', 'нас', 'нам', 'вам', 'тот', 'той', 'тем', 'там', 'чем', 'где', 'куда',
  'pärast', 'enne', 'ilma', 'kõik', 'seal', 'siin',
]);
// stems of the meaningful words: 4 letters (Russian and Estonian endings sit mostly after them)
const STEM = 4;
function stems(text) {
  return new Set(tokens(text).filter((w) => w.length >= 3 && !STOP.has(w) && !/^\d+$/.test(w)).map((w) => w.slice(0, STEM)));
}
// do two texts of one language share a meaningful stem?
function meets(a, b) {
  const A = stems(a); if (!A.size) return false;
  for (const s of stems(b)) if (A.has(s)) return true;
  return false;
}

// the teacher's answer as a phrase: no leading dots / quotes, Estonian, 1–10 words, no Cyrillic
function cleanTeacher(text) {
  const t = String(text || '').replace(/^[\s.,'"«»„“”…-]+/, '').replace(/\s+/g, ' ').trim();
  if (!t || cyr(t)) return null;
  const n = t.split(' ').length;
  if (n < 1 || n > 10) return null;
  if (n === 1) return t.replace(/[.,!?…]+$/, '');   // one word: as said, no sentence dot
  return /[.!?]$/.test(t) ? t : `${t}.`;
}

// a translation input that is too noisy to translate as it is: empty, long, mixed with Latin (Estonian heard as
// Russian letters is invisible here, so the gemma meaning is preferred whenever the rule text is long or mixed)
function noisyIntent(text) {
  const n = tokens(text).length;
  return !n || n > 8 || (cyr(text) && latin(text));
}

// the gemma meaning is used only when it stays near the learner's line (no invented topic)
// a meaning or a phrase that is itself the question „how do you say …” (not what the learner wanted to say)
const META_RU = /как\s+(?:сказать|будет|это\s+сказать|называется|правильно)|что\s+(?:значит|такое)|(?:не\s+знаю|забыл[аи]?)[^.]{0,12}(?:как|слово)/i;
const META_ET = /\bkuidas\s+(?:seda\s+)?(?:öelda|öeldakse|rääkida)\b|\bmida\s+tähendab\b|\bma\s+(?:ei\s+tea|unustasin)\b[^.]{0,20}\b(?:sõna|öelda)\b/i;
function groundedMeaning(meaning, raw) {
  const m = String(meaning || '').replace(/\s+/g, ' ').trim();
  if (!m || !cyr(m) || tokens(m).length > 10 || META_RU.test(m)) return '';
  return meets(m, raw) ? m : '';
}

// the strict gemma4 prompt: the learner's level, a short sentence, three examples, JSON only
const CODES = 'LEX, LEX_VERB, MEELDIMA, MUL_ON, PEAN_DA, MODAL_DA, MA_INF, PAST_SIN, PERFECT, NEG, COND_KS, COND_UNREAL, '
  + 'OLEKS_PIDANUD, KUI_REAL, SEST_KUNA, SEEPARAST, ET_CLAUSE, RELATIVE, QUESTION, OBJECT_CASE, NUM_PARTITIVE, INNER_CASES, '
  + 'OUTER_CASES, GA_TA, TRANS_ESS, ROLE_FOR, COMPARATIVE, TIME_EXPR, IMPERS, PARTICIPLE, VERB_GOV, PHRASAL, IMPERATIVE, '
  + 'DISCOURSE, POLITE, NUMBERS, DES_GERUND, MODAL_ADV, INDIRECT, IDIOM';
const MAX_WORDS = { A1: 5, A2: 7, B1: 9, B2: 11, C1: 12 };
const levelKey = (level) => (String(level || '').match(/A1|A2|B1|B2|C1/i) || ['B1'])[0].toUpperCase();
function strictPrompt(c) {
  const lv = levelKey(c.level);
  return [
    `Sa oled eesti keele õpetaja. Õpilane (tase ${lv}) tahtis tunnis midagi eesti keeles öelda, aga ei osanud.`,
    c.ctx ? `Vahetult enne (T = õpetaja, S = õpilane): «${String(c.ctx).slice(-300)}»` : '',
    `Tema repliik (vene keeles, kõnetuvastus võib sõnu moonutada): «${String(c.raw || '').slice(0, 400)}»`,
    c.intent_ru ? `Sõnad pärast küsimust „как будет / как сказать”: «${c.intent_ru}».` : '',
    c.et_teacher ? `Õpetaja vastas (kõnetuvastus võib moonutada): «${c.et_teacher}».` : '',
    '1) "meaning_ru": mida õpilane tahtis eesti keeles öelda — lühidalt vene keeles (kuni 8 sõna), võimalikult õpilase enda',
    'sõnadega, ilma „как сказать”, ilma täitesõnadeta. Kui ta otsis üht sõna, siis see sõna koos lähima kontekstiga. Kui ei ole selge: "".',
    `2) "et_model": ÜKS lühike lause (kuni ${MAX_WORDS[lv]} sõna), mille õpilane ise ütleks, tasemel ${lv}: sagedased sõnad, `
      + 'lihtne lauseehitus, õige grammatika. Sama tähendus, mitte lähedane. Mitte küsimus „kuidas öelda”.',
    'Näited:',
    '«как будет поздно» → {"meaning_ru": "уже поздно", "et_model": "On juba hilja."}',
    '«я забыла, как сказать, опоздал на автобус» → {"meaning_ru": "я опоздал на автобус", "et_model": "Ma jäin bussist maha."}',
    '«как будет экономить деньги» → {"meaning_ru": "экономить деньги", "et_model": "Ma hoian raha kokku."}',
    'Vasta AINULT JSON-iga: {"keep": true või false (false, kui see pole päris soov midagi öelda: müra, olme, tehnika, ettelugemine,',
    'vene sõna otsimine), "meaning_ru": "…", "et_model": "…",',
    `"construction": "üks kood: ${CODES}", "type": "lexis | grammar | both", "cefr": "A1 | A2 | B1 | B2 | C1"}`,
  ].filter(Boolean).join('\n');
}

function parseModel(data) {
  if (!data || typeof data !== 'object') return null;
  const str = (v, max) => (typeof v === 'string' && v.trim() ? v.replace(/\s+/g, ' ').trim().slice(0, max) : null);
  const code = String(data.construction || '').trim();
  return {
    keep: data.keep !== false,
    meaning_ru: str(data.meaning_ru, 120),
    et_model: str(data.et_model, 160),
    construction: CODES.split(', ').includes(code) ? code : null,
    type: ['lexis', 'grammar', 'both'].includes(data.type) ? data.type : null,
    cefr: /^(?:A1|A2|B1|B2|C1)$/.test(String(data.cefr || '')) ? data.cefr : null,
  };
}

// a GEC answer that changed words (not only commas, dots or capitals)
const plain = (s) => tokens(s).join(' ');
const gecChanged = (said, corrected) => Boolean(corrected) && plain(said) !== plain(corrected);
const tooLong = (text, level) => tokens(text).length > MAX_WORDS[levelKey(level)] + 2;

// one phrase through GEC and the back-translation → { text, quality, why }
async function checkPhrase(text, intent, level, { gec, back }) {
  const why = [];
  let out = text;
  // GEC judges sentences: a word or two („Elamist”) it only turns into the nominative, so fragments are not sent
  const corrected = gec && tokens(text).length >= 3 ? await gec(text).catch(() => '') : '';
  if (gecChanged(text, corrected)) { why.push('gec'); out = corrected; }
  const ru = back ? await back(out).catch(() => '') : '';
  if (back && !ru) why.push('no-back');
  else if (ru && !meets(ru, intent)) why.push('meaning');
  if (tooLong(out, level)) why.push('long');
  if (META_ET.test(out)) why.push('meta');   // „Kuidas öeldakse …?” is the question, not the phrase
  return { text: out, quality: why.length ? 'check' : 'ok', why };
}

// c: a candidate { intent_ru, raw, et_teacher, level }; clients: { translate(ru) → et, back(et) → ru, gec(et) → et,
// generate(prompt) → parsed JSON object or null }. Every client may be missing or fail: the chain goes on.
// → { ...c, intent_ru, et_model, et_source, quality, quality_why, keep, construction, type, cefr }
async function enrich(c, clients = {}) {
  const { translate, back, gec, generate } = clients;
  const model = generate ? parseModel(await generate(strictPrompt(c)).catch(() => null)) : null;
  const out = { ...c };
  if (model) {
    if (!model.keep) out.keep = false;
    Object.assign(out, { construction: model.construction, type: model.type, cefr: model.cefr });
  }
  // what to translate: the model's meaning when it stays near the line (it reads the whole line: „после 20 лет жизни”
  // out of „После 20 лет жизни, после... Парас Кахском…”), else the marker's words
  const meaning = groundedMeaning(model?.meaning_ru, `${c.raw || ''} ${c.intent_ru || ''}`);
  const intent = meaning || c.intent_ru || '';
  out.intent_ru = intent;
  const mt = intent && translate ? await translate(intent).catch(() => '') : '';

  // 1. the teacher's answer, when it is about the same thing
  const teacher = cleanTeacher(c.et_teacher);
  if (teacher && intent) {
    const tBack = back ? await back(teacher).catch(() => '') : '';
    if ((mt && meets(teacher, mt)) || (tBack && meets(tBack, intent))) {
      const r = await checkPhrase(teacher, intent, c.level, { gec, back: null });
      return { ...out, et_model: r.text, et_source: 'teacher', quality: r.quality, quality_why: r.why };
    }
  }
  // 2. the machine translation, checked by GEC and the back-translation
  if (mt && !noisyIntent(intent)) {
    const r = await checkPhrase(mt, intent, c.level, { gec, back });
    if (!r.why.includes('meaning')) return { ...out, et_model: r.text, et_source: 'tartunlp', quality: r.quality, quality_why: r.why };
  }
  // 3. the model's sentence, the same checks
  if (model?.et_model) {
    const r = await checkPhrase(model.et_model, intent || c.raw || '', c.level, { gec, back });
    return { ...out, et_model: r.text, et_source: 'gemma4', quality: r.quality, quality_why: r.why };
  }
  if (mt) {   // the translation did not come back with the meaning, but it is all there is
    const r = await checkPhrase(mt, intent, c.level, { gec, back });
    return { ...out, et_model: r.text, et_source: 'tartunlp', quality: 'check', quality_why: r.why };
  }
  return { ...out, et_model: null, et_source: null, quality: 'check', quality_why: ['none'] };
}

// ── the real clients (the network is only here) ──
const TARTUNLP_URL = 'https://api.tartunlp.ai/translation/v2';
function tartuClient({ postJson, url = TARTUNLP_URL, timeoutMs = 20000 }) {
  const cache = new Map();
  const call = async (text, src, tgt) => {
    const key = `${src}|${tgt}|${text}`;
    if (cache.has(key)) return cache.get(key);
    const res = await postJson(url, { text: String(text).slice(0, 400), src, tgt, domain: 'general' }, { timeoutMs });
    if (!res.ok) throw new Error(`TartuNLP ${res.status}`);
    const r = (await res.json()).result;
    const t = String(Array.isArray(r) ? r[0] : r || '').trim();
    cache.set(key, t);
    return t;
  };
  return { translate: (ru) => call(ru, 'ru', 'et'), back: (et) => call(et, 'et', 'ru') };
}
function ollamaClients({ postJson, url, model, gecModel = 'llammas-gec', GEC_PROMPT, jsonOf, jsonRequest }) {
  const gen = async (body, timeoutMs) => {
    const res = await postJson(`${url}/api/generate`, { stream: false, ...body }, { timeoutMs });
    if (!res.ok) throw new Error(`Ollama ${res.status}`);
    return String((await res.json()).response || '');
  };
  return {
    gec: async (text) => (await gen({ model: gecModel, prompt: GEC_PROMPT(text), raw: true, options: { temperature: 0, num_predict: 200, stop: ['\n', '###'] } }, 60000)).trim(),
    generate: async (prompt) => jsonOf(await gen(jsonRequest(model, { prompt, options: { temperature: 0.2 } }), 120000)),
  };
}

module.exports = { META_RU, META_ET, stems, meets, cleanTeacher, noisyIntent, groundedMeaning, strictPrompt, parseModel, gecChanged, checkPhrase, enrich,
  tartuClient, ollamaClients, CODES, MAX_WORDS, TARTUNLP_URL };
