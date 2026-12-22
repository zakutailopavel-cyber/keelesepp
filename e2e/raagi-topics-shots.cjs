// „KeeleSepp · Räägi” topics screenshots (docs/RAAGI_APP.md „Teemad”): the topic picker and the new A2 topics (Pere,
// Minu päev, Kodu, Kohvikus) in all three formats on the phone (390×844), against the local emulators — never production.
// The learner has held A2 lessons up to a2-016 (Kodu) → he sees four topics; the admin sees all five.
//   export JAVA_HOME=/opt/homebrew/opt/openjdk@21 PATH=$JAVA_HOME/bin:$PATH
//   npx --yes firebase-tools@15.22.3 emulators:exec --project demo-keelesepp-e2e --only auth,firestore,storage \
//     "node e2e/raagi-topics-shots.cjs printimiseks/raagi-topics"
const path = require('path');
const { spawn } = require('child_process');
const admin = require(path.join(__dirname, '../functions/node_modules/firebase-admin'));
const { chromium } = require('@playwright/test');
const { pathToFileURL } = require('url');

const PROJECT = 'demo-keelesepp-e2e';
const PORT = 5183;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = path.resolve(process.argv[2] || 'printimiseks/raagi-topics');
const PASSWORD = 'e2e-only-password';
const T = { uid: 'raagi-teacher', email: 'opetaja@raagi.test', name: 'Õpetaja Näide' };
const A = { uid: 'raagi-admin', email: 'admin@raagi.test', name: 'Admin Näide' };
const S = { uid: 'raagi-student', email: 'opilane@raagi.test', name: 'Näidisõpilane' };
const CARD = 'raagi-card-1';

