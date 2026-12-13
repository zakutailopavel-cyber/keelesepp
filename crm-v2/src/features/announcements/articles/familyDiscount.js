// „Mis muutub jaanuarist 2027”: the family calculator of the article (owner 2026-12-13) — an example only, invoices
// are counted elsewhere. One payer: 2 courses −10 %, 3 or more −20 % on all of them.
export const LESSONS_PER_MONTH = 4;
// 2 courses of one payer −10 %, 3 or more −20 % on all of them
export const discountFor = (count) => (count >= 3 ? 20 : count === 2 ? 10 : 0);
export function familyTotal(courses = []) {
  const chosen = courses.filter((course) => course.on);
  const full = chosen.reduce((sum, course) => sum + course.price * LESSONS_PER_MONTH, 0);
  const discount = discountFor(chosen.length);
  const total = Math.round(full * (100 - discount)) / 100;
  return { count: chosen.length, full, discount, total, saved: Math.round((full - total) * 100) / 100 };
}
