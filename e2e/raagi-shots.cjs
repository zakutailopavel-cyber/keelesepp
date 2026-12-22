// „KeeleSepp · Räägi” screenshots (docs/RAAGI_APP.md „Kontroll”): the built app on the phone (390×844) for every
// format and the CRM tab „AI-õpetaja” (1200 px), against the local emulators — never production. Also renders the
// app icons (public/raagi/icon-*.png) from Liis.
//   export JAVA_HOME=/opt/homebrew/opt/openjdk@21 PATH=$JAVA_HOME/bin:$PATH
//   npx --yes firebase-tools@15.22.3 emulators:exec --project demo-keelesepp-e2e --only auth,firestore,storage \
//     "node e2e/raagi-shots.cjs printimiseks/raagi-built"
const path = require('path');
const { spawn } = require('child_process');
const admin = require(path.join(__dirname, '../functions/node_modules/firebase-admin'));
const { chromium } = require('@playwright/test');

const PROJECT = 'demo-keelesepp-e2e';
const PORT = 5183;
const BASE = `http://127.0.0.1:${PORT}`;
const OUT = path.resolve(process.argv[2] || 'printimiseks/raagi-built');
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

async function icons(browser) {
  const page = await browser.newPage({ viewport: { width: 512, height: 512 } });
  const html = (pad) => `<body style="margin:0"><div style="width:512px;height:512px;background:#1F5FD1;display:flex;align-items:flex-end;justify-content:center;overflow:hidden"><img src="${BASE}/raagi/liis.svg" style="width:${pad}px;margin-bottom:-${Math.round(pad * 0.06)}px"></div></body>`;
  const out = path.join(__dirname, '../crm-v2/public/raagi');
  for (const [name, size, pad] of [['icon-512', 512, 430], ['icon-maskable-512', 512, 330], ['icon-192', 192, 430], ['apple-touch-icon', 180, 430]]) {
    await page.setContent(html(pad));
    await page.waitForTimeout(300);
    const buf = await page.screenshot({ clip: { x: 0, y: 0, width: 512, height: 512 } });
    if (size === 512) require('fs').writeFileSync(path.join(out, `${name}.png`), buf);
    else {
      const small = await browser.newPage({ viewport: { width: size, height: size } });
      await small.setContent(`<body style="margin:0"><img src="data:image/png;base64,${buf.toString('base64')}" style="width:${size}px;height:${size}px;display:block"></body>`);
      require('fs').writeFileSync(path.join(out, `${name}.png`), await small.screenshot());
      await small.close();
    }
  }
  await page.close();
}

