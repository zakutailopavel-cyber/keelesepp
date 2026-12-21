'use strict';
// Pure helpers of the lesson transcriber (tested with node:test).

// Lines whisper tends to invent on silence or music; dropped before they reach the teacher.
const JUNK = [
  /^\s*[[(].*[\])]\s*$/, // [MUSIC], (inaudible)
  /subtitles? (by|made)/i, /субтитр/i, /корректор\s+\p{Lu}\./iu, /redaktor subtiitrite/i, /tõlkis/i,
  /^\s*(thank you|thanks for watching)\.?\s*$/i, /продолжение следует/i,
  /^[^\p{L}\p{N}]*$/u, // only punctuation („.”, „…”)
];

// Whisper sometimes loops („ja, ja, ja, …”, „to be able to be able …”): a word or a group of up to 6 words repeated
// three or more times in a row is kept once.
// `collapseRepeatsCount` also says how many repeated units were taken out (MEASURES_SPEC F7: a learner's real
// repetition „eestlase, eestlase, eestlase” is a fluency measure, so the count is kept on the line as `repeats`)
function collapseRepeats(text) { return collapseRepeatsCount(text).text; }
function collapseRepeatsCount(text) {
  let repeats = 0;
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const norm = (w) => w.toLocaleLowerCase().replace(/[.,!?;:…"„“”]+/g, '');
  const out = [];
  let i = 0;
  while (i < words.length) {
    let skipped = false;
    for (let n = 6; n >= 1 && !skipped; n -= 1) {
      if (i + n * 3 > words.length) continue;
      const unit = words.slice(i, i + n).map(norm).join(' ');
      if (!unit) continue;
      let times = 1;
      while (i + n * (times + 1) <= words.length && words.slice(i + n * times, i + n * (times + 1)).map(norm).join(' ') === unit) times += 1;
      if (times >= 3) { out.push(...words.slice(i, i + n)); i += n * times; repeats += times - 1; skipped = true; }
    }
    if (!skipped) { out.push(words[i]); i += 1; }
  }
  return { text: out.join(' '), repeats };
}

// whisper invents short English sentences on unclear speech („I'm going to talk to you”, „I just love it”) and the
// line is tagged with the lesson language; in an Estonian line a sentence of only English words is noise (owner
// 2026-10-11, Monika's lesson)
const ENGLISH = new Set(['i', "i'm", 'im', 'you', 'your', 'we', "we'll", 'it', "it's", 'is', 'are', 'a', 'an', 'the', 'to', 'of', 'and', 'but',
  'yeah', 'yes', 'oh', 'well', 'just', 'love', 'going', 'talk', 'moment', 'so', 'okay', 'ok', 'what', 'this', 'that', 'do', "don't",
  'know', 'thank', 'thanks', 'please', 'let', "let's", 'go', 'all', 'right', 'good', 'very', 'much', 'me', 'my', 'here', 'there', 'now']);
function isEnglishNoise(text, lang = 'et') {
  if (lang !== 'et') return false;
  const list = String(text || '').toLowerCase().split(/\s+/).map((w) => w.replace(/^[^a-z']+|[^a-z']+$/g, '')).filter(Boolean);
  if (!list.length || /[õäöüšž]/i.test(text) || list.some((w) => !/^[a-z']+$/.test(w))) return false;
  return list.filter((w) => ENGLISH.has(w)).length / list.length >= 0.5;
}

function cleanText(text) { return cleanTextInfo(text).text; }
function cleanTextInfo(text) {
  const { text: t, repeats } = collapseRepeatsCount(String(text || '').replace(/\s+/g, ' ').trim());
  if (!t || JUNK.some((re) => re.test(t))) return { text: '', repeats: 0 };
  return { text: t, repeats };
}

// ── languages per phrase ────────────────────────────────────────
// A lesson mixes languages (Estonian practice, Russian explanations): each phrase is transcribed in its own language.
// whisper-vad-speech-segments output („Speech segment 3: start = 1322.00, end = 1373.00”, centiseconds) → ms
function parseVadSegments(output) {
  return [...String(output || '').matchAll(/start\s*=\s*([\d.]+),\s*end\s*=\s*([\d.]+)/g)]
    .map((m) => ({ startMs: Math.round(Number(m[1]) * 10), endMs: Math.round(Number(m[2]) * 10) }))
    .filter((s) => s.endMs > s.startMs);
}
// the learner's speech intervals (MEASURES_SPEC F3) as one flat list [start0, end0, …] in lesson ms (no nested arrays)
function flatIntervals(segments, offsetMs = 0) {
  return segments.flatMap((s) => [Math.round(offsetMs + s.startMs), Math.round(offsetMs + s.endMs)]);
}
// speech close together becomes one chunk (one phrase or a few), at most `maxMs` long
function groupChunks(segments, { maxGapMs = 1200, maxMs = 25000, padMs = 200, totalMs = Infinity } = {}) {
  const chunks = [];
  for (const s of segments) {
    const last = chunks[chunks.length - 1];
    if (last && s.startMs - last.endMs <= maxGapMs && s.endMs - last.startMs <= maxMs) last.endMs = s.endMs;
    else chunks.push({ ...s });
  }
  return chunks.map((c) => ({ startMs: Math.max(0, c.startMs - padMs), endMs: Math.min(totalMs, c.endMs + padMs) }));
}
// The learner's track is grouped more loosely (owner 2026-12-18, ASR audit): an A1/A2 learner speaks slowly with pauses,
// the default grouping cut his speech into 1–2 s scraps (median 1.8 s) and the Estonian model guessed every scrap
// without context — the same sound cut differently gave 35–57 % other words. Pauses up to 2 s stay inside one chunk,
// a chunk up to 28 s (whisper's window is 30 s).
const STUDENT_CHUNKS = { maxGapMs: 2000, maxMs: 28000 };
// the learner's chunks with their finer parts (the default grouping inside each chunk): the second pass reads the parts
// one by one, so the same sound is heard cut in another way (asrPipeline.js)
function withParts(coarse, fine) {
  return coarse.map((c) => ({ ...c, parts: fine.filter((f) => f.startMs < c.endMs && f.endMs > c.startMs)
    .map((f) => ({ startMs: Math.max(c.startMs, f.startMs), endMs: Math.min(c.endMs, f.endMs) })) }));
}
// „auto-detected language: ru (p = 0.97)” → { lang, p }
function parseDetectedLanguage(output) {
  const m = /auto-detected language:\s*([a-z]{2,3})\s*\(p\s*=\s*([\d.]+)\)/i.exec(String(output || ''));
  return m ? { lang: m[1].toLowerCase(), p: Number(m[2]) } : null;
}
// A lesson speaks its own language (Estonian, or English in an English lesson) and Russian for explanations. Short
// answers of a learner are often guessed as English (or Finnish, Polish…) and whisper then invents an English sentence
// („My eyes” for „Majas”), so only these two are allowed; an unsure or other guess is the lesson's language.
// `ruMin`: how sure the guess must be to take Russian — the learner's track asks more (0.8), so his Estonian goes to
// TalTech's verbatim Estonian model unless it is clearly Russian.
function chooseLanguage(detected, lessonLang = 'et', { ruMin = 0.5 } = {}) {
  if (!detected) return lessonLang;
  if (detected.lang === 'ru') return detected.p >= ruMin ? 'ru' : lessonLang;
  return detected.lang === lessonLang && detected.p >= 0.5 ? detected.lang : lessonLang;
}

// „Kakskeelne tuvastus” (owner 2026-12-21). Measured on the kept live files of 3 lessons (21.12.2026, hand-checked,
// docs/LESSON_RECORDING.md): large-v3-turbo's detector calls a Russian-speaking learner's Estonian „Russian” far too
// often — „Reklaamid võivad rääkida.” ru 0.99, „Paljud inimesed töötavad.” ru 0.98, nearly every line between 0.5
// and 0.95 was Estonian. What separates real Russian is how well the Russian reading fits: the mean word probability
// of large-v3-turbo's Russian text was 0.80–0.98 on Russian speech and 0.62–0.83 on Estonian. So a live line (a short
// file) is Russian only when the detector says ru ≥ RU_SURE AND the Russian reading is sure (≥ RU_CONF); between
// RU_DOUBT and RU_CONF it stays Estonian but `langUnsure` (never checked); otherwise Estonian. The night's long chunks
// keep the detector rule (asrPipeline.js; the reading check lost Russian chunks there, see the doc).
const RU_SURE = 0.95;
const RU_CONF = 0.85;
const RU_DOUBT = 0.75;
function russianVerdict(pRu, ruConf, { sure = RU_SURE, conf = RU_CONF, doubt = RU_DOUBT } = {}) {
  if (!Number.isFinite(pRu) || pRu < sure) return 'et';
  if (!Number.isFinite(ruConf)) return 'doubt';
  if (ruConf >= conf) return 'ru';
  return ruConf >= doubt ? 'doubt' : 'et';
}
// the mean probability of the words of whisper's -ojf JSON (a word = its least sure token; special tokens left out)
function meanWordP(json) {
  const ps = (Array.isArray(json?.transcription) ? json.transcription : []).flatMap((it) => tokenWords(it?.tokens || []))
    .filter((w) => /[\p{L}\p{N}]/u.test(w.text)).map((w) => w.p);
  return ps.length ? ps.reduce((a, b) => a + b, 0) / ps.length : NaN;
}
// the fields a transcript line gets: a Russian line keeps the detector's certainty (`langP`), a doubtful one
// `langUnsure` + `langP`; a plain Estonian line gets nothing (the document stays small)
function languageNote(verdict, pRu) {
  const p = Number.isFinite(pRu) ? { langP: Math.round(pRu * 100) / 100 } : {};
  if (verdict === 'ru') return p;
  if (verdict === 'doubt') return { langUnsure: true, ...p };
  return {};
}

// The learner's speaking time per language (ms) from transcript lines: { et, ru, other } (`other` = a line without a
// known language or in another one). A mixed phrase's Estonian part is a second reading of a Russian line's audio, so
// its time is not counted again. `share` = % of the time in the lesson's language (0 when nothing was said).
function speakingTime(transcript = [], lessonLang = 'et', speaker = 'student') {
  const ms = { [lessonLang]: 0, ru: 0, other: 0 };
  for (const l of Array.isArray(transcript) ? transcript : []) {
    if (!l || l.speaker !== speaker || l.mixed === true || !String(l.text || '').trim()) continue;
    const d = Math.max(0, Number(l.endMs) - Number(l.startMs)) || 0;
    const key = l.lang === lessonLang || l.lang === 'ru' ? l.lang : (!l.lang && !/[а-яё]/i.test(l.text) ? lessonLang : 'other');
    ms[key] += d;
  }
  const total = Object.values(ms).reduce((a, b) => a + b, 0);
  return { ms: Object.fromEntries(Object.entries(ms).map(([k, v]) => [k, Math.round(v)])), share: total ? Math.round((ms[lessonLang] / total) * 100) : 0 };
}

// A word whisper was unsure of (its least sure token below this) is marked, so a guess is not taken for what was said.
const UNSURE_P = 0.4;
// whisper's full JSON (-ojf): the words of one piece with the least probability of their tokens; special tokens
// („[_TT_307]”, „[_BEG_]”) are not words
function tokenWords(tokens = []) {
  const words = [];
  for (const t of tokens) {
    const text = String(t?.text || '');
    if (/^\[_.*\]$/.test(text.trim())) continue;
    const p = Number.isFinite(t?.p) ? t.p : 1;
    const from = Number(t?.offsets?.from);
    const to = Number(t?.offsets?.to);
    if (!words.length || /^\s/.test(text)) words.push({ text: text.trim(), p, from, to });
    else {
      const last = words[words.length - 1];
      last.text += text; last.p = Math.min(last.p, p);
      if (Number.isFinite(to)) last.to = to;
      if (!Number.isFinite(last.from)) last.from = from;
    }
  }
  return words.filter((w) => w.text);
}

// whisper-cli -oj / -ojf output → lines with absolute time in the lesson; with token probabilities a line gets `unsure`:
// indexes of its unsure words (in `text.split(' ')`), only when cleaning left the words as they were
// `wordTimes` (MEASURES_SPEC F1–F5, the learner's track): `wordMs` = the time of every word of `text.split(' ')` as one
// flat list [start0, end0, start1, end1, …] in ms from the line's `startMs` (Firestore keeps no arrays in arrays, and
// small numbers keep the document small); whisper's own token times (no DTW). Only when the words match the text.
// `repeats`: how many repeated words / groups cleaning took out of the line.
function parseWhisperJson(json, { speaker, offsetMs = 0, wordTimes = false }) {
  const items = Array.isArray(json?.transcription) ? json.transcription : [];
  return items.map((it) => {
    const { text, repeats } = cleanTextInfo(it?.text);
    const line = { speaker, startMs: offsetMs + Number(it?.offsets?.from || 0), endMs: offsetMs + Number(it?.offsets?.to || 0), text };
    if (repeats) line.repeats = repeats;
    if (Array.isArray(it?.tokens) && text) {
      const words = tokenWords(it.tokens).filter((w) => /[\p{L}\p{N}]/u.test(w.text));
      const said = text.split(' ');
      if (words.length === said.length) {
        const unsure = words.map((w, i) => (w.p < UNSURE_P ? i : -1)).filter((i) => i >= 0);
        if (unsure.length) line.unsure = unsure;
        if (wordTimes && words.every((w) => Number.isFinite(w.from) && Number.isFinite(w.to))) {
          line.wordMs = words.flatMap((w) => [Math.max(0, offsetMs + w.from - line.startMs), Math.max(0, offsetMs + w.to - line.startMs)]);
        }
      }
    }
    return line;
  }).filter((l) => l.text);
}

// both speakers in time order; consecutive lines of one speaker in one language close together become one line
// (the language of every line is kept for the CRM: badges, the language filter, the learner's share in Estonian)
function mergeDialogue(lines, { joinGapMs = 1500 } = {}) {
  const sorted = [...lines].sort((a, b) => a.startMs - b.startMs || (a.speaker === 'teacher' ? -1 : 1));
  const out = [];
  for (const l of sorted) {
    const last = out[out.length - 1];
    if (last && last.speaker === l.speaker && (last.lang || '') === (l.lang || '') && Boolean(last.mixed) === Boolean(l.mixed) && Boolean(last.langUnsure) === Boolean(l.langUnsure) && l.startMs - last.endMs <= joinGapMs) {
      const shift = last.text.split(' ').length;
      if (l.unsure?.length) last.unsure = [...(last.unsure || []), ...l.unsure.map((i) => i + shift)];
      if (l.asrCheck) last.asrCheck = (last.asrCheck || 0) + l.asrCheck;
      // read twice only when both parts were; the word indexes move on like `unsure`
      last.asr2 = Boolean(last.asr2 && l.asr2);
      if (l.asrDel?.length) last.asrDel = [...(last.asrDel || []), ...l.asrDel.map((i) => i + shift)];
      if (l.asrIns?.length) last.asrIns = [...(last.asrIns || []), ...l.asrIns.map((i) => i + shift)];
      if (l.english) last.english = true;
      if (l.repeats) last.repeats = (last.repeats || 0) + l.repeats;
      // the least sure detection of the joined parts
      if (Number.isFinite(l.langP)) last.langP = Number.isFinite(last.langP) ? Math.min(last.langP, l.langP) : l.langP;
      // word times go on only when both parts have them (else the list would not match the words)
      last.wordMs = last.wordMs && l.wordMs ? [...last.wordMs, ...l.wordMs.map((ms) => ms + l.startMs - last.startMs)] : null;
      last.text = `${last.text} ${l.text}`;
      last.endMs = Math.max(last.endMs, l.endMs);
    } else out.push({ ...l, ...(l.unsure ? { unsure: [...l.unsure] } : {}), ...(l.wordMs ? { wordMs: [...l.wordMs] } : {}), ...(l.asrDel ? { asrDel: [...l.asrDel] } : {}), ...(l.asrIns ? { asrIns: [...l.asrIns] } : {}) });
  }
  // repeated identical lines are a whisper loop, keep one
  return out.filter((l, i) => !(i > 0 && out[i - 1].speaker === l.speaker && out[i - 1].text === l.text))
    .map(({ speaker, startMs, endMs, text, lang, unsure, mixed, english, asrCheck, repeats, wordMs, asr2, asrDel, asrIns, langUnsure, langP }) => ({
      speaker, startMs: Math.round(startMs), endMs: Math.round(endMs), text,
      ...(lang ? { lang } : {}), ...(unsure?.length ? { unsure } : {}),
      ...(langUnsure ? { langUnsure: true } : {}), ...(Number.isFinite(langP) ? { langP } : {}),
      ...(mixed ? { mixed: true } : {}), ...(english ? { english: true } : {}), ...(asrCheck ? { asrCheck } : {}),
      ...(repeats ? { repeats } : {}), ...(wordMs?.length ? { wordMs: wordMs.map((ms) => Math.round(ms)) } : {}),
      ...(asr2 ? { asr2: true } : {}), ...(asrDel?.length ? { asrDel } : {}), ...(asrIns?.length ? { asrIns } : {}),
    }));
}

// ── how sure the learner's words are: a second pass (owner 2026-12-18, ASR audit) ──
// whisper's token probability marked only ~20 % of the words where two runs of the Estonian model disagree. Every
// Estonian chunk of the learner is transcribed twice (the second run with another beam); a word of the first run that
// the second run did not hear the same way is marked unsure, so an error on it goes to „kontrolli salvestisest” and
// stays out of the error count, homework, Harjuta, the pet and the speech profile.
const normWord = (w) => String(w || '').toLocaleLowerCase('et').replace(/[^\p{L}\p{N}-]+/gu, '');
// indexes of `a` (word list) that have no equal word in `b` on the cheapest alignment (substituted or missing)
function unmatchedWords(a, b) {
  const x = a.map(normWord);
  const y = b.map(normWord).filter(Boolean);
  const n = x.length;
  const m = y.length;
  // a word without letters („–”) costs nothing to leave out
  const del = (w) => (w === '' ? 0 : 1);
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i += 1) D[i][0] = D[i - 1][0] + del(x[i - 1]);
  for (let j = 0; j <= m; j += 1) D[0][j] = j;
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      const same = x[i - 1] === '' || x[i - 1] === y[j - 1];
      D[i][j] = Math.min(D[i - 1][j] + del(x[i - 1]), D[i][j - 1] + 1, D[i - 1][j - 1] + (same ? 0 : 1));
    }
  }
  const out = [];
  let i = n;
  let j = m;
  while (i > 0) {
    const same = x[i - 1] === '' || (j > 0 && x[i - 1] === y[j - 1]);
    if (j > 0 && D[i][j] === D[i - 1][j - 1] + (same ? 0 : 1)) { if (!same) out.push(i - 1); i -= 1; j -= 1; }
    else if (j === 0 || D[i][j] === D[i - 1][j] + del(x[i - 1])) { if (x[i - 1] !== '') out.push(i - 1); i -= 1; }
    else j -= 1;
  }
  return out.reverse();
}
// the same alignment, in more detail (level gate, owner 2026-12-18): `del` = indexes of `a` the second pass did not
// hear at all, `ins` = for every word only the second pass heard, the index of `a` it stands before (a.length = after
// the last word). „On kõik korras” vs „Mul on kõik korras” → ins [0]: a word the first pass lost.
function alignWords(a, b) {
  const x = a.map(normWord);
  const y = b.map(normWord).filter(Boolean);
  const n = x.length;
  const m = y.length;
  const del = (w) => (w === '' ? 0 : 1);
  const D = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i += 1) D[i][0] = D[i - 1][0] + del(x[i - 1]);
  for (let j = 0; j <= m; j += 1) D[0][j] = j;
  for (let i = 1; i <= n; i += 1) {
    for (let j = 1; j <= m; j += 1) {
      const same = x[i - 1] === '' || x[i - 1] === y[j - 1];
      D[i][j] = Math.min(D[i - 1][j] + del(x[i - 1]), D[i][j - 1] + 1, D[i - 1][j - 1] + (same ? 0 : 1));
    }
  }
  const out = { sub: [], del: [], ins: [] };
  let i = n;
  let j = m;
  while (i > 0 || j > 0) {
    const same = i > 0 && (x[i - 1] === '' || (j > 0 && x[i - 1] === y[j - 1]));
    if (i > 0 && j > 0 && D[i][j] === D[i - 1][j - 1] + (same ? 0 : 1)) { if (!same) out.sub.push(i - 1); i -= 1; j -= 1; }
    else if (i > 0 && (j === 0 || D[i][j] === D[i - 1][j] + del(x[i - 1]))) { if (x[i - 1] !== '') out.del.push(i - 1); i -= 1; }
    else { out.ins.push(i); j -= 1; }
  }
  return { sub: out.sub.reverse(), del: out.del.reverse(), ins: out.ins.reverse() };
}
// the lines of one chunk + the text of the second pass → the same lines, words the second pass heard differently added
// to `unsure`; `asrCheck` = how many words of the line were marked by the comparison (for the numbers, not shown).
// Level gate (2026-12-18): every line also gets `asr2: true` (it was read twice, so „both passes agree” can be told
// from „no second reading”), `asrDel` = its words the second pass did not hear at all and `asrIns` = word indexes before
// which the second pass heard an extra word (analysis/asrGate.js: a word count that differs = a likely dropped word).
// An extra word between two lines goes to the later line (index 0); after the last word, to the last line (its length).
function markDisagreement(lines, altText) {
  const alt = String(altText || '').split(/\s+/).filter(Boolean);
  const all = [];
  lines.forEach((l, li) => String(l.text).split(' ').forEach((w, wi) => all.push({ li, wi, w })));
  if (!all.length) return lines;
  const diff = new Set(unmatchedWords(all.map((x) => x.w), alt));
  const ops = alignWords(all.map((x) => x.w), alt);
  const dels = new Set(ops.del);
  const at = (k) => (k < all.length ? all[k] : { li: all[all.length - 1].li, wi: all[all.length - 1].wi + 1 });
  return lines.map((l, li) => {
    const marked = all.map((x, k) => (x.li === li && diff.has(k) ? x.wi : -1)).filter((k) => k >= 0);
    const asrDel = all.map((x, k) => (x.li === li && dels.has(k) ? x.wi : -1)).filter((k) => k >= 0);
    const asrIns = ops.ins.map(at).filter((p) => p.li === li).map((p) => p.wi);
    const gate = { asr2: true, ...(asrDel.length ? { asrDel } : {}), ...(asrIns.length ? { asrIns } : {}) };
    if (!marked.length) return { ...l, ...gate };
    const unsure = [...new Set([...(l.unsure || []), ...marked])].sort((p, q) => p - q);
    return { ...l, unsure, asrCheck: marked.length, ...gate };
  });
}

// ── mixed phrases and invented English (owner 2026-12-18, ASR audit) ──
// A learner's phrase with Russian and Estonian that went to the Russian model comes out all Russian (the Estonian is
// translated: „Может на протяжении четырнадцати дней”) and the Estonian speech is lost. Such a chunk is also run
// through the Estonian model; runs of real Estonian words (`isKnown`: the level word lists) in that text are kept as
// an Estonian line with `mixed: true` (its errors are always „kontrolli”). One unknown word between known ones stays
// (the learner's own wrong form); a run needs 3+ words, 2 of them known words of 3+ letters. The Estonian model
// „translates” clear Russian too („А я же могу нажимать?” → „Teie, see on kui ma siin võtsin.”), so only a doubtful
// Russian chunk is tried (`mixedCandidate`): detection under 0.95 (clear Russian is 0.98–1.0 in the audit set) or Latin
// letters in the Russian text.
const MIXED_RU_MAX = 0.95;
function mixedCandidate(detected, ruText) {
  return Boolean(detected && detected.lang === 'ru' && detected.p < MIXED_RU_MAX) || /[a-zõäöü]/i.test(String(ruText || ''));
}
const NOT_ET_LETTERS = /[cwxyqéèêëçãâàáíóúñ']/i;
function estonianRuns(text, isKnown) {
  const toks = String(text || '').split(/\s+/).filter(Boolean);
  const runs = [];
  let cur = [];
  let long = 0;
  let gap = 0;
  const flush = () => {
    while (cur.length && !isKnown(normWord(cur[cur.length - 1]))) cur.pop();
    if (cur.length >= 3 && long >= 2) runs.push(cur.join(' '));
    cur = []; long = 0; gap = 0;
  };
  for (const t of toks) {
    const w = normWord(t);
    if (!w) continue;
    if (isKnown(w)) { cur.push(t); gap = 0; if (w.length >= 3) long += 1; continue; }
    if (cur.length && gap === 0 && !NOT_ET_LETTERS.test(w) && /^[\p{L}-]+$/u.test(w) && !/[а-яё]/i.test(w)) { cur.push(t); gap = 1; continue; }
    flush();
  }
  flush();
  return runs;
}
// a long English sentence in an Estonian lesson (5+ words, mostly English words, no Estonian letters) is whisper's
// invention on unclear speech („How many of the most found here to the one of the time?”): all its words are unsure
const ENGLISH_MORE = new Set([...ENGLISH, 'how', 'many', 'most', 'found', 'one', 'time', 'then', "can't", 'cant', 'be', 'little', 'bit', 'more',
  'have', 'has', 'with', 'for', 'not', 'was', 'were', 'they', 'he', 'she', 'can', 'will', 'would', 'could', 'should', 'there', 'their',
  'about', 'from', 'out', 'up', 'if', 'when', 'like', 'some', 'people', 'think', 'want', 'get', 'got', 'say', 'said', 'see', 'come', 'make',
  'in', 'on', 'at', 'by', 'or', 'no', 'as', 'who', 'why', 'where', 'years', 'ago', 'way', 'because', 'other', 'than', 'only', 'also']);
function isLongEnglish(text) {
  const list = String(text || '').toLowerCase().split(/\s+/).map((w) => w.replace(/^[^a-z']+|[^a-z']+$/g, '')).filter(Boolean);
  if (list.length < 5 || /[õäöüšž]/i.test(text)) return false;
  return list.filter((w) => ENGLISH_MORE.has(w)).length / list.length >= 0.5;
}
function markEnglish(line) {
  if (!isLongEnglish(line.text)) return line;
  return { ...line, unsure: line.text.split(' ').map((_, i) => i), english: true };
}

// Firestore's document limit is 1 MiB; a 60-min lesson with 2 500 learner words was ~310 KB before word times, which
// add ~10 bytes a word twice (rawLines + transcript). Above `budget` bytes (JSON of both) word times are dropped, first
// from rawLines (the transcript keeps them), then from the transcript; the lines and their text never change.
const WORD_TIMES_BUDGET = 700000;
function fitWordTimes(rawLines, transcript = null, { budget = WORD_TIMES_BUDGET, log = () => {} } = {}) {
  let raw = rawLines;
  let tr = transcript || mergeDialogue(raw);
  const size = () => JSON.stringify(raw).length + JSON.stringify(tr).length;
  const strip = (lines) => lines.map(({ wordMs, ...rest }) => rest);
  if (size() > budget) { raw = strip(raw); log('word times left out of rawLines (document size)'); }
  if (size() > budget) { tr = strip(tr); log('word times left out of the transcript (document size)'); }
  return { rawLines: raw, transcript: tr };
}

const DAY = 24 * 60 * 60 * 1000;
function isAudioExpired(recording, now = Date.now(), days = 60) {
  const end = Date.parse(recording?.endedAt || recording?.startedAt || '');
  return Boolean(end) && !recording?.audioDeletedAt && now - end > days * DAY;
}

// Recording starts by itself with the call, so a page reload or a closed tab leaves a recording in "recording" and a
// new one begins. A live recording adds a segment every 5 min (updatedAt), so 15 min without one means it was left:
// hand it over for transcription then (was 3 h, owner 2026-10-09: the text of an interrupted lesson came hours late).
function isAbandoned(recording, now = Date.now(), minutes = 15) {
  const t = Date.parse(recording?.updatedAt || recording?.startedAt || '');
  return recording?.status === 'recording' && Boolean(t) && now - t > minutes * 60 * 1000;
}

// A lesson left in „transcribing” by a transcriber that died (this Mac restarted since it claimed it, or the claim is
// older than `hours`) goes back to the queue.
function isStaleTranscribing(recording, { host = '', startedAt = '', now = Date.now(), hours = 3 } = {}) {
  if (recording?.status !== 'transcribing') return false;
  const claimed = Date.parse(recording.transcribeStartedAt || '');
  if (!claimed) return true;
  if (host && recording.transcriber === host && startedAt && claimed < Date.parse(startedAt)) return true;
  return now - claimed > hours * 60 * 60 * 1000;
}

// Estonian lessons use TalTech's Estonian verbatim Whisper (far fewer errors on Estonian); other languages the
// general model. Falls back to the general model if the Estonian file is missing.
function pickModel(lang, { et, general }, exists = () => true) {
  return lang === 'et' && et && exists(et) ? et : general;
}

// Heartbeat doc `transcriberStatus/{workerId(host)}`: the CRM shows in the lesson room whether the Mac is working.
function workerId(host) {
  return String(host || 'mac').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'mac';
}
// `recordingIds` (all parts of the lesson) and `detail` („vead 12/40”) only while analysing: the CRM shows the progress
// hours / windowOpen / progress (owner 2026-11-24: „я должен через сайт видеть прогресс”): the site shows the night
// window, whether it is open now and how far the lesson being transcribed is (parts done / all)
function heartbeat({ host, state = 'idle', recordingId = '', recordingIds = null, detail = '', startedAt, hours = '', windowOpen = null, progress = null, live = null, now = new Date() }) {
  return {
    host: String(host || '').slice(0, 100), state, recordingId, startedAt, lastSeenAt: now.toISOString(),
    hours: String(hours || '').slice(0, 20),
    ...(typeof windowOpen === 'boolean' ? { windowOpen } : {}),
    ...(progress && Number(progress.total) > 0 ? { progress: { done: Math.max(0, Math.min(Number(progress.done) || 0, Number(progress.total))), total: Number(progress.total) } } : {}),
    ...(Array.isArray(recordingIds) && recordingIds.length ? { recordingIds: recordingIds.slice(0, 20).map(String) } : {}),
    ...(detail ? { detail: String(detail).slice(0, 80) } : {}),
    // „Õpilane räägib · otse”: the live loop is on (the room's browser cuts the learner's short files only then)
    ...(live && typeof live === 'object' ? { live: { on: live.on === true, lessons: Math.max(0, Number(live.lessons) || 0), lagMs: Math.max(0, Math.round(Number(live.lagMs) || 0)) } } : {}),
  };
}

// Night-only work (owner 2026-11-05: „уроки транскрибировались только ночью с 2 до 7”): TRANSCRIBE_HOURS="02-07" is a
// window in the Mac's local time (from inclusive, to exclusive; "22-06" wraps over midnight). Empty / invalid = always.
function parseHoursWindow(value) {
  const m = String(value || '').trim().match(/^(\d{1,2})\s*-\s*(\d{1,2})$/);
  if (!m) return null;
  const from = Number(m[1]); const to = Number(m[2]);
  if (from > 23 || to > 24 || from === to) return null;
  return { from, to };
}
function inHoursWindow(date, window) {
  if (!window) return true;
  const h = date.getHours();
  return window.from < window.to ? h >= window.from && h < window.to : h >= window.from || h < window.to;
}

// A 5-minute file that ffmpeg cannot open (a cut-off or empty webm: „invalid as first byte of an EBML number”,
// „Invalid data found”, „moov atom not found”) — production 2026-10-19 and 2026-12-08: one such file failed the whole lesson
// (45 and 23 files). Such a file is skipped; any other error (network, whisper) still fails the run as before.
function isBrokenAudio(err) {
  const text = String(err?.stderr || '') + String(err?.message || err || '');
  // only the file's own content: a local problem (no permission, missing file, full disk) is not „broken audio”
  if (/Permission denied|No such file|No space left/i.test(text)) return false;
  return /ffmpeg/i.test(text) && /EBML|Invalid data found|moov atom not found/i.test(text);
}

module.exports = {
  withParts, collapseRepeatsCount, cleanTextInfo, flatIntervals, fitWordTimes, WORD_TIMES_BUDGET,
  isBrokenAudio,
  parseHoursWindow, inHoursWindow,
  STUDENT_CHUNKS, unmatchedWords, alignWords, markDisagreement, estonianRuns, mixedCandidate, MIXED_RU_MAX, isLongEnglish, markEnglish, normWord,
  isEnglishNoise, tokenWords, UNSURE_P, collapseRepeats, parseVadSegments, groupChunks, parseDetectedLanguage, chooseLanguage, languageNote, speakingTime, russianVerdict, meanWordP, RU_SURE, RU_CONF, RU_DOUBT, isStaleTranscribing, pickModel, cleanText, parseWhisperJson, mergeDialogue, isAudioExpired, isAbandoned, workerId, heartbeat };
