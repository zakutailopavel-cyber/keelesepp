'use strict';
// „Kuidas õpilane räägib” (owner 2026-12-09): the learner's speech profile from the lesson transcript, free and offline.
// profile.py (EstNLTK 1.7.5 / Vabamorf + 12 rules) is run with the learner's own Estonian lines on stdin and answers
// {"profile": {...}|null} on stdout. The transcriber saves it as `analysis.profile`. EstNLTK missing, Python missing,
// a timeout or a crash → a warning in the log and no profile; the rest of the lesson analysis is never stopped.
const path = require('node:path');
const { spawn } = require('node:child_process');
const { looksEstonian } = require('./analysis');

const SCRIPT = path.join(__dirname, 'profile.py');
const CYRILLIC = /[а-яё]/i;
const TIMEOUT_MS = 3 * 60 * 1000;
const MAX_LINES = 1500;
const MAX_PREV = 600;
const MAX_SOURCES = 200_000; // characters of worksheet text handed to profile.py

// the learner's own lines in the lesson language (Estonian only: Vabamorf is an Estonian analyser), each with the
// teacher's last line before it (`prev`, profile v2: a sentence repeated after the teacher is not the learner's own speech)
// and its turn (`turn`: the number of teacher lines before it, so lines with no teacher line between are one turn —
// the informative `info.longTurnShare` of profile.py, no weight in the level)
function profileLines(transcript = [], lang = 'et') {
  if (lang !== 'et') return [];
  let prev = '';
  let turn = 0;
  const out = [];
  for (const l of Array.isArray(transcript) ? transcript : []) {
    if (!l) continue;
    if (l.speaker === 'teacher' && String(l.text || '').trim()) { prev = String(l.text).trim().slice(0, MAX_PREV); turn += 1; continue; }
    if (l.speaker !== 'student' || !String(l.text || '').trim()) continue;
    if (!((l.lang ? l.lang === 'et' : !CYRILLIC.test(l.text)) && looksEstonian(l.text))) continue;
    // words the recogniser was not sure of (token probability or the second pass disagreed, 2026-12-18): an error found
    // on them is not counted in the profile (profile.py `asrDoubt`); a mixed phrase's Estonian part is all doubtful
    const said = String(l.text).split(' ');
    // a line the language detector leaned to Russian on (`langUnsure`, 2026-12-21) is all doubtful too
    const doubt = l.mixed === true || l.langUnsure === true ? said : (Array.isArray(l.unsure) ? l.unsure : []).map((i) => said[i]).filter(Boolean);
    out.push({ text: String(l.text).trim(), startMs: Number.isFinite(l.startMs) ? l.startMs : null, ...(prev ? { prev } : {}), turn, ...(doubt.length ? { doubt } : {}),
      // fluency (profile.py → fluency.py): the word times of the line, flat [start, end, …] in ms from its startMs
      ...(Array.isArray(l.wordMs) && l.wordMs.length ? { wordMs: l.wordMs } : {}) });
    if (out.length >= MAX_LINES) break;
  }
  return out;
}

// run python with the input on stdin; resolves with stdout, rejects on a non-zero exit, a spawn error or a timeout
function runPython(python, input, timeoutMs = TIMEOUT_MS) {
  return new Promise((resolve, reject) => {
    const child = spawn(python, [SCRIPT], { stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '';
    let err = '';
    const timer = setTimeout(() => { child.kill('SIGKILL'); reject(new Error(`profile.py timeout ${Math.round(timeoutMs / 1000)} s`)); }, timeoutMs);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
    child.on('close', (code) => {
      clearTimeout(timer);
      if (code === 0) resolve(out);
      else reject(new Error(`profile.py exit ${code}: ${err.trim().split('\n').slice(-1)[0] || ''}`.slice(0, 300)));
    });
    child.stdin.on('error', () => {}); // the child may exit before reading (no estnltk): the close handler reports it
    child.stdin.end(input);
  });
}

// → the profile object, or null (too little speech, not Estonian, or the profile could not be made)
// sources: the texts of the lesson's worksheets (lessonSources.js) — a sentence read aloud from them is left out
async function speechProfile(transcript, lang = 'et', { python = process.env.PROFILE_PYTHON || 'python3', run = runPython, log = () => {}, sources = [] } = {}) {
  if (process.env.PROFILE === 'off') return null;
  const lines = profileLines(transcript, lang);
  if (!lines.length) return null;
  try {
    let left = MAX_SOURCES;
    const texts = (Array.isArray(sources) ? sources : []).map((t) => String(t || '')).filter(Boolean)
      .map((t) => { const cut = t.slice(0, Math.max(0, left)); left -= cut.length; return cut; }).filter(Boolean);
    const parsed = JSON.parse(await run(python, JSON.stringify({ lines, sources: texts })));
    return parsed && parsed.profile && typeof parsed.profile === 'object' ? parsed.profile : null;
  } catch (err) {
    const msg = String(err && err.message || err);
    log('speech profile skipped', /estnltk/i.test(msg) ? 'EstNLTK puudub (bash install-mac.sh)' : msg.slice(0, 200));
    return null;
  }
}

module.exports = { speechProfile, profileLines, runPython, SCRIPT };
