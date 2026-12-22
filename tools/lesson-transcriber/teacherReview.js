'use strict';
// „Tunni tagasiside õpetajale” (owner 2026-12-20, mockup printimiseks/opetaja-kokkuvote-makett): after a lesson's
// analysis the school Mac writes one short review for the TEACHER who held the lesson, in Estonian, ready the next
// morning. Supportive and concrete, no grades and no scores of the teacher.
//   1. numbers computed from the transcript only (who spoke, in which language, how long) — reviewNumbers();
//   2. „Mis oli hea” 3 + „Mida järgmine kord teisiti” 3, each with a place in the lesson (▶): the local LLM (gemma via
//      Ollama, the same model as the lesson summary) answers strict JSON (reviewPrompt / parseReviewAnswer); an invalid
//      answer → rule-based items from the numbers (ruleItems), so there is always a review;
//   3. „Järgmiseks tunniks”: the analysis' advice in Estonian (LLM) or the counted error topics (rules).
// Storage only (firestore.rules is at its compiled-size limit; docs/TEACHER_LESSON_REVIEW.md):
//   lessonRecordings/{firstPartId}/teacher-review.json            custom metadata teacherUid (storage.rules)
//   teacherReviews/{teacherUid}/index.json                        the teacher's own list (home card)
//   teacherReviews/index.json                                     the owner's list of all teachers
// The teacher's answer („✓ Loetud” / „Ei ole nõus”) is written by the CRM into
//   lessonRecordings/{firstPartId}/teacher-review-response.json.
// Pure functions + one writer with injected I/O (writeTeacherReview), tested without Firebase or Ollama.
const { jsonOf, errorTopics } = require('./analysis');
const { judgeNoise } = require('./gecNoise');
const { lessonHelp, TOPIC_ET } = require('./lessonHelp');

// v2 (22.12.2026): `help` = „Kas tund aitas?” (lessonHelp.js); a v1 file has none and still renders
const REVIEW_VERSION = 2;
const CYRILLIC = /[а-яё]/i;
const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
// the owner's goal: the learner speaks the lesson language at least 20 minutes in a 60-minute lesson (scaled)
const GOAL_MIN_PER_HOUR = 20;
// a learner's turn this long without the teacher taking over is a „pikk vastus” (monologue)
const LONG_TURN_MS = 30 * 1000;
// a teacher's line shorter than this inside the learner's turn is a backchannel („jah”, „mhm”), not a takeover
const BACKCHANNEL_MS = 2000;
const TURN_GAP_MS = 5000;
// a correction this soon after a long turn counts as feedback on it
const FEEDBACK_WINDOW_MS = 2 * MINUTE;
const TIMELINE_SLICES = 30;
// an error example longer than this (a whole sentence) is not quoted in a rule item
const SHORT_EXAMPLE = 70;
const INDEX_MAX_ITEMS = 150;
const INDEX_MAX_DAYS = 90;

const LANG_WORD = { et: 'eesti', en: 'inglise', ru: 'vene' };
const inLang = (lang) => `${LANG_WORD[lang] || 'eesti'} keeles`;

