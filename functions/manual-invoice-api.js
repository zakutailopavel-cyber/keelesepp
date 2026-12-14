const functions = require('firebase-functions/v1');
const { isDisabledProfile } = require('./auth-core');
const { appToday } = require('./local-date-core');
const admin = require('firebase-admin');
const crypto = require('crypto');
const { manualInvoiceInput, manualInvoiceRecord } = require('./manual-invoice-core');
const { monthlyInvoiceInput, monthlyInvoiceId, withDiscount, discountFields } = require('./monthly-invoice-core');
const priceListCore = require('./price-list-core');
const { invoiceCancellationError, wasSent } = require('./invoice-cancellation-core');
const { subjectName } = require('./student-enrollments-core');
const { monthlyBillingBlocker, sameCardsInput, monthlyItemsInput, planForDirection, monthlyPriced, combinedMonthlyRecord, combinedManualRecord, combinedTokenRecord, billsCardForMonth } = require('./combined-invoice-core');
const { tokenInvoiceInput, tokenInvoiceLines, tokenInvoiceSubject, combinedTokenInput } = require('./lesson-tokens-core');
const { cardPayerEmail, firstEmail, linkedParentIds } = require('./invoice-payer-core');
const { mainSubject } = require('./student-enrollments-core');
const { requestedFormat, subjectFormatLabel } = require('./direction-format-core');
const { invoiceIsVoidOrCredited } = require('./finance-core');
const issuerCore = require('./invoice-issuer-core');
const { readIssuerContext, subjectLine, manualCardLine, nextIssuerNumber } = require('./invoice-issuer');

const db = admin.firestore();
const ALLOWED_ROLES = new Set(['admin', 'finance']);
// the owner's account is admin by e-mail everywhere else (firestore.rules superAdmin(), functions/index.js)
const SUPER_ADMIN_EMAILS = new Set(
  (process.env.SUPER_ADMIN_EMAILS || 'zakutailo.pavel@gmail.com')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean),
);
const DEFAULT_ALLOWED_ORIGINS = new Set([
  'https://keelesepp.vercel.app',
  'https://keelesepp-crm-v2.vercel.app',
  'https://crm.epkoolitus.ee',
  'https://epkoolitus.ee',
  'https://www.epkoolitus.ee',
  'http://localhost:3000',
  'http://localhost:5173',
]);

function applyCors(req, res) {
  const origin = req.get('Origin');
  // the same extra origins as functions/index.js (ALLOWED_ORIGINS; the emulator test server uses it)
  const extra = String(process.env.ALLOWED_ORIGINS || '').split(',').map((value) => value.trim()).filter(Boolean);
  if (origin && (DEFAULT_ALLOWED_ORIGINS.has(origin) || extra.includes(origin))) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
  }
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('X-Content-Type-Options', 'nosniff');
}

function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

function sendError(res, error) {
  const status = error.status || 500;
  if (status >= 500) console.error('Manual invoice error:', error);
  res.status(status).json({ error: status >= 500 ? 'Internal error' : error.message });
}

async function requireFinanceUser(req) {
  const header = req.get('Authorization') || '';
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) throw httpError(401, 'Firebase ID token required');
  let decoded;
  try {
    decoded = await admin.auth().verifyIdToken(match[1], true);
  } catch {
    throw httpError(401, 'Invalid Firebase ID token');
  }
  const profileSnap = await db.collection('users').doc(decoded.uid).get();
  const profile = profileSnap.exists ? profileSnap.data() : {};
  if (isDisabledProfile(profile) || profile.status === 'disabled') throw httpError(403, 'Account disabled');
  const roles = new Set([
    ...(Array.isArray(profile.roles) ? profile.roles : []),
    profile.role,
    ...(Array.isArray(decoded.roles) ? decoded.roles : []),
    decoded.role,
  ].filter(Boolean).map(String));
  if (SUPER_ADMIN_EMAILS.has(String(decoded.email || '').toLowerCase())) roles.add('admin');
  if (![...roles].some((role) => ALLOWED_ROLES.has(role))) {
    throw httpError(403, 'Finance or administrator access required');
  }
  return {
    uid: decoded.uid,
    email: String(decoded.email || '').toLowerCase(),
    name: profile.displayName || decoded.name || decoded.email || '',
    role: [...roles].sort().join(','),
  };
}

// „Arve väljastaja” (owner 2026-11-09): FIE invoices are the owner's own; nobody else issues or sees them
function isOwner(actor = {}) {
  return SUPER_ADMIN_EMAILS.has(String(actor.email || '').toLowerCase());
}

