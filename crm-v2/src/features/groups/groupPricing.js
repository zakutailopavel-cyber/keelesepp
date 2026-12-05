import { subjectBalance } from '../../services/firebase/lessonTokens.js';

// „Hind ja tunnid” in the group window (owner 2026-12-03, mockup 2): the price of the group set once for every child.
// The price stays where it always lived — each child's private plan (studentRevenuePlans.groupPrices[subject], admin
// only); nothing about money is written on the group, which teachers read. A child with its own group price (a
// discount) keeps it unless the admin ticks it too.

const low = (value) => String(value || '').trim().toLocaleLowerCase('et');
const euros = (cents) => String(Math.round(Number(cents) || 0) / 100);

// the group price stored on a child's plan for this subject (null = none)
export function childGroupPrice(plan, subject) {
  const prices = plan?.groupPrices || {};
  const key = Object.keys(prices).find((name) => low(name) === low(subject));
  const entry = key ? prices[key] : null;
  return entry && entry.lessonPriceCents > 0 ? { lessonPriceCents: entry.lessonPriceCents, lessonMinutes: entry.lessonMinutes || 60 } : null;
}

// the price most children of the group have: the group's own price (null when nobody has one yet)
export function groupStandardPrice(rows = []) {
  const counts = new Map();
  rows.forEach((row) => {
    if (!row.price) return;
    const key = `${row.price.lessonPriceCents}|${row.price.lessonMinutes}`;
    counts.set(key, (counts.get(key) || 0) + 1);
  });
  const [best] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  if (!best) return null;
  const [cents, minutes] = best[0].split('|').map(Number);
  return { lessonPriceCents: cents, lessonMinutes: minutes };
}

// one row per child: its group price, whether it is the group's or its own, its billing and its lessons left
export function groupPriceRows({ group = {}, members = [], plans = [], packages = [] } = {}) {
  const planOf = (id) => plans.find((plan) => (plan.studentId || plan.id) === id) || null;
  const base = members.map((student) => {
    const plan = planOf(student.id);
    const own = packages.filter((item) => item.studentId === student.id);
    return {
      student,
      plan,
      price: childGroupPrice(plan, group.subject),
      billingMode: plan?.billingMode || '',
      left: own.length ? subjectBalance(own, group.subject, 'group') : null,
    };
  });
  const standard = groupStandardPrice(base);
  return base.map((row) => {
    let status = 'none';
    if (row.price) status = standard && row.price.lessonPriceCents === standard.lessonPriceCents && row.price.lessonMinutes === standard.lessonMinutes ? 'group' : 'own';
    return { ...row, status };
  });
}

// the weekly group lessons (for the revenue forecast only): the group's recurring lesson times
export const weeklyGroupLessons = (group = {}) => Math.max(1, (group.lessons || []).filter((lesson) => lesson.recurring !== false && !lesson.endDate).length || 1);

// the values revenuePlansService.save takes, from the stored plan with this subject's group price set. Every other
// value of the plan is sent back exactly as stored (save replaces each field it writes). A child without a plan gets
// one: the group price is its price too, billed by lesson packages when `packageBilling` (a group child pays its
// month's group lessons as a package, owner 2026-12-02).
export function planValuesWithGroupPrice(plan, { subject, priceCents, minutes, weekly = 1, packageBilling = true } = {}) {
  const price = euros(priceCents);
  const groupPrices = Object.fromEntries(Object.entries(plan?.groupPrices || {})
    .filter(([name]) => low(name) !== low(subject))
    .map(([name, entry]) => [name, { lessonPrice: euros(entry.lessonPriceCents), lessonMinutes: entry.lessonMinutes || 60, ...(entry.weeklyLessons ? { weeklyLessons: String(entry.weeklyLessons) } : {}) }]));
  const ownWeekly = childGroupPrice(plan, subject) ? (plan.groupPrices[Object.keys(plan.groupPrices).find((name) => low(name) === low(subject))].weeklyLessons || weekly) : weekly;
  groupPrices[subject] = { lessonPrice: price, lessonMinutes: minutes, weeklyLessons: String(ownWeekly) };
  if (!plan) {
    return { lessonPrice: price, weeklyLessons: String(weekly), lessonMinutes: minutes, billingMode: packageBilling ? 'package' : 'advance', groupPrices };
  }
  const subjectPrices = Object.entries(plan.subjectPrices || {});
  const subjectBilling = Object.entries(plan.subjectBilling || {});
  return {
    lessonPrice: euros(plan.lessonPriceCents),
    weeklyLessons: String(plan.weeklyLessons >= 0.5 ? plan.weeklyLessons : 1),
    lessonMinutes: plan.lessonMinutes || 60,
    billingMode: plan.billingMode || 'advance',
    chargeNoShow: plan.chargeNoShow !== false,
    ...(plan.validFrom ? { validFrom: plan.validFrom } : {}),
    ...(subjectPrices.length ? { subjectPrices: Object.fromEntries(subjectPrices.map(([name, entry]) => [name, { lessonPrice: euros(entry.lessonPriceCents), lessonMinutes: entry.lessonMinutes || 60 }])) } : {}),
    ...(subjectBilling.length ? { subjectBilling: Object.fromEntries(subjectBilling.map(([name, entry]) => [name, {
      ...(entry.billingMode ? { billingMode: entry.billingMode } : {}),
      ...(entry.weeklyLessons ? { weeklyLessons: String(entry.weeklyLessons) } : {}),
      ...(typeof entry.chargeNoShow === 'boolean' ? { chargeNoShow: entry.chargeNoShow } : {}),
    }])) } : {}),
    groupPrices,
    ...(Array.isArray(plan.cashSubjects) && plan.cashSubjects.length ? { cashSubjects: plan.cashSubjects } : {}),
  };
}