const clock = (ms) => {
  const s = Math.max(0, Math.floor((ms || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
// „12:34”, „1:02:03” → ms; anything else → null
function parseClock(text) {
  const m = /^\s*(?:(\d{1,2}):)?(\d{1,3}):([0-5]\d)\s*$/.exec(String(text ?? ''));
  if (!m) return null;
  return ((Number(m[1] || 0) * 60 + Number(m[2])) * 60 + Number(m[3])) * 1000;
}
const minutes = (ms) => Math.round((ms || 0) / MINUTE);
// „1,5 min” / „45 s” — Estonian decimal comma
function duration(ms) {
  if (ms < MINUTE) return `${Math.max(1, Math.round(ms / 1000))} s`;
  const m = Math.round(ms / 30000) / 2;
  return `${String(m).replace('.', ',')} min`;
}
const pct = (x) => Math.round((x || 0) * 100);

const langOf = (line, lessonLang) => line.lang || (CYRILLIC.test(line.text || '') ? 'ru' : lessonLang);
const lengthOf = (line) => Math.max(0, (Number(line.endMs) || 0) - (Number(line.startMs) || 0));
const usable = (transcript) => (Array.isArray(transcript) ? transcript : [])
  .filter((l) => l && Number.isFinite(Number(l.startMs)) && String(l.text || '').trim())
  .map((l) => ({ ...l, startMs: Number(l.startMs), endMs: Math.max(Number(l.startMs), Number(l.endMs) || Number(l.startMs)) }))
  .sort((a, b) => a.startMs - b.startMs);

// The learner's continuous turns in the lesson language: student lines in a row, a short teacher backchannel inside
// is allowed, a longer teacher line, a line in another language or a long pause ends the turn.
function studentTurns(lines, lang) {
  const turns = [];
  let turn = null;
  const close = () => { if (turn) turns.push(turn); turn = null; };
  for (const l of lines) {
    const target = langOf(l, lang) === lang;
    if (l.speaker === 'student' && target) {
      if (turn && l.startMs - turn.endMs <= TURN_GAP_MS) { turn.endMs = Math.max(turn.endMs, l.endMs); turn.lines += 1; } else { close(); turn = { startMs: l.startMs, endMs: l.endMs, lines: 1 }; }
    } else if (l.speaker === 'student') close();
    else if (turn && (lengthOf(l) > BACKCHANNEL_MS || l.speaker === 'room')) close();
  }
  close();
  return turns.map((t) => ({ ...t, ms: t.endMs - t.startMs }));
}

// The lesson's numbers from the transcript only (speaker, lang, startMs/endMs). `lessonMs` (the recording's length)
// wins when it is longer than the last line. `errors` = analysis.errors (the teacher's recasts have source 'teacher').
function reviewNumbers(transcript = [], { lang = 'et', lessonMs = 0, errors = [] } = {}) {
  const lines = usable(transcript);
  const length = Math.max(Number(lessonMs) || 0, ...lines.map((l) => l.endMs), 0);
  const sum = (filter) => lines.filter(filter).reduce((s, l) => s + lengthOf(l), 0);
  const target = (l) => langOf(l, lang) === lang;
  const studentMs = sum((l) => l.speaker === 'student');
  const teacherMs = sum((l) => l.speaker === 'teacher');
  const roomMs = sum((l) => l.speaker === 'room');
  const studentTargetMs = sum((l) => l.speaker === 'student' && target(l));
  const teacherTargetMs = sum((l) => l.speaker === 'teacher' && target(l));
  const allTargetMs = sum(target);
  const allMs = studentMs + teacherMs + roomMs;
  const turns = studentTurns(lines, lang);
  const longest = turns.reduce((best, t) => (!best || t.ms > best.ms ? t : best), null);
  const longTurns = turns.filter((t) => t.ms >= LONG_TURN_MS);
  const recasts = (Array.isArray(errors) ? errors : []).filter((e) => e?.source === 'teacher' && Number.isFinite(Number(e.startMs)));
  const correctedAfterLong = longTurns.some((t) => recasts.some((e) => e.startMs >= t.startMs && e.startMs <= t.endMs + FEEDBACK_WINDOW_MS));
  const goalMs = Math.round(GOAL_MIN_PER_HOUR * MINUTE * (length / HOUR));
  // the language bar: per slice, the lesson language vs any other language (all speakers); '-' = nobody spoke
  const slice = length / TIMELINE_SLICES;
  let timeline = '';
  for (let i = 0; length > 0 && i < TIMELINE_SLICES; i += 1) {
    const a = i * slice; const b = a + slice;
    let t = 0; let o = 0;
    for (const l of lines) {
      const overlap = Math.max(0, Math.min(b, l.endMs) - Math.max(a, l.startMs));
      if (!overlap) continue;
      if (target(l)) t += overlap; else o += overlap;
    }
    timeline += !t && !o ? '-' : t >= o ? 't' : 'o';
  }
  // the longest stretch of the teacher in another language (for „Räägi rohkem … keeles” ▶)
  const otherTeacher = lines.filter((l) => l.speaker === 'teacher' && !target(l)).sort((a, b) => lengthOf(b) - lengthOf(a))[0] || null;
  const questions = lines.filter((l) => l.speaker === 'student' && target(l) && /\?\s*$/.test(l.text));
  const longestLine = lines.filter((l) => l.speaker === 'student' && target(l)).sort((a, b) => String(b.text).length - String(a.text).length)[0] || null;
  return {
    lang,
    lessonMs: length,
    separated: studentMs + teacherMs > 0,
    studentMs,
    teacherMs,
    roomMs,
    studentTargetMs,
    teacherTargetMs,
    goalMs,
    studentTargetShare: length ? studentTargetMs / length : 0,
    teacherTargetShare: teacherMs ? teacherTargetMs / teacherMs : 0,
    teacherTalkShare: studentMs + teacherMs ? teacherMs / (studentMs + teacherMs) : 0,
    allTargetShare: allMs ? allTargetMs / allMs : 0,
    longestTurn: longest ? { startMs: longest.startMs, ms: longest.ms } : null,
    longTurns: longTurns.length,
    recasts: recasts.length,
    firstRecast: recasts[0] ? { startMs: Number(recasts[0].startMs), said: String(recasts[0].said || ''), corrected: String(recasts[0].corrected || '') } : null,
    correctedAfterLong,
    questions: questions.length,
    firstQuestionMs: questions[0]?.startMs ?? null,
    longestLine: longestLine ? { startMs: longestLine.startMs, text: String(longestLine.text).slice(0, 120) } : null,
    otherTeacherMs: otherTeacher ? otherTeacher.startMs : null,
    timeline,
  };
}

// green / yellow / red for the teacher's own list (a signal for the teacher, not a grade); grey without voices
function lightOf(n) {
  if (!n.separated) return 'grey';
  const lowStudent = n.studentTargetMs < n.goalMs * 0.35;
  if ((lowStudent && n.teacherTargetShare < 0.5) || n.teacherTalkShare >= 0.8) return 'red';
  if (n.studentTargetMs >= n.goalMs * 0.8 && (n.teacherMs === 0 || n.teacherTargetShare >= 0.6)) return 'green';
  return 'yellow';
}

// one line under the lesson in the teacher's home card
function homeLine(n) {
  if (!n.separated) return `Tunni kõnest ${pct(n.allTargetShare)} % ${inLang(n.lang)}`;
  if (n.teacherTalkShare >= 0.75) return `Õpetaja rääkis ${pct(n.teacherTalkShare)} % kõneajast`;
  return `Õpilane rääkis ${inLang(n.lang)} ${minutes(n.studentTargetMs)} min (eesmärk ≥ ${minutes(n.goalMs)})`;
}

const item = (key, title, text, atMs = null) => ({ key, title, text, atMs: Number.isFinite(atMs) ? Math.max(0, Math.round(atMs)) : null });

// Rule-based „Mis oli hea” / „Mida järgmine kord teisiti” from the numbers: the fallback when the LLM answer is invalid
// and the filler when it gives fewer than 3. Each list: the most useful first, at most 3.
function ruleItems(n, { focus = [], all = false } = {}) {
  const lang = inLang(n.lang);
  const good = [];
  const better = [];
  if (n.longestTurn && n.longestTurn.ms >= LONG_TURN_MS) good.push(item('long-turn', 'Pikk vastus', `Õpilane rääkis ${duration(n.longestTurn.ms)} järjest ${lang} — selline ülesanne töötab, tee seda ka järgmisel korral.`, n.longestTurn.startMs));
  if (n.separated && n.goalMs > 0 && n.studentTargetMs >= n.goalMs) good.push(item('goal', 'Eesmärk täidetud', `Õpilane rääkis ${lang} ${minutes(n.studentTargetMs)} min (eesmärk ≥ ${minutes(n.goalMs)} min).`));
  if (n.teacherMs > 0 && n.teacherTargetShare >= 0.7) good.push(item('teacher-target', `Palju ${LANG_WORD[n.lang] || 'eesti'} keelt`, `${pct(n.teacherTargetShare)} % sinu kõnest oli ${lang} — õpilane kuulis tunnis palju keelt.`));
  if (n.recasts > 0 && n.firstRecast) good.push(item('recasts', 'Parandasid vigu', `Parandasid õpilase vigu tunnis (${n.recasts} korda), näiteks „${n.firstRecast.said}” → „${n.firstRecast.corrected}”.`.slice(0, 240), n.firstRecast.startMs));
  if (n.questions > 0) good.push(item('questions', 'Õpilane küsis ise', `Õpilane küsis ise ${lang} (${n.questions} ${n.questions === 1 ? 'küsimus' : 'küsimust'}) — see on hea märk.`, n.firstQuestionMs));
  if (n.longestLine) good.push(item('longest-line', 'Õpilase pikim lause', `Õpilase pikim lause ${lang}: „${n.longestLine.text}”.`, n.longestLine.startMs));
  good.push(item('recorded', 'Tund on salvestatud', 'Tund on salvestatud ja tekstiks tehtud — kuula ▶ hetki ja vaata tunni teksti.'));

  if (n.separated && (n.studentTargetMs < 0.25 * n.lessonMs || (n.teacherMs > 0 && n.teacherTargetShare < 0.5))) {
    better.push(item('more-target', `Räägi rohkem ${lang}`, n.teacherMs > 0 && n.teacherTargetShare < 0.5
      ? `Sinu kõnest oli ${lang} ${pct(n.teacherTargetShare)} %. Küsi lihtsaid küsimusi ${lang} ja oota vastust — õpilane saab aru rohkem, kui tundub.`
      : `Õpilane rääkis ${lang} ${minutes(n.studentTargetMs)} min (eesmärk ≥ ${minutes(n.goalMs)}). Anna talle rohkem rääkimisaega: avatud küsimused („Miks?”, „Räägi, kuidas…”) ja oota 5 sekundit.`, n.otherTeacherMs));
  }
  if (n.longestTurn && n.longestTurn.ms >= LONG_TURN_MS && !n.correctedAfterLong) {
    better.push(item('feedback', 'Paranda 2–3 viga kohe pärast pikka vastust', 'Korda õiget vormi ja lase õpilasel lause uuesti öelda — nii jääb see meelde.', n.longestTurn.startMs + n.longestTurn.ms));
  } else if (n.separated && (!n.longestTurn || n.longestTurn.ms < LONG_TURN_MS)) {
    better.push(item('long-task', 'Anna üks pikem rääkimisülesanne', 'Õpilane võiks rääkida 1–2 minutit järjest, näiteks „Räägi oma eilsest päevast”. Sina kuulad ja märgid vead üles.'));
  }
  if (n.separated && n.teacherTalkShare > 0.65) better.push(item('less-talk', 'Lase õpilasel rohkem rääkida', `Sinu kõne oli ${pct(n.teacherTalkShare)} % tunni kõnest. Lühemad selgitused, rohkem küsimusi.`));
  const topic = (Array.isArray(focus) ? focus : []).find((t) => Array.isArray(t?.examples) && t.examples[0]?.said && !acceptedVariant(t.examples[0]) && !CYRILLIC.test(t.examples[0].corrected || '') && t.examples[0].said.length <= SHORT_EXAMPLE && String(t.examples[0].corrected).length <= SHORT_EXAMPLE);
  if (topic) better.push(item('topic', 'Korda üht viga', `Õpilasel kordus viga, näiteks „${topic.examples[0].said}” → „${topic.examples[0].corrected}”. Tee sellest järgmises tunnis lühike harjutus.`.slice(0, 240)));
  if (!n.separated) better.push(item('voices', 'Salvesta võimalusel kahe rajaga', 'Klassitunnis olid hääled koos — veebitunnis või Meet-salvestusega näeb süsteem täpsemalt, kes rääkis.'));
  better.push(item('wrap-up', 'Lõpeta tund kokkuvõttega', 'Viimasel minutil ütleb õpilane oma sõnadega, mida ta täna õppis.'));
  return all ? { good, better } : { good: good.slice(0, 3), better: distinct(better).slice(0, 3) };
}

// the error topics in Estonian: TOPIC_ET (lessonHelp.js) — „teema: N viga” in ruleNext
// a correction that only says the learner's correct Estonian another way („Ma olen nõus sellega” → „Ma olen sellega
// nõus”, free word order; gecNoise.js acceptedVariants) is not an error: never an example, never counted (22.12.2026)
const acceptedVariant = (e) => Boolean(e?.said && e.corrected) && judgeNoise(e.said, e.corrected).verdict === 'drop';
// The topics the review uses: counted again from the analysis' errors with today's rules (pairTopic, accepted variants),
// so an older analysis' `focus` (where „segavad neil → neid” was a verb form) does not come back; no errors → `focus`.
function reviewFocus(analysis = {}) {
  const errors = Array.isArray(analysis.errors) ? analysis.errors : null;
  if (!errors || !errors.length) return (Array.isArray(analysis.focus) ? analysis.focus : []).map((t) => ({ ...t, examples: (t.examples || []).filter((x) => !acceptedVariant(x)) }));
  return errorTopics(errors.filter((e) => !acceptedVariant(e)));
}

// „Järgmiseks tunniks” without AI: the counted error topics with one example each. The count belongs to the TOPIC, not
// to the example (22.12.2026: „„Ma olen nõus sellega.” → … (14 korda tunnis)” read as if that one sentence was said 14
// times), so the line says „Korda: „x” → „y” (sõnajärg: 14 viga tunnis).”
function ruleNext(focus = []) {
  const seen = new Set();
  const out = [];
  for (const t of Array.isArray(focus) ? focus : []) {
    // the shortest Estonian example of the topic; a whole long sentence is no help on one line
    const x = (t?.examples || []).filter((e) => e?.said && e.corrected && !CYRILLIC.test(e.corrected) && e.said.length <= SHORT_EXAMPLE && e.corrected.length <= SHORT_EXAMPLE && !acceptedVariant(e))
      .sort((a, b) => a.said.length - b.said.length)[0];
    if (!x || seen.has(x.said)) continue;
    seen.add(x.said);
    const count = Number(t.count) || 0;
    const topic = TOPIC_ET[t.key] || 'teema';
    out.push(`Korda: „${x.said}” → „${x.corrected}” (${topic}: ${count > 1 ? `${count} viga tunnis` : '1 viga'}).`);
    if (out.length >= 2) break;
  }
  return out;
}

const MAX_PROMPT_TRANSCRIPT = 24000;
// The prompt for the local LLM: numbers + transcript + the analysis' summary (Russian) → strict JSON in Estonian.
function reviewPrompt({ transcript = [], numbers, summary = null, focus = [] }) {
  const n = numbers;
  let text = usable(transcript).map((l) => `[${clock(l.startMs)}] ${l.speaker === 'student' ? 'Õpilane' : l.speaker === 'room' ? 'Klass' : 'Õpetaja'} (${langOf(l, n.lang)}): ${l.text}`).join('\n');
  if (text.length > MAX_PROMPT_TRANSCRIPT) text = `${text.slice(0, MAX_PROMPT_TRANSCRIPT)}\n[…]`;
  const facts = [
    `Lesson length: ${minutes(n.lessonMs)} min. Lesson language: ${n.lang}.`,
    n.separated ? `Learner spoke the lesson language: ${minutes(n.studentTargetMs)} min (goal ≥ ${minutes(n.goalMs)} min).` : 'Voices were not separated (classroom recording).',
    n.separated ? `Talk time: teacher ${minutes(n.teacherMs)} min, learner ${minutes(n.studentMs)} min. Teacher's speech in the lesson language: ${pct(n.teacherTargetShare)} %.` : '',
    n.longestTurn ? `Learner's longest continuous turn in the lesson language: ${duration(n.longestTurn.ms)} at ${clock(n.longestTurn.startMs)}${n.longestTurn.ms >= LONG_TURN_MS ? (n.correctedAfterLong ? ', the teacher corrected errors after it' : ', no corrections by the teacher after it') : ''}.` : '',
    focus.length ? `Learner's counted errors: ${focus.slice(0, 3).map((t) => (t.examples || []).slice(0, 1).map((x) => `"${x.said}" → "${x.corrected}" (${t.count}×)`).join('')).filter(Boolean).join('; ')}.` : '',
  ].filter(Boolean).join('\n');
  const advice = summary && Array.isArray(summary.jargmiseks) && summary.jargmiseks.length ? `\nAdvice for the next lesson from the lesson analysis (may be in Russian; rewrite it in Estonian): ${summary.jargmiseks.join(' | ')}` : '';
  return `You are an experienced, kind mentor of language teachers. Below is the automatic transcript of one lesson (speech recognition, may contain recognition errors). "Õpetaja" = the teacher, "Õpilane" = the learner. In brackets: the time and the language of the line.

Write SHORT feedback for the TEACHER in ESTONIAN. Supportive and concrete. Address the teacher as "sina". Never grade the teacher: no marks, no points, no scores, no percentages of your own. Use only what is in the transcript and the facts below; do not invent.
Answer ONLY with JSON, no other text, exactly this shape:
{"hea": [{"aeg": "12:34", "pealkiri": "kuni 6 sõna", "tekst": "üks lause"}], "teisiti": [{"aeg": "12:34", "pealkiri": "käsk, kuni 6 sõna", "tekst": "üks lause, mida teha"}], "jargmiseks": ["üks konkreetne soovitus järgmiseks tunniks"]}
Rules: "hea" = exactly 3 things that went well (what the teacher or learner did well), each about a different thing. "teisiti" = exactly 3 different concrete things to do differently next time (never two about the same topic), each starting with an action ("Räägi…", "Paranda…", "Küsi…"). "jargmiseks" = 1–3 items: what to practise in the next lesson (grammar or words, with one Estonian example). "aeg" = the time of a line from the transcript where this happened, or "" if there is no single moment. Write simple, correct, everyday Estonian (common words, short sentences; no invented words). Every text in Estonian only, at most 200 characters, no Russian, no English. Do not quote whole lines; short quotes of the learner's words are fine.

Facts (computed from the recording, trust them):
${facts}${advice}

Transcript:
${text}`;
}

const GRADE = /\b(hinne|hinde|hindan|punkti|punkt[ie]?|skoor|\d+\s*\/\s*\d+)\b/i;
const ENGLISH = /\b(the|and|you|your|student|teacher|lesson)\b/gi;
const cleanText = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const okText = (t, min = 8) => t.length >= min && !CYRILLIC.test(t) && !GRADE.test(t) && (t.match(ENGLISH) || []).length < 2;
// gemma writes Estonian with made-up words now and then („kogustust”, „õidas”, tried 20.12.2026): with `known(word)`
// (the level word lists A1–C1) an item with more than one unknown word of 4+ letters outside quotes is dropped
const QUOTED = /„[^”]*”|"[^"]*"|“[^”]*”|'[^']*'|\([^)]*\)/g;
function wellFormed(text, known) {
  if (!known) return true;
  const words = text.replace(QUOTED, ' ').split(/[^\p{L}-]+/u).map((w) => w.toLocaleLowerCase('et').replace(/^-+|-+$/g, '')).filter((w) => w.length >= 4);
  return words.filter((w) => !w.split('-').every((part) => part.length < 4 || known(part))).length <= 1;
}
// `known` from the level forms ({ A1: Set, … }): a form as it is, or a compound of two such forms of 4+ letters each
// (analysis.js wordLevel also takes 3-letter pieces, which let „õpilisele” through, 20.12.2026)
function knownFrom(forms) {
  if (!forms) return null;
  const sets = Object.values(forms).filter((x) => x && typeof x.has === 'function');
  const has = (w) => sets.some((set) => set.has(w));
  return (word) => {
    const w = String(word || '').toLocaleLowerCase('et');
    if (has(w)) return true;
    for (let i = 4; i <= w.length - 4; i += 1) if (has(w.slice(0, i)) && has(w.slice(i))) return true;
    return false;
  };
}
// a second item about the same thing (two „räägi eesti keeles” items, 20.12.2026) is dropped
const CONCEPTS = [['language', /\bkeel(es|t)\b|(eesti|inglise)keel/i], ['feedback', /parand|\bvig/i], ['talk', /rääkimisaeg|kõneaeg|vähem/i]];
const conceptOf = (x) => (CONCEPTS.find(([, re]) => re.test(`${x.title || ''} ${x.text || ''}`)) || [''])[0];
function distinct(list) {
  const seen = new Set();
  return list.filter((x) => { const c = conceptOf(x); if (!c) return true; if (seen.has(c)) return false; seen.add(c); return true; });
}

// The LLM's answer → { good, better, next } or null when it is unusable (then the rule items are used). Items with a
// time outside the lesson keep their text and lose the time; ≥ 2 valid items in each list are required.
function parseReviewAnswer(raw, { lessonMs = 0, known = null } = {}) {
  const data = jsonOf(raw);
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const list = (key, prefix) => {
    const value = data[key] ?? data[Object.keys(data).find((k) => String(k).toLowerCase().startsWith(prefix))];
    if (!Array.isArray(value)) return [];
    return value.map((x, i) => {
      const entry = typeof x === 'string' ? { tekst: x } : (x && typeof x === 'object' ? x : {});
      const text = cleanText(entry.tekst ?? entry.text, 260);
      const title = cleanText(entry.pealkiri ?? entry.title, 80);
      if (!okText(text) || (title && !okText(title, 2)) || !wellFormed(`${title} ${text}`, known)) return null;
      const at = parseClock(entry.aeg ?? entry.time);
      return { key: `llm-${key}-${i}`, title, text, atMs: at !== null && at <= lessonMs + 5000 ? at : null };
    }).filter(Boolean);
  };
  const good = list('hea', 'he').slice(0, 3);
  const better = distinct(list('teisiti', 'teis')).slice(0, 3);
  if (good.length < 2 || better.length < 2) return null;
  const nextRaw = data.jargmiseks ?? data[Object.keys(data).find((k) => String(k).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().startsWith('jarg'))];
  const next = (Array.isArray(nextRaw) ? nextRaw : []).map((x) => cleanText(typeof x === 'string' ? x : x?.tekst, 240)).filter((t) => okText(t) && wellFormed(t, known)).slice(0, 3);
  return { good, better, next };
}

// fill a list up to 3 with rule items (another key, another text)
function fill(list, extra, { concepts = false } = {}) {
  const out = [...list];
  for (const x of extra) {
    if (out.length >= 3) break;
    if (!out.some((y) => y.key === x.key || y.text === x.text || (concepts && conceptOf(x) && conceptOf(x) === conceptOf(y)))) out.push(x);
  }
  return out.slice(0, 3);
}

// „Mari Tamm” → „Mari T.” (the teacher's own learner; the files are read only by the teacher and the owner)
const shortName = (name) => {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'Õpilane';
  return parts.length === 1 ? parts[0] : `${parts[0]} ${parts[parts.length - 1][0]}.`;
};

// The lesson's audio files on the joined time line (as joinedTranscript shifts the lines), for ▶ in the CRM
function joinedSegments(parts = []) {
  const t0 = Date.parse(parts[0]?.startedAt || '') || 0;
  return parts.flatMap((part) => {
    const shift = Math.max(0, (Date.parse(part.startedAt || '') || t0) - t0);
    return (part.audioDeletedAt ? [] : (part.segments || [])).filter((s) => s?.path).map((s) => ({ track: s.track, path: s.path, startMs: (Number(s.startMs) || 0) + shift, durationMs: Number(s.durationMs) || 0 }));
  });
}

// „Kas tund aitas?” (lessonHelp.js) from the lesson and its context (lessonHelpSources.js); null without context or on
// any failure — the rest of the review never depends on it
function helpOf({ transcript, analysis, numbers, lang, studentLabel, focus, context, log = () => {} }) {
  if (!context) return null;
  try {
    const previous = (Array.isArray(context.previous) ? context.previous : []).map((p) => ({ ...p, numbers: reviewNumbers(p.transcript || [], { lang, errors: [] }) }));
    return lessonHelp({ transcript, analysis, numbers, lang, studentLabel, focus }, { ...context, previous });
  } catch (err) {
    log('lesson help failed', String(err?.message || err).slice(0, 200));
    return null;
  }
}

// The whole review file. `answer` = parseReviewAnswer(...) or null. `context` = lessonHelpSources.helpContext(...) or
// null (then no „Kas tund aitas?” block).
function buildReview({ parts = [], transcript = [], analysis = {}, answer = null, model = '', now = new Date(), context = null, log = () => {} }) {
  const first = parts[0] || {};
  const lang = first.language === 'en' ? 'en' : 'et';
  const segments = joinedSegments(parts);
  const lessonMs = Math.max(0, ...segments.map((s) => s.startMs + s.durationMs));
  const numbers = reviewNumbers(transcript, { lang, lessonMs, errors: (analysis.errors || []).filter((e) => !acceptedVariant(e)) });
  const focus = reviewFocus(analysis);
  const rules = ruleItems(numbers, { focus, all: true });
  const good = fill(answer?.good || [], rules.good);
  const better = fill(answer?.better || [], rules.better, { concepts: true });
  const next = answer?.next?.length ? answer.next : ruleNext(focus);
  const { timeline, ...rest } = numbers;
  const studentLabel = shortName(first.studentName);
  const help = helpOf({ transcript, analysis, numbers, lang, studentLabel, focus, context, log });
  return {
    v: REVIEW_VERSION,
    recordingId: first.id,
    parts: parts.map((p) => p.id),
    teacherUid: first.teacherUid || '',
    teacherName: String(first.teacherName || '').slice(0, 120),
    studentId: first.studentId || '',
    studentLabel,
    title: String(first.title || '').slice(0, 160),
    mode: first.mode || 'live',
    startedAt: first.startedAt || '',
    lang,
    numbers: rest,
    timeline,
    light: lightOf(numbers),
    line: homeLine(numbers),
    good,
    better,
    next,
    ...(help ? { help } : {}),
    source: answer ? 'llm' : 'rules',
    ...(answer && model ? { model } : {}),
    createdAt: now.toISOString(),
    segments,
  };
}

// The review of one lesson: the LLM is asked once more when its first answer is unusable; then the rules. `ask(prompt,
// attempt)` → the model's raw answer (null = no model: rules only). Never throws because of the model.
async function makeReview({ parts = [], transcript = [], analysis = {}, ask = null, known = null, model = '', now = new Date(), context = null, log = () => {} }) {
  const first = parts[0] || {};
  const lang = first.language === 'en' ? 'en' : 'et';
  const lessonMs = Math.max(0, ...joinedSegments(parts).map((s) => s.startMs + s.durationMs));
  let answer = null;
  if (ask) {
    const numbers = reviewNumbers(transcript, { lang, lessonMs, errors: (analysis.errors || []).filter((e) => !acceptedVariant(e)) });
    const prompt = reviewPrompt({ transcript, numbers, summary: analysis.summary || null, focus: reviewFocus(analysis) });
    for (let attempt = 0; attempt < 2 && !answer; attempt += 1) {
      try { answer = parseReviewAnswer(await ask(prompt, attempt), { lessonMs: numbers.lessonMs, known }); } catch (err) { log('teacher review model error', String(err?.message || err).slice(0, 200)); }
    }
    if (!answer) log('teacher review: model answer unusable, rule items used', first.id);
  }
  return buildReview({ parts, transcript, analysis, answer, model, now, context, log });
}

// The model's part of an existing review (good / better / next written by the LLM), so that a rebuild needs no model
// call; null when the review was made by the rules. A „Korda: „…” line in `next` is a rule line (ruleNext): recounted.
function answerOf(review) {
  if (!review || review.source !== 'llm') return null;
  const mine = (list) => (Array.isArray(list) ? list : []).filter((x) => String(x?.key || '').startsWith('llm-'));
  const next = Array.isArray(review.next) && !review.next.some((x) => /^Korda: „/.test(String(x))) ? review.next : [];
  return { good: mine(review.good), better: mine(review.better), next };
}

// After `reanalyze.js --write` (new errors and topics) the review is made again from the new analysis (22.12.2026: it
// was written once and kept the old error counts). The model's items of the old review are kept (no new model call);
// the numbers, the rule items and „Järgmiseks tunniks” are counted again. The teacher's answer is another file
// (teacher-review-response.json) and is not touched. Returns null when there was no review (nothing new is made).
function rebuildReview(old, { parts = [], transcript = [], analysis = {}, now = new Date(), context = null } = {}) {
  if (!old || typeof old !== 'object' || !old.recordingId) return null;
  const review = buildReview({ parts, transcript, analysis, answer: answerOf(old), model: old.model || '', now, context });
  return { ...review, createdAt: old.createdAt || review.createdAt, rebuiltAt: now.toISOString() };
}

// Storage I/O for writeTeacherReview from a firebase-admin bucket (the night worker, the backfill and reanalyze.js)
function storageIo(bucket) {
  return {
    readJson: async (p) => {
      try { const [buf] = await bucket.file(p).download(); return JSON.parse(buf.toString('utf8')); } catch (err) { if (err?.code === 404) return null; throw err; }
    },
    // custom metadata teacherUid: storage.rules let only that teacher (and the owner) read the file
    saveJson: (p, data, { teacherUid } = {}) => bucket.file(p).save(JSON.stringify(data), { resumable: false, contentType: 'application/json', metadata: { cacheControl: 'private, no-store', ...(teacherUid ? { metadata: { teacherUid } } : {}) } }),
  };
}

// the short entry of one review in an index file
const indexEntry = (review) => ({
  recordingId: review.recordingId, startedAt: review.startedAt, teacherUid: review.teacherUid, teacherName: review.teacherName,
  studentLabel: review.studentLabel, title: review.title, light: review.light, line: review.line,
  lessonMin: minutes(review.numbers?.lessonMs || 0), createdAt: review.createdAt,
});
// an index file with this entry merged in (by recordingId), newest first, old and surplus entries dropped
function mergeIndex(index, entry, { now = new Date() } = {}) {
  const since = now.getTime() - INDEX_MAX_DAYS * 24 * HOUR;
  const items = [entry, ...((index && Array.isArray(index.items)) ? index.items : []).filter((x) => x?.recordingId && x.recordingId !== entry.recordingId)]
    .filter((x) => !x.startedAt || Date.parse(x.startedAt) >= since)
    .sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)))
    .slice(0, INDEX_MAX_ITEMS);
  return { v: 1, updatedAt: now.toISOString(), items };
}