async function seed() {
  const { FIRESTORE_EMULATOR_HOST: fs, FIREBASE_AUTH_EMULATOR_HOST: au } = process.env;
  if (!fs || !au) throw new Error('run through emulators:exec');
  await fetch(`http://${fs}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  await fetch(`http://${au}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' });
  admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const now = new Date();
  for (const [p, role] of [[T, 'teacher'], [A, 'admin'], [S, 'student']]) {
    await admin.auth().createUser({ uid: p.uid, email: p.email, password: PASSWORD, displayName: p.name, emailVerified: true });
    await db.doc(`users/${p.uid}`).set({ uid: p.uid, email: p.email, displayName: p.name, name: p.name, role, roles: [role], approvalStatus: 'approved', acceptedTermsAt: now.toISOString(), createdAt: now.toISOString() });
  }
  await db.doc(`students/${CARD}`).set({ name: S.name, email: S.email, studentUid: S.uid, linkedUserId: S.uid, linkedUserIds: [S.uid], teacher: T.name, teacherUid: T.uid, teacherUids: [T.uid], subject: 'Eesti keel', level: 'A2', targetLevel: 'B1', active: true, recordingConsent: false, recordingConsentAt: now.toISOString(), createdAt: now.toISOString().slice(0, 10), updatedAt: now.toISOString() });
  await db.doc('securityConfig/teacherDirectoryV1').set({ teachers: { opetaja: T.uid } });
  await db.doc(`raagiPilot/${CARD}`).set({ on: true, addedAt: now.toISOString(), addedBy: A.uid });
  // held A2 lessons up to a2-016 (Kodu), one planned later lesson (does not open Kohvikus)
  const held = [['a2-003', 30, 'Toimunud'], ['a2-008', 20, 'Toimunud'], ['a2-012', 12, 'Toimunud'], ['a2-016', 3, 'Toimunud'], ['a2-026', -5, 'Planeeritud']];
  for (const [lesson, ago, status] of held) {
    const d = new Date(now); d.setDate(d.getDate() - ago);
    await db.doc(`lessons/raagi-${lesson}`).set({ studentId: CARD, studentName: S.name, teacher: T.name, teacherUid: T.uid, date: d.toISOString().slice(0, 10), status, topicLevel: 'A2', topicLessonId: lesson, createdAt: now.toISOString() });
  }
  const day = (d, h, m = 0) => { const x = new Date(now); x.setDate(x.getDate() - d); x.setHours(h, m, 0, 0); return x; };
  const yesterday = day(1, 18);
  await db.doc('practiceErrors/vraagi0000000000001').set({ studentId: CARD, teacherUid: T.uid, said: 'Ma elan Tallinna.', corrected: 'Ma elan Tallinnas.', span: { said: [2, 3], corrected: [2, 3] }, kind: 'vorm', date: yesterday.toISOString().slice(0, 10), visibleFrom: day(0, 6).toISOString(), createdAt: yesterday.toISOString() });
  // a week of earlier sessions for the teacher's tab (Liis' notes)
  const err = (said, corrected, a, b, rule, fixed, step) => ({ said, corrected, span: { said: [a, b], corrected: [a, b] }, rule, step, fixed });
  const sessions = [
    { at: day(4, 21, 40), format: 'vestlus', seconds: 960, ok: 9, total: 10, score: 9, summary: 'Sõnad: töötama, õppima, elama', skills: { 'ma-n': [3, 3], keelt: [1, 3] }, errors: [err('Ma räägin eesti keel.', 'Ma räägin eesti keelt.', 3, 4, 'keelt', false, 'keeled')] },
    { at: day(2, 19, 5), format: 'kone', seconds: 1080, ok: 6, total: 7, score: 8, summary: 'Nimi ja töö', skills: { 'ma-n': [1, 1], 'kus-s': [0, 1] }, errors: [err('Ma elan Tallinna.', 'Ma elan Tallinnas.', 2, 3, 'kus-s', false, 'elan')] },
  ];
  for (const s of sessions) {
    const start = s.at.getTime();
    await db.doc(`tutorSessions/${CARD}_${start}`).set({ studentId: CARD, studentUid: S.uid, topicId: 'tutvumine', format: s.format, provider: 'scripted', version: 1, startedAt: s.at.toISOString(), endedAt: new Date(start + s.seconds * 1000).toISOString(), createdAt: new Date(start + s.seconds * 1000).toISOString(), seconds: s.seconds, ok: s.ok, total: s.total, score: s.score, summary: s.summary, wins: [], errors: s.errors, skills: s.skills });
  }
}

function devServer() {
  const env = {
    ...process.env, VITE_FIREBASE_EMULATORS: '1', VITE_FIREBASE_API_KEY: 'demo-key', VITE_FIREBASE_AUTH_DOMAIN: `${PROJECT}.firebaseapp.com`,
    VITE_FIREBASE_PROJECT_ID: PROJECT, VITE_FIREBASE_STORAGE_BUCKET: `${PROJECT}.appspot.com`, VITE_FIREBASE_APP_ID: '1:1:web:raagi', VITE_SUPER_ADMIN_EMAILS: A.email,
    VITE_STAFF_OPERATIONS_API_URL: 'http://127.0.0.1:1/none',
  };
  const child = spawn('npm', ['--prefix', path.join(__dirname, '../crm-v2'), 'run', 'dev', '--', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { env, stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('dev server did not start')), 60000);
    child.stdout.on('data', (d) => { if (String(d).includes('Local:')) { clearTimeout(timer); resolve(child); } });
    child.stderr.on('data', (d) => process.stderr.write(d));
  });
}

async function login(page, who, to) {
  await page.goto(`${BASE}${to}`);
  if (to.startsWith('/raagi')) {
    await page.fill('#rg-email', who.email);
    await page.fill('#rg-pass', PASSWORD);
    await page.click('button[type=submit]');
  } else {
    await page.goto(`${BASE}/login`);
    await page.getByLabel(/e-post/i).first().fill(who.email);
    await page.getByLabel(/parool/i).first().fill(PASSWORD);
    await page.getByRole('button', { name: /logi sisse/i }).first().click();
    await page.waitForURL((u) => !u.pathname.startsWith('/login'), { timeout: 30000 });
    await page.goto(`${BASE}${to}`);
  }
}

const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });
const fonts = (page) => page.evaluate(async () => { await Promise.all(['600 20px Caveat', '700 20px Caveat', '400 20px "Instrument Serif"', 'italic 400 20px "Instrument Serif"', '500 12px "Geist Mono"'].map((f) => document.fonts.load(f, 'Ää'))); await document.fonts.ready; return true; });