async function main() {
  require('fs').mkdirSync(OUT, { recursive: true });
  await seed();
  const server = await devServer();
  const browser = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  try {
    await icons(browser);
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'et-EE', timezoneId: 'Europe/Tallinn', permissions: ['microphone'], hasTouch: false });
    const page = await phone.newPage();
    page.on('pageerror', (e) => console.error('pageerror', e.message));
    await login(page, S, '/raagi');
    await page.getByText('Vali formaat').waitFor({ timeout: 30000 });
    await fonts(page);
    await page.waitForTimeout(600);
    await shot(page, '1-avaleht');

    // 1 Vihik: page 1 with one wrong word, checked
    await page.getByRole('button', { name: /1\. Vihik/ }).click();
    await page.getByLabel('Lünk 1').fill('s');
    await page.getByLabel('Lünk 2').fill('st');
    await page.getByLabel(/Lünk 3/).fill('keel');
    await page.getByRole('button', { name: /Kontrolli/ }).click();
    await fonts(page);
    await page.waitForTimeout(300);
    await shot(page, '2-vihik');
    await page.getByRole('button', { name: /^Edasi/ }).click();
    await page.getByLabel('Lünk 1').fill('n');
    await page.getByLabel(/Lünk 2/).fill('last');
    await page.getByLabel(/Lünk 3/).fill('lapsi');
    await page.getByRole('button', { name: /Kontrolli/ }).click();
    await shot(page, '2b-vihik-leht2');
    await page.getByRole('button', { name: /Edasi: Kõne/ }).click();

    // 2 Kõne: hold to talk (fake microphone), choose what was said (offline), a correction
    await page.getByRole('button', { name: 'Hoia ja räägi' }).waitFor();
    const ptt = page.getByRole('button', { name: 'Hoia ja räägi' });
    const hold = async () => { const b = await ptt.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1200); await page.mouse.up(); };
    await hold();
    await page.getByRole('button', { name: 'Minu nimi on Anna.' }).click();
    await page.waitForTimeout(400);
    await hold();
    await page.getByRole('button', { name: 'Ma olen pärit Ukraina.' }).click();
    await page.waitForTimeout(500);
    await shot(page, '3-kone');
    await hold();
    await page.getByRole('button', { name: 'Ma olen pärit Ukrainast.' }).click();
    for (const pick of ['Ma elan Tallinnas.', 'Ma töötan poes.', 'Ma räägin vene keelt ja eesti keelt.', 'Mul on kaks lapsed.', 'Mul on kaks last.', 'Kust sa pärit oled?']) {
      await hold();
      await page.getByRole('button', { name: pick, exact: true }).click().catch(async () => { await page.getByLabel('Kirjuta, mida ütlesid').fill(pick); await page.getByRole('button', { name: 'OK' }).click(); });
      await page.waitForTimeout(300);
    }
    // headless fullscreen cannot be resized: the overlay alone is the class view
    await page.evaluate(() => { document.documentElement.requestFullscreen = async () => {}; });
    await page.getByRole('button', { name: /Näita suurel ekraanil/ }).click();
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(400);
    await shot(page, '3b-kone-suur-ekraan');
    await page.getByRole('button', { name: /Tagasi telefoni vaatesse/ }).click();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.getByRole('button', { name: /Vaata tulemust/ }).click();
    await page.getByText('Tubli töö!').waitFor();

    // 3 Vestlus: voice answers, one correction, the right one
    await page.goto(`${BASE}/raagi/vestlus`);
    const mic = page.getByRole('button', { name: 'Hoia ja räägi' });
    const say = async (pick) => { const b = await mic.boundingBox(); await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await page.mouse.down(); await page.waitForTimeout(1100); await page.mouse.up(); await page.getByRole('button', { name: pick, exact: true }).click(); await page.waitForTimeout(350); };
    await say('Ma olen pärit Ukrainast.');
    await say('Ma elan Tallinna.');
    await say('Ma elan Tallinnas.');
    await page.waitForTimeout(400);
    await shot(page, '4-vestlus');
    await say('Ma räägin vene keelt ja eesti keelt.');
    await say('Mul on kaks last.');
    await say('Kust sa pärit oled?');
    await page.getByRole('button', { name: /Vaata tulemust/ }).click();
    await page.getByText('Tubli töö!').waitFor();
    await fonts(page);
    await page.waitForTimeout(400);
    await shot(page, '5-tulemus');
    await page.goto(`${BASE}/raagi`);
    await page.getByText('Vali formaat').waitFor();
    await page.waitForTimeout(500);
    await shot(page, '1b-avaleht-tehtud');
    await phone.close();

    // CRM: the teacher's tab (1200 px)
    const desk = await browser.newContext({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 2, locale: 'et-EE', timezoneId: 'Europe/Tallinn' });
    const crm = await desk.newPage();
    await login(crm, T, `/students/${CARD}?tab=tutor`);
    const closeNews = async (p) => { const b = p.getByRole('button', { name: 'Selge' }); if (await b.isVisible().catch(() => false)) await b.click(); };
    await crm.waitForTimeout(2500);
    await closeNews(crm);
    await crm.getByText('Mis paraneb').waitFor({ timeout: 30000 });
    await closeNews(crm);
    await fonts(crm);
    await crm.waitForTimeout(800);
    await crm.screenshot({ path: path.join(OUT, '6-opetaja-crm.png'), fullPage: true });
    await desk.close();
    const adm = await browser.newContext({ viewport: { width: 1200, height: 1000 }, deviceScaleFactor: 1, locale: 'et-EE', timezoneId: 'Europe/Tallinn' });
    const ap = await adm.newPage();
    await login(ap, A, `/students/${CARD}?tab=tutor`);
    await ap.waitForTimeout(2500);
    await closeNews(ap);
    await ap.getByText('„Räägi” piloot').waitFor({ timeout: 30000 });
    await ap.screenshot({ path: path.join(OUT, '6b-admin-piloot.png') });
    await adm.close();
    // owner 22.12.2026: an admin WITHOUT a student card runs a full „Tutvumine” for real — the session is saved
    const ad = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'et-EE', timezoneId: 'Europe/Tallinn', permissions: ['microphone'] });
    const apage = await ad.newPage();
    apage.on('pageerror', (e) => console.error('pageerror', e.message));
    await login(apage, A, '/raagi');
    await apage.getByText('Vali formaat').waitFor({ timeout: 30000 });
    await apage.goto(`${BASE}/raagi/vestlus`);
    const amic = apage.getByRole('button', { name: 'Hoia ja räägi' });
    const asay = async (pick) => { const b = await amic.boundingBox(); await apage.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await apage.mouse.down(); await apage.waitForTimeout(1100); await apage.mouse.up(); await apage.getByRole('button', { name: pick, exact: true }).click(); await apage.waitForTimeout(350); };
    for (const pick of ['Ma olen pärit Ukrainast.', 'Ma elan Tallinna.', 'Ma elan Tallinnas.', 'Ma räägin vene keelt ja eesti keelt.', 'Mul on kaks last.', 'Kust sa pärit oled?']) await asay(pick);
    await apage.getByRole('button', { name: /Vaata tulemust/ }).click();
    await apage.getByText('Tubli töö!').waitFor();
    await apage.waitForTimeout(1500); await shot(apage, '8a-admin-tulemus'); await apage.getByText(/Salvestatud/).first().waitFor({ timeout: 15000 });
    const saved = await admin.firestore().collection('tutorSessions').where('studentId', '==', `staff-${A.uid}`).get();
    if (saved.size !== 1) throw new Error(`admin session not saved: ${saved.size}`);
    console.log('admin without a card: saved', saved.docs[0].id, JSON.stringify({ format: saved.docs[0].data().format, score: saved.docs[0].data().score }));
    await apage.goto(`${BASE}/raagi`);
    await apage.getByText('Viimased korrad').waitFor({ timeout: 30000 });
    await fonts(apage);
    await apage.evaluate(() => globalThis.scrollTo(0, document.body.scrollHeight));
    await apage.waitForTimeout(400);
    await shot(apage, '8-admin-viimased-korrad');
    await ad.close();
    // someone who is not in the pilot sees a closed page
    const other = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const op = await other.newPage();
    await login(op, T, '/raagi');
    await op.getByText('See leht ei ole avatud').waitFor({ timeout: 30000 });
    await op.screenshot({ path: path.join(OUT, '7-suletud.png') });
    await other.close();
  } finally {
    await browser.close();
    try { process.kill(-server.pid); } catch { server.kill(); }
  }
}

main().then(() => { console.log('shots in', OUT); process.exit(0); }).catch((e) => { console.error(e); process.exit(1); });