function decide(fn, args) {
  try {
    return fn(args);
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
}

// the issuer of a new invoice + its number from the issuer's own counter (all reads; the caller writes)
async function issueFor(transaction, actor, { context, lines, requested, manual = false, todayIso }) {
  const issuer = decide(manual ? issuerCore.decideManualIssuer : issuerCore.decideIssuer, { lines, requested, isOwner: isOwner(actor), ready: context.ready });
  const number = await nextIssuerNumber(transaction, db, { issuer, todayIso });
  return { issuer, fields: issuerCore.issuerFields(issuer, context.settings), ...number };
}

const auditCollection = (issuer) => db.collection(issuerCore.collectionFor('financialAudit', issuer));

function cleanRequestId(value) {
  const requestId = String(value || '').trim();
  if (!/^[A-Za-z0-9_-]{12,120}$/.test(requestId)) throw httpError(400, 'Valid requestId required');
  return requestId;
}

// active students (the CRM keeps `active: true`, not a status field) with a hint to tell namesakes apart
async function listInvoiceStudents() {
  const snap = await db.collection('students').where('active', '==', true).get();
  return snap.docs
    .filter((doc) => !doc.data()?.convertedToParent)
    .map((doc) => {
      const data = doc.data() || {};
      const hint = [data.parentName, data.parentEmail || data.email, data.subject].map((value) => String(value || '').trim()).filter(Boolean).join(' · ');
      // payerEmail / linkedParent: the dialog warns before creating an invoice nobody can be e-mailed
      return { id: doc.id, name: String(data.name || '').trim(), hint, payerEmail: cardPayerEmail(data), linkedParent: linkedParentIds(data).length > 0 };
    })
    .filter((student) => student.name)
    .sort((left, right) => left.name.localeCompare(right.name, 'et'));
}

// the login e-mail of the parent account linked to the card, read only when the card has no address of its own: the
// same fallback the invoice e-mail uses (index.js linkedParentEmail), so the stored payer and the recipient agree
async function linkedAccountEmail(transaction, card = {}) {
  if (cardPayerEmail(card)) return '';
  for (const id of linkedParentIds(card)) {
    const snap = await transaction.get(db.collection('users').doc(id));
    const email = snap?.exists ? firstEmail(snap.data()?.email) : '';
    if (email) return email;
  }
  return '';
}

// Hinnakiri 2027 („Mitme kursuse soodustus”): the price list in force and every card of the payer of these cards (the
// linked parent account; a learner without one pays alone). Read inside the invoice's transaction, before any write.
async function readDiscountContext(transaction, cards = []) {
  const listSnap = await transaction.get(db.collection(priceListCore.PRICE_LIST_COLLECTION).doc(priceListCore.PRICE_LIST_ID));
  const priceList = priceListCore.normalizePriceList(listSnap.exists ? listSnap.data() : null);
  const payerId = priceListCore.payerIdOf(cards[0]);
  const payerSnap = payerId ? await transaction.get(db.collection('students').where('linkedParentId', '==', payerId)) : null;
  return { priceList, payerCards: payerSnap ? payerSnap.docs.map((doc) => ({ id: doc.id, ...doc.data() })) : [] };
}

async function createManualInvoice({ actor, values, requestId }) {
  let input;
  try {
    input = manualInvoiceInput(values);
  } catch (error) {
    throw httpError(400, error.message);
  }
  const mutationId = cleanRequestId(requestId);
  const signature = crypto.createHash('sha256').update(JSON.stringify(input)).digest('hex');
  const invoiceRef = db.collection('invoices').doc(mutationId);
  const auditRef = db.collection('financialAudit').doc(mutationId);
  const studentRef = db.collection('students').doc(input.studentId);
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);

  return db.runTransaction(async (transaction) => {
    const existing = await transaction.get(invoiceRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) {
        throw httpError(409, 'requestId already used for a different invoice');
      }
      return { invoice: { id: existing.id, ...existing.data() }, idempotent: true };
    }

    const [studentSnap, dateLockSnap, context] = await Promise.all([
      transaction.get(studentRef),
      transaction.get(db.collection('financialLockedDates').doc(todayIso)),
      readIssuerContext(transaction, db, [input.studentId]),
    ]);
    if (!studentSnap.exists) throw httpError(404, 'Student not found');
    if (dateLockSnap.exists) throw httpError(409, `Financial period ${todayIso.slice(0, 7)} is closed`);

    const issued = await issueFor(transaction, actor, { context, manual: true, requested: values.issuer, todayIso, lines: [manualCardLine(context, studentSnap.data(), input.studentId)] });
    const { invoiceNum } = issued;

    const base = manualInvoiceRecord({
      input,
      student: studentSnap.data(),
      invoiceNum,
      nowIso,
      actor,
      requestId: mutationId,
      signature,
      linkedAccountEmail: await linkedAccountEmail(transaction, studentSnap.data()),
    });
    const invoice = { ...base, ...issued.fields };
    transaction.create(invoiceRef, invoice);
    issued.commit(transaction, nowIso);
    transaction.create(issued.issuer === 'fie' ? auditCollection('fie').doc(mutationId) : auditRef, {
      entityType: 'invoice',
      entityId: mutationId,
      action: 'invoice.created_manual',
      invoiceId: mutationId,
      invoiceNum,
      studentId: input.studentId,
      studentName: invoice.studentName,
      amountCents: input.amountCents,
      amount: input.amount,
      actor,
      reason: input.note || input.description,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { invoice: { id: mutationId, ...invoice }, idempotent: false };
  });
}

// Finance v2 §2: the month's invoice for one student (planned lessons + last month's difference).
// Only one active invoice per student and month; cancelled revisions keep their audit trail.
async function createMonthlyInvoice({ actor, values }) {
  let input;
  try {
    input = monthlyInvoiceInput(values);
  } catch (error) {
    throw httpError(400, error.message);
  }
  const baseInvoiceId = monthlyInvoiceId(input.studentId, input.month);
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  return db.runTransaction(async (transaction) => {
    const [studentSnap, planSnap, dateLockSnap, studentInvoicesSnap, context] = await Promise.all([
      transaction.get(db.collection('students').doc(input.studentId)),
      transaction.get(db.collection('studentRevenuePlans').doc(input.studentId)),
      transaction.get(db.collection('financialLockedDates').doc(todayIso)),
      transaction.get(db.collection('invoices').where('studentId', '==', input.studentId)),
      readIssuerContext(transaction, db, [input.studentId]),
    ]);
    // a combined invoice (several cards of one payer) may already bill this card for the month
    const combinedSnap = await transaction.get(db.collection('invoices').where('studentIds', 'array-contains', input.studentId));
    const inCombined = combinedSnap.docs.find(doc => doc.data().combined && billsCardForMonth(doc.data(), input.studentId, input.month));
    if (inCombined) return { invoice: { id: inCombined.id, ...inCombined.data() }, idempotent: true };
    const monthInvoices = studentInvoicesSnap.docs.filter(doc => doc.data().planMonth === input.month);
    // cancelled and fully credited („Krediteeritud”) revisions do not block the month (Fable Д4); a corrected invoice's
    // replacement keeps the planMonth and stays the month's active invoice
    const activeInvoice = monthInvoices.find(doc => !invoiceIsVoidOrCredited(doc.data()));
    if (activeInvoice) return { invoice: { id: activeInvoice.id, ...activeInvoice.data() }, idempotent: true };
    const revision = monthInvoices.length + 1;
    const invoiceId = revision === 1 ? baseInvoiceId : `${baseInvoiceId}-r${revision}`;
    const invoiceRef = db.collection('invoices').doc(invoiceId);
    const existing = await transaction.get(invoiceRef);
    if (existing.exists) throw httpError(409, 'Monthly invoice revision already exists');
    if (!studentSnap.exists) throw httpError(404, 'Student not found');
    if (dateLockSnap.exists) throw httpError(409, `Financial period ${todayIso.slice(0, 7)} is closed`);
    // billing per subject (owner 2026-11-06): a subject on lesson packages gets no monthly invoice
    const blocked = monthlyBillingBlocker(studentSnap.data(), planSnap.exists ? planSnap.data() : {}, values.subject);
    if (blocked) throw httpError(400, blocked);
    const pricing = await readDiscountContext(transaction, [{ id: input.studentId, ...studentSnap.data() }]);
    let priced;
    try {
      // one subject of a card with several (owner 2026-10-20): that subject's price, its name on the invoice
      const subject = subjectName(values.subject);
      // a group direction's line (2026-11-18, direction-format-core.js): the subject's group price, „Eesti keel · grupp”
      const format = subject ? requestedFormat(values.format) : '';
      const title = subject && !/keel/i.test(subject) ? 'Tunnid' : '';
      // Hinnakiri 2027: the price in force in the billed month, last month's difference at last month's price
      priced = monthlyPriced({ input, plan: planSnap.exists ? planSnap.data() : {}, subject, format, title, priceList: pricing.priceList });
      if (subject) priced = { ...priced, subject, ...(format ? { format } : {}), lines: priced.lines.map((line) => ({ ...line, description: `${subjectFormatLabel(subject, format)}: ${line.description}`, subject, ...(format ? { format } : {}) })) };
      // „Mitme kursuse soodustus”: one extra line by the payer's courses (a card not priced „hinnakirjast” gets none)
      priced = withDiscount(priced, priceListCore.multiCourseDiscount({ priceList: pricing.priceList, date: priceListCore.monthEnd(input.month), invoiceCards: [{ id: input.studentId, ...studentSnap.data() }], payerCards: pricing.payerCards }));
    } catch (error) {
      throw httpError(400, error.message);
    }
    const card = studentSnap.data();
    const issued = await issueFor(transaction, actor, { context, requested: values.issuer, todayIso, lines: [subjectLine(context, card, input.studentId, priced.subject || mainSubject(card))] });
    const { invoiceNum } = issued;
    const signature = crypto.createHash('sha256').update(JSON.stringify(input)).digest('hex');
    const base = manualInvoiceRecord({
      input: { studentId: input.studentId, description: priced.description, amountCents: priced.amountCents, amount: priced.amountCents / 100, due: input.due, note: input.correctionNote },
      student: studentSnap.data(),
      invoiceNum,
      nowIso,
      actor,
      requestId: invoiceId,
      signature,
      linkedAccountEmail: await linkedAccountEmail(transaction, studentSnap.data()),
    });
    const invoice = {
      ...base,
      paymentDueRule: 'monthly',
      lines: priced.lines,
      lessonCount: input.plannedUnits,
      lessonPriceCents: priced.priceCents,
      lessonPrice: priced.priceCents / 100,
      lessonMinutes: priced.minutes,
      billingMode: 'monthly_plan_v1',
      pricingMode: 'plan',
      planMonth: input.month,
      monthRevision: revision,
      plannedUnits: input.plannedUnits,
      correctionUnits: input.correctionUnits,
      ...(priced.subject ? { subject: priced.subject } : {}),
      ...(priced.format ? { format: priced.format } : {}),
      ...discountFields(priced),
      ...issued.fields,
    };
    transaction.create(invoiceRef, invoice);
    issued.commit(transaction, nowIso);
    transaction.create(auditCollection(issued.issuer).doc(invoiceId), {
      entityType: 'invoice',
      entityId: invoiceId,
      action: 'invoice.created_monthly',
      invoiceId,
      invoiceNum,
      studentId: input.studentId,
      studentName: invoice.studentName,
      amountCents: priced.amountCents,
      amount: priced.amountCents / 100,
      actor,
      reason: `${input.month}: ${input.plannedUnits} planeeritud, parandus ${input.correctionUnits}`,
      createdAt: nowIso,
      requestId: invoiceId,
    });
    return { invoice: { id: invoiceId, ...invoice }, idempotent: false };
  });
}

// One invoice for the month's lessons of several cards of one payer (functions/combined-invoice-core.js): the price
// of every card comes from its private plan; a card already billed for the month (alone or combined) stops it.
async function createCombinedMonthlyInvoice({ actor, values }) {
  let ids;
  let items;
  let inputs;
  try {
    // one line per card and subject: a child's Estonian and maths come as two items of one card
    items = monthlyItemsInput(values.items);
    ids = [...new Set(items.map((item) => item.studentId))];
    inputs = values.items.map((item) => monthlyInvoiceInput({ ...item, month: values.month, due: values.due }));
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const month = inputs[0].month;
  const due = inputs[0].due;
  // the same cards without subjects keep their old key (an invoice made before subjects is still found again)
  const keyParts = items.some((item) => item.subject) ? items.map((item) => `${item.studentId}#${item.subject}${item.format ? `#${item.format}` : ''}`) : ids;
  const key = crypto.createHash('sha256').update(`${month}|${[...keyParts].sort().join('|')}`).digest('hex').slice(0, 20);
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  return db.runTransaction(async (transaction) => {
    const cardSnaps = await Promise.all(ids.map((id) => transaction.get(db.collection('students').doc(id))));
    const planSnaps = await Promise.all(ids.map((id) => transaction.get(db.collection('studentRevenuePlans').doc(id))));
    const [dateLockSnap, context] = await Promise.all([transaction.get(db.collection('financialLockedDates').doc(todayIso)), readIssuerContext(transaction, db, ids)]);
    const own = await transaction.get(db.collection('invoices').where('studentId', 'in', ids));
    const combinedOnes = await transaction.get(db.collection('invoices').where('studentIds', 'array-contains-any', ids));
    const missing = cardSnaps.find((snap) => !snap.exists);
    if (missing) throw httpError(404, 'Student not found');
    if (dateLockSnap.exists) throw httpError(409, `Financial period ${todayIso.slice(0, 7)} is closed`);
    const existing = [...own.docs, ...combinedOnes.docs];
    const sameCombined = existing.find((doc) => doc.id.startsWith(`monthly_combined_${month}_${key}`) && !invoiceIsVoidOrCredited(doc.data()));
    if (sameCombined) return { invoice: { id: sameCombined.id, ...sameCombined.data() }, idempotent: true };
    for (const id of ids) {
      const billed = existing.find((doc) => billsCardForMonth(doc.data(), id, month));
      if (billed) {
        const name = cardSnaps.find((snap) => snap.id === id).data().name || id;
        throw httpError(409, `${name}: selle kuu arve on juba olemas (${billed.data().num || billed.id}).`);
      }
    }
    const revision = existing.filter((doc) => doc.id.startsWith(`monthly_combined_${month}_${key}`)).length + 1;
    const invoiceId = revision === 1 ? `monthly_combined_${month}_${key}` : `monthly_combined_${month}_${key}-r${revision}`;
    const cardOf = (id) => cardSnaps[ids.indexOf(id)].data();
    const pricing = await readDiscountContext(transaction, ids.map((id) => ({ id, ...cardOf(id) })));
    const lines = items.map((item) => subjectLine(context, cardOf(item.studentId), item.studentId, item.subject || mainSubject(cardOf(item.studentId))));
    // „Arve väljastaja” (owner 2026-11-09): the owner's own subject lines of an FIE card and the other teachers' lines
    // of the same family become two invoices made together — the company's (KS-) and the owner's FIE (FIE-)
    const groups = issuerCore.monthlySplit({ lines, requested: values.issuer, isOwner: isOwner(actor) });
    const issuedGroups = [];
    for (const group of groups) {
      const groupLines = group.indexes.map((index) => lines[index]);
      const issued = group.issuer
        ? await (async () => {
          const issuer = decide(issuerCore.decideIssuer, { lines: groupLines, requested: group.issuer, isOwner: isOwner(actor), ready: context.ready });
          return { issuer, fields: issuerCore.issuerFields(issuer, context.settings), ...(await nextIssuerNumber(transaction, db, { issuer, todayIso })) };
        })()
        : await issueFor(transaction, actor, { context, requested: values.issuer, todayIso, lines: groupLines });
      issuedGroups.push({ ...group, issued, invoiceId: group.issuer === 'fie' && groups.length > 1 ? `${invoiceId}-fie` : invoiceId });
    }
    const signature = crypto.createHash('sha256').update(JSON.stringify(inputs)).digest('hex');
    const payerAccountEmail = await linkedAccountEmail(transaction, cardSnaps[0].data());
    const made = issuedGroups.map(({ indexes, issued, invoiceId: groupInvoiceId }) => {
      let invoice;
      try {
        invoice = combinedMonthlyRecord({
          month, due, invoiceNum: issued.invoiceNum, nowIso, actor, requestId: groupInvoiceId, signature, linkedAccountEmail: payerAccountEmail,
          priceList: pricing.priceList, payerCards: pricing.payerCards,
          parts: indexes.map((index) => {
            const input = inputs[index];
            const at = ids.indexOf(items[index].studentId);
            return { card: { id: ids[at], ...cardSnaps[at].data() }, plan: planSnaps[at].exists ? planSnaps[at].data() : {}, subject: items[index].subject, format: items[index].format || '', plannedUnits: input.plannedUnits, correctionUnits: input.correctionUnits, correctionNote: input.correctionNote };
          }),
        });
      } catch (error) {
        throw httpError(error.status || 400, error.message);
      }
      invoice.monthRevision = revision;
      Object.assign(invoice, issued.fields);
      return { invoiceId: groupInvoiceId, invoice, issued };
    });
    made.forEach(({ invoiceId: groupInvoiceId, invoice, issued }) => {
      transaction.create(db.collection('invoices').doc(groupInvoiceId), invoice);
      issued.commit(transaction, nowIso);
      transaction.create(auditCollection(issued.issuer).doc(groupInvoiceId), {
        entityType: 'invoice', entityId: groupInvoiceId, action: 'invoice.created_monthly_combined', invoiceId: groupInvoiceId, invoiceNum: issued.invoiceNum,
        studentId: ids[0], studentIds: ids, studentName: invoice.studentName, amountCents: invoice.amountCents, amount: invoice.amount,
        actor, reason: `${month}: ${invoice.cardParts.map((part) => `${part.studentName} ${part.subject} ${part.plannedUnits}+${part.correctionUnits}`).join('; ')}`,
        createdAt: nowIso, requestId: groupInvoiceId,
      });
    });
    return { invoice: { id: made[0].invoiceId, ...made[0].invoice }, ...(made.length > 1 ? { invoices: made.map((item) => ({ id: item.invoiceId, ...item.invoice })) } : {}), idempotent: false };
  });
}

// One manual charge for several cards of one payer (e.g. course materials for two subjects)
async function createCombinedManualInvoice({ actor, values, requestId }) {
  let ids;
  let base;
  let amounts;
  try {
    ids = sameCardsInput(values.items);
    base = manualInvoiceInput({ studentId: ids[0], description: values.description, amount: values.items[0]?.amount, due: values.due, note: values.note });
    amounts = values.items.map((item) => manualInvoiceInput({ studentId: item.studentId, description: values.description, amount: item.amount, due: values.due }).amountCents);
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const mutationId = cleanRequestId(requestId);
  const signature = crypto.createHash('sha256').update(JSON.stringify({ ids, amounts, description: base.description, due: base.due, note: base.note })).digest('hex');
  const invoiceRef = db.collection('invoices').doc(mutationId);
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  return db.runTransaction(async (transaction) => {
    const existing = await transaction.get(invoiceRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) throw httpError(409, 'requestId already used for a different invoice');
      return { invoice: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const cardSnaps = await Promise.all(ids.map((id) => transaction.get(db.collection('students').doc(id))));
    const [dateLockSnap, context] = await Promise.all([transaction.get(db.collection('financialLockedDates').doc(todayIso)), readIssuerContext(transaction, db, ids)]);
    if (cardSnaps.some((snap) => !snap.exists)) throw httpError(404, 'Student not found');
    if (dateLockSnap.exists) throw httpError(409, `Financial period ${todayIso.slice(0, 7)} is closed`);
    const issued = await issueFor(transaction, actor, { context, manual: true, requested: values.issuer, todayIso, lines: ids.map((id, index) => manualCardLine(context, cardSnaps[index].data(), id)) });
    const { invoiceNum } = issued;
    const payerAccountEmail = await linkedAccountEmail(transaction, cardSnaps[0].data());
    let invoice;
    try {
      invoice = combinedManualRecord({
        description: base.description, due: base.due, note: base.note, invoiceNum, nowIso, actor, requestId: mutationId, signature, linkedAccountEmail: payerAccountEmail,
        parts: ids.map((id, index) => ({ card: { id, ...cardSnaps[index].data() }, amountCents: amounts[index] })),
      });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    Object.assign(invoice, issued.fields);
    transaction.create(invoiceRef, invoice);
    issued.commit(transaction, nowIso);
    transaction.create(auditCollection(issued.issuer).doc(mutationId), {
      entityType: 'invoice', entityId: mutationId, action: 'invoice.created_manual_combined', invoiceId: mutationId, invoiceNum,
      studentId: ids[0], studentIds: ids, studentName: invoice.studentName, amountCents: invoice.amountCents, amount: invoice.amount,
      actor, reason: base.note || base.description, createdAt: nowIso, requestId: mutationId,
    });
    return { invoice: { id: mutationId, ...invoice }, idempotent: false };
  });
}

// Lesson tokens (functions/lesson-tokens-core.js): an invoice for N lessons at the card's plan price. The credits
// reach the card only after payment, when the administrator confirms (financeApi /invoices/tokens/credit).
async function createTokenInvoice({ actor, values, requestId }) {
  let input;
  try { input = tokenInvoiceInput(values); } catch (error) { throw httpError(error.status || 400, error.message); }
  const mutationId = cleanRequestId(requestId);
  const signature = crypto.createHash('sha256').update(JSON.stringify(input)).digest('hex');
  const invoiceRef = db.collection('invoices').doc(mutationId);
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  return db.runTransaction(async (transaction) => {
    const existing = await transaction.get(invoiceRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) throw httpError(409, 'requestId already used for a different invoice');
      return { invoice: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const [studentSnap, planSnap, dateLockSnap, context] = await Promise.all([
      transaction.get(db.collection('students').doc(input.studentId)),
      transaction.get(db.collection('studentRevenuePlans').doc(input.studentId)),
      transaction.get(db.collection('financialLockedDates').doc(todayIso)),
      readIssuerContext(transaction, db, [input.studentId]),
    ]);
    if (!studentSnap.exists) throw httpError(404, 'Student not found');
    if (dateLockSnap.exists) throw httpError(409, `Financial period ${todayIso.slice(0, 7)} is closed`);
    const student = studentSnap.data();
    const pricing = await readDiscountContext(transaction, [{ id: input.studentId, ...student }]);
    // Hinnakiri 2027: a package is priced by the plan in force on the day the invoice is made
    const plan = priceListCore.planAt(planSnap.exists ? planSnap.data() : {}, todayIso);
    // the package's subject (Oleksiy 2026-11-03): one of the card's subjects, its price and its name on the invoice; the
    // package made from this invoice pays only that subject's lessons (lesson-tokens-core tokenInvoiceSubject)
    let priced;
    let subject;
    try {
      subject = tokenInvoiceSubject(input.subject, student);
      priced = tokenInvoiceLines({ lessons: input.lessons, plan: planForDirection(plan, subject, subject ? input.format : ''), subject: subject || String(student.subject || '').trim(), format: subject ? input.format : '' });
    } catch (error) { throw httpError(error.status || 400, error.message); }
    // „Mitme kursuse soodustus”: one extra line by the payer's courses (a card not priced „hinnakirjast” gets none)
    priced = withDiscount(
      { ...priced, discountBaseCents: priceListCore.planDiscountable(plan) && priceListCore.priceListAt(pricing.priceList, todayIso) ? priced.amountCents : 0 },
      priceListCore.multiCourseDiscount({ priceList: pricing.priceList, date: todayIso, invoiceCards: [{ id: input.studentId, ...student }], payerCards: pricing.payerCards }),
    );
    const issued = await issueFor(transaction, actor, { context, requested: values.issuer, todayIso, lines: [subjectLine(context, student, input.studentId, subject || mainSubject(student))] });
    const { invoiceNum } = issued;
    const base = manualInvoiceRecord({
      input: { studentId: input.studentId, description: priced.description, amountCents: priced.amountCents, amount: priced.amountCents / 100, due: input.due, note: input.note },
      student, invoiceNum, nowIso, actor, requestId: mutationId, signature,
      linkedAccountEmail: await linkedAccountEmail(transaction, student),
    });
    const invoice = {
      ...base,
      lines: priced.lines,
      ...(subject ? { subject } : {}),
      // a group direction's package (2026-11-18): its package pays only group lessons (tokenFormat)
      ...(subject && input.format ? { format: input.format } : {}),
      billingMode: 'lesson_tokens_v1',
      pricingMode: 'plan',
      lessonCount: input.lessons,
      lessonPriceCents: priced.priceCents,
      lessonPrice: priced.priceCents / 100,
      lessonMinutes: priced.minutes,
      tokenCredits: input.lessons,
      tokenStatus: 'pending',
      // a discounted package: what one lesson really cost (the package made from the invoice keeps this price)
      ...(priced.discount ? { ...discountFields(priced), netLessonPriceCents: Math.round(priced.amountCents / input.lessons) } : {}),
      ...issued.fields,
    };
    transaction.create(invoiceRef, invoice);
    issued.commit(transaction, nowIso);
    transaction.create(auditCollection(issued.issuer).doc(mutationId), {
      entityType: 'invoice', entityId: mutationId, action: 'invoice.created_lesson_tokens', invoiceId: mutationId, invoiceNum,
      studentId: input.studentId, studentName: invoice.studentName, amountCents: priced.amountCents, amount: priced.amountCents / 100,
      tokenCredits: input.lessons, ...(subject ? { subject } : {}), actor, reason: input.note || priced.description, createdAt: nowIso, requestId: mutationId,
    });
    return { invoice: { id: mutationId, ...invoice }, idempotent: false };
  });
}

// „Ühine tunnipakett” (owner 2026-11-04): ONE lesson package invoice for the cards of one payer (several children, or
// one child's subjects at their own prices). Every line is priced from its own card's plan, never from the request;
// cards of different payers are refused. After payment „Lisa tunnid” (financeApi /invoices/tokens/credit) gives every
// line its own package on its own card (lesson-tokens-core tokenInvoiceParts).
async function createCombinedTokenInvoice({ actor, values, requestId }) {
  let input;
  try { input = combinedTokenInput(values); } catch (error) { throw httpError(error.status || 400, error.message); }
  const mutationId = cleanRequestId(requestId);
  const signature = crypto.createHash('sha256').update(JSON.stringify(input)).digest('hex');
  const invoiceRef = db.collection('invoices').doc(mutationId);
  const ids = [...new Set(input.items.map((item) => item.studentId))];
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  return db.runTransaction(async (transaction) => {
    const existing = await transaction.get(invoiceRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) throw httpError(409, 'requestId already used for a different invoice');
      return { invoice: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const cardSnaps = await Promise.all(ids.map((id) => transaction.get(db.collection('students').doc(id))));
    const planSnaps = await Promise.all(ids.map((id) => transaction.get(db.collection('studentRevenuePlans').doc(id))));
    const [dateLockSnap, context] = await Promise.all([transaction.get(db.collection('financialLockedDates').doc(todayIso)), readIssuerContext(transaction, db, ids)]);
    if (cardSnaps.some((snap) => !snap.exists)) throw httpError(404, 'Student not found');
    if (dateLockSnap.exists) throw httpError(409, `Financial period ${todayIso.slice(0, 7)} is closed`);
    const cardOf = (id) => cardSnaps[ids.indexOf(id)].data();
    const pricing = await readDiscountContext(transaction, ids.map((id) => ({ id, ...cardOf(id) })));
    const issued = await issueFor(transaction, actor, { context, requested: values.issuer, todayIso, lines: input.items.map((item) => subjectLine(context, cardOf(item.studentId), item.studentId, item.subject || mainSubject(cardOf(item.studentId)))) });
    const { invoiceNum } = issued;
    const payerAccountEmail = await linkedAccountEmail(transaction, cardSnaps[0].data());
    let invoice;
    try {
      invoice = combinedTokenRecord({
        due: input.due, note: input.note, invoiceNum, nowIso, actor, requestId: mutationId, signature, linkedAccountEmail: payerAccountEmail,
        priceList: pricing.priceList, payerCards: pricing.payerCards, today: todayIso,
        parts: input.items.map((item) => {
          const at = ids.indexOf(item.studentId);
          return { card: { id: ids[at], ...cardSnaps[at].data() }, plan: planSnaps[at].exists ? planSnaps[at].data() : {}, subject: item.subject || '', format: item.format || '', lessons: item.lessons };
        }),
      });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    Object.assign(invoice, issued.fields);
    transaction.create(invoiceRef, invoice);
    issued.commit(transaction, nowIso);
    transaction.create(auditCollection(issued.issuer).doc(mutationId), {
      entityType: 'invoice', entityId: mutationId, action: 'invoice.created_lesson_tokens_combined', invoiceId: mutationId, invoiceNum,
      studentId: ids[0], studentIds: ids, studentName: invoice.studentName, amountCents: invoice.amountCents, amount: invoice.amount,
      tokenCredits: invoice.tokenCredits, actor,
      reason: input.note || invoice.cardParts.map((part) => `${part.studentName}${part.subject ? ` ${part.subject}` : ''} ${part.tokenCredits} × ${part.priceCents / 100} €`).join('; '),
      createdAt: nowIso, requestId: mutationId,
    });
    return { invoice: { id: mutationId, ...invoice }, idempotent: false };
  });
}

async function cancelInvoice({ actor, invoiceId, reason, requestId, afterSending = false }) {
  const mutationId = cleanRequestId(requestId);
  const cleanInvoiceId = String(invoiceId || '').trim();
  const cleanReason = String(reason || '').trim().slice(0, 500);
  if (!cleanInvoiceId || cleanInvoiceId.length > 160) throw httpError(400, 'Invoice id required');
  if (cleanReason.length < 10) throw httpError(400, 'Cancellation reason must have at least 10 characters');
  if (!actor.role.split(',').includes('admin')) throw httpError(403, 'Administrator access required');
  const invoiceRef = db.collection('invoices').doc(cleanInvoiceId);
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const invoiceSnap = await transaction.get(invoiceRef);
    if (!invoiceSnap.exists) throw httpError(404, 'Invoice not found');
    const invoice = invoiceSnap.data();
    // an FIE invoice is the owner's: anyone else gets the same 404 as a missing invoice; its audit is owner-only too
    const fie = issuerCore.isFieInvoice(invoice);
    if (fie && !isOwner(actor)) throw httpError(404, 'Invoice not found');
    const auditRef = auditCollection(fie ? 'fie' : 'company').doc(mutationId);
    const existingAudit = await transaction.get(auditRef);
    if (existingAudit.exists) {
      if (existingAudit.data().action !== 'invoice.cancelled' || existingAudit.data().invoiceId !== cleanInvoiceId || existingAudit.data().reason !== cleanReason) throw httpError(409, 'requestId already used');
      return { invoiceId: cleanInvoiceId, idempotent: true };
    }
    const [paymentsSnap, creditNotesSnap, issueLockSnap, todayLockSnap] = await Promise.all([
      transaction.get(db.collection(issuerCore.collectionFor('payments', fie ? 'fie' : 'company')).where('invoiceId', '==', cleanInvoiceId)),
      transaction.get(db.collection('creditNotes').where('invoiceId', '==', cleanInvoiceId)),
      transaction.get(db.collection('financialLockedDates').doc(String(invoice.date || '').slice(0, 10))),
      transaction.get(db.collection('financialLockedDates').doc(appToday(nowIso))),
    ]);
    if (issueLockSnap.exists || todayLockSnap.exists) throw httpError(409, 'Financial period is closed');
    const reasonBlocked = invoiceCancellationError(invoice, paymentsSnap.docs.map(doc => doc.data()), creditNotesSnap.docs.map(doc => doc.data()), { afterSending: afterSending === true });
    if (reasonBlocked) throw httpError(409, reasonBlocked);
    transaction.set(invoiceRef, {
      status: 'Tühistatud', paymentStatus: 'voided', effectiveAmountCents: 0, effectiveAmount: 0,
      balanceDueCents: 0, balanceDue: 0, parentPaymentStatus: 'voided', cancelledAt: nowIso, cancelledBy: actor,
      cancellationReason: cleanReason, cancellationRequestId: mutationId,
      ...(wasSent(invoice) ? { cancelledAfterSending: true } : {}),
    }, { merge: true });
    transaction.create(auditRef, {
      entityType: 'invoice', entityId: cleanInvoiceId, invoiceId: cleanInvoiceId,
      invoiceNum: invoice.num || '', action: 'invoice.cancelled', actor,
      originalAmountCents: Number(invoice.amountCents || 0), reason: cleanReason,
      ...(wasSent(invoice) ? { wasSent: true, sentTo: invoice.emailRecipient || invoice.payerEmail || invoice.parentEmail || '' } : {}),
      createdAt: nowIso, requestId: mutationId,
    });
    return { invoiceId: cleanInvoiceId, idempotent: false };
  });
}

// 1 GB like financeApi / invoiceApi (index.js): the monthly invoice preview took up to 8 s on the default instance
const manualInvoiceApi = functions.runWith({ memory: "1GB" }).https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.status(204).send('');
    return;
  }
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'POST required' });
    return;
  }
  try {
    const actor = await requireFinanceUser(req);
    if (req.path === '/students') {
      res.status(200).json({ students: await listInvoiceStudents() });
      return;
    }
    if (req.path === '/monthly-combined') {
      const result = await createCombinedMonthlyInvoice({ actor, values: req.body || {} });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === '/create-tokens') {
      const result = await createTokenInvoice({ actor, values: req.body || {}, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === '/create-tokens-combined') {
      const result = await createCombinedTokenInvoice({ actor, values: req.body || {}, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === '/create-combined') {
      const result = await createCombinedManualInvoice({ actor, values: req.body || {}, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === '/monthly') {
      const result = await createMonthlyInvoice({ actor, values: req.body || {} });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === '/cancel') {
      const result = await cancelInvoice({ actor, invoiceId: req.body?.invoiceId, reason: req.body?.reason, requestId: req.body?.requestId, afterSending: req.body?.afterSending === true });
      res.status(200).json(result);
      return;
    }
    if (req.path !== '/create') {
      res.status(404).json({ error: 'Not found' });
      return;
    }
    const result = await createManualInvoice({
      actor,
      values: req.body || {},
      requestId: req.body?.requestId,
    });
    res.status(result.idempotent ? 200 : 201).json(result);
  } catch (error) {
    sendError(res, error);
  }
});

module.exports = { manualInvoiceApi, createManualInvoice, createMonthlyInvoice, createTokenInvoice, createCombinedTokenInvoice, cancelInvoice, listInvoiceStudents };
