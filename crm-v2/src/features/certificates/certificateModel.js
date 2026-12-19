// „Tunnistused” (owner 2026-12-18: „Делай и я хочу именно пдф”): a learner's state exam certificate on the student card,
// administrator only. One `studentCertificates` document per certificate (plus a bare „request” record when the admin
// asked the learner for it), the PDF in Storage under student-certificates/{studentId}/. The results tab of
// „Kursused ja EHIS” and the two exports (Töötukassa, tegevusloa lisa) are computed from these records in the browser.
// No personal identification code is stored: the certificate PDF carries it, the record never does.
// Contract: docs/STUDENT_CERTIFICATES.md.

export const EXAMS = {
  harno: 'Eesti keele tasemeeksam (Harno)',
  grade9: 'Põhikooli eesti keele lõpueksam (9. klass)',
  gymnasium: 'Gümnaasiumi eesti keele lõpueksam',
  other: 'Muu eksam',
};
export const EXAM_SHORT = { harno: 'Harno', grade9: '9. klass', gymnasium: 'Gümnaasium', other: 'Muu' };
export const SCHOOL_EXAMS = new Set(['grade9', 'gymnasium']);
export const LEVELS = ['A2', 'B1', 'B2', 'C1'];
const BEFORE_LEVELS = ['', 'A0', 'A1', ...LEVELS];
export const SKILLS = [
  ['listening', 'Kuulamine', 'K'],
  ['reading', 'Lugemine', 'L'],
  ['writing', 'Kirjutamine', 'Kr'],
  ['speaking', 'Rääkimine', 'R'],
];
export const SKILL_MAX = 25;
export const CONSENT_SOURCES = { email: 'E-post', whatsapp: 'WhatsApp', signature: 'Allkiri' };
export const MAX_FILE_BYTES = 10 * 1024 * 1024;
export const SCHOOL_EMAIL = 'info@epkoolitus.ee';
export const SCHOOL_WHATSAPP = '+372 5434 4155';

const clean = (value, max = 200) => String(value ?? '').trim().slice(0, max);
const day = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(String(value || '')) ? String(value) : '');
// points: a whole number in 0..max, or -1 when not known
export function toPoints(value, max = SKILL_MAX) {
  if (value === '' || value === null || value === undefined) return -1;
  const number = Math.round(Number(String(value).replace(',', '.')));
  return Number.isFinite(number) && number >= 0 && number <= max ? number : -1;
}
// an Estonian personal identification code (11 digits starting 1–6) must never be typed into a record
export const looksLikeIdCode = (text) => /(^|\D)[1-6]\d{10}(\D|$)/.test(String(text || ''));

export function normalizeCertificate(id, data = {}) {
  const exam = EXAMS[data.exam] ? data.exam : 'harno';
  const scores = Object.fromEntries(SKILLS.map(([key]) => [key, toPoints(data.scores?.[key])]));
  const maxTotal = Math.min(1000, Math.max(1, Math.round(Number(data.maxTotal) || 100)));
  const file = data.file && typeof data.file === 'object' && clean(data.file.path, 300)
    ? { path: clean(data.file.path, 300), name: clean(data.file.name, 160), size: Math.max(0, Math.round(Number(data.file.size) || 0)), uploadedAt: clean(data.file.uploadedAt, 40) }
    : null;
  const consentGiven = data.consent?.given === true;
  return {
    id: id || '',
    studentId: clean(data.studentId, 128),
    studentName: clean(data.studentName, 120),
    exam,
    examLabel: exam === 'other' ? clean(data.examLabel, 120) : '',
    level: LEVELS.includes(data.level) ? data.level : '',
    levelBefore: BEFORE_LEVELS.includes(data.levelBefore) ? data.levelBefore : '',
    examDate: day(data.examDate),
    scores,
    total: toPoints(data.total, maxTotal),
    maxTotal,
    certificateNo: clean(data.certificateNo, 40),
    verified: data.verified === true,
    verifiedAt: data.verified === true ? clean(data.verifiedAt, 40) : '',
    verifiedByName: data.verified === true ? clean(data.verifiedByName, 120) : '',
    consent: {
      given: consentGiven,
      date: consentGiven ? day(data.consent?.date) : '',
      source: consentGiven && CONSENT_SOURCES[data.consent?.source] ? data.consent.source : '',
    },
    file,
    requestedAt: clean(data.requestedAt, 40),
    archived: data.archived === true,
    notes: clean(data.notes, 1000),
    createdAt: clean(data.createdAt, 40),
    createdByUid: clean(data.createdByUid, 128),
    createdByName: clean(data.createdByName, 120),
    updatedAt: clean(data.updatedAt, 40),
  };
}

