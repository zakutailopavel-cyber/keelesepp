// Review pictures for the school holidays in the staff calendar (owner 2026-12-12). Emulator only; cleans up after
// itself. Writes PNGs to docs/review/koolivaheajad/, so it runs only on request:
//   REVIEW_SHOTS=1 e2e/run.sh tests/koolivaheajad-shots.spec.cjs
// Weekly lessons from December on, so the holiday weeks have lessons.
const path = require('path');
const { test } = require('@playwright/test');
const admin = require(path.join(__dirname, '../../functions/node_modules/firebase-admin'));
const { guard, login, expect } = require('./helpers.cjs');
const { PROJECT, CARDS, PEOPLE } = require('../fixtures.cjs');

const OUT = path.join(__dirname, '../../docs/review/koolivaheajad');
function adminSdk() { if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT }); return admin; }
const LESSONS = [
  ['e2e-kva-1', CARDS.anna, 'Mon', '15:00'], ['e2e-kva-2', CARDS.kaarel, 'Tue', '16:00'],
  ['e2e-kva-3', CARDS.mia, 'Wed', '15:00'], ['e2e-kva-4', CARDS.olga, 'Fri', '17:00'],
];

test.skip(!process.env.REVIEW_SHOTS, 'review pictures only on request (REVIEW_SHOTS=1)');

test.beforeAll(async () => {
  const db = adminSdk().firestore();
  await Promise.all(LESSONS.map(([id, card, day, time]) => db.doc(`schedule/${id}`).set({ studentId: card.id, studentName: card.name, teacher: 'Pavel Õpetaja', teacherUid: PEOPLE.teacher.uid, recurring: true, day, time, duration: 60, startDate: '2026-11-30', status: 'Planeeritud' })));
});
test.afterAll(async () => {
  const db = adminSdk().firestore();
  await Promise.all(LESSONS.map(([id]) => db.doc(`schedule/${id}`).delete().catch(() => {})));
});

// ?lesson= sets the calendar's week; the panel itself is opened by a click, as a person would
async function weekOf(page, date) {
  await page.goto(`/calendar?lesson=${encodeURIComponent(`e2e-kva-4|${date}`)}`);
  await expect(page.locator('.tg, .cal-agenda, .cal2-empty, .empty-state').first()).toBeVisible();
  await page.waitForTimeout(1500);
  const later = page.locator('.guide-banner__actions button');
  if (await later.isVisible().catch(() => false)) { await later.click(); await page.waitForTimeout(200); }
  await page.evaluate(() => { const body = document.querySelector('.tg-body'); if (body) body.scrollTop = 6.5 * 60 * 1.1; });
}
const closePanel = async (page) => { const close = page.locator('.lp-close'); if (await close.count()) await close.first().click(); await page.waitForTimeout(300); };

test('school holidays: week, month and lesson card at 1200 and 390 px', async ({ page }) => {
  const problems = await guard(page);
  await page.setViewportSize({ width: 1200, height: 900 });
  await login(page, 'admin');

  await weekOf(page, '2026-12-25');
  await expect(page.locator('.tg-holiday')).toContainText('jõuluvaheaeg');
  await closePanel(page);
  await page.screenshot({ path: `${OUT}/nadal-joulud-1200.png` });
  await page.locator('.tg-block', { hasText: 'Olga' }).locator('.tg-open').click();
  await expect(page.locator('.lp-holiday')).toContainText('uuri perelt');
  await page.screenshot({ path: `${OUT}/nadal-joulud-kaart-1200.png` });
  await closePanel(page);

  await page.setViewportSize({ width: 1200, height: 1100 });
  await page.getByRole('button', { name: 'Kuu' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${OUT}/kuu-detsember-1200.png` });
  await page.setViewportSize({ width: 1200, height: 900 });

  await weekOf(page, '2027-06-11');
  await closePanel(page);
  await expect(page.locator('.tg-holiday')).toContainText('suvevaheaeg');
  await page.screenshot({ path: `${OUT}/nadal-suvi-algab-kolmapaeval-1200.png` });

  await weekOf(page, '2026-12-18');
  await closePanel(page);
  await expect(page.locator('.tg-holiday')).toHaveCount(0);
  await page.screenshot({ path: `${OUT}/nadal-enne-vaheaega-1200.png` });

  await page.setViewportSize({ width: 390, height: 844 });
  await weekOf(page, '2026-12-25');
  await closePanel(page);
  await expect(page.locator('.cal-holiday-note')).toBeVisible();
  await page.screenshot({ path: `${OUT}/nadal-joulud-390.png`, fullPage: true });
  await page.locator('.cal-agenda__open', { hasText: 'Olga' }).click();
  await expect(page.locator('.lp-holiday')).toBeVisible();
  await page.screenshot({ path: `${OUT}/tunnikaart-390.png` });

  expect(problems).toEqual([]);
});
