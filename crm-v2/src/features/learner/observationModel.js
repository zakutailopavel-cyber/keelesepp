// Teacher's observations and goals (pedagogy pilot P2–P5, owner 2026-12-16 „Делай все”; plan docs/PEDAGOGY_PILOT.md).
// One `learnerObservations` doc = one thing the teacher saw: what the learner said / wrote, the right form, the rule,
// whether he did it alone or with a hint, and whether it is a goal for the next lessons. After a lesson the teacher
// marks the goal once (alone / with a hint / wrong / no chance); the next check date follows from that (P5).
// Staff only (firestore.rules: admin + the card's teachers) — the learner and the family never read it.
// Pure: no Firebase here; services/firebase/learnerObservations.js reads and writes.

export const SKILLS = ['raakimine', 'kirjutamine', 'lugemine', 'kuulamine', 'grammatika', 'sonavara'];
export const HELP = ['self', 'hint', 'wrong', 'na'];
export const HELP_LABEL = { self: 'Ise', hint: 'Vihjega', wrong: 'Veel vale', na: 'Polnud võimalust' };
export const SOURCES = ['teacher', 'recording', 'sheet'];
export const MAX_TEXT = 300;
export const MAX_CHECKS = 20;
export const GOALS_SHOWN = 2;
// days to the next check after a result (P5): alone → a week later in a new situation; with a hint → in 3 days;
// still wrong → the next lesson; no chance → stays due
export const NEXT_DAYS = { self: 7, hint: 3, wrong: 1, na: 0 };
// mastered: alone on two different days, the newest at least NEXT_DAYS.self after the first (a delayed check)
export const MASTERED_SELF = 2;

const DAY = 86400000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const day = (v) => String(v || '').slice(0, 10);
const text = (v) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);

/** a new observation record (the fields the rules allow) */
export function newObservation({ studentId, skill = 'raakimine', said = '', correct = '', ruleId = '', ruleTitle = '', context = '', source = 'teacher',
  recordingId = '', help = 'self', goal = true, user = {}, now = Date.now() } = {}) {
  const at = new Date(now).toISOString();
  return {
    studentId: String(studentId || ''),
    skill: SKILLS.includes(skill) ? skill : 'raakimine',
    said: text(said), correct: text(correct), ruleId: String(ruleId || '').slice(0, 60), ruleTitle: text(ruleTitle).slice(0, 120),
    context: text(context), source: SOURCES.includes(source) ? source : 'teacher', recordingId: String(recordingId || '').slice(0, 120),
    help: HELP.includes(help) ? help : 'self', goal: Boolean(goal), status: 'open', checks: [],
    nextCheck: goal ? iso(now) : '',
    createdByUid: String(user.uid || ''), createdByName: String(user.displayName || user.email || 'Õpetaja').slice(0, 160),
    createdAt: at, updatedAt: at,
  };
}

/**
 * a teacher's result after a lesson → the patch (checks, nextCheck, status, goal). `lesson`: the lesson the mark is for
 * (the room's invitation, or `day:<date>` on the card) — a second tap or a resend after a dropped network replaces that
 * lesson's mark instead of adding one (review 2026-12-17). The check keeps it as `lesson`.
 */
// `conditions` (pilot, owner OK 2026-12-18): the teacher confirms after the attempt that no model was shown before it
// and that the situation was new — kept on the mark only when ticked (docs/PEDAGOGY_PILOT.md „Piloot”).
export function checkPatch(observation = {}, result = 'na', { user = {}, now = Date.now(), lesson = '', conditions = null } = {}) {
  const r = HELP.includes(result) ? result : 'na';
  const at = new Date(now).toISOString();
  const key = String(lesson || '').slice(0, 120);
  const before = (Array.isArray(observation.checks) ? observation.checks : []).filter((c) => !key || c?.lesson !== key);
  const cond = conditions ? Object.fromEntries(['noModel', 'newSituation'].filter((k) => conditions[k]).map((k) => [k, true])) : {};
  const mark = { at, result: r, byName: String(user.displayName || user.email || 'Õpetaja').slice(0, 160), ...(key ? { lesson: key } : {}), ...cond };
  const checks = [...before, mark].slice(-MAX_CHECKS);
  const mastered = isMastered(checks);
  return {
    checks,
    status: mastered ? 'mastered' : 'open',
    goal: mastered ? false : Boolean(observation.goal),
    nextCheck: mastered ? '' : iso(now + NEXT_DAYS[r] * DAY),
    updatedAt: at,
  };
}

