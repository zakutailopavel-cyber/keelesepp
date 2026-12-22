// „Puuduvad andmed” (owner 2026-12-22, mockup printimiseks/puuduvad-andmed/): which active cards miss a way to reach
// the family or the EHIS data, the WhatsApp message templates (RU / EE) and the contact log status. Pure.
// A child's card needs the parent (e-mail, phone, name, the parent's account); an adult's own phone / e-mail / account
// count and no parent is asked. Nothing is ever sent from here: the admin opens WhatsApp with the text and sends it.
import { isPlaceholderEmail } from '../../utils/placeholderEmail.js';
import { normalizePhone } from '../missing-data/missingDataModel.js';
import { validIsikukood } from '../../utils/isikukood.js';
import { familyKind } from './familyKind.js';

export const KINDS = ['email', 'phone', 'parentName', 'account', 'ehis'];
export const KIND_LABELS = {
  email: 'ilma e-postita',
  phone: 'ilma vanema telefonita',
  parentName: 'ilma vanema nimeta',
  account: 'ilma vanema kontota',
  ehis: 'EHIS andmed puudu',
};
// the phone layout's shorter counter texts
export const KIND_SHORT = { email: 'ilma e-postita', phone: 'ilma telefonita', parentName: 'ilma vanema nimeta', account: 'ilma kontota', ehis: 'EHIS puudu' };
export const KIND_FILTER = { email: 'e-post', phone: 'telefon', parentName: 'vanema nimi', account: 'konto', ehis: 'EHIS' };
export const STATUS_LABELS = { no: 'Saatmata', sent: 'Ootab vastust', answered: 'Vastatud', all: 'Kõik' };

const DAY = 24 * 60 * 60 * 1000;
const clean = (value) => String(value ?? '').trim();
const firstWord = (value) => clean(value).split(/\s+/)[0] || '';
const realEmail = (value) => { const text = clean(value); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(text) && !isPlaceholderEmail(text) ? text : ''; };

// a card is in the list when it is active and a real learner (not in the trash, not a test card, not turned into a
// parent card)
export const isListedCard = (student = {}) => student.active !== false && !student.deletedAt && !student.convertedToParent && !student.testStudent && !student.anonymised;

const parentContacts = (student) => (Array.isArray(student.parentContacts) ? student.parentContacts.filter(Boolean) : []);
const hasParentAccount = (student) => Boolean(student.linkedParentId || student.parentUid || student.guardianUid || (student.linkedParentIds || []).length);
const hasOwnAccount = (student) => Boolean(student.linkedUserId || student.studentUid || (student.linkedUserIds || []).length);

// what the EHIS record lacks: '' (complete), 'isikukood' or 'birthDate' (a learner without an Estonian code)
export function ehisGap(record) {
  if (record && validIsikukood(record.isikukood)) return '';
  if (record?.noIsikukood) return /^\d{4}-\d{2}-\d{2}$/.test(clean(record.birthDate)) ? '' : 'birthDate';
  return 'isikukood';
}

/**
 * One card → its row: { id, name, grade, teacher, kind ('child'|'adult'|'unknown'), child (bool: the parent is the
 * contact), parentName, phone (the number WhatsApp gets), missing: [{ key, label, black }], warn: [text], noContact }.
 */
