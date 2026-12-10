'use strict';
// GEC guard (methodist's review 2026-12-10, P1.1): the GEC model sometimes „corrects” a correct form into a wrong one
// („Eesti probleeme” → „probleemid”, „Teha uut inikart” → „uus inimkart”). profile.py (Vabamorf, no AI) judges each GEC
// correction of the lesson once, before the second look:
//   drop  — taken out (kept in analysis.guard.dropped for checking): a non-dictionary word guessed from a misheard one
//           (a partitive made nominative / genitive is only „check”: it is also the usual learner error);
//   check — kept with unsure: true (the CRM shows „kontrolli salvestisest”, keeps it out of homework, Harjuta and the
//           pet) and guard: the reason;
//   keep  — unchanged; lessonWord {said, sheet} when an unknown form is close to a worksheet word („elanikute” ~
//           „elanikke”): the learner's form of the lesson word, which the second look must not drop as garbage.
// The teacher's recasts are not judged. Python / EstNLTK missing or a crash → the errors stay as they were (a warning).
const { runPython } = require('./speechProfile');

const MAX_SOURCES = 200_000;

async function gecGuard(errors = [], { python = process.env.PROFILE_PYTHON || 'python3', run = runPython, log = () => {}, sources = [] } = {}) {
  const list = Array.isArray(errors) ? errors : [];
  const judged = list.filter((e) => e && e.source !== 'teacher' && e.said && e.corrected);
  if (!judged.length || process.env.PROFILE === 'off') return { errors: list, guard: null };
  let verdicts;
  try {
    let left = MAX_SOURCES;
    const texts = (Array.isArray(sources) ? sources : []).map((t) => String(t || '')).filter(Boolean)
      .map((t) => { const cut = t.slice(0, Math.max(0, left)); left -= cut.length; return cut; }).filter(Boolean);
    const parsed = JSON.parse(await run(python, JSON.stringify({ gec: judged.map((e) => ({ said: e.said, corrected: e.corrected })), sources: texts })));
    verdicts = Array.isArray(parsed && parsed.gec) && parsed.gec.length === judged.length ? parsed.gec : null;
  } catch (err) {
    log('gec guard skipped', String(err && err.message || err).slice(0, 200));
    return { errors: list, guard: null };
  }
  if (!verdicts) { log('gec guard skipped', 'answer does not match'); return { errors: list, guard: null }; }
  const byError = new Map(judged.map((e, i) => [e, verdicts[i] || {}]));
  const out = []; const dropped = []; let marked = 0; let lessonWords = 0;
  for (const e of list) {
    const v = byError.get(e);
    if (!v) { out.push(e); continue; }
    if (v.verdict === 'drop') { dropped.push({ said: e.said, corrected: e.corrected, why: String(v.reason || '') }); continue; }
    let next = e;
    if (v.lessonWord && v.lessonWord.sheet) { next = { ...next, lessonWord: { said: String(v.lessonWord.said || ''), sheet: String(v.lessonWord.sheet) } }; lessonWords += 1; }
    if (v.verdict === 'check') { next = { ...next, unsure: true, guard: String(v.reason || 'kontrolli') }; marked += 1; }
    out.push(next);
  }
  return { errors: out, guard: { checked: judged.length, dropped, marked, lessonWords } };
}

module.exports = { gecGuard };
