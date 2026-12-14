// „− Maksin välja” in Kassa (owner 2026-12-14): the whole flow in a browser against the emulated financeApi, and the
// review pictures. Emulator only; cleans up after itself. Writes PNGs to docs/review/kassa-valjamakse/, so it runs
// only on request:
//   REVIEW_SHOTS=1 e2e/run.sh tests/kassa-valjamakse-shots.spec.cjs
const path = require('path');
const { test } = require('@playwright/test');
const admin = require(path.join(__dirname, '../../functions/node_modules/firebase-admin'));
const { guard, login, expect } = require('./helpers.cjs');
const { PROJECT, CARDS, PEOPLE } = require('../fixtures.cjs');

const OUT = path.join(__dirname, '../../docs/review/kassa-valjamakse');
function adminSdk() { if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT }); return admin; }
const day = (back) => { const date = new Date(); date.setDate(date.getDate() - back); return date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' }); };
const who = { admin: { uid: PEOPLE.admin.uid, name: PEOPLE.admin.name }, teacher: { uid: PEOPLE.teacher.uid, name: PEOPLE.teacher.name } };
// the admin holds 504 € of receipts + 20 € a teacher handed over = 524 €; the teacher still holds 20 €
const LEDGER = {
  'e2e-kv-r1': { type: 'receipt', holderUid: who.admin.uid, holderName: who.admin.name, amountCents: 50400, receivedAt: day(9), studentId: CARDS.anna.id, studentName: CARDS.anna.name, payerName: CARDS.anna.name, note: 'detsembri tunnid', status: 'open', invoiceId: null, paymentId: null, createdAt: `${day(9)}T10:00:00.000Z`, createdBy: who.admin },
  'e2e-kv-t1': { type: 'receipt', source: 'teacher', holderUid: who.teacher.uid, holderName: who.teacher.name, amountCents: 2000, receivedAt: day(3), studentId: CARDS.mia.id, studentName: CARDS.mia.name, payerName: CARDS.mia.parentName, purpose: 'lessons', lessons: 1, note: '', status: 'open', invoiceId: null, paymentId: null, createdAt: `${day(3)}T10:00:00.000Z`, createdBy: who.teacher },
  'e2e-kv-t2': { type: 'receipt', source: 'teacher', holderUid: who.teacher.uid, holderName: who.teacher.name, amountCents: 2000, receivedAt: day(2), studentId: CARDS.kaarel.id, studentName: CARDS.kaarel.name, payerName: CARDS.kaarel.parentName, purpose: 'lessons', lessons: 1, note: '', status: 'open', invoiceId: null, paymentId: null, createdAt: `${day(2)}T10:00:00.000Z`, createdBy: who.teacher },
  'e2e-kv-h1': { type: 'handover', fromUid: who.teacher.uid, fromName: who.teacher.name, toUid: who.admin.uid, toName: who.admin.name, amountCents: 2000, handedAt: day(3), note: 'Sain kätte', status: 'active', createdAt: `${day(3)}T12:00:00.000Z`, createdBy: who.admin },
};

test.skip(!process.env.REVIEW_SHOTS, 'review pictures only on request (REVIEW_SHOTS=1)');

test.beforeAll(async () => {
  const db = adminSdk().firestore();
  await Promise.all(Object.entries(LEDGER).map(([id, data]) => db.doc(`cashLedger/${id}`).set(data)));
});
test.afterAll(async () => {
  const db = adminSdk().firestore();
  const payouts = await db.collection('cashLedger').where('type', '==', 'payout').get();
  await Promise.all([...Object.keys(LEDGER).map((id) => db.doc(`cashLedger/${id}`).delete().catch(() => {})), ...payouts.docs.map((doc) => doc.ref.delete().catch(() => {}))]);
});

// the pointer leaves the menu first (it widens under the pointer); a phone picture is the screen itself, not the
// whole page (the fixed top bar would land in the middle of a full-page picture)
async function shot(page, name, fullPage = true) {
  // the narrow menu opens under the pointer or on focus: cross it and leave, drop the focus, wait until it is narrow
  await page.mouse.move(30, 400);
  await page.mouse.move(900, 700);
  await page.evaluate(() => document.activeElement?.blur?.());
  const box = () => page.evaluate(() => { const side = document.querySelector('.sidebar'); const main = document.querySelector('.cash-page'); return `${side ? side.getBoundingClientRect().right : 0}|${main ? main.getBoundingClientRect().left : 0}`; });
  for (let last = '', tries = 0; tries < 20; tries += 1) { const now = await box(); if (now === last) break; last = now; await page.waitForTimeout(400); }
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage, animations: 'disabled' });
}