export function familyRow(student = {}, { ehis = null, year = new Date().getFullYear() } = {}) {
  const kind = familyKind(student, year);
  const contacts = parentContacts(student);
  const parentName = clean(student.parentName || student.guardianName || contacts[0]?.name);
  const parentEmail = realEmail(student.parentEmail) || realEmail(student.guardianEmail) || contacts.map((item) => realEmail(item.email)).find(Boolean) || '';
  const parentPhone = clean(student.parentPhone || student.guardianPhone || contacts.find((item) => clean(item.phone))?.phone);
  const ownEmail = realEmail(student.email) || realEmail(student.contactEmail);
  const ownPhone = clean(student.phone);
  // an empty class with a parent on the card is a child's card; without one it is read like an adult's (own contacts)
  const child = kind === 'child' || (kind === 'unknown' && Boolean(parentName || parentEmail || parentPhone || hasParentAccount(student)));
  const missing = [];
  const warn = [];
  const phone = child ? parentPhone || ownPhone : ownPhone || parentPhone;
  const email = child ? parentEmail : ownEmail || parentEmail;
  const noContact = !phone && !email && !ownEmail;
  if (child) {
    if (!parentEmail) missing.push({ key: 'email', label: 'vanema e-post' });
    if (!parentPhone && !ownPhone) missing.push({ key: 'phone', label: 'vanema telefon' });
    if (!parentPhone && ownPhone) warn.push('telefon õpilase väljal');
    if (!parentName) missing.push({ key: 'parentName', label: 'vanema nimi' });
    if (!hasParentAccount(student)) missing.push({ key: 'account', label: 'vanema konto' });
  } else {
    if (!email) missing.push({ key: 'email', label: 'e-post' });
    if (!phone) missing.push({ key: 'phone', label: 'telefon' });
    if (!hasOwnAccount(student) && !hasParentAccount(student)) missing.push({ key: 'account', label: 'konto' });
    if (kind === 'adult') warn.push('täiskasvanu — vanemat pole vaja');
  }
  if (kind === 'unknown') warn.push('klass puudub kaardil');
  const gap = ehisGap(ehis);
  if (gap) missing.push({ key: 'ehis', label: gap === 'birthDate' ? 'EHIS: sünniaeg' : 'EHIS: isikukood' });
  // „must” chip (mockup): no phone and no e-mail at all — the e-mail chip turns black
  if (noContact) missing.forEach((item) => { if (item.key === 'email') item.black = true; });
  return {
    id: student.id,
    name: clean(student.name) || 'Õpilane',
    grade: clean(student.grade),
    teacher: clean(student.teacher),
    kind,
    child,
    parentName,
    phone,
    missing,
    warn,
    noContact,
    language: languageOf(student),
  };
}

// the message language a family gets by default: the card's own choice, else Russian (most of the school's families)
export function languageOf(student = {}) {
  const value = clean(student.preferredLanguage || student.messageLanguage || student.translationLanguage);
  return value === 'et' ? 'et' : 'ru';
}

// ---------- the contact log (familyContacts, admin only) ----------

// the latest entry per card: { [studentId]: entry }
export function latestContacts(entries = []) {
  const byStudent = {};
  entries.forEach((entry) => {
    if (!entry?.studentId) return;
    const current = byStudent[entry.studentId];
    if (!current || clean(entry.at) > clean(current.at)) byStudent[entry.studentId] = entry;
  });
  return byStudent;
}

const shortDate = (iso) => { const text = clean(iso); return text.length >= 10 ? `${text.slice(8, 10)}.${text.slice(5, 7)}` : ''; };

// { code: 'no'|'sent'|'answered', title, note }
export function contactStatus(row, entry, now = Date.now()) {
  if (!entry) return { code: 'no', title: 'Saatmata', note: '' };
  if (entry.kind === 'answered') {
    const accountLeft = row.missing.some((item) => item.key === 'account');
    const left = row.missing.length;
    return { code: 'answered', title: `Vastatud ${shortDate(entry.at)}`, note: accountLeft ? 'konto kutse saatmata' : left ? `puudu veel ${left}` : 'kõik olemas' };
  }
  const days = Math.floor((now - Date.parse(entry.at)) / DAY);
  return { code: 'sent', title: `Saadetud ${shortDate(entry.at)} · ${entry.language === 'et' ? 'EE' : 'RU'}`, note: days >= 2 ? `vastust pole ${days} p` : 'ootab vastust' };
}

// ---------- counters, filters, groups ----------

export function rowsOf(students = [], { ehisById = {}, year } = {}) {
  return students.filter(isListedCard).map((student) => familyRow(student, { ehis: ehisById[student.id] || null, year }))
    .filter((row) => row.missing.length);
}

export function kindCounts(rows = []) {
  return Object.fromEntries(KINDS.map((kind) => [kind, rows.filter((row) => row.missing.some((item) => item.key === kind)).length]));
}

export function filterRows(rows = [], { teacher = '', kind = '', search = '' } = {}) {
  const text = clean(search).toLocaleLowerCase('et');
  return rows.filter((row) => (!teacher || row.teacher === teacher)
    && (!kind || row.missing.some((item) => item.key === kind))
    && (!text || row.name.toLocaleLowerCase('et').includes(text) || row.parentName.toLocaleLowerCase('et').includes(text)));
}