async function main() {
  require('fs').mkdirSync(OUT, { recursive: true });
  const { topicById } = await import(pathToFileURL(path.join(__dirname, '../crm-v2/src/features/raagi/content/topics.js')).href);
  await seed();
  const server = await devServer();
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const ctx = () => browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'et-EE', timezoneId: 'Europe/Tallinn', permissions: ['microphone'] });
  const helpers = (page) => {
    const hold = async () => {
      const b = await page.getByRole('button', { name: 'Hoia ja räägi' }).boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1100); await page.mouse.up();
    };
    const say = async (text) => {
      await hold();
      await page.getByRole('button', { name: text, exact: true }).click({ timeout: 4000 }).catch(async () => {
        await page.getByLabel('Kirjuta, mida ütlesid').fill(text, { timeout: 4000 }); await page.getByRole('button', { name: 'OK' }).click();
      });
      await page.waitForTimeout(350);
    };
    const notebook = async (topic, wrongOn = -1, shotName = '') => {
      for (const [p, sheet] of topic.NOTEBOOK.entries()) {
        for (const [i, c] of sheet.checks.entries()) await page.getByLabel(new RegExp(`^Lünk ${i + 1}`)).fill(p === 0 && i === wrongOn ? 'x' : c.answer[0]);
        await page.getByRole('button', { name: /Kontrolli/ }).click();
        await fonts(page); await page.waitForTimeout(300);
        if (p === 0 && shotName) await shot(page, shotName);
        await page.getByRole('button', { name: /^Edasi/ }).click();
      }
    };
    const pickTopic = async (title) => { await page.getByRole('button', { name: new RegExp(title) }).first().click(); await page.waitForTimeout(400); };
    return { hold, say, notebook, pickTopic };
  };
  try {
    // the learner: held lessons up to a2-016 → Tutvumine, Pere, Minu päev, Kodu
    const phone = await ctx();
    const page = await phone.newPage();
    page.on('pageerror', (e) => console.error('pageerror', e.message));
    const h = helpers(page);
    await login(page, S, '/raagi');
    await page.getByText('Vali formaat').waitFor({ timeout: 30000 });
    await fonts(page); await page.waitForTimeout(600);
    await shot(page, 't1-avaleht-teemad');
    const shown = await page.locator('.rg-topic').allInnerTexts();
    console.log('learner topics:', JSON.stringify(shown));
    if (shown.some((t) => /Kohvikus/.test(t)) || shown.length !== 4) throw new Error(`learner should see 4 topics, saw ${shown.length}`);
    await h.pickTopic('Pere');
    await fonts(page); await page.waitForTimeout(400);
    await shot(page, 't2-pere-avaleht');
    const pere = topicById('pere');
    await page.getByRole('button', { name: /1\. Vihik/ }).click();
    await h.notebook(pere, 1, 't3-pere-vihik');
    // Kõne: the typical error first, then the right sentence
    await page.getByRole('button', { name: 'Hoia ja räägi' }).waitFor();
    for (const [i, s] of pere.STEPS.entries()) {
      if (i === 0) { await h.say(s.examples[1]); await page.waitForTimeout(300); await shot(page, 't4-pere-kone-parandus'); }
      if (i === 1) { await h.say(s.examples[1]); await page.waitForTimeout(300); await shot(page, 't4b-pere-kone-vanus'); }
      await h.say(s.examples[0]);
    }
    await page.getByRole('button', { name: /Vaata tulemust/ }).click();
    await page.getByText(/Tulemus/).first().waitFor();
    await fonts(page); await page.waitForTimeout(800);
    await shot(page, 't5-pere-tulemus');
    // Vestlus
    await page.goto(`${BASE}/raagi/vestlus`);
    for (const [i, id] of pere.REVIEW_STEPS.entries()) {
      const s = pere.STEPS.find((x) => x.id === id);
      if (i === 2) { await h.say(s.examples[1]); await page.waitForTimeout(300); await shot(page, 't6-pere-vestlus'); }
      await h.say(s.examples[0]);
    }
    await page.getByRole('button', { name: /Vaata tulemust/ }).click();
    await page.getByText(/Tulemus/).first().waitFor();
    await page.waitForTimeout(1200);
    await page.goto(`${BASE}/raagi`);
    await page.getByText('Vali formaat').waitFor();
    await fonts(page); await page.waitForTimeout(600);
    await shot(page, 't7-pere-tehtud');
    const saved = await admin.firestore().collection('tutorSessions').where('studentId', '==', CARD).where('topicId', '==', 'pere').get();
    console.log('learner pere sessions saved:', saved.size, JSON.stringify(saved.docs.map((d) => ({ format: d.data().format, ok: d.data().ok, total: d.data().total, score: d.data().score }))));
    if (saved.size !== 3) throw new Error(`3 pere sessions expected, saw ${saved.size}`);
    await phone.close();

    // the admin: all five topics; Kohvikus (Kõne), Kodu (Vestlus), Minu päev (Vihik)
    const ad = await ctx();
    const ap = await ad.newPage();
    ap.on('pageerror', (e) => console.error('pageerror', e.message));
    const a = helpers(ap);
    await login(ap, A, '/raagi');
    await ap.getByText('Vali formaat').waitFor({ timeout: 30000 });
    const all = await ap.locator('.rg-topic').allInnerTexts();
    console.log('admin topics:', JSON.stringify(all));
    if (all.length !== 5) throw new Error(`admin should see 5 topics, saw ${all.length}`);
    await a.pickTopic('Kohvikus');
    await fonts(ap); await ap.waitForTimeout(500);
    await ap.locator('.rg-topic-row').evaluate((el) => { el.scrollLeft = el.scrollWidth; });
    await ap.waitForTimeout(300);
    await shot(ap, 't8-admin-kohvik-avaleht');
    const kohvik = topicById('kohvik');
    await ap.goto(`${BASE}/raagi/kone`);
    await a.say(kohvik.STEPS[0].examples[1]);
    await ap.waitForTimeout(300);
    await shot(ap, 't9-kohvik-kone-parandus');
    await a.say(kohvik.STEPS[0].examples[0]);
    await a.say(kohvik.STEPS[1].examples[0]);
    await a.say(kohvik.STEPS[2].examples[1]);
    await ap.waitForTimeout(300);
    await shot(ap, 't9b-kohvik-kone-hea-hasti');
    await ap.goto(`${BASE}/raagi`);
    await a.pickTopic('Kodu');
    const kodu = topicById('kodu');
    await ap.goto(`${BASE}/raagi/vestlus`);
    await a.say(kodu.STEPS[0].examples[0]);
    await a.say(kodu.STEPS[1].examples[1]);
    await ap.waitForTimeout(300);
    await a.say(kodu.STEPS[1].examples[0]);
    await a.say(kodu.STEPS[3].examples[1]);
    await ap.waitForTimeout(300);
    await shot(ap, 't10-kodu-vestlus');
    await ap.goto(`${BASE}/raagi`);
    await a.pickTopic('Minu päev');
    await ap.getByRole('button', { name: /1\. Vihik/ }).click();
    await a.notebook(topicById('paev'), 0, 't11-paev-vihik');
    await ad.close();

    // the teacher's tab: the learner's sessions now with the topic
    const desk = await browser.newContext({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2, locale: 'et-EE', timezoneId: 'Europe/Tallinn' });
    const crm = await desk.newPage();
    await login(crm, T, `/students/${CARD}?tab=tutor`);
    const closeNews = async (p) => { const b = p.getByRole('button', { name: 'Selge' }); if (await b.isVisible().catch(() => false)) await b.click(); };
    await crm.waitForTimeout(2500);
    await closeNews(crm);
    await crm.getByText('Mis paraneb').waitFor({ timeout: 30000 });
    await closeNews(crm);
    await fonts(crm); await crm.waitForTimeout(800);
    await crm.screenshot({ path: path.join(OUT, 't12-opetaja-crm.png'), fullPage: true });
    await desk.close();
  } finally {
    await browser.close();
    try { process.kill(-server.pid); } catch { server.kill(); }
  }
}

main().then(() => { console.log('shots in', OUT); process.exit(0); }).catch((e) => { console.error(e); process.exit(1); });