/** alone on MASTERED_SELF different days, the last one a delayed check (≥ NEXT_DAYS.self after the first alone) */
export function isMastered(checks = []) {
  const alone = [...new Set(checks.filter((c) => c?.result === 'self').map((c) => day(c.at)))].sort();
  if (alone.length < MASTERED_SELF) return false;
  return (Date.parse(alone[alone.length - 1]) - Date.parse(alone[0])) / DAY >= NEXT_DAYS.self - 1;
}

/** the mastery step in words (the pilot's 5 steps, the first ones observable now) */
export function stepOf(observation = {}) {
  if (observation.status === 'mastered') return { key: 'mastered', text: 'Oskab (kontrollitud hiljem uuesti)' };
  const last = (observation.checks || []).filter((c) => c.result !== 'na').at(-1)?.result || observation.help;
  if (last === 'self') return { key: 'self', text: 'Kasutab iseseisvalt — kontrolli uues olukorras' };
  if (last === 'hint') return { key: 'hint', text: 'Kasutab vihjega' };
  return { key: 'wrong', text: 'Veel vale' };
}

/**
 * The goals block (P3): goals first, then due checks; `due` = nextCheck ≤ today. Mastered ones apart.
 * → { goals: [open goals, due first, at most GOALS_SHOWN shown], due, waiting, mastered, all }
 */
export function goalsView(observations = [], { now = Date.now() } = {}) {
  const today = iso(now);
  // the vocabulary wheel's own records stay on the wheel: Harno task marks (`vw-t:`) and intents the teacher set aside
  // (`vw-i:` without goal); a confirmed intent is a goal like any other (features/learner/vocabWheelCare.js)
  const list = (Array.isArray(observations) ? observations : []).filter((o) => o && o.studentId
    && !String(o.ruleId || '').startsWith('vw-t:') && !(String(o.ruleId || '').startsWith('vw-i:') && !o.goal && o.status !== 'mastered'));
  const open = list.filter((o) => o.status !== 'mastered');
  const isDue = (o) => Boolean(o.nextCheck) && o.nextCheck <= today;
  const byDue = (a, b) => (a.nextCheck || '9').localeCompare(b.nextCheck || '9') || String(b.createdAt).localeCompare(String(a.createdAt));
  const goals = open.filter((o) => o.goal).sort(byDue);
  return {
    goals: goals.slice(0, GOALS_SHOWN),
    moreGoals: goals.slice(GOALS_SHOWN),
    due: open.filter((o) => isDue(o)).sort(byDue),
    notes: open.filter((o) => !o.goal).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    mastered: list.filter((o) => o.status === 'mastered'),
    isDue,
  };
}

/** a check question for the goal in a new situation (the methodist edits the list; the rule's own first) */
export const CHECK_QUESTIONS = {
  'tahan-hakkan': 'Mida sa tahad nädalavahetusel teha?',
  'ma-da-tegevusnimi': 'Mida sa pead homme tegema ja mida sulle meeldib teha?',
  sihitis: 'Mida sa oled juba teinud ja mida sa veel ei teinud?',
  'eitus-minevikus': 'Mida sa eile ei teinud?',
  lihtminevik: 'Mida sa eile tegid?',
  kohakaanded: 'Kus sa käisid ja kuhu sa lähed homme?',
  'kohakaanded-peal': 'Kellele sa helistad ja kellelt sa said kingituse?',
  'tingiv-koneviis': 'Mida sa teeksid, kui sul oleks vaba päev?',
  sonajarg: 'Mida sa homme pärast tööd teed?',
  poorded: 'Mida su sõbrad nädalavahetusel teevad?',
  'osastav-kogused': 'Mida sa poest ostad? Mitu tükki?',
  meeldima: 'Mis sulle meeldib ja mis ei meeldi?',
};
/** this lesson's mark of a goal, or null */
export const lessonMark = (o = {}, lesson = '') => (lesson ? (o.checks || []).find((c) => c?.lesson === lesson) || null : null);
/** the card's own lesson key: one mark per goal and day */
export const dayLesson = (now = Date.now()) => `day:${iso(now)}`;

export const checkQuestion = (o = {}) => CHECK_QUESTIONS[o.ruleId]
  || (String(o.ruleId || '').startsWith('vw-i:') ? 'Loo olukord, kus ta peab selle ise ütlema (rollimäng, telefonikõne).' : 'Küsi uus küsimus, kus see vorm on vajalik.');

/** the rows of a practice sheet from goals (P4): the learner's own sentence to fix + the rule's practice */
export function goalSheetSource(goals = []) {
  const withFix = goals.filter((g) => g.said && g.correct);
  return {
    errors: withFix.map((g) => ({ said: g.said, corrected: g.correct, kind: 'vorm', source: 'gec' })),
    ruleId: (withFix.find((g) => g.ruleId) || {}).ruleId || '',
    ids: withFix.map((g) => g.id).filter(Boolean),
  };
}
