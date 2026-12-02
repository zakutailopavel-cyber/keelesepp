// Who still has no invoice for a month — the same rows as CRM „Kuu arved” (crm-v2 monthlyBillingRows), read-only.
// Usage: node billing.mjs <crm-v2 dir> <YYYY-MM>   → JSON on stdout
import { createRequire } from 'module';
const [crm, month] = process.argv.slice(2);
const require = createRequire(import.meta.url);
const admin = require('firebase-admin');
if (!admin.apps.length) admin.initializeApp();
const db = admin.firestore();
// the CRM's own modules through its Vite (they read import.meta.env), exactly as the browser runs them
const { createServer } = await import(`${crm}/node_modules/vite/dist/node/index.js`);
const vite = await createServer({ root: crm, logLevel: 'silent', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const load = (p) => vite.ssrLoadModule(`${crm}/${p}`);
const { monthlyBillingRows } = await load('src/features/finance/monthlyBilling.js');
const { normalizeScheduleEvent } = await load('src/services/firebase/schedule.js');
const { normalizeGroup } = await load('src/services/firebase/groups.js');
const { normalizeLesson } = await load('src/services/firebase/lessons.js');
const { normalizeStudent } = await load('src/services/firebase/students.js');
const all = async (name) => (await db.collection(name).get()).docs;
const [students, plans, schedule, groups, lessons, invoices, parents] = await Promise.all(['students', 'studentRevenuePlans', 'schedule', 'groups', 'lessons', 'invoices', 'parents'].map(all));
const rows = monthlyBillingRows({
  month,
  students: students.map((d) => normalizeStudent(d.id, d.data())),
  plans: plans.map((d) => ({ id: d.id, ...d.data() })),
  schedule: schedule.map((d) => normalizeScheduleEvent(d.id, d.data())),
  groups: groups.map((d) => normalizeGroup(d.id, d.data())).filter((g) => g.active),
  lessons: lessons.map((d) => normalizeLesson(d.id, d.data())),
  invoices: invoices.map((d) => ({ id: d.id, ...d.data() })),
  parents: parents.map((d) => ({ id: d.id, ...d.data() })),
});
const out = rows.map((r) => ({ id: r.student?.id || r.studentId, name: r.student?.name || r.studentName, status: r.status, lessons: r.lessonCount, totalCents: r.totalCents, teacher: r.student?.teacher || '' }));
console.log(JSON.stringify(out));
process.exit(0);
