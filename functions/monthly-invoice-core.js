'use strict';

// Finance v2 §2: one invoice per student per month for the lessons planned in the calendar (billing mode
// "current": due by the 10th of that month; "advance": issued the month before). The client counts the planned
// lessons and last month's difference; the server takes the price from the private plan, never from the request.

const { discountLine } = require('./price-list-core');

const cleanText = (value, max = 300) => String(value || '').trim().slice(0, max);

function units(value, field, { min, max }) {
  const number = Math.round(Number(value) * 100) / 100;
  if (!Number.isFinite(number) || number < min || number > max) throw new Error(`Valid ${field} required`);
  return number;
}

function monthlyInvoiceInput(values = {}) {
  const studentId = cleanText(values.studentId, 160);
  if (!studentId) throw new Error('studentId required');
  const month = cleanText(values.month, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Valid month required');
  const due = cleanText(values.due, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due) || Number.isNaN(new Date(`${due}T12:00:00Z`).getTime())) throw new Error('Valid due date required');
  return {
    studentId,
    month,
    due,
    plannedUnits: units(values.plannedUnits, 'plannedUnits', { min: 0, max: 62 }),
    correctionUnits: units(values.correctionUnits || 0, 'correctionUnits', { min: -62, max: 62 }),
    correctionNote: cleanText(values.correctionNote, 300),
  };
}

const MONTHS = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];
const monthLabel = (month) => `${MONTHS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
const euros = (cents) => (cents / 100).toFixed(2).replace('.', ',');

// input.correctionPriceCents (Hinnakiri 2027): last month's difference is settled at last month's price (the plan as
// of that month, price-list-core planAt); without it — or when the price did not change — at this month's price.
// input.discountPlanned / discountCorrection: which lines the multi-course discount is counted from (`discountBaseCents`);
// the discount line itself is added by withDiscount (one invoice) or combinedMonthlyRecord (one line for all its cards).
function monthlyInvoiceLines(input, plan = {}) {
  const priceCents = Math.max(0, Math.round(Number(plan.lessonPriceCents) || 0));
  if (!priceCents) throw new Error('Lesson price missing');
  const correctionPriceCents = Math.max(0, Math.round(Number(input.correctionPriceCents) || 0)) || priceCents;
  const minutes = Number(plan.lessonMinutes) || 60;
  const lines = [];
  if (input.plannedUnits > 0) {
    lines.push({
      type: 'monthly_planned_lessons',
      description: `${input.title || 'Keeletunnid'}, ${monthLabel(input.month)}: ${String(input.plannedUnits).replace('.', ',')} × ${minutes} min × ${euros(priceCents)} €`,
      quantity: input.plannedUnits,
      unitPriceCents: priceCents,
      amountCents: Math.round(input.plannedUnits * priceCents),
    });
  }
  if (input.correctionUnits) {
    lines.push({
      type: 'monthly_correction',
      description: `Eelmise kuu tasaarveldus: ${input.correctionUnits > 0 ? '+' : ''}${String(input.correctionUnits).replace('.', ',')} tundi${input.correctionNote ? ` (${input.correctionNote})` : ''}`,
      quantity: input.correctionUnits,
      unitPriceCents: correctionPriceCents,
      amountCents: Math.round(input.correctionUnits * correctionPriceCents),
    });
  }
  const amountCents = lines.reduce((sum, line) => sum + line.amountCents, 0);
  if (amountCents <= 0) throw new Error('Invoice total must be positive');
  const discountBaseCents = lines.reduce((sum, line) => sum + ((line.type === 'monthly_correction' ? input.discountCorrection : input.discountPlanned) ? line.amountCents : 0), 0);
  return {
    lines: lines.map((line) => ({ ...line, amount: line.amountCents / 100 })),
    amountCents,
    discountBaseCents,
    priceCents,
    minutes,
    description: `Keeletunnid, ${monthLabel(input.month)}`,
  };
}

// „Mitme kursuse soodustus” on an invoice of one card: one extra line counted from priced.discountBaseCents, rounded once
// (price-list-core discountCents). discount: { courses, percent }. Nothing to take off → the invoice exactly as before.
function withDiscount(priced, discount) {
  const line = discount && discount.percent > 0 ? discountLine({ courses: discount.courses, percent: discount.percent, baseCents: priced.discountBaseCents }) : null;
  if (!line || priced.amountCents + line.amountCents <= 0) return priced;
  return {
    ...priced,
    lines: [...priced.lines, line],
    grossAmountCents: priced.amountCents,
    amountCents: priced.amountCents + line.amountCents,
    discount: { percent: discount.percent, courses: discount.courses, cents: -line.amountCents },
  };
}

// the fields an invoice with the discount carries on top of its lines ({} = no discount: the record as before)
const discountFields = (priced) => (priced && priced.discount ? {
  grossAmountCents: priced.grossAmountCents, discountPercent: priced.discount.percent, discountCourses: priced.discount.courses, discountCents: priced.discount.cents,
} : {});

// the same month can be invoiced once per student
const monthlyInvoiceId = (studentId, month) => `monthly_${studentId}_${month}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120);

module.exports = { monthlyInvoiceInput, monthlyInvoiceLines, monthlyInvoiceId, monthLabel, withDiscount, discountFields };