export function statusCounts(rows = [], statusById = {}) {
  const counts = { no: 0, sent: 0, answered: 0, all: rows.length };
  rows.forEach((row) => { counts[statusById[row.id]?.code || 'no'] += 1; });
  return counts;
}

// rows by teacher (a card without one under „Õpetajata”), each group's rows unsent first, then by name
export function groupByTeacher(rows = [], statusById = {}) {
  const order = { no: 0, sent: 1, answered: 2 };
  const groups = new Map();
  rows.forEach((row) => {
    const key = row.teacher || 'Õpetajata';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(row);
  });
  return [...groups].map(([teacher, list]) => ({
    teacher,
    initials: teacher.split(/\s+/).map((word) => word[0] || '').join('').slice(0, 2).toUpperCase(),
    rows: [...list].sort((a, b) => (order[statusById[a.id]?.code || 'no'] - order[statusById[b.id]?.code || 'no']) || a.name.localeCompare(b.name, 'et')),
    unsent: list.filter((row) => (statusById[row.id]?.code || 'no') === 'no').length,
  })).sort((a, b) => (a.teacher === 'Õpetajata') - (b.teacher === 'Õpetajata') || a.teacher.localeCompare(b.teacher, 'et'));
}

// ---------- WhatsApp ----------

// the number wa.me wants: digits with the country code, no „+” ('' = no usable number)
export function waDigits(phone) {
  const normal = normalizePhone(phone);
  if (normal) return normal.replace(/\D/g, '');
  return '';
}

export function waLink(phone, text) {
  const digits = waDigits(phone);
  return digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : '';
}

export const TERMS_LINKS = {
  ru: 'https://www.epkoolitus.ee/ru/info/2027-r8t4.html',
  et: 'https://www.epkoolitus.ee/info/2027-r8t4.html',
};

export const TEMPLATES = [
  { id: 'email', label: 'Palun saatke e-post', fits: 'email' },
  { id: 'terms2027', label: 'Uued tingimused 2027', fits: '' },
  { id: 'account', label: 'Vanema konto loomine', fits: 'account' },
  { id: 'ehis', label: 'EHIS: isikukood', fits: 'ehis' },
];

// {greet} {child} {admin} are filled per row; {child} only in the child texts
const TEXTS = {
  email: {
    ru: { child: '{greet} Это школа KeeleSepp. Пожалуйста, пришлите e-mail для счетов и новостей (ученик: {child}) — с 2027 года всё приходит только по почте. Спасибо! — {admin}, KeeleSepp',
      adult: '{greet} Это школа KeeleSepp. Пожалуйста, пришлите ваш e-mail для счетов и новостей — с 2027 года всё приходит только по почте. Спасибо! — {admin}, KeeleSepp' },
    et: { child: '{greet} Kirjutab keelekool KeeleSepp. Palun saatke meile e-posti aadress arvete ja uudiste jaoks (õpilane: {child}) — alates 2027. aastast saadame kõik ainult e-postiga. Aitäh! — {admin}, KeeleSepp',
      adult: '{greet} Kirjutab keelekool KeeleSepp. Palun saatke meile oma e-posti aadress arvete ja uudiste jaoks — alates 2027. aastast saadame kõik ainult e-postiga. Aitäh! — {admin}, KeeleSepp' },
  },
  terms2027: {
    ru: { child: `{greet} Это школа KeeleSepp. С 2027 года действуют новые условия обучения — пожалуйста, ознакомьтесь: ${TERMS_LINKS.ru} Если появятся вопросы, напишите нам сюда. — {admin}, KeeleSepp` },
    et: { child: `{greet} Kirjutab keelekool KeeleSepp. Alates 2027. aastast kehtivad uued õppetingimused — palun tutvuge: ${TERMS_LINKS.et} Küsimuste korral kirjutage meile siia. — {admin}, KeeleSepp` },
  },
  account: {
    ru: { child: '{greet} Это школа KeeleSepp. Нужен аккаунт родителя в KeeleSepp (ученик: {child}) — там счета, домашние задания и прогресс. Пришлите, пожалуйста, ваш e-mail, и мы отправим приглашение. — {admin}, KeeleSepp',
      adult: '{greet} Это школа KeeleSepp. Для занятий нужен ваш аккаунт в KeeleSepp — там счета, задания и прогресс. Пришлите, пожалуйста, ваш e-mail, и мы отправим приглашение. — {admin}, KeeleSepp' },
    et: { child: '{greet} Kirjutab keelekool KeeleSepp. Õpilasele {child} on vaja lapsevanema kontot KeeleSepa keskkonnas — seal on arved, kodutööd ja areng. Palun saatke oma e-posti aadress, saadame kutse. — {admin}, KeeleSepp',
      adult: '{greet} Kirjutab keelekool KeeleSepp. Teil on vaja oma kontot KeeleSepa keskkonnas — seal on arved, ülesanded ja areng. Palun saatke oma e-posti aadress, saadame kutse. — {admin}, KeeleSepp' },
  },
  ehis: {
    ru: { child: '{greet} Это школа KeeleSepp. Для отчёта в государственный регистр обучения EHIS нам нужен личный код (isikukood) ученика: {child}. Если личного кода нет, пришлите, пожалуйста, дату рождения. Спасибо! — {admin}, KeeleSepp',
      adult: '{greet} Это школа KeeleSepp. Для отчёта в государственный регистр обучения EHIS нам нужен ваш личный код (isikukood). Если личного кода нет, пришлите, пожалуйста, дату рождения. Спасибо! — {admin}, KeeleSepp' },
    et: { child: '{greet} Kirjutab keelekool KeeleSepp. Hariduse infosüsteemi EHIS aruande jaoks vajame õpilase {child} isikukoodi. Kui isikukoodi pole, saatke palun sünnikuupäev. Aitäh! — {admin}, KeeleSepp',
      adult: '{greet} Kirjutab keelekool KeeleSepp. Hariduse infosüsteemi EHIS aruande jaoks vajame Teie isikukoodi. Kui isikukoodi pole, saatke palun sünnikuupäev. Aitäh! — {admin}, KeeleSepp' },
  },
};

