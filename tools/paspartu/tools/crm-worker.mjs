// Паспарту's read-only window into the CRM (owner 2026-12-02: „паспарту должен обладать всеми знаниями о фирме и то что
// леша и так может видеть в системе”). A long-running child of bot.cjs: loads the CRM's own modules once through its
// Vite (the same rules the CRM screens use), reads Firestore with the service account (cached 3 min) and answers JSON
// requests on stdin, one per line: {"id":1,"tool":"billing_status","args":{...},"owner":false} → {"id":1,"result":…}.
// Read-only. The owner's FIE invoices are left out unless the request comes from the owner's private chat (owner:true).
import { createRequire } from 'module';
import readline from 'readline';

const CRM = process.argv[2];
const require = createRequire(import.meta.url);
const admin = require('firebase-admin');
if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();

const { createServer } = await import(`${CRM}/node_modules/vite/dist/node/index.js`);
const vite = await createServer({ root: CRM, logLevel: 'silent', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const load = (p) => vite.ssrLoadModule(`${CRM}/${p}`);
const { monthlyBillingRows, invoiceGroups, invoiceItems, monthlyInvoicePayload, combinedMonthlyPayload } = await load('src/features/finance/monthlyBilling.js');
const { normalizeScheduleEvent } = await load('src/services/firebase/schedule.js');
const { normalizeGroup } = await load('src/services/firebase/groups.js');
const { normalizeLesson } = await load('src/services/firebase/lessons.js');
const { normalizeStudent } = await load('src/services/firebase/students.js');
const { occurrencesForDates, groupCalendarEvents } = await load('src/features/calendar/calendarView.js');
const { invoiceAmountCents, invoicePaidCents } = await load('src/features/finance/finance.js');
const { tokenSummary } = await load('src/services/firebase/lessonTokens.js');
const { planMove, canMove } = await load('src/features/calendar/calendarGrid.js');
const { payload: schedulePayload } = await load('src/services/firebase/schedule.js');

const TTL = 180000;
const cache = new Map();
async function coll(name) {
  const hit = cache.get(name);
  if (hit && Date.now() - hit.at < TTL) return hit.docs;
  const docs = (await db.collection(name).get()).docs.map((d) => ({ id: d.id, ...d.data() }));
  cache.set(name, { at: Date.now(), docs });
  return docs;
}
const tallinnToday = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn' }).format(new Date());
const shift = (iso, days) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); };
const eur = (c) => `${Math.round((Number(c) || 0) / 100)} €`;
const low = (s) => String(s || '').toLocaleLowerCase('ru');