test('Kassa „Maksin välja”: 524 € in hand → a 420 € salary → 104 €; pictures at 1320 and 390 px', async ({ page }) => {
  const problems = await guard(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.setViewportSize({ width: 1320, height: 1000 });
  await login(page, 'admin');
  await page.goto('/kassa');
  const mine = page.getByRole('region', { name: 'Minu käes olev sularaha' });
  await expect(mine).toContainText('524,00');
  await expect(mine).not.toContainText('välja makstud');
  const later = page.locator('.guide-banner__actions button');
  if (await later.isVisible().catch(() => false)) await later.click();
  await shot(page, '1320-1-enne');

  await mine.getByRole('button', { name: 'Maksin välja' }).click();
  const form = page.getByRole('region', { name: 'Maksin välja' });
  await expect(form.getByRole('radio', { name: 'Palk' })).toBeChecked();
  await form.getByLabel('Kellele').selectOption({ label: PEOPLE.teacher.name });
  await form.getByLabel('Summa (€)').fill('420,00');
  await form.getByLabel('Märkus (valikuline)').fill('42 tundi × 10 €');
  await shot(page, '1320-2-vorm');

  // more than is in hand is refused by the server and nothing is written
  await form.getByLabel('Summa (€)').fill('600');
  await form.getByRole('button', { name: 'Märgi väljamakstuks' }).click();
  await expect(form.getByRole('alert')).toContainText('on kassas ainult 524.00 €');
  await form.getByLabel('Summa (€)').fill('420,00');
  await form.getByRole('button', { name: 'Märgi väljamakstuks' }).click();
  await expect(page.getByText(`Väljamakse on kirjas: 420,00 € · ${PEOPLE.teacher.name}.`)).toBeVisible();
  await expect(form).toHaveCount(0);
  await expect(mine).toContainText('104,00');
  await expect(mine).toContainText(/sain 524,00\s€ − välja makstud 420,00\s€ = 104,00\s€/);
  await expect(page.locator('.cash-balance.is-paid-out')).toContainText(/välja makstud\s*420,00\s€\s*palgad 420,00\s€ · ostud 0,00\s€/);
  const row = page.getByRole('row').filter({ hasText: `${PEOPLE.admin.name} → ${PEOPLE.teacher.name}` }).filter({ hasText: 'välja makstud' });
  await expect(row).toContainText('−420,00');
  await expect(row).toContainText('42 tundi × 10 €');
  await expect(row).toContainText('Raamatupidamisest väljas');
  // the payee's own balance did not change: the teacher still holds 20 €
  await expect(page.getByRole('region', { name: 'Õpetajate käes sularaha' })).toContainText(/20,00\s€/);
  await shot(page, '1320-3-parast');

  await page.emulateMedia({ colorScheme: 'light' });
  await shot(page, '1320-4-parast-hele');
  await page.emulateMedia({ colorScheme: 'dark' });

  await page.setViewportSize({ width: 390, height: 900 });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 0));
  await shot(page, '390-1-parast', false);
  await page.getByRole('row').filter({ hasText: 'välja makstud' }).first().evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await shot(page, '390-3-kirjed', false);
  await mine.getByRole('button', { name: 'Maksin välja' }).click();
  await page.getByRole('region', { name: 'Maksin välja' }).getByRole('radio', { name: 'Ost' }).check();
  await page.getByRole('region', { name: 'Maksin välja' }).evaluate((node) => node.scrollIntoView({ block: 'start' }));
  await page.evaluate(() => window.scrollBy(0, -70));
  await shot(page, '390-2-vorm-ost', false);
  await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 390);

  // a teacher has no payout button in „Minu kassa” and cannot open Kassa
  await page.setViewportSize({ width: 1320, height: 1000 });
  await login(page, 'teacher');
  await page.goto('/kassa/minu');
  await expect(page.getByRole('region', { name: 'Minu käes olev sularaha' })).toContainText('20,00');
  await expect(page.getByRole('button', { name: 'Maksin välja' })).toHaveCount(0);
  expect(problems).toEqual([]);
});