const REVIEW_FILE = 'teacher-review.json';
const RESPONSE_FILE = 'teacher-review-response.json';
const reviewPath = (recordingId) => `lessonRecordings/${recordingId}/${REVIEW_FILE}`;
const teacherIndexPath = (teacherUid) => `teacherReviews/${teacherUid}/index.json`;
const OWNER_INDEX_PATH = 'teacherReviews/index.json';

// Writes the review and both index files. io = { readJson(path) → object|null, saveJson(path, data, { teacherUid }) }.
async function writeTeacherReview(io, review, { now = new Date() } = {}) {
  if (!review?.recordingId || !review.teacherUid) throw new Error('review without recording or teacher');
  await io.saveJson(reviewPath(review.recordingId), review, { teacherUid: review.teacherUid });
  const entry = indexEntry(review);
  const mine = teacherIndexPath(review.teacherUid);
  await io.saveJson(mine, mergeIndex(await io.readJson(mine), entry, { now }), { teacherUid: review.teacherUid });
  await io.saveJson(OWNER_INDEX_PATH, mergeIndex(await io.readJson(OWNER_INDEX_PATH), entry, { now }), {});
  return entry;
}

// Only fresh lessons get a review on their own (an ANALYSIS_VERSION bump re-analyses every old lesson; those need no
// review). Older ones: teacher-review-backfill.js.
const isFresh = (startedAt, now = Date.now(), days = 3) => {
  const t = Date.parse(startedAt || '');
  return Number.isFinite(t) && now - t <= days * 24 * HOUR;
};

module.exports = {
  REVIEW_VERSION, GOAL_MIN_PER_HOUR, LONG_TURN_MS, TIMELINE_SLICES, REVIEW_FILE, RESPONSE_FILE, OWNER_INDEX_PATH,
  clock, parseClock, duration, studentTurns, reviewNumbers, lightOf, homeLine, ruleItems, ruleNext, reviewFocus, TOPIC_ET, reviewPrompt,
  parseReviewAnswer, knownFrom, buildReview, makeReview, joinedSegments, shortName, indexEntry, mergeIndex, reviewPath, teacherIndexPath,
  writeTeacherReview, isFresh, answerOf, rebuildReview, storageIo,
};