// the four skill points add up to the total when all four are known; otherwise the typed total stays
export function totalOf(certificate) {
  const values = SKILLS.map(([key]) => certificate.scores[key]);
  return values.every((value) => value >= 0) ? values.reduce((sum, value) => sum + value, 0) : certificate.total;
}

// a request record: the admin asked for the certificate, nothing has arrived yet
export const isRequest = (certificate) => !certificate.file && !certificate.examDate;
// a real certificate the results and the exports count
export const isCertificate = (certificate) => !certificate.archived && !isRequest(certificate);

export function blankCertificate(student = {}) {
  return normalizeCertificate('', { studentId: student.id, studentName: student.name, exam: 'harno', level: LEVELS.includes(student.targetLevel) ? student.targetLevel : '', levelBefore: BEFORE_LEVELS.includes(student.level) ? student.level : '' });
}

// the stored fields; the service adds createdAt / createdBy* / updatedAt and the file
export function recordOf(certificate) {
  const value = normalizeCertificate('', certificate);
  const { id: _id, createdAt: _c, createdByUid: _u, createdByName: _n, updatedAt: _t, ...rest } = value;
  return { ...rest, total: totalOf(value) };
}

// a value the admin typed (-1, '' and nothing mean „not known”)
const typed = (value) => value !== undefined && value !== null && value !== -1 && String(value).trim() !== '';

export function validateCertificate(values, { hasFile = false } = {}) {
  const item = normalizeCertificate('', values);
  if (!item.studentId) return 'Õpilane puudub.';
  if (!hasFile && !item.file) return 'Lisa tunnistuse PDF-fail.';
  if (!item.examDate) return 'Vali eksami kuupäev.';
  if (item.exam !== 'other' && !item.level) return 'Vali tase.';
  if (item.exam === 'other' && !item.examLabel) return 'Kirjuta eksami nimetus.';
  if (SKILLS.some(([key]) => typed(values.scores?.[key]) && item.scores[key] < 0)) return `Osaoskuse punktid on 0–${SKILL_MAX}.`;
  if (typed(values.total) && item.total < 0) return `Kokku on 0–${item.maxTotal}.`;
  if ([item.certificateNo, item.examLabel, item.notes].some(looksLikeIdCode)) return 'Isikukoodi ei sisestata — see on ainult PDF-failis.';
  if (item.consent.given && (!item.consent.date || !item.consent.source)) return 'Nõusoleku juures on vaja kuupäeva ja allikat.';
  return '';
}

// a PDF only (owner): the type, the .pdf name, the size and the „%PDF-” header the caller read from the first bytes
export function validatePdf(file, head = '') {
  if (!file) return 'Vali PDF-fail.';
  if (file.type !== 'application/pdf' || !/\.pdf$/i.test(file.name || '')) return 'Ainult PDF-fail (mitte foto ega skaneeritud pilt).';
  if (!file.size) return 'Fail on tühi.';
  if (file.size > MAX_FILE_BYTES) return 'Fail on suurem kui 10 MB.';
  if (head && !head.startsWith('%PDF-')) return 'See fail ei ole PDF.';
  return '';
}

