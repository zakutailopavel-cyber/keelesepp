// „Proovimoodul” (docs/PROOVIMOODUL.md): the trial module on one's own, without a teacher. The learner-facing app is a
// separate app (owner 2026-12-22); the CRM holds the shared foundation: this pure model, the Firestore service
// (services/firebase/trialLearners.js), the rules and the admin list „Proovijad”. Nothing here reads or writes.
//
// A trial learner is NOT a student: role 'trial' on users/{uid}, his own trialLearners/{uid} doc, no student card — so
// he never reaches invoices, lessons, calendars, lesson balances or finance reports (they all hang on student cards).

export const TRIAL_ROLE = 'trial';
// conversations with the AI tutor in the trial (firestore.rules: talks/1…3, talksUsed ≤ 3)
export const TRIAL_TALKS = 3;
export const STALE_DAYS = 5;

// the two trial modules: module 1 of the A2 course and of the A2→B1 course („B1”), lessons 1–5 each; module 2 locked.
// Lesson ids are the course files' own (admin/course/a2/module01.js, b1/module01.js); firestore.rules matches the same.
export const TRIAL_TRACKS = Object.freeze({
  a2: Object.freeze({
    key: 'a2', label: 'A2', course: 'a2', level: 'A1', targetLevel: 'A2',
    title: 'A2 lähtepunkt ja eneseinfo',
    lessons: Object.freeze(['a2-001', 'a2-002', 'a2-003', 'a2-004', 'a2-005']),
    next: 'Moodul 2 · Pere, inimesed ja kirjeldamine',
  }),
  b1: Object.freeze({
    key: 'b1', label: 'B1', course: 'b1', level: 'A2', targetLevel: 'B1',
    title: 'A2 lähtepunkt ja igapäevaelu',
    lessons: Object.freeze(['a2b1-001', 'a2b1-002', 'a2b1-003', 'a2b1-004', 'a2b1-005']),
    next: 'Moodul 2 · Mina, pere ja suhted',
  }),
});
// the sheets a learner does alone; Kasuta needs a partner or a teacher (pair speaking) and is not part of the trial
export const TRIAL_PHASES = Object.freeze(['discover', 'practice']);
export const TRIAL_LANGS = Object.freeze({ ru: 'Русский', uk: 'Українська', en: 'English' });
export const TRIAL_GOALS = Object.freeze({ too: 'Töö', eksam: 'Eksam', kodakondsus: 'Kodakondsus', igapaev: 'Igapäevaelu', kool: 'Kool' });
export const ADMIN_STATES = Object.freeze({ pakkumine: 'Pakkumine', ootab: 'Ootab', seisab: 'Seisab', kontakteeritud: 'Kontakteeritud', loobus: 'Loobus' });

export const trialTrack = (key) => TRIAL_TRACKS[key] || null;
export const isTrialLessonId = (id) => Object.values(TRIAL_TRACKS).some((track) => track.lessons.includes(id));
export const trialSheetId = (lessonId, phase) => `${lessonId}_${phase}`;

const clip = (value, max) => String(value ?? '').trim().slice(0, max);
const localDay = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** users/{uid} of a new trial account — exactly the fields firestore.rules `trialUserCreate` allows (no approval wait). */
export function trialUserProfile({ displayName, email, acceptedTerms, termsVersion }, now = new Date()) {
  const name = clip(displayName, 160);
  const mail = clip(email, 320).toLowerCase();
  if (!name) throw new Error('Kirjuta oma eesnimi.');
  if (!mail) throw new Error('E-post on kohustuslik.');
  if (!acceptedTerms) throw new Error('Nõustu kasutustingimustega.');
  return { role: TRIAL_ROLE, displayName: name, email: mail, createdAt: localDay(now), termsAcceptedAt: now.toISOString(), termsVersion };
}

/** trialLearners/{uid} at the start. track 'a2' | 'b1' („Ei tea” → A2 until a placement test says otherwise). */
export function newTrialLearner({ uid, name, track, lang = 'ru', goal = '' }, now = new Date()) {
  if (!uid) throw new Error('Kasutaja puudub.');
  const at = now.toISOString();
  return {
    uid, name: clip(name, 160), track: trialTrack(track) ? track : 'a2',
    lang: TRIAL_LANGS[lang] ? lang : 'ru', goal: TRIAL_GOALS[goal] ? goal : '',
    createdAt: at, lastActiveAt: at, done: {}, talksUsed: 0,
  };
}

/**
 * A trial lesson is done when its Avasta and Harjuta sheets are submitted (`sheets` = { [lessonId_phase]: sheet }).
 * → { lessonId, phases: [{ phase, status, pct }], done, pct (mean of the scored sheets or null) }
 */
export function trialLessonResult(lessonId, sheets = {}) {
  const phases = TRIAL_PHASES.map((phase) => {
    const sheet = sheets[trialSheetId(lessonId, phase)];
    const status = sheet?.status === 'done' ? 'done' : sheet ? 'started' : 'none';
    const pct = status === 'done' && Number.isFinite(sheet.score?.pct) ? sheet.score.pct : null;
    return { phase, status, pct };
  });
  const scored = phases.filter((p) => p.pct !== null);
  return {
    lessonId, phases, done: phases.every((p) => p.status === 'done'),
    pct: scored.length ? Math.round(scored.reduce((sum, p) => sum + p.pct, 0) / scored.length) : null,
  };
}

