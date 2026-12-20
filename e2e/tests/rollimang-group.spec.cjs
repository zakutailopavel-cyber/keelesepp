// Scenario: „Rollimäng” in a group room of 7 (owner 2026-12-20: teacher + 6 students, docs/ROLLIMANG.md). One browser,
// 7 contexts at once: the teacher makes a group lesson of 6, all join, the call is started once (the video strip of 7),
// then a FULL Maffia game (night → morning → day → vote, victim, saved, ghosts, open vote, rules for all, notes) and a
// FULL Punker game (open card, bonus, speech, talk, secret vote with a draw → revote, event, outside world, fate).
// Every phase is checked on all 6 student screens; a student can never read another one's role/cards (REST with his
// own token). Screenshots: ROLLIMANG_SHOTS (default test-results/rollimang); ROLLIMANG_CALL=0 skips the call.
// Emulator only, never production. How to run: docs/ROLLIMANG.md § Mitme brauseri test.
const fs = require('fs');
const path = require('path');
const { test } = require('@playwright/test');
const admin = require(path.join(__dirname, '../../functions/node_modules/firebase-admin'));
const { guard, login, expect, completeCardData } = require('./helpers.cjs');
const { PROJECT, PASSWORD, PEOPLE } = require('../fixtures.cjs');

function adminSdk() { if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT }); return admin; }
const SHOTS = process.env.ROLLIMANG_SHOTS || path.join(__dirname, '../test-results/rollimang');
// fictional players (emulator only)
const PLAYERS = ['Mari Mets', 'Jaan Tamm', 'Liis Kask', 'Karl Saar', 'Eva Kuusk', 'Rein Lepp'].map((name, index) => ({
  uid: `e2e-rm${index + 1}`, email: `rm${index + 1}@e2e.test`, name, role: 'student', card: `e2e-card-rm${index + 1}`,
}));

async function seedPlayers() {
  const sdk = adminSdk();
  const db = sdk.firestore();
  const now = new Date().toISOString();
  // a clean start: no rooms, invitations or games of an earlier run
  for (const name of ['liveGroupRooms', 'liveLessonInvitations', 'liveGames', 'livePolls']) {
    for (const item of (await db.collection(name).get()).docs) await db.recursiveDelete(item.ref);
  }
  for (const person of PLAYERS) {
    await sdk.auth().deleteUser(person.uid).catch(() => {});
    await sdk.auth().createUser({ uid: person.uid, email: person.email, password: PASSWORD, displayName: person.name, emailVerified: true });
    await db.doc(`users/${person.uid}`).set({ uid: person.uid, email: person.email, displayName: person.name, name: person.name, role: 'student', roles: ['student'], approvalStatus: 'approved', acceptedTermsAt: now, createdAt: now });
    await db.doc(`students/${person.card}`).set({
      name: person.name, email: person.email, studentUid: person.uid, linkedUserId: person.uid, linkedUserIds: [person.uid], teacher: PEOPLE.teacher.name,
      teacherUid: PEOPLE.teacher.uid, teacherUids: [PEOPLE.teacher.uid], subject: 'Eesti keel', level: 'B2', active: true, recordingConsent: false, recordingConsentAt: now, createdAt: now.slice(0, 10), updatedAt: now,
    });
  }
  await completeCardData(...PLAYERS.map((person) => ({ id: person.card })));
}

// a student's own Firestore REST read (his ID token from the Auth emulator): 200 or 403
async function tokenOf(person) {
  const response = await fetch('http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: person.email, password: PASSWORD, returnSecureToken: true }),
  });
  return (await response.json()).idToken;
}
// 7 contexts: no trace recording (it would slow a weak machine down to a crawl)
test.use({ trace: 'off', screenshot: 'only-on-failure', actionTimeout: 20_000 });
const log = (text) => console.log(`[rollimang] ${new Date().toISOString().slice(11, 19)} ${text}`);

// on a failure: every screen as it was
const open7 = [];
test.afterEach(async ({}, testInfo) => {
  if (testInfo.status === testInfo.expectedStatus) return;
  for (const [index, page] of open7.entries()) await page.screenshot({ path: path.join(SHOTS, `fail-${index}.png`) }).catch(() => {});
});

async function readAs(token, docPath) {
  const response = await fetch(`http://127.0.0.1:8080/v1/projects/${PROJECT}/databases/(default)/documents/${docPath}`, { headers: { Authorization: `Bearer ${token}` } });
  return response.status;
}

