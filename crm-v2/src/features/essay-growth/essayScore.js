// „Kirjandi areng” (owner OK 2026-12-21, mockup printimiseks/kirjandi-areng/): one essay result per held lesson of a
// learner of Estonian as a MOTHER TONGUE (9. / 12. klass, ek9 / ek12). Scores follow Harno's exam descriptions
// 2026/2027 (docs/NATIVE_ESTONIAN_9_12_PLAN.md, docs/KIRJANDI_ARENG.md). Pure: no Firebase here.

const int = (v, min, max) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : min;
};
const text = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// 9. klass, põhikooli lõpueksam: the short essay = 40 p of 100, ≥ 200 words, under 150 words = 0.
// Spelling points from the number of errors (0–2 → 10, 3–4 → 8, 5–8 → 6, 9–11 → 3, 12+ → 1).
export const SPELLING_BANDS = Object.freeze([
  { from: 0, to: 2, points: 10 },
  { from: 3, to: 4, points: 8 },
  { from: 5, to: 8, points: 6 },
  { from: 9, to: 11, points: 3 },
  { from: 12, to: Infinity, points: 1 },
]);

export function spellingPoints(errors) {
  const n = int(errors, 0, 999);
  return SPELLING_BANDS.find((band) => n >= band.from && n <= band.to).points;
}

// criteria per grade: key, label, what is marked, max, allowed values (12: 0–5 × weight)
export const GRADES = Object.freeze({
  9: {
    exam: 'Põhikooli lõpueksam', examRu: 'выпускной экзамен основной школы', examDate: '28.04.2027',
    max: 40, minWords: 150, targetWords: 200, examShare: 'Kirjand annab eksamil 40 punkti 100-st. Vajalik pikkus vähemalt 200 sõna.',
    examShareRu: 'Сочинение — 40 баллов из 100 на экзамене.', bands: true,
    criteria: [
      { key: 'sisu', label: 'Sisu', what: 'mõtted selgitatud, näited, oma kogemus', max: 20, values: [0, 1, 5, 10, 15, 20] },
      { key: 'oigekiri', label: 'Õigekiri', what: 'vigade arv', max: 10, derived: true },
      { key: 'sonavara', label: 'Sõnavara ja stiil', what: 'eri lausetüübid, täpsed sõnad', max: 5, values: [0, 1, 2, 3, 4, 5] },
      { key: 'ulesehitus', label: 'Ülesehitus', what: 'sissejuhatus, lõigud, lõpp', max: 5, values: [0, 1, 2, 3, 4, 5] },
    ],
  },
  // 12. klass, riigieksam: the argumentative essay = 60 p of 100, about 400 words, under 250 words = 0.
  // Content ×5, correctness ×4, style ×2, form ×1, each marked 0–5 (the stored score is the weighted one).
  12: {
    exam: 'Riigieksam', examRu: 'государственный экзамен', examDate: '12.04.2027',
    max: 60, minWords: 250, targetWords: 400, examShare: 'Kirjand annab riigieksamil 60 punkti 100-st. Pikkus umbes 400 sõna.',
    examShareRu: 'Сочинение — 60 баллов из 100 на экзамене.', bands: false,
    criteria: [
      { key: 'sisu', label: 'Sisu', what: 'probleem, seisukoht, argumendid, näited', max: 25, weight: 5 },
      { key: 'oigsus', label: 'Keeleline õigsus', what: 'õigekiri, kirjavahemärgid, grammatika', max: 20, weight: 4 },
      { key: 'stiil', label: 'Stiil', what: 'sõnavara, lauseehitus, sobiv register', max: 10, weight: 2 },
      { key: 'vorm', label: 'Vorm', what: 'pealkiri, lõigud, terviklikkus', max: 5, weight: 1 },
    ],
  },
});

export const gradeOf = (value) => (String(value) === '12' ? '12' : '9');
export const gradeConfig = (value) => GRADES[gradeOf(value)];

/**
 * scores as stored: 9 → { sisu, oigekiri (derived from errors), sonavara, ulesehitus }; 12 → weighted
 * { sisu, oigsus, stiil, vorm }. `marks` = what the teacher chose (12: 0–5 per criterion).
 */
export function essayScores({ grade, errors = 0, marks = {} } = {}) {
  const cfg = gradeConfig(grade);
  return Object.fromEntries(cfg.criteria.map((c) => {
    if (c.derived) return [c.key, spellingPoints(errors)];
    if (c.weight) return [c.key, int(marks[c.key], 0, 5) * c.weight];
    const v = int(marks[c.key], 0, c.max);
    return [c.key, c.values.includes(v) ? v : c.values.filter((x) => x <= v).at(-1)];
  }));
}

/** total of the stored scores; too short an essay (under minWords) is 0 as at the exam */
export function essayTotal({ grade, words = 0, scores = {} } = {}) {
  const cfg = gradeConfig(grade);
  if (int(words, 0, 99999) < cfg.minWords) return 0;
  return cfg.criteria.reduce((sum, c) => sum + int(scores[c.key], 0, c.max), 0);
}

/** the essayResults document (only the fields firestore.rules allow); released only by an admin later */
export function essayRecord({ studentId, lessonId = '', date, title = '', words = 0, errors = 0, marks = {}, note = '', grade, user = {}, now = Date.now() } = {}) {
  const g = gradeOf(grade);
  const w = int(words, 0, 5000);
  const e = int(errors, 0, 500);
  const scores = essayScores({ grade: g, errors: e, marks });
  const at = new Date(now).toISOString();
  return {
    studentId: String(studentId || ''), lessonId: String(lessonId || '').slice(0, 120), date: String(date || at).slice(0, 10),
    title: text(title, 160), words: w, errors: e, scores, total: essayTotal({ grade: g, words: w, scores }), note: text(note, 300),
    grade: g, released: false, createdByUid: String(user.uid || ''), createdAt: at, updatedAt: at,
  };
}

/** the teacher's marks back from a stored record (to edit it): 12 → 0–5 per criterion */
export function marksOf(record = {}) {
  const cfg = gradeConfig(record.grade);
  return Object.fromEntries(cfg.criteria.filter((c) => !c.derived).map((c) => [c.key, c.weight ? Math.round((record.scores?.[c.key] || 0) / c.weight) : (record.scores?.[c.key] || 0)]));
}

// a learner of Estonian as a mother tongue: '9' | '12' | '' — from the card's (or an enrollment's) subject and level
// („Emakeel”, „Eesti keel emakeelena”, „9. klass emakeel”, „EK12”) or a course track ek9 / ek12
export function nativeGrade(student = {}) {
  const rows = [student, ...(Array.isArray(student?.enrollments) ? student.enrollments.filter((e) => e && e.active !== false) : [])];
  for (const row of rows) {
    const subject = String(row?.subject || '').toLowerCase();
    const level = String(row?.level || '').toLowerCase().replace(/\s+/g, '');
    const track = String(row?.course || row?.track || row?.courseTrack || '').toLowerCase();
    const trackGrade = track.match(/^ek(9|12)\b/)?.[1];
    if (trackGrade) return trackGrade;
    const grade = level.match(/^(?:ek(9|12)$|(9|12)\.?kl)/);
    if (!grade) continue;
    // a school grade counts for Estonian only (mathematics and English have grades too); an L2 Estonian card has A1–C1
    const native = subject.includes('emakeel') || level.includes('emakeel') || level.startsWith('ek') || subject.startsWith('eesti');
    if (native) return grade[1] || grade[2];
  }
  return '';
}