export const examTitle = (certificate) => (certificate.exam === 'other' ? certificate.examLabel || EXAMS.other : certificate.exam === 'harno' ? `Eesti keele ${certificate.level}-taseme eksam · Harno` : EXAMS[certificate.exam]);
export const dateEt = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '');
// „B1-2026-••••41”: the number on screen, never whole
export const maskNumber = (value) => (value.length > 6 ? `${value.slice(0, Math.min(8, value.length - 4))}••••${value.slice(-2)}` : value);
// „Anna K.”: first name and the initial of the last
export function maskName(name) {
  const parts = clean(name, 120).split(/\s+/).filter(Boolean);
  if (parts.length < 2) return parts[0] || '';
  return `${parts[0]} ${parts[parts.length - 1].slice(0, 1).toLocaleUpperCase('et')}.`;
}

// what the student card shows on top: count, highest level, whether the school may use it
export function cardSummary(certificates) {
  const real = certificates.filter(isCertificate);
  const highest = real.map((item) => item.level).filter(Boolean).sort((a, b) => LEVELS.indexOf(b) - LEVELS.indexOf(a))[0] || '';
  const consented = real.filter((item) => item.consent.given).sort((a, b) => b.consent.date.localeCompare(a.consent.date))[0];
  return { count: real.length, highest, consentDate: consented?.consent.date || '', consent: Boolean(consented) };
}

// the hours a learner had with us up to the exam: academic hours (45 min) of the attended lesson marks
export function hoursWithUs(lessons, studentId, until = '') {
  const minutes = lessons
    .filter((lesson) => lesson.studentId === studentId && lesson.status === 'Toimunud' && (!until || lesson.date <= until))
    .reduce((sum, lesson) => sum + Math.max(0, Number(lesson.duration) || 60), 0);
  return Math.round(minutes / 45);
}

// the course of continuing education the learner attended last before (or around) the exam
export function courseOf(courses, studentId, examDate = '') {
  const own = courses.filter((course) => course.status !== 'archived' && course.participants.some((item) => item.studentId === studentId));
  const before = own.filter((course) => !examDate || course.startDate <= examDate);
  return (before.length ? before : own).sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''))[0] || null;
}

export function resultRows(certificates, { courses = [], lessons = [], students = [] } = {}) {
  const names = new Map(students.map((student) => [student.id, student.name]));
  return certificates.filter(isCertificate).map((item) => {
    const course = courseOf(courses, item.studentId, item.examDate);
    return {
      certificate: item,
      name: names.get(item.studentId) || item.studentName,
      course,
      courseTitle: course?.title || '',
      hours: hoursWithUs(lessons, item.studentId, item.examDate),
      total: totalOf(item),
    };
  }).sort((a, b) => b.certificate.examDate.localeCompare(a.certificate.examDate) || a.name.localeCompare(b.name, 'et'));
}

export const FILTER_ALL = { year: '', level: '', course: '', verified: '' };
export function filterRows(rows, filters = FILTER_ALL) {
  return rows.filter((row) => {
    const item = row.certificate;
    if (filters.year && !item.examDate.startsWith(`${filters.year}-`)) return false;
    if (filters.level && item.level !== filters.level) return false;
    if (filters.course === 'none' && row.course) return false;
    if (filters.course && filters.course !== 'none' && row.course?.id !== filters.course) return false;
    if (filters.verified === 'yes' && !item.verified) return false;
    if (filters.verified === 'no' && item.verified) return false;
    return true;
  });
}

// counts per year × level; school exams (9th grade, gymnasium) also counted apart
export function yearLevelCounts(rows) {
  const byYear = new Map();
  rows.forEach((row) => {
    const year = row.certificate.examDate.slice(0, 4);
    const entry = byYear.get(year) || { year, A2: 0, B1: 0, B2: 0, C1: 0, school: 0, total: 0 };
    if (row.certificate.level) entry[row.certificate.level] += 1;
    if (SCHOOL_EXAMS.has(row.certificate.exam)) entry.school += 1;
    entry.total += 1;
    byYear.set(year, entry);
  });
  return [...byYear.values()].sort((a, b) => b.year.localeCompare(a.year));
}

export function resultFigures(rows) {
  return {
    passed: rows.length,
    verified: rows.filter((row) => row.certificate.verified).length,
    consent: rows.filter((row) => row.certificate.consent.given && row.certificate.file).length,
    hours: rows.reduce((sum, row) => sum + row.hours, 0),
  };
}