/**
 * The message as parts for the preview: [{ text } | { value }] (value = a filled-in name, highlighted).
 * row: familyRow; adminName: who signs (the admin's first name).
 */
export function messageParts(templateId, language, row, adminName = '') {
  const lang = language === 'et' ? 'et' : 'ru';
  const set = (TEXTS[templateId] || TEXTS.email)[lang];
  const pattern = row?.child ? set.child : set.adult || set.child;
  const greetName = row?.child ? firstWord(row.parentName) : firstWord(row?.name);
  const values = { child: firstWord(row?.name), admin: firstWord(adminName) || 'KeeleSepp' };
  const parts = [];
  pattern.split(/(\{greet\}|\{child\}|\{admin\})/).forEach((piece) => {
    if (piece === '{greet}') {
      const hello = lang === 'et' ? 'Tere' : 'Здравствуйте';
      if (greetName) parts.push({ text: `${hello}, ` }, { value: greetName }, { text: '!' });
      else parts.push({ text: `${hello}!` });
    } else if (piece === '{child}' || piece === '{admin}') parts.push({ value: values[piece.slice(1, -1)] });
    else if (piece) parts.push({ text: piece });
  });
  return parts;
}

export const messageText = (templateId, language, row, adminName) => messageParts(templateId, language, row, adminName).map((part) => part.text ?? part.value).join('');

// a log entry the browser may write (the rules only check „admin”; the shape is checked here)
export function contactEntry({ studentId, kind = 'sent', template = '', language = 'ru', user, at = new Date().toISOString() }) {
  if (!clean(studentId)) throw new Error('Õpilane puudub.');
  if (!['sent', 'answered'].includes(kind)) throw new Error('Tundmatu märge.');
  if (kind === 'sent' && !TEMPLATES.some((item) => item.id === template)) throw new Error('Vali sõnumi mall.');
  return {
    studentId: clean(studentId),
    kind,
    template: kind === 'sent' ? template : '',
    language: language === 'et' ? 'et' : 'ru',
    at,
    byUid: clean(user?.uid),
    byName: clean(user?.displayName || user?.email).slice(0, 120),
  };
}

// the admin home card: the families without any contact, and the headline numbers
export function homeSummary(students = [], entries = []) {
  const rows = rowsOf(students);
  const latest = latestContacts(entries);
  return {
    active: students.filter(isListedCard).length,
    noContact: rows.filter((row) => row.noContact),
    counts: kindCounts(rows),
    waiting: rows.filter((row) => latest[row.id]?.kind === 'sent').length,
  };
}