/** The learner's path: each lesson done / next / later; one lesson at a time; module 2 is always locked. */
export function trialPath(trial) {
  const track = trialTrack(trial?.track) || TRIAL_TRACKS.a2;
  const done = trial?.done || {};
  let nextFound = false;
  const lessons = track.lessons.map((id, index) => {
    if (done[id]) return { id, number: index + 1, state: 'done', pct: done[id].pct ?? null };
    if (!nextFound) { nextFound = true; return { id, number: index + 1, state: 'next', pct: null }; }
    return { id, number: index + 1, state: 'later', pct: null };
  });
  const count = lessons.filter((l) => l.state === 'done').length;
  return { track, lessons, done: count, total: lessons.length, complete: count === lessons.length, next: lessons.find((l) => l.state === 'next') || null, locked: track.next };
}

// ---- Harjuta for the trial (the self-study path) -------------------------------------------------------------------
// Harjuta repeats only what the learner has HAD (practice/studentPractice.js coveredPool, owner 2026-12-01): for a
// student, the course lessons held with the teacher. For a trial learner, the trial lessons he has COMPLETED count as held.
// This adapter turns the trial doc into the same inputs (a card-like learner + held lessons), so the practice engine
// itself is untouched and real students behave exactly as before.

/** The card-like learner of the practice engine: Estonian, the trial module's course. */
export function trialPracticeStudent(trial) {
  const track = trialTrack(trial?.track) || TRIAL_TRACKS.a2;
  return { id: `trial:${trial?.uid || ''}`, subject: 'Eesti keel', level: track.level, targetLevel: track.targetLevel, trial: true };
}

/** The completed trial lessons as held lessons (topicLessonId + status „Toimunud”), never another course's or module 2. */
export function trialHeldLessons(trial) {
  const track = trialTrack(trial?.track) || TRIAL_TRACKS.a2;
  return Object.entries(trial?.done || {})
    .filter(([id]) => track.lessons.includes(id))
    .map(([id, entry]) => ({ id: `trial-${id}`, topicLessonId: id, status: 'Toimunud', date: String(entry?.at || '').slice(0, 10) }));
}

/**
 * Whether the trial is visible to this account (the CRM side): admins always, a trial account itself, and others only
 * when the owner has opened it (`flag.open`). Real students never see trial screens while it is closed.
 */
export function trialVisible(user, flag) {
  const roles = user?.roles || [];
  if (roles.includes('admin') || roles.includes(TRIAL_ROLE)) return true;
  return flag?.open === true;
}

// ---- admin list „Proovijad” ----------------------------------------------------------------------------------------
const DAY = 86400000;
const daysSince = (iso, now) => {
  const t = Date.parse(iso || '');
  return Number.isFinite(t) ? Math.max(0, Math.floor((now - t) / DAY)) : null;
};
export function lastLabel(days) {
  if (days === null) return '—';
  if (days === 0) return 'täna';
  if (days === 1) return 'eile';
  return `${days} päeva`;
}

/** One row of „Proovijad”: module, progress, conversations, goal, last active, state (admin's own state wins). */
export function trialRow(trial, now = Date.now()) {
  const path = trialPath(trial);
  const days = daysSince(trial?.lastActiveAt || trial?.createdAt, now);
  const auto = path.complete ? 'pakkumine' : days !== null && days > STALE_DAYS ? 'seisab' : 'ootab';
  const state = ADMIN_STATES[trial?.adminState] ? trial.adminState : auto;
  return {
    id: trial?.uid || trial?.id || '',
    name: trial?.name || 'Proovija',
    module: `${path.track.label} · 1`,
    progress: `${path.done} / ${path.total}${path.complete ? ' ✓' : ''}`,
    complete: path.complete,
    talks: `${Math.min(Number(trial?.talksUsed) || 0, TRIAL_TALKS)} / ${TRIAL_TALKS}`,
    goal: TRIAL_GOALS[trial?.goal] || '—',
    last: lastLabel(days),
    days,
    stale: !path.complete && days !== null && days > STALE_DAYS,
    state,
    stateLabel: ADMIN_STATES[state],
  };
}

export const TRIAL_FILTERS = Object.freeze([
  { key: 'all', label: 'Kõik' },
  { key: 'done', label: 'Lõpetanud' },
  { key: 'stale', label: `Seisab > ${STALE_DAYS} päeva` },
]);
export function filterRows(rows, key) {
  if (key === 'done') return rows.filter((row) => row.complete);
  if (key === 'stale') return rows.filter((row) => row.stale);
  return rows;
}
/** newest activity first */
export const sortRows = (rows) => [...rows].sort((a, b) => (a.days ?? 1e9) - (b.days ?? 1e9) || a.name.localeCompare(b.name, 'et'));