// Who should have a certificate and has none: participants of a finished course and learners who left with a level
// goal (in the last two years). A pending request record shows when it was asked.
export function missingCertificates({ certificates = [], courses = [], students = [], today = '' } = {}) {
  const having = new Set(certificates.filter(isCertificate).map((item) => item.studentId));
  const requested = new Map(certificates.filter((item) => !item.archived && isRequest(item)).map((item) => [item.studentId, item]));
  const byId = new Map(students.map((student) => [student.id, student]));
  const result = new Map();
  courses.filter((course) => course.status === 'finished').sort((a, b) => (b.endDate || '').localeCompare(a.endDate || '')).forEach((course) => {
    course.participants.forEach((item) => {
      if (!item.studentId || having.has(item.studentId) || result.has(item.studentId)) return;
      result.set(item.studentId, { studentId: item.studentId, name: byId.get(item.studentId)?.name || item.name, level: course.curriculum === 'other' ? '' : course.curriculum, line: `${course.title} · lõpetas ${dateEt(course.endDate).slice(3)}`, since: course.endDate });
    });
  });
  const cutoff = today ? `${Number(today.slice(0, 4)) - 2}${today.slice(4)}` : '';
  students.filter((student) => student.active === false && LEVELS.includes(student.targetLevel)).forEach((student) => {
    const left = String(student.archivedAt || '').slice(0, 10);
    if (having.has(student.id) || result.has(student.id) || !left || (cutoff && left < cutoff)) return;
    result.set(student.id, { studentId: student.id, name: student.name, level: student.targetLevel, line: `lahkus ${dateEt(left).slice(3)} · sihttase ${student.targetLevel}`, since: left });
  });
  return [...result.values()].map((item) => ({ ...item, request: requested.get(item.studentId) || null }))
    .sort((a, b) => (b.since || '').localeCompare(a.since || '') || a.name.localeCompare(b.name, 'et'));
}

// The message the admin copies and sends by hand (CRM sends nothing): Estonian and Russian, PDF only, consent word.
export function requestMessage({ name = '', level = '' } = {}) {
  const first = clean(name, 120).split(/\s+/)[0] || '';
  const exam = level ? `${level}-taseme eksami` : 'eesti keele eksami';
  const examRu = level ? `экзамен ${level}` : 'экзамен по эстонскому языку';
  const et = [
    `Tere${first ? `, ${first}` : ''}!`,
    `Kui olete ${exam} juba sooritanud — palju õnne! Palun saatke meile oma tunnistus PDF-failina (mitte foto).`,
    'Tunnistuse saab alla laadida eksamite infosüsteemist eis.ekk.edu.ee (sisene ID-kaardi, Mobiil-ID või Smart-ID-ga) või portaalist eesti.ee.',
    `Saatke fail e-postiga ${SCHOOL_EMAIL} või WhatsAppi ${SCHOOL_WHATSAPP} ja kirjutage juurde „Nõustun”.`,
    'Kasutame tunnistust ainult kooli tegevusloa ja Töötukassa aruandluse jaoks.',
    'Aitäh!',
    'KeeleSepp',
  ].join('\n');
  const ru = [
    `Здравствуйте${first ? `, ${first}` : ''}!`,
    `Если вы уже сдали ${examRu} — поздравляем! Пришлите, пожалуйста, сертификат в формате PDF (не фото).`,
    'Сертификат можно скачать в системе экзаменов eis.ekk.edu.ee (вход через ID-карту, Mobiil-ID или Smart-ID) или на портале eesti.ee.',
    `Отправьте файл на ${SCHOOL_EMAIL} или в WhatsApp ${SCHOOL_WHATSAPP} и напишите «Согласен».`,
    'Мы используем сертификат только для лицензии школы и отчёта Töötukassa.',
    'Спасибо!',
    'KeeleSepp',
  ].join('\n');
  return { et, ru, text: `${et}\n\n${ru}` };
}

// a file name without diacritics or separators: „03_Anna_Kask_B1_2026-11-14.pdf”
export function asciiName(text) {
  return String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 60) || 'fail';
}