async function base(owner) {
  const [studentsRaw, plans, scheduleRaw, groupsRaw, lessonsRaw, invoicesRaw, parents] = await Promise.all(['students', 'studentRevenuePlans', 'schedule', 'groups', 'lessons', 'invoices', 'parents'].map(coll));
  return {
    students: studentsRaw.map((d) => normalizeStudent(d.id, d)),
    plans,
    schedule: scheduleRaw.map((d) => normalizeScheduleEvent(d.id, d)),
    groups: groupsRaw.map((d) => normalizeGroup(d.id, d)).filter((g) => g.active),
    lessons: lessonsRaw.map((d) => normalizeLesson(d.id, d)),
    // every invoice decides whether a card is billed; the FIE ones are never shown outside the owner's own chat
    invoices: invoicesRaw,
    shownInvoices: owner ? invoicesRaw : invoicesRaw.filter((i) => i.issuer !== 'fie'),
    parents,
  };
}
// a month the model wrote with last year's number („январь” → 2026-01 in December 2026): the next one with that month
function fixMonth(month) {
  const now = tallinnToday().slice(0, 7);
  if (!/^\d{4}-\d{2}$/.test(month || '')) return now;
  // a past month more than one month back is read as next year's (the model often keeps the current year)
  const prev = (() => { const [y, m] = now.split('-').map(Number); return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`; })();
  return month < prev ? `${Number(month.slice(0, 4)) + 1}${month.slice(4)}` : month;
}
// names are mostly in Latin letters in the CRM, people ask in Cyrillic: compare both ways, loosely (й/и, ий/i, x/h…)
const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'z', з: 'z', и: 'i', й: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'c', ш: 's', щ: 's', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'ju', я: 'ja', і: 'i', ї: 'i', є: 'e' };
const loose = (s) => low(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').split('').map((c) => TR[c] ?? c).join('')
  .replace(/iy|ii|ij/g, 'i').replace(/kh|ch|sh|tš|ts|tz|x/g, 'h').replace(/yu|ju/g, 'u').replace(/ya|ja/g, 'a').replace(/y/g, 'i').replace(/[^a-z0-9 ]/g, '');
function findStudents(students, query) {
  const words = loose(query).trim().split(/\s+/).filter(Boolean).map((w) => w.slice(0, Math.max(4, w.length - 2)));
  if (!words.length) return [];
  return students.filter((s) => s.active !== false && !s.mergedIntoStudentId && words.every((w) => loose(`${s.name} ${s.parentName || ''}`).includes(w)));
}

const TOOLS = {
  // who still has no monthly invoice for a month (the CRM „Kuu arved” rows), cash payers apart
  async billing_status({ month }, owner) {
    const d = await base(owner);
    month = fixMonth(month);
    const rows = monthlyBillingRows({ month, students: d.students, plans: d.plans, schedule: d.schedule, groups: d.groups, lessons: d.lessons, invoices: d.invoices, parents: d.parents });
    const plan = new Map(d.plans.map((p) => [p.studentId || p.id, p]));
    const cash = (r) => { const p = plan.get(r.student?.id) || {}; return (p.cashSubjects || []).length > 0 || r.student?.payerMethod === 'cash'; };
    const mode = (r) => (plan.get(r.student?.id) || {}).billingMode || 'advance';
    const open = rows.filter((r) => ['ready', 'no-price'].includes(r.status));
    const toBill = open.filter((r) => !cash(r) && mode(r) !== 'actual');
    const byTeacher = {};
    for (const r of toBill) (byTeacher[r.student?.teacher || '—'] ||= []).push(`${r.student?.name}${r.status === 'no-price' ? ' (нет цены)' : ''}`);
    return {
      month, notInvoiced: toBill.length, sum: eur(toBill.reduce((n, r) => n + (r.totalCents || 0), 0)), byTeacher,
      cashPayers: open.filter(cash).map((r) => r.student?.name),
      payAfterLessons: open.filter((r) => !cash(r) && mode(r) === 'actual').map((r) => r.student?.name),
      invoiced: rows.filter((r) => r.status === 'invoiced').length, onPackages: rows.filter((r) => r.status === 'package').length,
      note: 'Те, кто платит на личный счёт, системой не отличаются от неоплативших.',
    };
  },
  // lessons in a date range (individual and group), optionally one teacher or one student
  async schedule({ from, to, teacher = '', student = '' }, owner) {
    const d = await base(owner);
    from = /^\d{4}-\d{2}-\d{2}$/.test(from || '') ? from : tallinnToday();
    to = /^\d{4}-\d{2}-\d{2}$/.test(to || '') ? to : from;
    const days = []; for (let x = from; x <= to && days.length < 31; x = shift(x, 1)) days.push(x);
    const occ = occurrencesForDates([...d.schedule, ...groupCalendarEvents(d.groups)], days).filter((o) => o.status !== 'Tühistatud');
    const t = loose(teacher); const s = loose(student);
    const list = occ.filter((o) => (!t || loose(o.teacher).includes(t.slice(0, 4))) && (!s || loose(o.studentName).includes(s.slice(0, 4))))
      .map((o) => `${o.occurrenceDate} ${o.time || '?'} ${o.duration || 60} мин · ${o.isGroup ? `группа ${o.studentName}` : o.studentName} · ${o.teacher || '—'}${o.status && o.status !== 'Planeeritud' ? ` · ${o.status}` : ''}`);
    return { from, to, count: list.length, lessons: list.slice(0, 80) };
  },
  // held lessons not marked in the CRM (past N days)
  async unmarked_lessons({ days = 7, teacher = '' }, owner) {
    const d = await base(owner);
    const today = tallinnToday();
    const dates = []; for (let i = Math.min(Number(days) || 7, 31); i >= 1; i -= 1) dates.push(shift(today, -i));
    const marked = new Set(d.lessons.flatMap((l) => [l.scheduleId && `${l.scheduleId}:${l.date}`, `${l.studentId}:${l.date}`]).filter(Boolean));
    const t = loose(teacher).slice(0, 4);
    const occ = occurrencesForDates(d.schedule, dates).filter((o) => (o.status || 'Planeeritud') === 'Planeeritud' && !marked.has(`${o.id}:${o.occurrenceDate}`) && !marked.has(`${o.studentId}:${o.occurrenceDate}`) && (!t || loose(o.teacher).includes(t)));
    return { count: occ.length, lessons: occ.slice(0, 60).map((o) => `${o.occurrenceDate} ${o.time} · ${o.studentName} · ${o.teacher}`) };
  },
  // one student's card: teacher, subjects, level, billing, lessons left in packages, last lessons, open invoices
  async student_info({ name }, owner) {
    const d = await base(owner);
    const found = findStudents(d.students, name).slice(0, 3);
    if (!found.length) return { error: `Ученик «${name}» не найден` };
    const packages = await coll('studentPackages');
    return found.map((s) => {
      const p = d.plans.find((x) => (x.studentId || x.id) === s.id) || {};
      const lessons = d.lessons.filter((l) => l.studentId === s.id).sort((a, b) => String(b.date).localeCompare(String(a.date)));
      const inv = d.shownInvoices.filter((i) => i.studentId === s.id || (i.cardParts || []).some((c) => c.studentId === s.id));
      const openInv = inv.filter((i) => !['Makstud', 'Tühistatud', 'Krediteeritud'].includes(i.status));
      const tokens = tokenSummary(packages.filter((x) => x.studentId === s.id));
      const groups = d.groups.filter((g) => (g.students || []).includes(s.id)).map((g) => g.name);
      return {
        name: s.name, teacher: s.teacher || '—', subjects: (s.enrollments || []).filter((e) => e.active !== false).map((e) => `${e.subject}${e.teacher ? ` (${e.teacher})` : ''}${e.level ? ` ${e.level}` : ''}`), level: s.level || '', status: s.status || 'aktiivne', groups,
        billing: { mode: ({ advance: 'счёт в начале месяца за весь месяц (Kuu ette)', actual: 'счёт после проведённых уроков', current: 'счёт за текущий месяц (старый договор)', package: 'тунни-пакет (предоплата N уроков)' })[p.billingMode || 'advance'] || p.billingMode, priceEur: p.lessonPriceCents ? p.lessonPriceCents / 100 : null, minutes: p.lessonMinutes || null, cash: (p.cashSubjects || []).length > 0 || s.payerMethod === 'cash' },
        packageLessonsLeft: tokens.balance, packageLessonsUsed: tokens.consumed,
        lastLessons: lessons.slice(0, 5).map((l) => `${l.date} ${l.status || 'Toimunud'}${l.duration ? ` ${l.duration} мин` : ''}`),
        lessonsThisMonth: lessons.filter((l) => String(l.date).startsWith(tallinnToday().slice(0, 7))).length,
        openInvoices: openInv.map((i) => `№${i.num || i.id} ${eur(invoiceAmountCents(i) - invoicePaidCents(i))} до ${i.due || i.dueDate || '?'} (${i.status})`),
      };
    });
  },
  // unpaid invoices: overdue first
  async debts(_args, owner) { const overdueOnly = false;
    const d = await base(owner);
    const today = tallinnToday();
    const open = d.shownInvoices.filter((i) => !['Makstud', 'Tühistatud', 'Krediteeritud'].includes(i.status))
      .map((i) => ({ i, left: invoiceAmountCents(i) - invoicePaidCents(i), due: String(i.due || i.dueDate || '') }))
      .filter((x) => x.left > 0 && (!overdueOnly || (x.due && x.due < today)))
      .sort((a, b) => a.due.localeCompare(b.due));
    return { count: open.length, sum: eur(open.reduce((n, x) => n + x.left, 0)), overdue: open.filter((x) => x.due && x.due < today).length,
      list: open.slice(0, 40).map((x) => `${x.i.studentName || x.i.payerName || '?'} · №${x.i.num || x.i.id} · ${eur(x.left)} · срок ${x.due || '?'}${x.due && x.due < today ? ' · ПРОСРОЧЕН' : ''}`) };
  },
  // open team tasks (CRM „Ülesanded”)
  async tasks({ assignee = '' }) {
    const all = await coll('tasks');
    const a = loose(assignee).slice(0, 4);
    const open = all.filter((t) => t.status !== 'done' && (!a || loose(t.assignedTo).includes(a)));
    return { count: open.length, list: open.slice(0, 50).map((t) => `${t.title} — ${t.assignedTo || '?'}${t.dueDate ? `, до ${t.dueDate}` : ''}${t.priority === 'high' ? ', срочно' : ''}${t.status === 'in_progress' ? ', в работе' : ''}`) };
  },

  // the day's brief, built from data only (no model): lessons of the day per teacher (and one teacher's free windows),
  // yesterday's unmarked lessons, tasks due, invoices due soon / overdue, packages running out
  async brief({ date = '', teacher = '' }, owner) {
    const d = await base(owner);
    const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : tallinnToday();
    const occ = occurrencesForDates([...d.schedule, ...groupCalendarEvents(d.groups)], [day]).filter((o) => o.status !== 'Tühistatud')
      .sort((a, b) => String(a.time).localeCompare(String(b.time)));
    const byTeacher = {};
    for (const o of occ) (byTeacher[o.teacher || '—'] ||= []).push(o);
    const t = loose(teacher).slice(0, 4);
    const mine = t ? occ.filter((o) => loose(o.teacher).includes(t)) : [];
    const toMin = (hhmm) => { const [h, m] = String(hhmm || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
    const hhmm = (n) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;
    // free windows of 45 min or more between 08:00 and 21:00; overlaps flagged
    const windows = []; const overlaps = [];
    let cursor = 8 * 60;
    for (const o of mine) {
      const start = toMin(o.time); const end = start + (Number(o.duration) || 60);
      if (start < cursor && cursor > 8 * 60) overlaps.push(`${o.time} ${o.studentName}`);
      if (start - cursor >= 45) windows.push(`${hhmm(cursor)}–${hhmm(start)}`);
      cursor = Math.max(cursor, end);
    }
    if (mine.length && 21 * 60 - cursor >= 45) windows.push(`${hhmm(cursor)}–21:00`);
    const yesterday = shift(day, -1);
    const marked = new Set(d.lessons.flatMap((l) => [l.scheduleId && `${l.scheduleId}:${l.date}`, `${l.studentId}:${l.date}`]).filter(Boolean));
    const unmarked = occurrencesForDates(d.schedule, [yesterday]).filter((o) => (o.status || 'Planeeritud') === 'Planeeritud' && !marked.has(`${o.id}:${yesterday}`) && !marked.has(`${o.studentId}:${yesterday}`));
    const tasks = (await coll('tasks')).filter((x) => x.status !== 'done' && x.dueDate && x.dueDate <= day);
    const soon = shift(day, 3);
    const inv = d.shownInvoices.filter((i) => !['Makstud', 'Tühistatud', 'Krediteeritud'].includes(i.status))
      .map((i) => ({ i, left: invoiceAmountCents(i) - invoicePaidCents(i), due: String(i.due || i.dueDate || '') })).filter((x) => x.left > 0 && x.due && x.due <= soon);
    const packages = await coll('studentPackages');
    const plan = new Map(d.plans.map((p) => [p.studentId || p.id, p]));
    const pk = d.students.filter((s) => s.active !== false && (plan.get(s.id) || {}).billingMode === 'package')
      .map((s) => ({ s, t: tokenSummary(packages.filter((x) => x.studentId === s.id)) })).filter((x) => x.t.granted > 0 && x.t.balance <= 1);
    return {
      day, lessons: occ.length,
      byTeacher: Object.fromEntries(Object.entries(byTeacher).map(([k, v]) => [k, v.map((o) => `${o.time} ${o.isGroup ? `группа ${o.studentName}` : o.studentName}${Number(o.duration) >= 90 ? ` (${o.duration} мин)` : ''}`)])),
      mine: mine.map((o) => `${o.time}–${hhmm(toMin(o.time) + (Number(o.duration) || 60))} ${o.isGroup ? `группа ${o.studentName}` : o.studentName}`),
      firstLast: mine.length ? `${mine[0].time} … ${hhmm(Math.max(...mine.map((o) => toMin(o.time) + (Number(o.duration) || 60))))}` : '',
      windows, overlaps,
      unmarkedYesterday: unmarked.map((o) => `${o.time} ${o.studentName} (${String(o.teacher || '').split(' ')[0]})`),
      tasksDue: tasks.map((x) => `${x.title} — ${String(x.assignedTo || '').split(' ')[0]}${x.dueDate < day ? ' (просрочено)' : ''}`),
      invoicesDue: { count: inv.length, sum: eur(inv.reduce((n, x) => n + x.left, 0)), overdue: inv.filter((x) => x.due < day).length },
      packagesEmpty: pk.map((x) => `${x.s.name}: ${x.t.balance}`),
    };
  },

  // the last analysed lesson recordings of a student (night transcriber): summary, what went well, focus topics, examples
  async lesson_analysis({ name, count = 1 }, owner) {
    const d = await base(owner);
    const found = findStudents(d.students, name).slice(0, 2);
    if (!found.length) return { error: `Ученик «${name}» не найден` };
    const recs = await coll('lessonRecordings');
    return found.map((s) => {
      const mine = recs.filter((r) => r.studentId === s.id).sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)));
      const waiting = mine.filter((r) => ['uploaded', 'transcribing', 'recording'].includes(r.status)).map((r) => String(r.startedAt).slice(0, 16));
      const done = mine.filter((r) => r.status === 'done' && r.analysis).slice(0, Math.min(Number(count) || 1, 3));
      return {
        student: s.name, waitingForNight: waiting, recordings: mine.length,
        lessons: done.map((r) => ({
          date: String(r.startedAt).slice(0, 10), minutes: Math.round((Date.parse(r.endedAt) - Date.parse(r.startedAt)) / 60000) || null,
          summary: r.analysis.summary?.kokkuvote || '', good: r.analysis.summary?.meeldis || [], work: r.analysis.summary?.tooleda || r.analysis.summary?.arendada || [],
          focus: (r.analysis.focus || []).slice(0, 4).map((f) => `${f.topic}: ${f.count}`),
          examples: (r.analysis.errors || []).filter((e) => e.source !== 'teacher').slice(0, 5).map((e) => `«${e.said}» → «${e.corrected}»`),
          note: 'Часть исправлений может быть ошибкой распознавания речи — сверять с учителем.',
        })),
      };
    });
  },
  // Monday metrics (plan to Dec 4): practice habit, homework, unmarked lessons, logins — last 7 days
  async weekly_report(_, owner) {
    const d = await base(owner);
    const today = tallinnToday(); const from = shift(today, -7);
    const users = (await coll('users')).filter((u) => u.role === 'student' && u.disabled !== true);
    const daysOf = (p = {}) => new Set([...(p.days || []), ...(p.learnDays || []), ...(p.today?.date ? [p.today.date] : [])].filter((x) => x >= from && x < today));
    const practising = users.map((u) => ({ u, n: daysOf(u.practice).size }));
    const ms = (v) => (v?.toMillis ? v.toMillis() : Date.parse(v || '') || 0);
    const seen = users.filter((u) => ms(u.lastSeenAt) >= Date.parse(`${from}T00:00:00Z`)).length;
    const hw = (await coll('worksheetAssignments')).filter((w) => String(w.assignedAt || '').slice(0, 10) >= from);
    const dates = []; for (let i = 7; i >= 1; i -= 1) dates.push(shift(today, -i));
    const marked = new Set(d.lessons.flatMap((l) => [l.scheduleId && `${l.scheduleId}:${l.date}`, `${l.studentId}:${l.date}`]).filter(Boolean));
    const unmarked = occurrencesForDates(d.schedule, dates).filter((o) => (o.status || 'Planeeritud') === 'Planeeritud' && !marked.has(`${o.id}:${o.occurrenceDate}`) && !marked.has(`${o.studentId}:${o.occurrenceDate}`));
    const byT = {}; for (const o of unmarked) byT[String(o.teacher || '—').split(' ')[0]] = (byT[String(o.teacher || '—').split(' ')[0]] || 0) + 1;
    return {
      period: `${from} … ${shift(today, -1)}`, learnerAccounts: users.length,
      practice3plus: practising.filter((x) => x.n >= 3).length, practiceAny: practising.filter((x) => x.n >= 1).length,
      topPractice: practising.filter((x) => x.n >= 3).sort((a, b) => b.n - a.n).slice(0, 8).map((x) => `${x.u.displayName || x.u.name || '?'}: ${x.n} дн.`),
      logins: seen,
      homework: { given: hw.length, done: hw.filter((w) => w.status === 'done' || w.completedAt).length },
      unmarkedLessons: unmarked.length, unmarkedByTeacher: byT,
    };
  },

  // students at risk of leaving: active cards with no held lesson for N days and nothing planned in the next 7 days,
  // or the last two marks were absences
  async at_risk({ days = 7 }, owner) {
    const d = await base(owner);
    const today = tallinnToday();
    const since = shift(today, -(Number(days) || 7));
    const next7 = []; for (let i = 0; i < 7; i += 1) next7.push(shift(today, i));
    const events = [...d.schedule, ...groupCalendarEvents(d.groups)];
    const planned = new Set();
    for (const o of occurrencesForDates(events, next7)) { if (o.status === 'Tühistatud') continue; if (o.studentId) planned.add(o.studentId); for (const id of o.studentIds || []) planned.add(id); }
    // a lesson in the calendar during the last days counts as activity too (the owner marks only part of his lessons)
    const pastDays = []; for (let i = 1; i <= (Number(days) || 7); i += 1) pastDays.push(shift(today, -i));
    const lastCal = new Map();
    for (const o of occurrencesForDates(events, pastDays)) { if (o.status === 'Tühistatud') continue; for (const id of [o.studentId, ...(o.studentIds || [])].filter(Boolean)) if ((lastCal.get(id) || '') < o.occurrenceDate) lastCal.set(id, o.occurrenceDate); }
    const byStudent = new Map();
    for (const l of d.lessons) { if (!l.studentId || !l.date || l.date > today) continue; (byStudent.get(l.studentId) || byStudent.set(l.studentId, []).get(l.studentId)).push(l); }
    const out = [];
    for (const s of d.students) {
      if (s.active === false || s.mergedIntoStudentId || /arhiiv|archiv|lõpetanud|peatatud/i.test(String(s.status || ''))) continue;
      const ls = (byStudent.get(s.id) || []).sort((a, b) => String(b.date).localeCompare(String(a.date)));
      if (!ls.length) continue; // never had a lesson in the CRM: a new card, not a leaving student
      const held = ls.filter((l) => (l.status || 'Toimunud') === 'Toimunud');
      const last = [held[0]?.date || '', lastCal.get(s.id) || ''].sort().pop();
      const absences = ls.slice(0, 2).every((l) => /Puudus/.test(l.status || '')) && ls.length >= 2;
      const silent = (!last || last < since) && !planned.has(s.id);
      if (silent || absences) out.push({ name: s.name, teacher: String(s.teacher || '').split(' ')[0], lastLesson: last || '—', absences, reason: absences ? 'два пропуска подряд' : `последний урок ${last || '—'}, ничего не запланировано` });
    }
    const old60 = shift(today, -60);
    const fmt = (x) => `${x.name} (${x.teacher}) — ${x.reason}`;
    const risk = out.filter((x) => x.absences || x.lastLesson >= old60).sort((a, b) => String(b.lastLesson).localeCompare(String(a.lastLesson)));
    const gone = out.filter((x) => !x.absences && x.lastLesson < old60);
    return { atRisk: risk.length, list: risk.slice(0, 30).map(fmt), oldCardsStillActive: gone.length, oldCards: gone.slice(0, 20).map(fmt), note: 'oldCards: уроков не было больше 60 дней — скорее ушли, карточку стоит архивировать' };
  },

  // the month's invoices exactly as „Kuu arved” would make them (ready rows, one invoice per payer), without cash payers
  // and without „after held lessons” cards before their month is over; nothing is written — the bot creates them only
  // after a person's ✅, through the CRM's own invoice API
  async invoice_plan({ month }, owner) {
    cache.delete('invoices'); // always fresh: an invoice made a minute ago must not be planned again
    const d = await base(owner);
    month = fixMonth(month);
    const rows = monthlyBillingRows({ month, students: d.students, plans: d.plans, schedule: d.schedule, groups: d.groups, lessons: d.lessons, invoices: d.invoices, parents: d.parents });
    const plan = new Map(d.plans.map((p) => [p.studentId || p.id, p]));
    const nowMonth = tallinnToday().slice(0, 7);
    const skip = (r) => { const p = plan.get(r.student?.id) || {}; if ((p.cashSubjects || []).length > 0 || r.student?.payerMethod === 'cash') return 'наличные'; if ((p.billingMode || 'advance') === 'actual' && month >= nowMonth) return 'после уроков — месяц ещё не кончился'; return ''; };
    const ready = rows.filter((r) => r.status === 'ready');
    const chosen = ready.filter((r) => !skip(r));
    const groups = invoiceGroups(chosen, true).map((g) => {
      const items = invoiceItems(g.rows);
      const body = items.length > 1 ? { path: '/monthly-combined', payload: combinedMonthlyPayload(g.rows, month) } : { path: '/monthly', payload: { ...monthlyInvoicePayload(g.rows[0], month), ...items[0] } };
      return { payerKey: g.payerKey, students: g.rows.map((r) => r.student.name), totalCents: g.rows.reduce((n, r) => n + (r.totalCents || 0), 0), ...body };
    });
    return {
      month, invoices: groups.length, sum: eur(groups.reduce((n, g) => n + g.totalCents, 0)), groups,
      skipped: ready.filter(skip).map((r) => `${r.student?.name} — ${skip(r)}`),
      noPrice: rows.filter((r) => r.status === 'no-price').map((r) => r.student?.name),
      alreadyInvoiced: rows.filter((r) => r.status === 'invoiced').length,
    };
  },

  // cards to archive (admin 2026-12-03: „заархивировать всех, у кого не было запланированных уроков на протяжении
  // месяца”): active, older than `days`, no lesson held or planned in the calendar during the last `days`, none planned
  // in the next 14 days. Read-only: the bot archives only after ✅.
  async archive_candidates({ days = 30 }, owner) {
    const d = await base(owner);
    const today = tallinnToday(); const n = Math.max(14, Number(days) || 30);
    const past = []; for (let i = 1; i <= n; i += 1) past.push(shift(today, -i));
    const ahead = []; for (let i = 0; i < 14; i += 1) ahead.push(shift(today, i));
    const events = [...d.schedule, ...groupCalendarEvents(d.groups)];
    const busy = new Set();
    for (const o of occurrencesForDates(events, [...past, ...ahead])) { if (o.status === 'Tühistatud') continue; for (const id of [o.studentId, ...(o.studentIds || [])].filter(Boolean)) busy.add(id); }
    const since = shift(today, -n);
    for (const l of d.lessons) if (l.date >= since && l.studentId) busy.add(l.studentId);
    // a member of any active group (e.g. the „Связатсья” call list) is someone the team works with: not a candidate
    for (const g of d.groups) for (const id of g.students || []) busy.add(id);
    const created = (s) => String(s.createdAt || s.created || '').slice(0, 10);
    const list = d.students.filter((s) => s.active !== false && !s.mergedIntoStudentId && !s.convertedToParent && !busy.has(s.id) && (!created(s) || created(s) < since))
      .map((s) => { const last = d.lessons.filter((l) => l.studentId === s.id).map((l) => l.date).sort().pop() || ''; return { id: s.id, name: s.name, teacher: String(s.teacher || '').split(' ')[0], lastLesson: last || '—' }; })
      .sort((a, b) => String(a.lastLesson).localeCompare(String(b.lastLesson)));
    return { days: n, count: list.length, students: list.slice(0, 40) };
  },

  // a teacher's lessons of a day that are not marked yet, with what marking needs (individual lessons only; group and
  // cash-paying lessons are marked in the CRM: attendance per child / the teacher's own cash box)
  async unmarked_day({ date = '', teacherUid = '' }, owner) {
    const d = await base(owner);
    cache.delete('lessons');
    const lessons = (await coll('lessons')).map((x) => normalizeLesson(x.id, x));
    const day = /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : tallinnToday();
    const marked = new Set(lessons.flatMap((l) => [l.scheduleId && `${l.scheduleId}:${l.date}`, `${l.studentId}:${l.date}`]).filter(Boolean));
    const plan = new Map(d.plans.map((p) => [p.studentId || p.id, p]));
    const cardOf = new Map(d.students.map((x) => [x.id, x]));
    const occ = occurrencesForDates(d.schedule, [day]).filter((o) => (o.status || 'Planeeritud') === 'Planeeritud' && (!teacherUid || o.teacherUid === teacherUid) && o.studentId && !marked.has(`${o.id}:${day}`) && !marked.has(`${o.studentId}:${day}`))
      .sort((a, b) => String(a.time).localeCompare(String(b.time)));
    return occ.map((o) => {
      const p = plan.get(o.studentId) || {}; const card = cardOf.get(o.studentId) || {};
      return { scheduleId: o.id, date: day, time: o.time || '', duration: Number(o.duration) || 60, studentId: o.studentId, studentName: o.studentName || card.name || '', teacher: o.teacher || '', teacherUid: o.teacherUid || '', subject: o.subject || '', recurring: o.recurring !== false, cash: (p.cashSubjects || []).length > 0 || card.payerMethod === 'cash' };
    });
  },
  // lessons that start within [from, to) minutes from now (today, Tallinn): for the before-lesson hint
  async starting_soon({ from = 14, to = 16 }, owner) {
    const d = await base(owner);
    const day = tallinnToday();
    const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':').map(Number);
    const now = h * 60 + m;
    const toMin = (t) => { const [a, b] = String(t || '').split(':').map(Number); return a * 60 + (b || 0); };
    return occurrencesForDates([...d.schedule, ...groupCalendarEvents(d.groups)], [day]).filter((o) => o.status !== 'Tühistatud' && o.time && toMin(o.time) - now >= from && toMin(o.time) - now < to)
      .map((o) => ({ key: `${o.id}:${day}`, time: o.time, teacherUid: o.teacherUid || '', teacher: o.teacher || '', isGroup: Boolean(o.isGroup), studentId: o.studentId || '', studentName: o.studentName || '' }));
  },
  // one student's hint for the teacher: the last analysed lesson (focus topics, examples) and the last homework
  async student_hint({ studentId }, owner) {
    const d = await base(owner);
    const s = d.students.find((x) => x.id === studentId);
    if (!s) return null;
    const recs = (await coll('lessonRecordings')).filter((r) => r.studentId === studentId && r.status === 'done' && r.analysis && !r.analysis.partOf).sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)));
    const last = recs[0];
    const hw = (await coll('worksheetAssignments')).filter((w) => w.studentId === studentId).sort((a, b) => String(b.assignedAt).localeCompare(String(a.assignedAt)))[0];
    const lastLesson = d.lessons.filter((l) => l.studentId === studentId && l.date < tallinnToday()).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
    return {
      name: s.name, level: s.level || '',
      lastLesson: lastLesson ? `${lastLesson.date}${lastLesson.topic ? ` · ${lastLesson.topic}` : ''}${lastLesson.status && lastLesson.status !== 'Toimunud' ? ` · ${lastLesson.status}` : ''}` : '',
      analysis: last ? { date: String(last.startedAt).slice(0, 10), focus: (last.analysis.focus || []).slice(0, 3).map((f) => f.topic), examples: (last.analysis.errors || []).filter((e) => e.source !== 'teacher' && !e.unsure).slice(0, 3).map((e) => `«${e.said}» → «${e.corrected}»`) } : null,
      homework: hw ? `${hw.lessonTitle || hw.topic || 'задание'} — ${hw.status === 'done' || hw.completedAt ? 'сделано' : 'не сделано'}${hw.dueDate ? `, срок ${hw.dueDate}` : ''}` : '',
    };
  },
  // groups with members and lessons
  async groups(_, owner) {
    const d = await base(owner);
    const name = new Map(d.students.map((s) => [s.id, s.name]));
    return d.groups.map((g) => ({ name: g.name, teacher: g.teacher, subject: g.subject, level: g.level, members: (g.students || []).map((id) => name.get(id) || id), lessons: (g.lessons || []).map((l) => `${l.day} ${l.time} ${l.duration} мин${l.startDate ? ` с ${l.startDate}` : ''}`) }));
  },
  // THE ONE WRITE (owner 2026-12-03 „да” to a „📅 Перенести в календаре” button): one lesson of the day moves to a new time
  // exactly like „Ainult see tund” in the calendar (calendarGrid.planMove, scope single). Called only from the owner's
  // button press in bot.cjs, never offered to the model. find:true only looks the lesson up (nothing written).
  async move_lesson({ date, fromTime, toTime, teacher, find = false, actor = 'Паспарту' }, owner) {
    if (!owner) throw new Error('only the owner moves lessons');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !/^\d{2}:\d{2}$/.test(fromTime || '') || !/^\d{2}:\d{2}$/.test(toTime || '')) throw new Error('bad date or time');
    cache.delete('schedule'); cache.delete('lessons');
    const d = await base(true);
    const t = loose(teacher).slice(0, 4);
    const occ = occurrencesForDates(d.schedule, [date]).filter((o) => !o.isGroup && o.time === fromTime && (!t || loose(o.teacher).includes(t)) && o.status !== 'Tühistatud');
    if (occ.length !== 1) return { ok: false, reason: occ.length ? 'в это время несколько уроков' : 'урока в это время нет (уже перенесён?)' };
    const item = occ[0];
    if (!canMove(item)) return { ok: false, reason: 'урок уже отмечен — его не переносят' };
    if (find) return { ok: true, student: item.studentName || '', duration: Number(item.duration) || 60 };
    const plan = planMove(item, { toDate: date, toTime, duration: item.duration, scope: 'single' });
    const now = new Date().toISOString();
    for (const op of plan.apply) {
      if (op.op === 'patch') {
        const value = { ...op.fields, updatedAtIso: now };
        if (op.delta?.excludeAdd?.length) value.excludedDates = admin.firestore.FieldValue.arrayUnion(...op.delta.excludeAdd);
        await db.collection('schedule').doc(op.id).update(value);
      } else if (op.op === 'create') {
        await db.collection('schedule').add({ ...schedulePayload(op.data), createdAt: op.data.date, createdAtIso: now });
      } else throw new Error(`unexpected op ${op.op}`);
    }
    await db.collection('activityLog').add({ type: 'schedule.moved', label: `${item.studentName || 'Tund'} → ${date} ${toTime}`, studentId: item.studentId || '', studentName: item.studentName || '', byUid: 'paspartu-bot', byName: actor, byRole: 'admin', createdAt: now, date, meta: { scheduleId: item.id, from: fromTime, to: toTime, scope: 'single', via: 'telegram' } });
    cache.delete('schedule');
    return { ok: true, student: item.studentName || '' };
  },
  // packages running low (2 lessons or fewer left) — time for the next package invoice
  async packages_low({ max = 2 }, owner) {
    const d = await base(owner);
    const packages = await coll('studentPackages');
    const plan = new Map(d.plans.map((p) => [p.studentId || p.id, p]));
    const onPackage = d.students.filter((s) => s.active !== false && (plan.get(s.id) || {}).billingMode === 'package');
    const rows = onPackage.map((s) => ({ s, t: tokenSummary(packages.filter((x) => x.studentId === s.id)) })).filter((x) => x.t.balance <= (Number(max) || 2)).sort((a, b) => a.t.balance - b.t.balance);
    return { count: rows.length, list: rows.map((x) => `${x.s.name}: осталось ${x.t.balance} (было ${x.t.granted})${x.t.granted ? '' : ' — пакета ещё нет'}`) };
  },
};

process.stdout.write(`${JSON.stringify({ ready: true, tools: Object.keys(TOOLS) })}\n`);
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', async (line) => {
  let req = {};
  try { req = JSON.parse(line); } catch { return; }
  try {
    const fn = TOOLS[req.tool];
    if (!fn) throw new Error(`unknown tool ${req.tool}`);
    // the one write tool runs only from the owner's button press (bot.cjs passes button: true), never for the model
    if (req.tool === 'move_lesson' && !req.button) throw new Error('перенос урока — только кнопкой владельца');
    const result = await fn(req.args || {}, Boolean(req.owner));
    process.stdout.write(`${JSON.stringify({ id: req.id, result })}\n`);
  } catch (error) {
    process.stdout.write(`${JSON.stringify({ id: req.id, error: error.message })}\n`);
  }
});