test('Rollimäng: teacher + 6 students play a full Maffia and a full Punker game', async ({ browser }) => {
  test.setTimeout(15 * 60_000);
  fs.mkdirSync(SHOTS, { recursive: true });
  await seedPlayers();
  const db = adminSdk().firestore();
  const open = async () => (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const teacher = await open();
  const pages = [];
  for (let i = 0; i < PLAYERS.length; i += 1) pages.push(await open());
  open7.push(teacher, ...pages);
  open7.forEach((page, index) => page.on('console', (message) => { if (message.type() === 'error' && !/ERR_CONNECTION_REFUSED/.test(message.text())) log(`console ${index}: ${message.text().slice(0, 300)}`); }));
  // two students look at the game on a phone
  await pages[4].setViewportSize({ width: 390, height: 844 });
  await pages[5].setViewportSize({ width: 390, height: 844 });
  const problems = [...await guard(teacher)];
  for (const page of pages) problems.push(...await guard(page));
  const by = Object.fromEntries(PLAYERS.map((person, index) => [person.uid, { ...person, page: pages[index] }]));
  const nameOf = (uid) => by[uid].name;
  const shot = (page, name) => { log(`shot ${name}`); return page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); };
  const confirm = async (page) => { const dialog = page.getByRole('dialog', { name: 'Kinnita' }); await dialog.getByRole('button', { name: 'Jah' }).click(); await expect(dialog).toHaveCount(0); };

  log('logins');
  // --- the group lesson of 6 ---
  await login(teacher, 'teacher');
  for (let i = 0; i < pages.length; i += 3) await Promise.all(PLAYERS.slice(i, i + 3).map((person, k) => login(pages[i + k], person)));
  await teacher.goto('/live-classroom');
  await teacher.getByRole('button', { name: 'Grupitund' }).first().click();
  const list = teacher.getByRole('group', { name: 'Grupi õpilased' });
  await expect(list).toContainText('Vali kuni 8 õpilast');
  for (const person of PLAYERS) await list.getByRole('checkbox', { name: new RegExp(person.name) }).check();
  await teacher.getByRole('button', { name: /Kutsu grupp tundi \(6\/8\)/ }).click();
  await expect(teacher).toHaveURL(/group=/, { timeout: 30_000 });
  const roomId = new URL(teacher.url()).searchParams.get('group');
  await Promise.all(pages.map((page) => page.getByRole('button', { name: 'Liitu tunniga' }).click()));
  await Promise.all(pages.map((page) => expect(page.getByRole('region', { name: 'Grupitund' })).toBeVisible({ timeout: 30_000 })));

  log('call');
  // the call of 7 (fake camera): the video strip holds the teacher + 6
  if (process.env.ROLLIMANG_CALL !== '0') {
    await teacher.getByRole('button', { name: /Alusta kõnet/ }).click();
    for (const page of pages) await page.getByRole('button', { name: /Liitu kõnega/ }).click();
    await expect.poll(() => teacher.locator('.lg-strip .lr-tile.is-live').count(), { timeout: 60_000 }).toBeGreaterThanOrEqual(3);
    await teacher.waitForTimeout(1500);
    await shot(teacher, '01-opetaja-video-7');
    await shot(pages[0], '01-opilane-video-7');
    await shot(pages[4], '01-opilane-telefon-video-7');
    const strip = await teacher.evaluate(() => {
      const box = document.querySelector('.lg-strip')?.getBoundingClientRect();
      const tiles = [...document.querySelectorAll('.lg-strip .lr-tile')].map((el) => el.getBoundingClientRect());
      return { count: tiles.length, inView: tiles.filter((r) => r.bottom <= window.innerHeight && r.top >= 0 && r.right <= window.innerWidth).length, h: box?.height || 0, vh: window.innerHeight };
    });
    expect(strip.count).toBe(7);
    expect(strip.inView, `all 7 tiles fit on screen: ${JSON.stringify(strip)}`).toBe(7);
    // the mesh is heavy for this machine: the game is played without the call
    await teacher.getByRole('button', { name: 'Lõpeta kõne' }).click();
    for (const page of pages) await page.getByRole('button', { name: 'Lõpeta kõne' }).click().catch(() => {});
    // 7 fake-video browsers on one machine flood the Firestore EMULATOR's listen channels („too many pending messages in
    // the back channel”, firestore-debug.log): every screen reloads with a fresh connection before the game
    await Promise.all([teacher, ...pages].map((page) => page.reload()));
    await Promise.all([teacher, ...pages].map((page) => expect(page.getByRole('region', { name: 'Grupitund' })).toBeVisible({ timeout: 30_000 })));
  }

  log('poll');
  // Kiirküsimus reaches all 6 (the livePolls rule allowed only 4 participants)
  await teacher.getByRole('button', { name: 'Kiirküsimus' }).click();
  const poll = teacher.locator('section[aria-label="Kiirküsimus"]');
  await poll.getByRole('radio', { name: 'Küsimus' }).click();
  await poll.locator('textarea').fill('Kas mängime?');
  await poll.getByLabel('Variant 1', { exact: true }).fill('jah');
  await poll.getByLabel('Variant 2', { exact: true }).fill('ei');
  await poll.getByLabel('Variant 1 on õige').check();
  await poll.getByRole('button', { name: 'Küsi õpilastelt' }).click();
  await Promise.all(pages.map(async (page) => {
    const card = page.getByRole('dialog', { name: 'Kiirküsimus' });
    await card.getByRole('button', { name: 'jah' }).click();
    await expect(card.getByRole('status')).toContainText('Vastus on saadetud');
  }));
  await expect(poll).toContainText('6/6');
  await shot(teacher, '02-kiirkusimus-6');
  await poll.getByRole('button', { name: 'Lõpeta' }).click();

  const steps = (page) => page.locator('.rm .rm-steps [aria-current="step"]');
  const allOn = async (label) => { await Promise.all(pages.map((page) => expect(steps(page)).toContainText(label, { timeout: 20_000 }))); };
  const pick = (uid, target) => by[uid].page.locator('.rm-pick').getByRole('button', { name: uid === target ? /Sina/ : new RegExp(nameOf(target)) }).click();

  log('maffia');
  // --- Maffia ---
  await teacher.getByRole('button', { name: 'Rollimäng' }).click();
  const rm = teacher.getByRole('region', { name: 'Rollimäng' });
  await expect(rm).toContainText('6 mängijat');
  await shot(teacher, '10-maffia-seadistus');
  await rm.getByRole('button', { name: /Jaga rollid ja alusta ööd/ }).click();
  await allOn('Öö');
  const roles = (await db.doc(`liveGames/${roomId}/key/state`).get()).data().roles;
  const who = (role) => Object.keys(roles).filter((uid) => roles[uid] === role);
  const [maffia] = who('maffia'); const [komissar] = who('komissar'); const [arst] = who('arst');
  const [l1, l2, l3] = who('linlane');
  expect([maffia, komissar, arst, l1, l2, l3].every(Boolean)).toBe(true);

  // nobody reads another one's role, the key or another one's move
  const tokens = Object.fromEntries(await Promise.all(PLAYERS.map(async (person) => [person.uid, await tokenOf(person)])));
  for (const person of PLAYERS) {
    const other = PLAYERS.find((item) => item.uid !== person.uid).uid;
    expect(await readAs(tokens[person.uid], `liveGames/${roomId}/roles/${person.uid}`)).toBe(200);
    expect(await readAs(tokens[person.uid], `liveGames/${roomId}/roles/${other}`)).toBe(403);
    expect(await readAs(tokens[person.uid], `liveGames/${roomId}/key/state`)).toBe(403);
  }
  // every student's screen shows his own role only, never the role tiles
  for (const person of PLAYERS) {
    const page = by[person.uid].page;
    await expect(page.locator('.rm-flip')).toContainText(roles[person.uid].toUpperCase());
    expect(await page.locator('.rm-tile__rl').count()).toBe(0);
  }
  await expect(by[maffia].page.locator('.rm-flip')).toContainText('MAFFIA');
  await shot(by[maffia].page, '11-maffia-oo-maffia');
  await shot(by[l1].page, '11-maffia-oo-linlane');

  log('night 1');
  // night 1: maffia → l1; arst → komissar; komissar checks maffia
  await pick(maffia, l1); await pick(arst, komissar); await pick(komissar, maffia);
  await expect(by[komissar].page.locator('.rm-check-res')).toContainText('MAFFIA');
  await expect(rm).toContainText('3/3');
  await shot(teacher, '12-maffia-oo-opetaja');
  await rm.getByRole('button', { name: /Hommik/ }).click();
  await allOn('Hommik');
  await expect(by[l2].page.locator('.rm-story')).toContainText(`${nameOf(l1)} on kadunud`);
  await expect(by[l1].page.locator('.rm-ghost')).toContainText('Sa oled vaim');
  await shot(by[l2].page, '13-maffia-hommik-opilane');
  await rm.getByRole('button', { name: /Päev/ }).click();
  await allOn('Päev');
  // the room timer runs on every screen
  const ring = by[l3].page.locator('.rm-ring span');
  const before = await ring.textContent();
  await by[l3].page.waitForTimeout(2500);
  expect(await ring.textContent()).not.toBe(before);
  // „Näita reegleid kõigile”
  await rm.getByRole('button', { name: 'Näita reegleid kõigile' }).click();
  await Promise.all(pages.map((page) => expect(page.getByRole('dialog', { name: 'Reeglid' })).toBeVisible()));
  await shot(by[l2].page, '14-maffia-reeglid-opilane');
  await shot(pages[4], '14-maffia-reeglid-telefon');
  await rm.getByRole('button', { name: 'Peida reeglid kõigilt' }).click();
  await Promise.all(pages.map((page) => expect(page.getByRole('dialog', { name: 'Reeglid' })).toHaveCount(0)));
  await rm.getByLabel('Märge').fill('„ta olevad” → olevat');
  await rm.getByRole('button', { name: '+ Märge' }).click();
  await expect(rm.locator('.rm-note')).toContainText('olevat');
  await shot(teacher, '15-maffia-paev-opetaja');
  await shot(by[maffia].page, '15-maffia-paev-opilane');
  for (let i = 0; i < 6; i += 1) await rm.getByRole('button', { name: /Järgmine/ }).click();
  await expect(rm).toContainText('Kõik on rääkinud');
  await rm.getByRole('button', { name: /Hääletus/ }).click();
  await allOn('Hääletus');
  log('vote 1');
  // vote 1 (open): everyone → l2, l2 → l3; the ghost has no vote
  expect(await by[l1].page.locator('.rm-pick').count()).toBe(0);
  for (const uid of [maffia, komissar, arst, l3]) await pick(uid, l2);
  await pick(l2, l3);
  await expect(rm).toContainText('5/5 häält');
  await expect(by[l3].page.locator('.rm-votes')).toBeVisible();
  await shot(teacher, '16-maffia-haaletus-opetaja');
  await rm.getByRole('button', { name: 'Lõpeta hääletus' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.rm-reveal')).toContainText(`${nameOf(l2)} oli linlane`)));
  await shot(by[komissar].page, '17-maffia-tulemus-opilane');
  await rm.getByRole('button', { name: /Öö/ }).click();
  await allOn('Öö');
  log('night 2');
  // night 2: maffia → arst, arst saves himself, komissar checks l3
  await pick(maffia, arst); await pick(arst, arst); await pick(komissar, l3);
  await expect(by[komissar].page.locator('.rm-check-res')).toContainText('ei ole maffia');
  await expect(rm).toContainText('päästetud');
  await rm.getByRole('button', { name: /Hommik/ }).click();
  await allOn('Hommik');
  await expect(by[l3].page.locator('.rm-story')).toContainText(`${nameOf(arst)} on elus!`);
  await rm.getByRole('button', { name: /Päev/ }).click();
  await allOn('Päev');
  await shot(by[l1].page, '18-maffia-vaim-paev');
  for (let i = 0; i < 6; i += 1) await rm.getByRole('button', { name: /Järgmine/ }).click();
  await rm.getByRole('button', { name: /Hääletus/ }).click();
  await allOn('Hääletus');
  for (const uid of [komissar, arst, l3]) await pick(uid, maffia);
  await pick(maffia, l3);
  await expect(rm).toContainText('4/4 häält');
  await rm.getByRole('button', { name: 'Lõpeta hääletus' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.rm-end')).toContainText('Linn võitis!')));
  await rm.getByRole('button', { name: 'Näita märkmeid kõigile' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.rm-review')).toContainText('olevat')));
  await shot(teacher, '19-maffia-lopp-opetaja');
  await shot(by[l2].page, '19-maffia-lopp-opilane');
  await shot(pages[5], '19-maffia-lopp-telefon');
  await rm.getByRole('button', { name: 'Lõpeta mäng' }).click();
  await confirm(teacher);
  await Promise.all(pages.map((page) => expect(page.getByRole('region', { name: 'Rollimäng' })).toHaveCount(0)));

  log('punker');
  // --- Punker ---
  const [p1, p2, p3, p4, p5, p6] = PLAYERS.map((person) => person.uid);
  await teacher.getByRole('button', { name: 'Rollimäng' }).click();
  await rm.getByRole('button', { name: /Punker/ }).first().click();
  await expect(rm).toContainText('Punkris on kohti 3 / 6');
  await shot(teacher, '20-punker-seadistus');
  await rm.getByRole('button', { name: /Jaga kaardid ja alusta/ }).click();
  await allOn('Ava kaart');
  const cards = (await db.doc(`liveGames/${roomId}/key/state`).get()).data().cards;
  for (const person of PLAYERS) {
    const other = PLAYERS.find((item) => item.uid !== person.uid).uid;
    expect(await readAs(tokens[person.uid], `liveGames/${roomId}/roles/${other}`)).toBe(403);
    expect(await readAs(tokens[person.uid], `liveGames/${roomId}/key/state`)).toBe(403);
    expect(await readAs(tokens[person.uid], `liveGames/${roomId}/actions/${other}`)).toBe(403);
  }
  const openCard = async (uid, kind = '') => {
    const page = by[uid].page;
    const card = kind ? page.locator('.pk-mc.is-btn').filter({ hasText: kind }) : page.locator('.pk-mc.is-btn').first();
    await card.click();
    await page.getByRole('button', { name: /Ava kaart|Boonus/ }).click();
  };
  const publicDoc = async () => (await db.doc(`liveGames/${roomId}`).get()).data();
  const secretsHidden = async () => {
    const game = await publicDoc();
    for (const uid of game.alive) for (const kind of Object.keys(cards[uid])) {
      if (!game.opened?.[uid]?.[kind]) expect(JSON.stringify(game)).not.toContain(`"${cards[uid][kind]}"`);
    }
  };
  log('punker r1');
  // round 1: five open their profession, p6 forgets — „Kõne” opens it for him
  for (const uid of [p1, p2, p3, p4, p5]) await openCard(uid);
  await expect(rm).toContainText('5/6');
  await shot(by[p1].page, '21-punker-ava-kaart-opilane');
  await shot(pages[4], '21-punker-ava-kaart-telefon');
  await shot(teacher, '21-punker-ava-kaart-opetaja');
  await secretsHidden();
  await rm.getByRole('button', { name: /Kõne/ }).click();
  await confirm(teacher);
  await allOn('Kõne');
  await expect.poll(async () => Object.keys((await publicDoc()).opened[p6] || {})).toEqual(['amet']);
  // p2 opens a bonus card while speaking
  await openCard(p2);
  await expect.poll(async () => Object.keys((await publicDoc()).opened[p2] || {}).length).toBe(2);
  await rm.getByRole('button', { name: 'Näita reegleid kõigile' }).click();
  await Promise.all(pages.map((page) => expect(page.getByRole('dialog', { name: 'Reeglid' })).toContainText('Punker')));
  await shot(by[p3].page, '22-punker-reeglid-opilane');
  await rm.getByRole('button', { name: 'Peida reeglid kõigilt' }).click();
  await rm.getByLabel('Märge').fill('punkris kasulik → punkrile kasulik');
  await rm.getByRole('button', { name: '+ VIGA' }).click();
  await shot(teacher, '22-punker-kone-opetaja');
  await shot(by[p1].page, '22-punker-kone-opilane');
  for (let i = 0; i < 6; i += 1) await rm.getByRole('button', { name: 'Järgmine kõneleja' }).click();
  await rm.getByRole('button', { name: /Arutelu/ }).click();
  await allOn('Arutelu');
  await expect(by[p4].page.locator('.pk-others')).toBeVisible();
  await shot(by[p4].page, '23-punker-arutelu-opilane');
  await rm.getByRole('button', { name: /Hääletus/ }).click();
  await allOn('Hääletus');
  log('punker vote 1');
  // a draw (3 : 3) → one revote between p1 and p4
  const vote = async (uid, target, why = '') => {
    const page = by[uid].page;
    if (why) await page.getByLabel('Põhjendus').fill(why);
    await page.locator('.pk-vote').getByRole('button', { name: new RegExp(nameOf(target)) }).click();
  };
  await vote(p1, p4, 'Tal pole punkris kasulikku ametit.');
  await vote(p2, p4); await vote(p3, p4);
  await vote(p4, p1); await vote(p5, p1); await vote(p6, p1);
  await expect(rm.locator('.pk-timer')).toHaveText('6/6');
  await expect(rm.locator('.pk-reasons')).toContainText('kasulikku ametit');
  // the vote is secret: a student sees only the count
  await expect(by[p2].page.locator('.rm-solo')).not.toContainText(nameOf(p6) + ' →');
  await shot(teacher, '24-punker-haaletus-opetaja');
  await shot(by[p5].page, '24-punker-haaletus-opilane');
  await rm.getByRole('button', { name: 'Lõpeta hääletus' }).click();
  await expect(rm.locator('.rm-panel .pk-k').first()).toContainText('Uus hääletus');
  await expect(by[p2].page.locator('.pk-vote button')).toHaveCount(2);
  for (const uid of [p1, p2, p3, p5, p6]) await vote(uid, p4);
  await vote(p4, p1);
  await expect(rm.locator('.pk-timer')).toHaveText('6/6');
  await rm.getByRole('button', { name: 'Lõpeta hääletus' }).click();
  // the one voted out goes straight to his „Välismaailm” screen
  await expect(by[p4].page.locator('.pk-world')).toContainText('Sa ei pääsenud punkrisse');
  await expect(by[p1].page.locator('.pk-result')).toContainText(`${nameOf(p4)} jääb punkrist välja`);
  expect(Object.keys((await publicDoc()).opened[p4]).length).toBe(6);
  await rm.getByRole('button', { name: /Järgmine voor/ }).click();
  await allOn('Ava kaart');
  log('punker r2');
  // round 2: p4 is the outside world; an event for everyone
  await expect(by[p4].page.locator('.pk-world')).toContainText('Välismaailm');
  await shot(by[p4].page, '25-punker-valismaailm');
  for (const uid of [p1, p2, p3, p5, p6]) await openCard(uid);
  await rm.getByRole('button', { name: 'Saada sündmus' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.pk-event')).toContainText('Sündmus')));
  await shot(by[p1].page, '26-punker-sundmus-opilane');
  // „Välismaailma käigud” (2026-12-20): p4 picks „Kuulujutt” about p1 on his phone; the teacher starts it
  const worldPick = async (uid, move, { who = '', item = '' } = {}) => {
    const page = by[uid].page;
    await page.getByRole('group', { name: 'Välismaailma käik' }).getByRole('button', { name: new RegExp(move) }).click();
    if (who) await page.getByRole('group', { name: 'Kellele?' }).getByRole('button', { name: nameOf(who) }).click();
    if (item) await page.getByRole('group', { name: 'Mida sa tegid?' }).getByRole('button', { name: new RegExp(item) }).click();
    await page.getByRole('button', { name: new RegExp(`Saada õpetajale: ${move}`) }).click();
    await expect(page.locator('.pk-chosen')).toContainText(move);
  };
  await worldPick(p4, 'Kuulujutt', { who: p1 });
  expect(JSON.stringify(await publicDoc())).not.toContain('kuulujutt');
  await expect(rm.locator('.pk-wpanel')).toContainText(`Kuulujutt → ${nameOf(p1)}`);
  await shot(by[p4].page, '26b-valismaailm-kaik-telefon');
  await rm.locator('.pk-wpanel').getByRole('button', { name: '▶ Käivita' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.pk-wm')).toContainText(`Ma kuulsin, et ${nameOf(p1)} olevat`)));
  await expect(by[p1].page.getByText('Sinu kohta levib kuulujutt!')).toBeVisible();
  await shot(teacher, '26c-kuulujutt-opetaja');
  await shot(by[p1].page, '26c-kuulujutt-suudistatu');
  await rm.locator('.pk-wpanel').getByRole('button', { name: 'Sulge' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.pk-wm')).toHaveCount(0)));
  await rm.getByRole('button', { name: /Kõne/ }).click();
  await allOn('Kõne');
  for (let i = 0; i < 5; i += 1) await rm.getByRole('button', { name: 'Järgmine kõneleja' }).click();
  await expect(by[p4].page.locator('.pk-turn')).toContainText('Sinu kord');
  await shot(by[p4].page, '27-punker-valismaailm-kone');
  await rm.getByRole('button', { name: 'Järgmine kõneleja' }).click();
  await rm.getByRole('button', { name: /Arutelu/ }).click();
  await rm.getByRole('button', { name: /Hääletus/ }).click();
  await allOn('Hääletus');
  for (const uid of [p1, p2, p3, p6]) await vote(uid, p5);
  await vote(p5, p1);
  await expect(rm.locator('.pk-timer')).toHaveText('5/5');
  await rm.getByRole('button', { name: 'Lõpeta hääletus' }).click();
  await expect(rm.locator('.pk-result')).toContainText(nameOf(p5));
  await rm.getByRole('button', { name: /Järgmine voor/ }).click();
  await allOn('Ava kaart');
  log('punker r3');
  // round 3: the last one out → 3 seats, 3 inside: the fate
  for (const uid of [p1, p2, p3, p6]) await openCard(uid);
  await secretsHidden();
  // p5 bribes p2 (only p2 answers), p4 sabotages: not solved → the teacher breaks one open useful card
  await worldPick(p5, 'Altkäemaks', { who: p2 });
  await worldPick(p4, 'Saboteerimine', { item: 'Panin kaevu soola' });
  await expect(rm.locator('.pk-wpanel .pk-wrow')).toHaveCount(2);
  await rm.locator('.pk-wrow').filter({ hasText: 'Altkäemaks' }).getByRole('button', { name: '▶ Käivita' }).click();
  await expect(by[p3].page.locator('.pk-wm')).toContainText('Kui sa hääletad');
  await expect(by[p3].page.getByRole('button', { name: 'Nõus', exact: true })).toHaveCount(0);
  await by[p2].page.getByRole('button', { name: 'Nõus', exact: true }).click();
  await expect(rm.locator('.pk-wnow')).toContainText(`${nameOf(p2)}: Nõus`);
  await rm.locator('.pk-wpanel').getByRole('button', { name: 'Sulge' }).click();
  await rm.locator('.pk-wrow').filter({ hasText: 'Saboteerimine' }).getByRole('button', { name: '▶ Käivita' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.pk-wm')).toContainText('Lahendage probleem')));
  await shot(teacher, '29-saboteerimine-opetaja');
  await rm.getByRole('button', { name: '❌ Ei lahendatud' }).click();
  const victim = rm.getByRole('group', { name: 'Kelle kaart?' }).getByRole('button', { disabled: false }).first();
  await victim.click();
  await rm.getByRole('group', { name: 'Milline kaart?' }).getByRole('button').first().click();
  await expect.poll(async () => Object.keys((await publicDoc()).broken || {}).length).toBe(1);
  await Promise.all(pages.map((page) => expect(page.locator('.pk-wm')).toContainText('on katki')));
  await expect(rm.locator('.pk-katki')).toHaveCount(1);
  await shot(teacher, '29b-kaart-katki-opetaja');
  await rm.getByRole('button', { name: /Kõne/ }).click();
  for (let i = 0; i < 6; i += 1) await rm.getByRole('button', { name: 'Järgmine kõneleja' }).click();
  await rm.getByRole('button', { name: /Arutelu/ }).click();
  await rm.getByRole('button', { name: /Hääletus/ }).click();
  for (const uid of [p1, p2, p3]) await vote(uid, p6);
  await vote(p6, p1);
  await expect(rm.locator('.pk-timer')).toHaveText('4/4');
  await rm.getByRole('button', { name: 'Lõpeta hääletus' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.pk-fate')).toContainText('Punkri saatus')));
  for (const [uid, answer] of [[p4, 'Jah, õige'], [p5, 'Ei, vale'], [p6, 'Jah, õige']]) await by[uid].page.getByRole('button', { name: answer }).click();
  await expect(rm.locator('.pk-fate')).toContainText('jah 2 · ei 1');
  await rm.getByRole('button', { name: 'Näita märkmeid kõigile' }).click();
  await Promise.all(pages.map((page) => expect(page.locator('.pk-review')).toContainText('punkrile')));
  await shot(teacher, '28-punker-saatus-opetaja');
  await shot(by[p1].page, '28-punker-saatus-opilane');
  await shot(by[p5].page, '28-punker-saatus-telefon');
  await rm.getByRole('button', { name: 'Lõpeta mäng' }).click();
  await confirm(teacher);
  expect(problems).toEqual([]);
});
