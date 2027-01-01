import { requireFirebaseClient } from "./client.js";

const defaultBaseUrl =
  "https://us-central1-keelesepp-5136b.cloudfunctions.net/financeApi";
const defaultInvoiceBaseUrl =
  "https://us-central1-keelesepp-5136b.cloudfunctions.net/invoiceApi";

export function financeRequestId(prefix = "finance") {
  const random =
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${random}`.replace(/[^A-Za-z0-9_-]/g, "_");
}

async function post(path, body) {
  const { auth } = requireFirebaseClient();
  if (!auth.currentUser)
    throw new Error("Aktiivne kasutajaseanss puudub. Logi uuesti sisse.");
  const token = await auth.currentUser.getIdToken();
  const baseUrl = String(
    import.meta.env.VITE_FINANCE_API_URL || defaultBaseUrl,
  ).replace(/\/$/, "");
  const response = await globalThis.fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    // status and details (e.g. { code: "overpayment" } from /payments) let a dialog answer the refusal
    throw Object.assign(new Error(data.error || "Finantspäring ebaõnnestus."), { status: response.status, details: data.details || null });
  }
  return data;
}

// Duplicate cards and data quality live in staffOperationsApi on the server (financeApi has no such routes).
const defaultStaffOperationsUrl =
  "https://us-central1-keelesepp-5136b.cloudfunctions.net/staffOperationsApi";

async function postStaff(path, body) {
  const { auth } = requireFirebaseClient();
  if (!auth.currentUser)
    throw new Error("Aktiivne kasutajaseanss puudub. Logi uuesti sisse.");
  const token = await auth.currentUser.getIdToken();
  const baseUrl = String(
    import.meta.env.VITE_STAFF_OPERATIONS_API_URL || defaultStaffOperationsUrl,
  ).replace(/\/$/, "");
  const response = await globalThis.fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Päring ebaõnnestus.");
  return data;
}

async function postInvoice(path, body) {
  const { auth } = requireFirebaseClient();
  if (!auth.currentUser)
    throw new Error("Aktiivne kasutajaseanss puudub. Logi uuesti sisse.");
  const token = await auth.currentUser.getIdToken();
  const baseUrl = String(
    import.meta.env.VITE_INVOICE_API_URL || defaultInvoiceBaseUrl,
  ).replace(/\/$/, "");
  const response = await globalThis.fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Arve saatmine ebaõnnestus.");
  return data;
}

// a calendar lesson as the server's lesson-cash routes name it (a marking row: id = the calendar entry)
export function lessonCashKey(lesson = {}) {
  return { scheduleId: lesson.scheduleId || lesson.id || "", occurrenceDate: lesson.occurrenceDate || lesson.date || "", studentId: lesson.studentId || "" };
}

export const financeApi = {
  // „Arve väljastaja” (owner only, docs/ACCOUNTING.md „FIE arved”): the FIE's name + IBAN and the cards set to FIE
  fieSettings(save = null) {
    return post("/fie/settings", save ? { save: { name: save.name, iban: save.iban } } : {});
  },
  setStudentInvoiceIssuer(studentId, issuer) {
    return post("/fie/student-issuer", { studentId, issuer });
  },
  // Removes a lesson mark and reverses its package/counter bookkeeping (refused for invoiced lessons).
  deleteLessonJournal(lessonId) {
    return post("/lessons/journal/delete", { lessonId, requestId: financeRequestId("lesson-delete") });
  },
  // Finance v2 §1: move lesson prices off student cards into the private revenue plans
  previewPricePrivacy() {
    return post("/students/price-privacy/preview", {});
  },
  applyPricePrivacy() {
    return post("/students/price-privacy/apply", {});
  },
  previewDataQuality() {
    return postStaff("/data-quality/preview", {});
  },
  // the student card merge is accountApprovalsService.mergeStudents (/students/merge-cards); cards are never deleted
  // bookkeeping (functions/accounting-core.js, docs/ACCOUNTING.md)
  syncAccounting() {
    return post("/accounting/sync", {});
  },
  // Pangapõhine raamatupidamine (docs/ACCOUNTING.md, functions/bank-statement.js)
  setBankBooks(since, reason) {
    return post("/accounting/bank-books", { since, reason });
  },
  bankBooksReview(from, to) {
    return post("/accounting/bank-books/review", { from, to });
  },
  importBankStatement(csv, fileName) {
    return post("/bank-statement/import", { csv, fileName, requestId: financeRequestId("bank_import") });
  },
  confirmBankLine(lineId, choice = null) {
    return post("/bank-statement/confirm", { lineId, ...(choice ? { choice } : {}), requestId: financeRequestId("bank_confirm") });
  },
  dismissBankLine(lineId) {
    return post("/bank-statement/dismiss", { lineId });
  },
  categorizeBankLine(lineId, { account, label, note, rule }) {
    return post("/bank-statement/categorize", { lineId, account, label, note, ...(rule ? { rule } : {}), requestId: financeRequestId("bank_category") });
  },
  uncategorizeBankLine(lineId, reason) {
    return post("/bank-statement/uncategorize", { lineId, reason });
  },
  saveBankRule(ruleId, rule) {
    return post("/bank-statement/rules", { ruleId, rule });
  },
  setBankClosingBalance(month, closingCents) {
    return post("/bank-statement/balance", { month, closingCents });
  },
  rematchBankLines() {
    return post("/bank-statement/rematch", {});
  },
  createAccountingEntry(entry) {
    return post("/accounting/entries", { entry, requestId: financeRequestId("accounting_entry") });
  },
  reverseAccountingEntry(entryId, date, reason) {
    return post("/accounting/entries/reverse", { entryId, date, reason, requestId: financeRequestId("accounting_storno") });
  },
  setAccountingOpening(balances) {
    return post("/accounting/opening", { balances, requestId: financeRequestId("accounting_opening") });
  },
  saveAccountingAccount(account) {
    return post("/accounting/accounts", { account });
  },
  updateAccountingEntry(entryId, entry, reason) {
    return post("/accounting/entries/update", { entryId, entry, reason, requestId: financeRequestId("accounting_update") });
  },
  // „Tühista ekslik storno”: the storno becomes a tombstone, its original entry is live again
  restoreAccountingEntry(entryId) {
    return post("/accounting/entries/restore", { entryId, requestId: financeRequestId("accounting_restore") });
  },
  undoAccountingStorno(entryId, reason) {
    return post("/accounting/entries/undo-storno", { entryId, reason, requestId: financeRequestId("accounting_undo_storno") });
  },
  deleteAccountingEntry(entryId, reason) {
    return post("/accounting/entries/delete", { entryId, reason, requestId: financeRequestId("accounting_delete") });
  },
  // „Asenda konto” in many entries (targets: [{ entryId, lineIndexes }] moves back exactly those lines — the undo)
  replaceAccountingAccount({ fromAccount, toAccount, entryIds, targets, reason }) {
    return post("/accounting/entries/replace-account", { fromAccount, toAccount, entryIds, targets, reason, requestId: financeRequestId("accounting_replace") });
  },
  // „Ei kuulu raamatupidamisse”: the invoice stays in Finantsid, its entries become tombstones (admin, finance)
  excludeInvoiceFromAccounting(invoiceId, reason) {
    return post("/accounting/invoices/exclude", { invoiceId, reason, requestId: financeRequestId("accounting_exclude") });
  },
  includeInvoiceInAccounting(invoiceId, reason) {
    return post("/accounting/invoices/include", { invoiceId, reason, requestId: financeRequestId("accounting_include") });
  },
  setAccountingLock(lockedThrough, reason) {
    return post("/accounting/lock", { lockedThrough, reason });
  },
  // tarnijad and ostuarved (functions/purchases-core.js, docs/ACCOUNTING.md)
  saveSupplier(supplierId, supplier) {
    return post("/suppliers", { supplierId: supplierId || "", supplier, requestId: financeRequestId("supplier") });
  },
  // Tarnijad pasted from Excel: all rows or none (functions/purchases-core.js supplierImportPlan)
  importSuppliers(rows) {
    return post("/suppliers/import", { rows, requestId: financeRequestId("supplier_import") });
  },
  // Partnerid „Muu” (functions/accounting-partners-core.js): Maksu- ja Tolliamet, Töötukassa, osanik, töötaja, pank …
  saveAccountingPartner(partnerId, partner) {
    return post("/accounting/partners", { partnerId: partnerId || "", partner, requestId: financeRequestId("accounting_partner") });
  },
  importAccountingPartners(rows) {
    return post("/accounting/partners/import", { rows, requestId: financeRequestId("accounting_partner_import") });
  },
  // Ostjad derived from the company's invoices on the server (name + registry code only, nothing stored)
  accountingCustomers() {
    return post("/accounting/partners/customers", {});
  },
  savePurchaseInvoice(purchaseInvoiceId, purchaseInvoice, { paidNow = null, reason = "" } = {}) {
    return post("/purchase-invoices", { purchaseInvoiceId: purchaseInvoiceId || "", purchaseInvoice, paidNow, reason, requestId: financeRequestId("purchase_invoice") });
  },
  payPurchaseInvoice(purchaseInvoiceId, payment) {
    return post("/purchase-invoices/pay", { purchaseInvoiceId, payment, requestId: financeRequestId("purchase_payment") });
  },
  removePurchasePayment(purchaseInvoiceId, paymentId, reason) {
    return post("/purchase-invoices/payment/remove", { purchaseInvoiceId, paymentId, reason, requestId: financeRequestId("purchase_unpay") });
  },
  voidPurchaseInvoice(purchaseInvoiceId, reason) {
    return post("/purchase-invoices/void", { purchaseInvoiceId, reason, requestId: financeRequestId("purchase_void") });
  },
  // a source document on an accounting entry (docs/ACCOUNTING.md „Fail kandele”); requestId = the Storage document id
  attachAccountingEntryDocument(entryId, document) {
    return post("/accounting/entries/documents", { entryId, ...document });
  },
  attachPurchaseDocument(purchaseInvoiceId, document) {
    return post("/purchase-invoices/documents", { purchaseInvoiceId, ...document });
  },
  // INF 3 (functions/inf3-core.js, docs/INF3.md)
  saveTaxIdentity(studentId, identity) {
    return post("/tax/identity", { studentId, identity });
  },
  createTaxFormLink(studentId) {
    return post("/tax/form-link", { studentId });
  },
  inf3Report(year) {
    return post("/tax/inf3", { year });
  },
  createExpense(values) {
    return post("/expenses", {
      ...values,
      requestId: values.requestId || financeRequestId("expense"),
    });
  },
  correctExpense(expenseId, values, reason) {
    return post("/expenses/correct", {
      ...values,
      expenseId,
      reason,
      requestId: values.requestId || financeRequestId("expense_correction"),
    });
  },
  voidExpense(expenseId, reason) {
    return post("/expenses/void", {
      expenseId,
      reason,
      requestId: financeRequestId("expense_void"),
    });
  },
  attachExpenseDocument(expenseId, document) {
    return post("/expenses/documents", {
      expenseId,
      storagePath: document.storagePath,
      fileName: document.fileName,
      contentType: document.contentType,
      size: document.size,
      requestId: document.requestId,
    });
  },
  createInvoiceFromLessons(values) {
    return post("/invoices/from-lessons", {
      studentId: values.studentId,
      lessonIds: values.lessonIds,
      due: values.due,
      description: values.description || "",
      paymentReference: values.paymentReference || "",
      requestId: values.requestId || financeRequestId("invoice"),
      ...(values.issuer === "company" || values.issuer === "fie" ? { issuer: values.issuer } : {}),
    });
  },
  setLessonBillingDisposition(lessonId, billingStatus, reason) {
    return post("/lessons/billing-disposition", {
      lessonId,
      billingStatus,
      reason,
      requestId: financeRequestId("lesson_billing"),
    });
  },
  // due date correction with a reason (audited on the server: dueDateHistory + finance audit); staffOperationsApi route
  correctInvoiceDueDate(invoiceId, due, reason) {
    return postStaff("/data-quality/invoice-due", {
      invoiceId,
      due,
      reason,
      requestId: financeRequestId("invoice_due"),
    });
  },
  creditInvoiceLessonLine(invoiceId, lessonId, reason) {
    return post("/invoices/credit-lesson-line", {
      invoiceId,
      lessonId,
      reason,
      requestId: financeRequestId("credit_note"),
    });
  },
  // „Krediteeri kogu arve” (owner 2026-10-23): one credit note for the whole open amount; the issued invoice stays as it is
  creditInvoiceInFull(invoiceId, reason, requestId) {
    return post("/invoices/credit-full", {
      invoiceId,
      reason,
      requestId: requestId || financeRequestId("credit_full"),
    });
  },
  // „Paranda summa või maksja”: a full credit note + a new invoice with the corrected amount and/or payer
  // (correction = { amount?, payer?: { payerName, payerEmail, payerRegCode, payerAddress }, due?, reason })
  correctIssuedInvoice(invoiceId, correction = {}) {
    return post("/invoices/correct", {
      invoiceId,
      ...(correction.amount !== undefined && correction.amount !== "" ? { amount: correction.amount } : {}),
      ...(correction.payer ? { payer: correction.payer } : {}),
      ...(correction.due ? { due: correction.due } : {}),
      reason: correction.reason,
      requestId: correction.requestId || financeRequestId("invoice_correction"),
    });
  },
  // lesson tokens: a paid package invoice → the card gets its lesson credits (once; the server checks the payment)
  creditInvoiceTokens(invoiceId) {
    return post("/invoices/tokens/credit", { invoiceId });
  },
  // „Paranda” on the student card: lessons added to or taken from one package by hand (admin; ledger + audit)
  adjustStudentPackage({ studentPackageId, creditsDelta, reason, requestId }) {
    return post("/student-packages/adjust", { studentPackageId, creditsDelta, reason, requestId: requestId || financeRequestId("token_correction") });
  },
  // a held lesson no package took: the same server step an ordinary mark goes through
  takeLessonFromPackage(lessonId, requestId = financeRequestId("lesson_package")) {
    return post("/lessons/package-consumption/sync", { lessonId, requestId });
  },
  recordPayment(invoiceId, payment) {
    return post("/payments", {
      invoiceId,
      amount: payment.amount,
      paidAt: payment.paidAt,
      method: payment.method || "bank",
      reference: payment.reference || "",
      note: payment.note || "",
      requestId: payment.requestId || financeRequestId("payment"),
      ...(payment.method === "cash" && payment.receivedByUid ? { receivedByUid: payment.receivedByUid } : {}),
      // the person answered „Arve on juba makstud. Kas registreerida ülemakse ettemaksuna?” with yes
      ...(payment.allowOverpayment === true ? { allowOverpayment: true } : {}),
    });
  },
  // cash box (owner 2026-10-18): staff record cash they took and hand it over; an admin links it to an invoice
  cashSummary() {
    return post("/cash/summary", {});
  },
  // „Minu kassa” (owner 2026-11-11): own cash, hand-over to a cash receiver, the receiver's answer
  cashMine() {
    return post("/cash/mine", {});
  },
  requestCashHandover({ toUid, itemIds = [], note = "", requestId } = {}) {
    return post("/cash/handover/request", { toUid, itemIds, note, requestId: requestId || financeRequestId("cash_handover_request") });
  },
  answerCashHandover(entryId, decision, note = "") {
    return post("/cash/handover/answer", { entryId, decision, note });
  },
  cancelCashHandover(entryId) {
    return post("/cash/handover/cancel", { entryId });
  },
  // Kassa → „Kassa vastuvõtjad” (admin): read, or save { uids }
  // „Sain sularaha” (owner 2026-11-26): own cash from own student / another payer — off the books; create, edit, void
  recordTeacherCash(values = {}) {
    return post("/cash/teacher-receipt", { ...values, action: "create", requestId: values.requestId || financeRequestId("cash_teacher") });
  },
  editTeacherCash(entryId, values = {}) {
    return post("/cash/teacher-receipt", { ...values, action: "edit", entryId });
  },
  voidTeacherCash(entryId, reason = "") {
    return post("/cash/teacher-receipt", { action: "void", entryId, reason });
  },
  // „Hinnakiri” (finance/priceList.js): read by the administrator and the bookkeeper, saved only by an administrator
  priceList() {
    return post("/price-list", {});
  },
  savePriceList(list) {
    return post("/price-list/save", { save: { validFrom: list.validFrom, rates: list.rates, multiCourse: list.multiCourse } });
  },
  cashReceiverSettings(save = null) {
    return post("/cash/settings", save ? { save } : {});
  },
  recordCashReceipt(values) {
    return post("/cash/receipts", { ...values, requestId: values.requestId || financeRequestId("cash_receipt") });
  },
  recordCashHandover(values) {
    return post("/cash/handover", { ...values, requestId: values.requestId || financeRequestId("cash_handover") });
  },
  // „Maksin välja” (owner 2026-12-14): cash that left the box (salary, purchase, rent, other) — admin only
  recordCashPayout(values) {
    return post("/cash/payout", { ...values, requestId: values.requestId || financeRequestId("cash_payout") });
  },
  allocateCashReceipt(receiptId, invoiceId) {
    return post("/cash/allocate", { receiptId, invoiceId });
  },
  voidCashEntry(entryId, reason) {
    return post("/cash/void", { entryId, reason });
  },
  // „Makstud sularahas” on a lesson (owner 2026-11-10): lesson = { scheduleId, occurrenceDate, studentId }
  lessonCashInfo(lesson) {
    return post("/cash/lesson/info", lessonCashKey(lesson));
  },
  lessonCashMine() {
    return post("/cash/lesson/mine", {});
  },
  // owner 2026-11-11: the amount is the server's (the card's price for this subject and length), never typed
  recordLessonCash(lesson) {
    return post("/cash/lesson", lessonCashKey(lesson));
  },
  undoLessonCash(lesson) {
    return post("/cash/lesson/undo", lessonCashKey(lesson));
  },
  // Kassa (admin): correct the amount of a lesson's cash mark
  correctLessonCashAmount(entryId, amount, reason = "") {
    return post("/cash/lesson/amount", { entryId, amount, reason });
  },
  allocateBankTransaction(transaction) {
    const amount = Number(transaction.amountCents) / 100;
    const allocationAmount = Number(transaction.allocationCents) / 100;
    return post("/bank-transactions/allocate", {
      externalId: transaction.externalId || "",
      paidAt: transaction.paidAt,
      payerName: transaction.payerName || "",
      payerAccount: transaction.payerAccount || "",
      creditStudentId: transaction.studentId || "",
      reference: transaction.reference || "",
      amount,
      // one payment may pay several invoices of a family (owner 2026-10-21)
      allocations: Array.isArray(transaction.allocations) && transaction.allocations.length
        ? transaction.allocations.map((item) => ({ invoiceId: item.invoiceId, amount: Number(item.amountCents) / 100 }))
        : transaction.invoiceId && allocationAmount > 0
          ? [{ invoiceId: transaction.invoiceId, amount: allocationAmount }]
          : [],
      lessonAllocations: [],
      note: transaction.note || "Pangaväljavõttest imporditud makse",
      requestId: transaction.requestId || financeRequestId("bank"),
    });
  },
  previewFinancialPeriod(month) {
    return post("/financial-periods/preview", { month });
  },
  previewFinancialAnalytics(month) {
    return post("/financial-analytics/preview", { month });
  },
  reviewFinancialPeriod(month) {
    return post("/financial-periods/review", {
      month,
      requestId: financeRequestId(`period_${month}`),
    });
  },
  generateFinancialPeriodExport(month) {
    return post("/financial-periods/export", {
      month,
      requestId: financeRequestId(`period_export_${month}`),
    });
  },
  // unmarkedCheck (2026-12-25): the close dialog's „Märkimata tunnid” check (counts + teachers, the override reason)
  closeFinancialPeriod(month, reason, unmarkedCheck = null) {
    return post("/financial-periods/close", {
      month,
      reason,
      ...(unmarkedCheck ? { unmarkedCheck } : {}),
      requestId: financeRequestId(`period_close_${month}`),
    });
  },
  createFinancialPeriodCorrection(values) {
    return post("/financial-periods/corrections", {
      ...values,
      requestId:
        values.requestId ||
        financeRequestId(`period_correction_${values.sourceMonth}`),
    });
  },
  applyPayerCredit(creditId, invoiceId, amount, note) {
    return post("/payer-credits/apply", {
      creditId,
      allocations: [{ invoiceId, amount }],
      lessonAllocations: [],
      note: note || "",
      requestId: financeRequestId("credit_apply"),
    });
  },
  // „Lõpeta õpe” (docs/ACCOUNTING.md „Õppe lõpetamine”): credit notes for the unused lessons, package lessons taken off,
  // the overpayment → the payer's advance. requestId comes from the wizard, so a retry repeats nothing.
  // again: a deliberate second settlement of a card already settled (the server refuses it otherwise)
  settleStudentLeave({ studentIds, lastDay, reason, items, requestId, again = false }) {
    return post("/students/leave/settle", { studentIds, lastDay, reason, items, requestId, ...(again ? { again: true } : {}) });
  },
  refundPayerCredit(creditId, refund) {
    return post("/payer-credits/refund", {
      creditId,
      amount: refund.amount,
      refundedAt: refund.refundedAt,
      method: refund.method || "bank",
      reference: refund.reference || "",
      reason: refund.reason,
      requestId: financeRequestId("credit_refund"),
    });
  },
  voidPayment(paymentId, reason) {
    return post("/payments/void", {
      paymentId,
      reason,
      requestId: financeRequestId("payment_void"),
    });
  },
  resolveInvoiceOverpayment(invoiceId, reason) {
    return post("/invoices/resolve-overpayment", {
      invoiceId,
      reason,
      requestId: financeRequestId("overpayment"),
    });
  },
  attachPaymentDocument(paymentId, document) {
    return post("/payments/documents", {
      paymentId,
      storagePath: document.storagePath,
      fileName: document.fileName,
      contentType: document.contentType,
      size: document.size,
      requestId: document.requestId,
    });
  },
  previewInvoiceNumbering() {
    return post("/invoices/numbering/preview", {});
  },
  repairInvoiceNumbering(plan, reason) {
    return post("/invoices/numbering/repair", {
      expectedFingerprint: plan.fingerprint,
      reason,
      requestId: financeRequestId("invoice_numbering"),
    });
  },
};

export const invoiceDeliveryApi = {
  send(invoiceId) {
    return postInvoice("/send", { invoiceId });
  },
  remind(invoiceId) {
    return postInvoice("/remind", { invoiceId });
  },
  pdf(invoiceId) {
    return postInvoice("/pdf", { invoiceId });
  },
  creditNotePdf(creditNoteId) {
    return postInvoice("/credit-note/pdf", { creditNoteId });
  },
  sendCreditNote(creditNoteId) {
    return postInvoice("/credit-note/send", { creditNoteId });
  },
  // admin: one test e-mail to the admin's own address → { ok, to, error }
  testEmail() {
    return postInvoice("/email-test", {});
  },
  // admin: { autoEnabled } of the automatic daily payment reminders; pass a boolean to switch them
  reminderSettings(autoEnabled) {
    return postInvoice("/reminder-settings", typeof autoEnabled === "boolean" ? { autoEnabled } : {});
  },
};
