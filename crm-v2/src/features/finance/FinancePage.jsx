import {
  ArrowRight,
  Ban,
  CalendarCheck2,
  CircleCheck,
  Clock3,
  CreditCard,
  Eye,
  FileCheck2,
  FileUp,
  BookOpen,
  Landmark,
  Mail,
  ReceiptText,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  TrendingUp,
  WalletCards,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../app/AuthContext.jsx";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  Modal,
  PageHeader,
  Select,
} from "../../components/ui/index.js";
import {
  bankTransactionsService,
  creditNotesService,
  financeApi,
  financeRequestId,
  financialAuditService,
  financialPeriodsService,
  invoiceDeliveryApi,
  invoicesService,
  lessonsService,
  payerCreditsService,
  paymentDocumentsService,
  paymentsService,
  revenuePlansService,
  studentsService,
} from "../../services/firebase/index.js";
import { validateRevenuePlan } from "../../services/firebase/revenuePlans.js";
import { hasAnyRole, ROLES } from "../../utils/roles.js";
import { invoiceBalanceCents } from "../students/studentFinance.js";
import {
  displayDate,
  invoiceAmountCents,
  invoicePaidCents,
  invoiceStatus,
  revenueForecast,
  validatePayment,
} from "./finance.js";
import LessonAccountingPanel from "./LessonAccountingPanel.jsx";
import BankReconciliationPanel from "./BankReconciliationPanel.jsx";
import FinancialPeriodPanel from "./FinancialPeriodPanel.jsx";
import FinancialAnalyticsPanel from "./FinancialAnalyticsPanel.jsx";
import AdvanceManagementPanel from "./AdvanceManagementPanel.jsx";
import DocumentPreviewModal from "./DocumentPreviewModal.jsx";
import FinancialAuditPanel from "./FinancialAuditPanel.jsx";
import InvoiceNumberingPanel from "./InvoiceNumberingPanel.jsx";
import EmailDeliveryPanel from "./EmailDeliveryPanel.jsx";
import "./financeWorkspace.css";
import PaymentDateField, { OverpaymentQuestion } from "./PaymentDateField.jsx";
import { isOverpaymentRefusal, paymentRecordedNotice, recordPaymentWithAdvance } from "./paymentEntry.js";
import MonthlyInvoicePanel from "./MonthlyInvoicePanel.jsx";
import { tallinnToday } from "../accounting/accountingPeriod.js";
import { useFinanceData } from "./useFinanceData.js";
import InvoiceCorrectionDialog from "./InvoiceCorrectionDialog.jsx";
import { fullCorrectionBlocker } from "./invoiceActions.js";

const money = (value) =>
  new Intl.NumberFormat("et-EE", { style: "currency", currency: "EUR" }).format(
    Number(value || 0) / 100,
  );
const today = () => tallinnToday();
const statusLabel = {
  paid: "Makstud",
  overdue: "Üle tähtaja",
  partial: "Osaliselt",
  unpaid: "Tasumata",
};
const methodLabel = {
  bank: "Pangaülekanne",
  cash: "Sularaha",
  card: "Kaardimakse",
  other: "Muu",
};
const badgeTone = (value) =>
  value === "paid"
    ? "success"
    : value === "overdue"
      ? "danger"
      : value === "partial"
        ? "info"
        : "neutral";
const invoiceOverpaidCents = (invoice) =>
  Math.max(
    0,
    Number.isInteger(invoice?.overpaidAmountCents)
      ? invoice.overpaidAmountCents
      : Math.round(Number(invoice?.overpaidAmount || 0) * 100),
  );

const financeSections = [
  { id: "tunniarvestus", label: "Tunniarvestus", description: "Arveldamata tunnid ja uued arved" },
  { id: "pangauhildus", label: "Pangaühildus", description: "Laekumiste sobitamine" },
  { id: "avansid", label: "Avansid", description: "Ettemaksed ja tagastused" },
  { id: "perioodid", label: "Perioodid", description: "Kuu kontroll ja sulgemine" },
  { id: "audit", label: "Audit", description: "Muutmatu finantsajalugu" },
  { id: "numeratsioon", label: "Numeratsioon", description: "Arvenumbrite kontroll" },
  { id: "tuluprognoos", label: "Tuluprognoos", description: "Tunnihinna ja mahu prognoos" },
  { id: "arved", label: "Arved", description: "Arvete otsing ja maksed" },
];

function FinanceQuickNav({ active, onSelect }) {
  return (
    <Card className="finance-quicknav-card">
      <div className="finance-quicknav-heading">
        <div>
          <span className="eyebrow">Finantstöölaud</span>
          <strong>Vali töövoog</strong>
        </div>
        <span>Üks vaade korraga hoiab pika finantslehe selge.</span>
      </div>
      <nav className="finance-quicknav" aria-label="Finantsi kiirnavigatsioon">
        {financeSections.map((section) => (
          <a
            key={section.id}
            href={"#" + section.id}
            aria-label={section.label}
            className={section.id === active ? "is-active" : undefined}
            onClick={(event) => {
              event.preventDefault();
              onSelect(section.id);
            }}
          >
            <strong>{section.label}</strong>
            <small>{section.description}</small>
          </a>
        ))}
      </nav>
    </Card>
  );
}

function paymentDraft(invoice) {
  return {
    amount: (invoiceBalanceCents(invoice) / 100).toFixed(2),
    paidAt: today(),
    method: "bank",
    reference: invoice.paymentReference || invoice.num || invoice.number || "",
    note: "",
  };
}

function forecastDraft(student, plans) {
  const plan = plans.find((item) => item.studentId === student?.id);
  return {
    studentId: student?.id || "",
    lessonPrice: plan?.lessonPriceCents
      ? String(plan.lessonPriceCents / 100)
      : String(student?.lessonPrice || ""),
    weeklyLessons: plan?.weeklyLessons
      ? String(plan.weeklyLessons)
      : String(student?.weeklyLessons || student?.lessonsPerWeek || ""),
  };
}

// section: the tab chosen in the finance workspace (Finance v2). Without it the page keeps its older
// one-long-page layout with its own quick navigation.
const TAB_CONTENT = {
  kuuarved: ['kuuarved', 'attention'],
  arved: ['arved', 'pangauhildus', 'attention'],
  ulevaade: ['metrics', 'analytics', 'perioodid', 'tuluprognoos'],
};

export default function FinancePage({
  section,
  onSectionChange,
  invoiceRepository = invoicesService,
  paymentRepository = paymentsService,
  financeRepository = financeApi,
  deliveryRepository = invoiceDeliveryApi,
  planRepository = revenuePlansService,
  studentRepository = studentsService,
  lessonRepository = lessonsService,
  bankRepository = bankTransactionsService,
  periodRepository = financialPeriodsService,
  creditRepository = payerCreditsService,
  creditNoteRepository = creditNotesService,
  auditRepository = financialAuditService,
  documentRepository = paymentDocumentsService,
}) {
  const { user } = useAuth();
  const canRegisterPayment = hasAnyRole(user.roles, [ROLES.ADMIN]);
  const state = useFinanceData({
    canManageFinance: canRegisterPayment,
    invoiceRepository,
    planRepository,
    studentRepository,
    lessonRepository,
    bankRepository,
    periodRepository,
    creditRepository,
    creditNoteRepository,
    auditRepository,
  });
  const [activeFinanceSection, setActiveFinanceSection] = useState("tunniarvestus"); const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState(null);
  const [payments, setPayments] = useState({
    loading: false,
    items: [],
    error: "",
  });
  const [paymentMode, setPaymentMode] = useState(false);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");
  const [overpaymentQuestion, setOverpaymentQuestion] = useState("");
  const [success, setSuccess] = useState("");
  // „Krediteeri kogu arve” / „Paranda summa või maksja” (owner 2026-10-23)
  const [wholeCorrection, setWholeCorrection] = useState(null);
  const [wholeCorrectionBusy, setWholeCorrectionBusy] = useState(false);
  const [wholeCorrectionError, setWholeCorrectionError] = useState("");
  const [planOpen, setPlanOpen] = useState(false);
  const [planForm, setPlanForm] = useState({
    studentId: "",
    lessonPrice: "",
    weeklyLessons: "",
  });
  const [planErrors, setPlanErrors] = useState({});
  const [planSaving, setPlanSaving] = useState(false);
  const [deliveryBusy, setDeliveryBusy] = useState("");
  const [creditLine, setCreditLine] = useState(null);
  const [creditReason, setCreditReason] = useState("");
  const [voidPaymentTarget, setVoidPaymentTarget] = useState(null);
  const [voidReason, setVoidReason] = useState("");
  const [overpaymentTarget, setOverpaymentTarget] = useState(null);
  const [overpaymentReason, setOverpaymentReason] = useState("");
  const [correctionSaving, setCorrectionSaving] = useState(false);
  const [documentPreview, setDocumentPreview] = useState(null);
  const [documentBusy, setDocumentBusy] = useState("");
  const [uploadBusy, setUploadBusy] = useState("");

  useEffect(() => {
    let active = true;
    if (!selected || !canRegisterPayment) {
      setPayments({ loading: false, items: [], error: "" });
      return () => {
        active = false;
      };
    }
    setPayments({ loading: true, items: [], error: "" });
    paymentRepository
      .listByInvoice(selected.id)
      .then((items) => {
        if (active) setPayments({ loading: false, items, error: "" });
      })
      .catch((error) => {
        if (active)
          setPayments({ loading: false, items: [], error: error.message });
      });
    return () => {
      active = false;
    };
  }, [canRegisterPayment, paymentRepository, selected]);

  const filtered = useMemo(
    () =>
      (state.data?.invoices || []).filter((item) => {
        const haystack =
          `${item.studentName || ""} ${item.payerName || item.parentName || ""} ${item.num || item.number || item.invoiceNumber || ""}`.toLocaleLowerCase(
            "et",
          );
        return (
          haystack.includes(query.toLocaleLowerCase("et")) &&
          (status === "all" || invoiceStatus(item) === status)
        );
      }),
    [state.data, query, status],
  );

  const openInvoice = (invoice) => {
    setSelected(invoice);
    setPaymentMode(false);
    // one request id per opened form: a double click never records the payment twice
    setForm({ ...paymentDraft(invoice), requestId: financeRequestId("payment") });
    setErrors({});
    setActionError("");
    setOverpaymentQuestion("");
  };
  const closeInvoice = () => {
    if (!saving) {
      setSelected(null);
      setPaymentMode(false);
      setOverpaymentQuestion("");
    }
  };
  const openWholeCorrection = (mode) => {
    setWholeCorrection({ invoice: selected, mode });
    setWholeCorrectionError("");
    setSelected(null);
  };
  const submitWholeCorrection = async (values) => {
    const { invoice, mode } = wholeCorrection;
    setWholeCorrectionBusy(true);
    setWholeCorrectionError("");
    try {
      const result =
        mode === "full"
          ? await financeRepository.creditInvoiceInFull(invoice.id, values.reason, values.requestId)
          : await financeRepository.correctIssuedInvoice(invoice.id, values);
      setWholeCorrection(null);
      const creditNum = result?.creditNote?.num ? ` ${result.creditNote.num}` : "";
      setSuccess(
        mode === "full"
          ? `Arve krediteeriti täies ulatuses (kreeditarve${creditNum}).`
          : `Kreeditarve${creditNum} ja uus arve${result?.invoice?.num ? ` ${result.invoice.num}` : ""} on loodud. Saada uus arve perele.`,
      );
      await state.reload();
    } catch (error) {
      setWholeCorrectionError(error.message || "Arve parandamine ebaõnnestus.");
    } finally {
      setWholeCorrectionBusy(false);
    }
  };
  const submitPayment = async (event, { allowOverpayment = false } = {}) => {
    event?.preventDefault?.();
    const validation = validatePayment(form);
    setErrors(validation.errors);
    if (!validation.valid) return;
    setSaving(true);
    setActionError("");
    setOverpaymentQuestion("");
    try {
      // the same request id when confirming: the refused request wrote nothing
      const outcome = await recordPaymentWithAdvance(financeRepository, selected.id, {
        ...form,
        amount: validation.amount,
        ...(allowOverpayment ? { allowOverpayment: true } : {}),
      });
      const invoiceNumber =
        selected.num || selected.number || selected.invoiceNumber || "";
      setSelected(null);
      setPaymentMode(false);
      setSuccess(paymentRecordedNotice(outcome, invoiceNumber));
      await state.reload();
    } catch (error) {
      // more than the open balance: the server asks first („Arve on juba makstud. …”)
      if (isOverpaymentRefusal(error)) setOverpaymentQuestion(error.message);
      else setActionError(error.message || "Makse registreerimine ebaõnnestus.");
    } finally {
      setSaving(false);
    }
  };

  const openForecast = (studentId = "") => {
    const student =
      state.data.students.find((item) => item.id === studentId) ||
      state.data.students[0];
    setPlanForm(forecastDraft(student, state.data.plans));
    setPlanErrors({});
    setActionError("");
    setPlanOpen(true);
  };
  const selectForecastStudent = (studentId) => {
    const student = state.data.students.find((item) => item.id === studentId);
    setPlanForm(forecastDraft(student, state.data.plans));
    setPlanErrors({});
  };
  const saveForecast = async (event) => {
    event.preventDefault();
    const validation = validateRevenuePlan(planForm);
    setPlanErrors(validation.errors);
    if (!validation.valid) return;
    const student = state.data.students.find(
      (item) => item.id === planForm.studentId,
    );
    if (!student) {
      setPlanErrors({ studentId: "Vali õpilane." });
      return;
    }
    setPlanSaving(true);
    setActionError("");
    try {
      await planRepository.save(student, planForm, user, state.data.plans.find((item) => item.studentId === student.id) || null);
      setPlanOpen(false);
      setSuccess(`${student.name} tuluprognoos salvestati.`);
      await state.reload();
    } catch (error) {
      setActionError(
        error.message || "Tuluprognoosi salvestamine ebaõnnestus.",
      );
    } finally {
      setPlanSaving(false);
    }
  };

  const createLessonInvoice = async (values) => {
    const result = await financeRepository.createInvoiceFromLessons(values);
    const number = result.invoice?.num || result.invoice?.number || "";
    setSuccess(
      `Arve ${number} loodi ${result.invoice?.lessonCount || values.lessonIds.length} tunni eest.`,
    );
    await state.reload();
  };
  const setLessonDisposition = async (lessonId, billingStatus, reason) => {
    await financeRepository.setLessonBillingDisposition(
      lessonId,
      billingStatus,
      reason,
    );
    setSuccess("Tunni arvestus salvestati.");
    await state.reload();
  };
  const allocateBankTransaction = (transaction) =>
    financeRepository.allocateBankTransaction(transaction);
  const previewFinancialPeriod = (month) =>
    financeRepository.previewFinancialPeriod(month);
  const previewFinancialAnalytics = (month) =>
    financeRepository.previewFinancialAnalytics(month);
  const reviewFinancialPeriod = (month) =>
    financeRepository.reviewFinancialPeriod(month);
  const generateFinancialPeriodExport = (month) =>
    financeRepository.generateFinancialPeriodExport(month);
  const closeFinancialPeriod = (month, reason, unmarkedCheck) =>
    financeRepository.closeFinancialPeriod(month, reason, unmarkedCheck);
  const createFinancialPeriodCorrection = (values) =>
    financeRepository.createFinancialPeriodCorrection(values);
  const applyPayerCredit = (creditId, invoiceId, amount, note) =>
    financeRepository.applyPayerCredit(creditId, invoiceId, amount, note);
  const refundPayerCredit = (creditId, refund) =>
    financeRepository.refundPayerCredit(creditId, refund);
  const previewInvoiceNumbering = () =>
    financeRepository.previewInvoiceNumbering();
  const repairInvoiceNumbering = (plan, reason) =>
    financeRepository.repairInvoiceNumbering(plan, reason);
  const deliverInvoice = async (mode) => {
    setDeliveryBusy(mode);
    setActionError("");
    try {
      if (mode === "send") await deliveryRepository.send(selected.id);
      else await deliveryRepository.remind(selected.id);
      setSuccess(
        mode === "send"
          ? "Arve saadeti maksjale."
          : "Maksemeeldetuletus saadeti.",
      );
      setSelected(null);
      await state.reload();
    } catch (error) {
      setActionError(error.message || "Arve saatmine ebaõnnestus.");
    } finally {
      setDeliveryBusy("");
    }
  };
  const previewInvoiceDocument = async () => {
    setDocumentBusy("invoice");
    setActionError("");
    try {
      setDocumentPreview(await deliveryRepository.pdf(selected.id));
    } catch (error) {
      setActionError(error.message || "Arve eelvaate avamine ebaõnnestus.");
    } finally {
      setDocumentBusy("");
    }
  };
  const previewCreditNote = async (creditNote) => {
    setDocumentBusy(creditNote.id);
    setActionError("");
    try {
      setDocumentPreview(await deliveryRepository.creditNotePdf(creditNote.id));
    } catch (error) {
      setActionError(
        error.message || "Kreeditarve eelvaate avamine ebaõnnestus.",
      );
    } finally {
      setDocumentBusy("");
    }
  };
  const sendCreditNote = async (creditNote) => {
    setDocumentBusy(`send-${creditNote.id}`);
    setActionError("");
    try {
      await deliveryRepository.sendCreditNote(creditNote.id);
      setSuccess(`Kreeditarve ${creditNote.num || ""} saadeti maksjale.`);
      await state.reload();
    } catch (error) {
      setActionError(error.message || "Kreeditarve saatmine ebaõnnestus.");
    } finally {
      setDocumentBusy("");
    }
  };
  const previewPaymentDocument = async (document) => {
    setDocumentBusy(document.id);
    setActionError("");
    try {
      const url = await documentRepository.getUrl(document);
      setDocumentPreview({ ...document, filename: document.fileName, url });
    } catch (error) {
      setActionError(error.message || "Maksedokumendi avamine ebaõnnestus.");
    } finally {
      setDocumentBusy("");
    }
  };
  const uploadPaymentDocument = async (payment, file) => {
    if (!file) return;
    setUploadBusy(payment.id);
    setActionError("");
    try {
      const result = await documentRepository.upload(
        payment.id,
        file,
        financeRepository,
      );
      setPayments((current) => ({
        ...current,
        items: current.items.map((item) =>
          item.id === payment.id ? result.payment : item,
        ),
      }));
      setSuccess(`Makse kinnitus „${file.name}“ lisati.`);
    } catch (error) {
      setActionError(error.message || "Makse kinnituse lisamine ebaõnnestus.");
    } finally {
      setUploadBusy("");
    }
  };
  const submitCredit = async (event) => {
    event.preventDefault();
    if (!creditReason.trim()) {
      setActionError("Lisa kreeditarve põhjus.");
      return;
    }
    setSaving(true);
    setActionError("");
    try {
      await financeRepository.creditInvoiceLessonLine(
        creditLine.invoiceId,
        creditLine.lessonId,
        creditReason,
      );
      setCreditLine(null);
      setSelected(null);
      setCreditReason("");
      setSuccess("Tunnirida krediteeriti ja arve jääk arvutati uuesti.");
      await state.reload();
    } catch (error) {
      setActionError(error.message || "Tunnirea krediteerimine ebaõnnestus.");
    } finally {
      setSaving(false);
    }
  };
  const submitVoidPayment = async (event) => {
    event.preventDefault();
    if (!voidReason.trim()) {
      setActionError("Lisa makse tühistamise põhjus.");
      return;
    }
    setCorrectionSaving(true);
    setActionError("");
    try {
      await financeRepository.voidPayment(voidPaymentTarget.id, voidReason);
      setVoidPaymentTarget(null);
      setVoidReason("");
      setSuccess(
        "Makse tühistati ja arve ning rahaallika jäägid arvutati uuesti.",
      );
      await state.reload();
    } catch (error) {
      setActionError(error.message || "Makse tühistamine ebaõnnestus.");
    } finally {
      setCorrectionSaving(false);
    }
  };
  const submitOverpayment = async (event) => {
    event.preventDefault();
    if (!overpaymentReason.trim()) {
      setActionError("Lisa ülemakse avansiks muutmise põhjus.");
      return;
    }
    setCorrectionSaving(true);
    setActionError("");
    try {
      await financeRepository.resolveInvoiceOverpayment(
        overpaymentTarget.id,
        overpaymentReason,
      );
      setOverpaymentTarget(null);
      setOverpaymentReason("");
      setSuccess("Arve ülemakse muudeti õpilase avansiks.");
      await state.reload();
    } catch (error) {
      setActionError(error.message || "Ülemakse lahendamine ebaõnnestus.");
    } finally {
      setCorrectionSaving(false);
    }
  };

  // only the first load shows the loading screen; a reload after an action keeps the page as it is
  if (state.loading && !state.data) return <LoadingState label="Laen finantsandmeid…" />;
  if (state.error)
    return <ErrorState message={state.error.message} onRetry={state.reload} />;
  const {
    invoices,
    plans,
    students,
    lessons,
    bankTransactions,
    periods,
    credits,
    refunds,
    creditNotes,
    auditEntries,
  } = state.data;
  const show = (id) => !section || section === id || (TAB_CONTENT[section] || []).includes(id);
  const forecast = revenueForecast(plans);
  const paid = invoices.reduce((sum, item) => sum + invoicePaidCents(item), 0);
  const balance = invoices.reduce(
    (sum, item) => sum + invoiceBalanceCents(item),
    0,
  );
  const overdue = invoices.filter((item) => invoiceStatus(item) === "overdue");
  const selectedStatus = selected ? invoiceStatus(selected) : null;
  const selectedBalance = selected ? invoiceBalanceCents(selected) : 0;
  const selectedOverpayment = selected ? invoiceOverpaidCents(selected) : 0;
  const selectedCreditNotes = selected
    ? creditNotes.filter((item) => item.invoiceId === selected.id)
    : [];

  return (
    <div className="page-content finance-page" data-active-finance-section={canRegisterPayment && !section ? activeFinanceSection : undefined}>
      {state.loading ? <p className="page-refreshing" role="status">Uuendan andmeid…</p> : null}
      <PageHeader
        compact
        eyebrow="Finantsid"
        title="Arved ja maksed"
        description="Reaalne ülevaade laekumistest, võlgadest ja prognoositavast tulust."
        actions={
          canRegisterPayment ? (
            <>
              <Link className="button button--secondary" to="/finance/payroll">
                <Landmark size={17} /> Palgaarvestus
              </Link>
              <Link className="button button--secondary" to="/finance/ostuarved">
                <ReceiptText size={17} /> Ostuarved
              </Link>
              <Link className="button button--secondary" to="/finance/raamatupidamine">
                <BookOpen size={17} /> Raamatupidamine
              </Link>
              <Button
                disabled={!students.length}
                onClick={() => openForecast()}
              >
                <TrendingUp size={17} /> Seadista prognoos
              </Button>
            </>
          ) : null
        }
      />
      {success ? (
        <div className="success-notice" role="status">
          {success}
          <button aria-label="Sulge teade" onClick={() => setSuccess("")}>
            ×
          </button>
        </div>
      ) : null}
      {show('metrics') ? <section className="metric-grid">
        <Card className="metric-card metric-card--green">
          <div className="metric-card__top">
            <span>Laekunud</span>
            <i>
              <CircleCheck size={19} />
            </i>
          </div>
          <strong>{money(paid)}</strong>
          <small>kõigi arvete lõikes</small>
        </Card>
        <Card className="metric-card metric-card--amber">
          <div className="metric-card__top">
            <span>Laekumata</span>
            <i>
              <Clock3 size={19} />
            </i>
          </div>
          <strong>{money(balance)}</strong>
          <small>{overdue.length} tähtaja ületanud</small>
        </Card>
        <Card className="metric-card metric-card--blue">
          <div className="metric-card__top">
            <span>Arveid kokku</span>
            <i>
              <ReceiptText size={19} />
            </i>
          </div>
          <strong>{invoices.length}</strong>
          <small>andmebaasis</small>
        </Card>
        <Card className="metric-card metric-card--purple">
          <div className="metric-card__top">
            <span>Prognoos kuus</span>
            <i>
              <TrendingUp size={19} />
            </i>
          </div>
          <strong>{money(forecast.monthlyCents)}</strong>
          <small>{forecast.rows.length} õpilase plaan</small>
        </Card>
      </section> : null}
      {canRegisterPayment && show('attention') && overdue.length ? (
        <Card className="finance-attention">
          <div>
            <Clock3 size={18} />
            <span>
              <strong>{overdue.length} arvet on üle tähtaja.</strong>
              <small>Vaata võlgu, saada meeldetuletus või registreeri laekumine.</small>
            </span>
          </div>
          <Button variant="secondary" onClick={() => (section ? onSectionChange?.("arved") : setActiveFinanceSection("arved"))}>
            Ava arved <ArrowRight size={16} />
          </Button>
        </Card>
      ) : null}
      {canRegisterPayment && !section ? <FinanceQuickNav active={activeFinanceSection} onSelect={setActiveFinanceSection} /> : null}
      {canRegisterPayment && show('kuuarved') ? (
        <MonthlyInvoicePanel students={students} plans={plans} lessons={lessons} invoices={invoices} user={user} onChanged={state.reload} />
      ) : null}
      {canRegisterPayment && show('analytics') ? (
        <FinancialAnalyticsPanel
          onPreview={previewFinancialAnalytics}
          onOpenInvoice={(invoiceId) => {
            const invoice = invoices.find((item) => item.id === invoiceId);
            if (invoice) openInvoice(invoice); }} /> ) : null}
      {canRegisterPayment && show('tunniarvestus') ? (
        <div id="tunniarvestus"><LessonAccountingPanel
          lessons={lessons}
          students={students}
          plans={plans}
          onCreateInvoice={createLessonInvoice}
          onSetDisposition={setLessonDisposition} /></div>
      ) : null}
      {canRegisterPayment && show('pangauhildus') ? (
        <div id="pangauhildus"><BankReconciliationPanel
          invoices={invoices}
          students={students}
          transactions={bankTransactions}
          onAllocate={allocateBankTransaction}
          onReload={state.reload} /></div>
      ) : null}
      {canRegisterPayment && show('avansid') ? (
        <div id="avansid"><AdvanceManagementPanel
          credits={credits}
          refunds={refunds}
          invoices={invoices}
          onApply={applyPayerCredit}
          onRefund={refundPayerCredit}
          onReload={state.reload} /></div>
      ) : null}
      {canRegisterPayment && show('perioodid') ? (
        <div id="perioodid"><FinancialPeriodPanel
          periods={periods}
          onPreview={previewFinancialPeriod}
          onReview={reviewFinancialPeriod}
          onExport={generateFinancialPeriodExport}
          onClose={closeFinancialPeriod}
          onCorrection={createFinancialPeriodCorrection}
          onReload={state.reload} /></div>
      ) : null}
      {canRegisterPayment && show('audit') ? (
        <div id="audit"><FinancialAuditPanel entries={auditEntries} /></div>
      ) : null}
      {canRegisterPayment && show('numeratsioon') ? (
        <div id="numeratsioon"><InvoiceNumberingPanel
          invoices={invoices}
          onPreview={previewInvoiceNumbering}
          onRepair={repairInvoiceNumbering}
          onReload={state.reload}
          onOpenInvoice={openInvoice} /></div>
      ) : null}
      {canRegisterPayment && section === 'ekirjad' ? <div id="ekirjad"><EmailDeliveryPanel /></div> : null}
      {show('tuluprognoos') ? <Card id="tuluprognoos" className="revenue-forecast-card">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Tuluprognoos</span>
            <h2>Planeeritud tunnitulu</h2>
          </div>
          <div className="forecast-totals">
            <span>
              Nädal <strong>{money(forecast.weeklyCents)}</strong>
            </span>
            <span>
              Aasta <strong>{money(forecast.annualCents)}</strong>
            </span>
          </div>
        </div>
        <p className="form-hint">
          Keskmine kuu = nädalaplaan × 52 / 12. Prognoos ei arvesta puudumisi
          ega pühi. Arvete summa arvutatakse tegelikult arvestatud tundide
          järgi.
        </p>
        {forecast.rows.length ? (
          <div className="forecast-table-wrap">
            <table className="forecast-table">
              <thead>
                <tr>
                  <th>Õpilane</th>
                  <th>Hind / tund</th>
                  <th>Tunde nädalas</th>
                  <th>Nädalas</th>
                  <th>Keskmine kuu</th>
                  {canRegisterPayment ? (
                    <th>
                      <span className="sr-only">Tegevus</span>
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {forecast.rows.map((row) => (
                  <tr key={row.studentId}>
                    <td>
                      <strong>{row.studentName}</strong>
                      {row.groupFallback?.length ? <small className="action-error" role="note" data-forecast-group-warning={row.studentId}>{row.groupFallback.map((subject) => `${subject} · grupp`).join(', ')}: grupi hind puudub — prognoos individuaalse hinnaga</small> : null}
                    </td>
                    <td>{money(row.lessonPriceCents)}</td>
                    <td>{row.weeklyLessons}</td>
                    <td>{money(row.weeklyCents)}</td>
                    <td>
                      <strong>{money(row.monthlyCents)}</strong>
                    </td>
                    {canRegisterPayment ? (
                      <td>
                        <Button
                          variant="secondary"
                          onClick={() => openForecast(row.studentId)}
                        >
                          Muuda
                        </Button>
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            title="Tuluprognoos ei ole seadistatud"
            description={
              canRegisterPayment
                ? "Lisa õpilasele tunni hind ja planeeritud tundide arv nädalas."
                : "Administraator ei ole veel õpilaste tuluprognoosi seadistanud."
            }
          />
        )}
      </Card> : null}
      {show('arved') ? <Card id="arved" className="list-card finance-list">
        <div className="list-toolbar">
          <div className="search-field">
            <Search size={18} />
            <input
              aria-label="Otsi arvet"
              placeholder="Otsi õpilase, maksja või arve numbri järgi"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Select
            aria-label="Arve staatus"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="all">Kõik staatused</option>
            <option value="unpaid">Tasumata</option>
            <option value="partial">Osaliselt</option>
            <option value="overdue">Üle tähtaja</option>
            <option value="paid">Makstud</option>
          </Select>
        </div>
        {filtered.length ? (
          <>
            <div className="students-table-wrap">
              <table className="students-table finance-table">
                <thead>
                  <tr>
                    <th>Arve</th>
                    <th>Õpilane</th>
                    <th>Kuupäev</th>
                    <th>Tähtaeg</th>
                    <th>Summa</th>
                    <th>Jääk</th>
                    <th>Staatus</th>
                    <th>
                      <span className="sr-only">Tegevus</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => {
                    const value = invoiceStatus(item);
                    return (
                      <tr key={item.id} onClick={() => openInvoice(item)}>
                        <td>
                          <button
                            className="invoice-link"
                            onClick={(event) => {
                              event.stopPropagation();
                              openInvoice(item);
                            }}
                          >
                            {item.num ||
                              item.number ||
                              item.invoiceNumber ||
                              `#${item.id.slice(0, 6)}`}
                          </button>
                        </td>
                        <td>
                          {item.studentId && canRegisterPayment ? (
                            <Link
                              className="student-profile-link"
                              to={`/students/${item.studentId}`}
                              onClick={(event) => event.stopPropagation()}
                            >
                              {item.studentName || "Ava õpilase profiil"}
                              <ArrowRight size={14} aria-hidden="true" />
                            </Link>
                          ) : (
                            item.studentName || "—"
                          )}
                        </td>
                        <td>{displayDate(item.date || item.createdAt)}</td>
                        <td>{displayDate(item.due || item.dueDate)}</td>
                        <td>{money(invoiceAmountCents(item))}</td>
                        <td>
                          <strong>{money(invoiceBalanceCents(item))}</strong>
                        </td>
                        <td>
                          <Badge tone={badgeTone(value)}>
                            {statusLabel[value]}
                          </Badge>
                        </td>
                        <td>
                          <ArrowRight size={17} aria-hidden="true" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="students-mobile-list">
              {filtered.map((item) => {
                const value = invoiceStatus(item);
                return (
                  <article className="finance-mobile-card" key={item.id}>
                    <button
                      className="finance-mobile-card__open"
                      type="button"
                      onClick={() => openInvoice(item)}
                    >
                      <div>
                        <strong>
                          {item.num ||
                            item.number ||
                            item.invoiceNumber ||
                            `#${item.id.slice(0, 6)}`}
                        </strong>
                        <Badge tone={badgeTone(value)}>
                          {statusLabel[value]}
                        </Badge>
                      </div>
                      <span>{item.studentName || "Õpilane määramata"}</span>
                      <dl>
                        <div>
                          <dt>Summa</dt>
                          <dd>{money(invoiceAmountCents(item))}</dd>
                        </div>
                        <div>
                          <dt>Jääk</dt>
                          <dd>{money(invoiceBalanceCents(item))}</dd>
                        </div>
                      </dl>
                    </button>
                    {item.studentId && canRegisterPayment ? (
                      <Link
                        className="student-profile-link finance-mobile-card__student-link"
                        to={`/students/${item.studentId}`}
                      >
                        Ava õpilase profiil
                        <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    ) : null}
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <EmptyState
            title="Sobivaid arveid ei leitud"
            description="Muuda otsingut või filtrit."
          />
        )}
      </Card> : null}
      <Modal
        open={planOpen}
        title="Õpilase tuluprognoos"
        onClose={() => !planSaving && setPlanOpen(false)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={planSaving}
              onClick={() => setPlanOpen(false)}
            >
              Loobu
            </Button>
            <Button type="submit" form="revenue-plan-form" loading={planSaving}>
              Salvesta prognoos
            </Button>
          </>
        }
      >
        <form
          id="revenue-plan-form"
          className="form-grid"
          onSubmit={saveForecast}
        >
          <p className="form-hint form-grid__wide">
            Hinda näevad ainult administraator ja raamatupidaja. Seda kasutatakse
            tunniarvestuses ja uute arvete loomisel; täpsemad arveldusseaded on
            õpilase profiilis (vahekaart Finantsid).
          </p>
          {actionError ? (
            <div className="action-error form-grid__wide" role="alert">
              {actionError}
              <button
                type="button"
                aria-label="Sulge viga"
                onClick={() => setActionError("")}
              >
                ×
              </button>
            </div>
          ) : null}
          <Select
            id="forecast-student"
            className="form-grid__wide"
            label="Õpilane"
            value={planForm.studentId}
            error={planErrors.studentId}
            onChange={(event) => selectForecastStudent(event.target.value)}
            required
          >
            <option value="">Vali õpilane</option>
            {students.map((student) => (
              <option value={student.id} key={student.id}>
                {student.name}
              </option>
            ))}
          </Select>
          <Input
            id="forecast-price"
            label="Tunni hind (€)"
            inputMode="decimal"
            value={planForm.lessonPrice}
            error={planErrors.lessonPrice}
            onChange={(event) =>
              setPlanForm({ ...planForm, lessonPrice: event.target.value })
            }
            placeholder="25,00"
            required
          />
          <Input
            id="forecast-weekly-lessons"
            label="Tunde nädalas"
            type="number"
            min="0.5"
            max="50"
            step="0.5"
            value={planForm.weeklyLessons}
            error={planErrors.weeklyLessons}
            onChange={(event) =>
              setPlanForm({ ...planForm, weeklyLessons: event.target.value })
            }
            placeholder="2"
            required
          />
        </form>
      </Modal>
      <Modal
        open={Boolean(selected)}
        title={
          paymentMode
            ? "Registreeri makse"
            : `Arve ${selected?.num || selected?.number || selected?.invoiceNumber || ""}`
        }
        onClose={closeInvoice}
        footer={
          selected && !paymentMode ? (
            <>
              <Button variant="secondary" onClick={closeInvoice}>
                Sulge
              </Button>
              {canRegisterPayment ? (
                <Button
                  variant="secondary"
                  loading={documentBusy === "invoice"}
                  disabled={Boolean(documentBusy)}
                  onClick={previewInvoiceDocument}
                >
                  <Eye size={17} /> Eelvaade
                </Button>
              ) : null}
              {canRegisterPayment ? (
                <Button
                  variant="secondary"
                  loading={deliveryBusy === "send"}
                  disabled={Boolean(deliveryBusy)}
                  onClick={() => deliverInvoice("send")}
                >
                  <Mail size={17} /> Saada arve
                </Button>
              ) : null}
              {canRegisterPayment && selectedBalance > 0 ? (
                <Button
                  variant="secondary"
                  loading={deliveryBusy === "remind"}
                  disabled={Boolean(deliveryBusy)}
                  onClick={() => deliverInvoice("remind")}
                >
                  <Send size={17} /> Saada meeldetuletus
                </Button>
              ) : null}
              {canRegisterPayment && selectedBalance > 0 ? (
                <Button onClick={() => setPaymentMode(true)}>
                  <CreditCard size={17} /> Registreeri makse
                </Button>
              ) : null}
              {canRegisterPayment && !fullCorrectionBlocker(selected) ? (
                <Button variant="secondary" onClick={() => openWholeCorrection("full")}>
                  Krediteeri kogu arve
                </Button>
              ) : null}
              {canRegisterPayment && !fullCorrectionBlocker(selected) ? (
                <Button variant="secondary" onClick={() => openWholeCorrection("correct")}>
                  Paranda summa või maksja
                </Button>
              ) : null}
              {canRegisterPayment && selectedOverpayment > 0 ? (
                <Button
                  onClick={() => {
                    setOverpaymentTarget(selected);
                    setSelected(null);
                    setOverpaymentReason("");
                    setActionError("");
                  }}
                >
                  <WalletCards size={17} /> Muuda avansiks
                </Button>
              ) : null}
            </>
          ) : paymentMode ? (
            <>
              <Button
                variant="secondary"
                disabled={saving}
                onClick={() => {
                  setPaymentMode(false);
                  setActionError("");
                  setOverpaymentQuestion("");
                }}
              >
                Tagasi
              </Button>
              <Button type="submit" form="payment-form" loading={saving}>
                <WalletCards size={17} /> Kinnita makse
              </Button>
            </>
          ) : null
        }
      >
        {selected && !paymentMode ? (
          <div className="invoice-detail">
            {actionError ? (
              <div className="action-error" role="alert">
                {actionError}
                <button
                  type="button"
                  aria-label="Sulge viga"
                  onClick={() => setActionError("")}
                >
                  ×
                </button>
              </div>
            ) : null}
            <div className="invoice-detail__hero">
              <div>
                <span className="eyebrow">
                  {selectedOverpayment
                    ? "Arve ülemakse"
                    : "Tasumisele kuuluv jääk"}
                </span>
                <strong>{money(selectedOverpayment || selectedBalance)}</strong>
                <small>Kogusumma {money(invoiceAmountCents(selected))}</small>
              </div>
              <Badge tone={badgeTone(selectedStatus)}>
                {statusLabel[selectedStatus]}
              </Badge>
            </div>
            {selected.previousInvoiceNumbers?.length ? (
              <div className="invoice-numbering-note">
                <ShieldCheck size={19} />
                <span>
                  <strong>Arvenumber on parandatud</strong>
                  <small>
                    Eelmine number {selected.previousInvoiceNumbers.at(-1)} ·
                    uus number {selected.num}
                  </small>
                </span>
                {selected.correctedInvoiceDeliveryRequired ? (
                  <Badge tone="danger">Saada uuesti</Badge>
                ) : selected.correctedInvoiceDeliveredAt ? (
                  <Badge tone="success">Uuesti saadetud</Badge>
                ) : (
                  <Badge tone="neutral">Saatmine polnud vajalik</Badge>
                )}
              </div>
            ) : null}
            <dl className="invoice-detail__facts">
              <div>
                <dt>Õpilane</dt>
                <dd>
                  {selected.studentId && canRegisterPayment ? (
                    <Link to={`/students/${selected.studentId}`}>
                      {selected.studentName || "Ava õpilane"}{" "}
                      <ArrowRight size={14} />
                    </Link>
                  ) : (
                    selected.studentName || "—"
                  )}
                </dd>
              </div>
              <div>
                <dt>Maksja</dt>
                <dd>{selected.payerName || selected.parentName || "—"}</dd>
              </div>
              <div>
                <dt>Arve kuupäev</dt>
                <dd>{displayDate(selected.date || selected.createdAt)}</dd>
              </div>
              <div>
                <dt>Maksetähtaeg</dt>
                <dd>{displayDate(selected.due || selected.dueDate)}</dd>
              </div>
              <div>
                <dt>Viitenumber</dt>
                <dd className="mono">{selected.paymentReference || "—"}</dd>
              </div>
              <div>
                <dt>Tunde</dt>
                <dd>
                  {selected.lessonCount ?? selected.lessonIds?.length ?? "—"}
                </dd>
              </div>
            </dl>
            {selected.desc ? (
              <div className="invoice-description">
                <span>Kirjeldus</span>
                <p>{selected.desc}</p>
              </div>
            ) : null}
            {selected.lines?.length ? (
              <section className="invoice-lines">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">Arve sisu</span>
                    <h2>Tunnid ja summad</h2>
                  </div>
                  <strong>{selected.lines.length} rida</strong>
                </div>
                <div>
                  {selected.lines.map((line, index) => {
                    const corrected = (
                      selected.correctedLessonIds || []
                    ).includes(line.lessonId);
                    return (
                      <article
                        className={corrected ? "is-corrected" : ""}
                        key={line.lessonId || index}
                      >
                        <CalendarCheck2 size={18} />
                        <span>
                          <strong>{displayDate(line.date)}</strong>
                          <small>{line.description || "Keeletund"}</small>
                        </span>
                        <b>
                          {money(
                            line.amountCents ??
                              Math.round(Number(line.amount || 0) * 100),
                          )}
                        </b>
                        {canRegisterPayment && !corrected && line.lessonId ? (
                          <Button
                            variant="secondary"
                            onClick={() => {
                              setCreditLine({
                                ...line,
                                invoiceId: selected.id,
                              });
                              setSelected(null);
                              setCreditReason("");
                              setActionError("");
                            }}
                          >
                            <RotateCcw size={15} /> Krediteeri
                          </Button>
                        ) : corrected ? (
                          <Badge tone="neutral">Krediteeritud</Badge>
                        ) : null}
                      </article>
                    );
                  })}
                </div>
              </section>
            ) : null}
            {selectedCreditNotes.length ? (
              <section className="invoice-credit-notes">
                <div className="section-heading">
                  <div>
                    <span className="eyebrow">Parandused</span>
                    <h2>Kreeditarved</h2>
                  </div>
                  <strong>{selectedCreditNotes.length}</strong>
                </div>
                <div>
                  {selectedCreditNotes.map((creditNote) => (
                    <article key={creditNote.id}>
                      <FileCheck2 size={18} />
                      <span>
                        <strong>{creditNote.num || "Kreeditarve"}</strong>
                        <small>
                          {displayDate(creditNote.date || creditNote.createdAt)}{" "}
                          · {creditNote.reason || "Parandus"}
                        </small>
                      </span>
                      <b>
                        -
                        {money(
                          Math.abs(
                            Number(creditNote.amountCents) ||
                              Math.round(Number(creditNote.amount || 0) * 100),
                          ),
                        )}
                      </b>
                      <Button
                        variant="secondary"
                        loading={documentBusy === creditNote.id}
                        disabled={Boolean(documentBusy)}
                        onClick={() => previewCreditNote(creditNote)}
                      >
                        <Eye size={15} /> Eelvaade
                      </Button>
                      <Button
                        variant="secondary"
                        loading={documentBusy === `send-${creditNote.id}`}
                        disabled={Boolean(documentBusy)}
                        onClick={() => sendCreditNote(creditNote)}
                      >
                        <Mail size={15} /> Saada
                      </Button>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}
            <section className="payment-history">
              <div className="section-heading">
                <div>
                  <span className="eyebrow">Maksed</span>
                  <h2>Laekumiste ajalugu</h2>
                </div>
                <strong>{money(invoicePaidCents(selected))}</strong>
              </div>
              {!canRegisterPayment ? (
                <p className="form-hint">
                  Makseajalugu on nähtav administraatorile.
                </p>
              ) : payments.loading ? (
                <LoadingState inline className="form-hint" label="Laen makseid…" />
              ) : payments.error ? (
                <p className="form-error">{payments.error}</p>
              ) : payments.items.length ? (
                <div className="payment-list">
                  {payments.items.map((payment) => (
                    <div
                      key={payment.id}
                      className={payment.status === "voided" ? "is-voided" : ""}
                    >
                      <CreditCard size={18} />
                      <div>
                        <strong>{money(invoiceAmountCents(payment))}</strong>
                        <span>
                          {displayDate(payment.paidAt)} ·{" "}
                          {methodLabel[payment.method] ||
                            payment.method ||
                            "Makse"}
                        </span>
                        {payment.reference ? (
                          <small>Viide: {payment.reference}</small>
                        ) : null}
                        {payment.documents?.length ? (
                          <div className="payment-documents">
                            {payment.documents.map((document) => (
                              <button
                                type="button"
                                key={document.id}
                                disabled={Boolean(documentBusy)}
                                onClick={() => previewPaymentDocument(document)}
                              >
                                <FileCheck2 size={14} />
                                {document.fileName}
                                {documentBusy === document.id ? "…" : ""}
                              </button>
                            ))}
                          </div>
                        ) : null}
                      </div>
                      <div className="payment-list__actions">
                        <Badge
                          tone={
                            payment.status === "voided" ? "danger" : "success"
                          }
                        >
                          {payment.status === "voided"
                            ? "Tühistatud"
                            : "Kinnitatud"}
                        </Badge>
                        {payment.status !== "voided" ? (
                          <>
                            <label
                              className={`button button--secondary${uploadBusy === payment.id ? " is-loading" : ""}`}
                            >
                              <FileUp size={14} />
                              {uploadBusy === payment.id
                                ? "Lisan…"
                                : "Lisa kinnitus"}
                              <input
                                className="sr-only"
                                type="file"
                                accept="application/pdf,image/jpeg,image/png,image/webp"
                                disabled={Boolean(uploadBusy)}
                                onChange={(event) => {
                                  const file = event.target.files?.[0];
                                  event.target.value = "";
                                  uploadPaymentDocument(payment, file);
                                }}
                              />
                            </label>
                            <Button
                              variant="secondary"
                              onClick={() => {
                                setVoidPaymentTarget({
                                  ...payment,
                                  invoiceNum:
                                    selected.num ||
                                    selected.number ||
                                    selected.invoiceNumber ||
                                    "",
                                });
                                setSelected(null);
                                setVoidReason("");
                                setActionError("");
                              }}
                            >
                              <Ban size={14} /> Tühista
                            </Button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="form-hint">
                  Sellele arvele ei ole veel makseid registreeritud.
                </p>
              )}
            </section>
          </div>
        ) : null}
        {selected && paymentMode ? (
          <form
            id="payment-form"
            className="payment-form"
            onSubmit={submitPayment}
          >
            <div className="payment-context">
              <span>
                Arve {selected.num || selected.number || selected.invoiceNumber}
              </span>
              <strong>Jääk {money(selectedBalance)}</strong>
            </div>
            {actionError ? (
              <div className="action-error" role="alert">
                {actionError}
                <button
                  type="button"
                  aria-label="Sulge viga"
                  onClick={() => setActionError("")}
                >
                  ×
                </button>
              </div>
            ) : null}
            <div className="form-grid">
              <Input
                id="payment-amount"
                label="Laekunud summa (€)"
                inputMode="decimal"
                value={form.amount}
                error={errors.amount}
                onChange={(event) => {
                  setOverpaymentQuestion("");
                  setForm({ ...form, amount: event.target.value });
                }}
                required
              />
              <PaymentDateField
                id="payment-date"
                invoice={selected}
                payments={payments.items}
                value={form.paidAt}
                method={form.method}
                error={errors.paidAt}
                onChange={(paidAt) => setForm({ ...form, paidAt })}
              />
              <Select
                id="payment-method"
                label="Makseviis"
                value={form.method}
                onChange={(event) =>
                  setForm({ ...form, method: event.target.value })
                }
              >
                <option value="bank">Pangaülekanne</option>
                <option value="cash">Sularaha</option>
                <option value="card">Kaardimakse</option>
                <option value="other">Muu</option>
              </Select>
              <Input
                id="payment-reference"
                label="Viide"
                value={form.reference}
                onChange={(event) =>
                  setForm({ ...form, reference: event.target.value })
                }
              />
              <label className="field form-grid__wide">
                <span className="field__label">Märkus</span>
                <textarea
                  rows="3"
                  value={form.note}
                  onChange={(event) =>
                    setForm({ ...form, note: event.target.value })
                  }
                  placeholder="Valikuline sisemine märkus"
                />
              </label>
            </div>
            {Number(String(form.amount || "").replace(",", ".")) >
            selectedBalance / 100 ? (
              <p className="payment-warning">
                Sisestatud summa ületab arve jääki. Salvestamisel küsitakse,
                kas registreerida ülemakse maksja ettemaksuna.
              </p>
            ) : null}
            <OverpaymentQuestion
              message={overpaymentQuestion}
              busy={saving}
              onConfirm={() => submitPayment(null, { allowOverpayment: true })}
              onCancel={() => setOverpaymentQuestion("")}
            />
            <p className="payment-confirmation">
              Kinnitamisel luuakse muutmatu maksekirje ja finantsauditi kanne.
              Kontrolli summat enne salvestamist.
            </p>
          </form>
        ) : null}
      </Modal>
      <Modal
        open={Boolean(creditLine)}
        title="Krediteeri tunnirida"
        onClose={() => !saving && setCreditLine(null)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={saving}
              onClick={() => setCreditLine(null)}
            >
              Loobu
            </Button>
            <Button
              variant="danger"
              type="submit"
              form="credit-line-form"
              loading={saving}
            >
              Kinnita krediteerimine
            </Button>
          </>
        }
      >
        {creditLine ? (
          <form
            id="credit-line-form"
            className="form-grid"
            onSubmit={submitCredit}
          >
            {actionError ? (
              <p className="form-error form-grid__wide" role="alert">
                {actionError}
              </p>
            ) : null}
            <div className="invoice-builder-summary form-grid__wide">
              <span>
                {displayDate(creditLine.date)} ·{" "}
                {creditLine.description || "Keeletund"}
              </span>
              <strong>
                {money(
                  creditLine.amountCents ??
                    Math.round(Number(creditLine.amount || 0) * 100),
                )}
              </strong>
            </div>
            <label className="textarea-field form-grid__wide">
              <span>Põhjus *</span>
              <textarea
                rows="4"
                value={creditReason}
                onChange={(event) => setCreditReason(event.target.value)}
                placeholder="Miks see tunnirida krediteeritakse?"
              />
            </label>
            <p className="payment-warning form-grid__wide">
              Kinnitamisel luuakse muutmatu kreeditarve ning arve summa ja jääk
              arvutatakse uuesti. Algset arvet ei kustutata.
            </p>
          </form>
        ) : null}
      </Modal>
      <Modal
        open={Boolean(voidPaymentTarget)}
        title="Tühista makse"
        onClose={() => !correctionSaving && setVoidPaymentTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={correctionSaving}
              onClick={() => setVoidPaymentTarget(null)}
            >
              Loobu
            </Button>
            <Button
              variant="danger"
              type="submit"
              form="void-payment-form"
              loading={correctionSaving}
            >
              Tühista makse
            </Button>
          </>
        }
      >
        {voidPaymentTarget ? (
          <form
            id="void-payment-form"
            className="form-grid"
            onSubmit={submitVoidPayment}
          >
            <div className="payment-context form-grid__wide">
              <span>
                Arve {voidPaymentTarget.invoiceNum || "—"} ·{" "}
                {displayDate(voidPaymentTarget.paidAt)}
              </span>
              <strong>{money(invoiceAmountCents(voidPaymentTarget))}</strong>
            </div>
            {actionError ? (
              <p className="form-error form-grid__wide" role="alert">
                {actionError}
              </p>
            ) : null}
            <label className="textarea-field form-grid__wide">
              <span>Tühistamise põhjus *</span>
              <textarea
                rows="4"
                value={voidReason}
                onChange={(event) => setVoidReason(event.target.value)}
                placeholder="Näiteks: makse sisestati kaks korda"
              />
            </label>
            <p className="payment-warning form-grid__wide">
              Makse jääb auditisse tühistatuna. Arve, pangatehingu ja avansi
              jäägid arvutatakse automaatselt uuesti.
            </p>
          </form>
        ) : null}
      </Modal>
      <Modal
        open={Boolean(overpaymentTarget)}
        title="Muuda ülemakse avansiks"
        onClose={() => !correctionSaving && setOverpaymentTarget(null)}
        footer={
          <>
            <Button
              variant="secondary"
              disabled={correctionSaving}
              onClick={() => setOverpaymentTarget(null)}
            >
              Loobu
            </Button>
            <Button
              type="submit"
              form="resolve-overpayment-form"
              loading={correctionSaving}
            >
              Kinnita avanss
            </Button>
          </>
        }
      >
        {overpaymentTarget ? (
          <form
            id="resolve-overpayment-form"
            className="form-grid"
            onSubmit={submitOverpayment}
          >
            <div className="payment-context form-grid__wide">
              <span>
                Arve {overpaymentTarget.num || overpaymentTarget.number || "—"}
              </span>
              <strong>{money(invoiceOverpaidCents(overpaymentTarget))}</strong>
            </div>
            {actionError ? (
              <p className="form-error form-grid__wide" role="alert">
                {actionError}
              </p>
            ) : null}
            <label className="textarea-field form-grid__wide">
              <span>Põhjus *</span>
              <textarea
                rows="4"
                value={overpaymentReason}
                onChange={(event) => setOverpaymentReason(event.target.value)}
                placeholder="Näiteks: kliendi soovil järgmise arve ettemaks"
              />
            </label>
            <p className="payment-confirmation form-grid__wide">
              Ülemakse eraldatakse arvest avansiks. Algne makse ja seos
              pangatehinguga jäävad auditis alles.
            </p>
          </form>
        ) : null}
      </Modal>
      <DocumentPreviewModal
        document={documentPreview}
        onClose={() => setDocumentPreview(null)}
      />
      {wholeCorrection ? (
        <InvoiceCorrectionDialog
          key={`${wholeCorrection.mode}-${wholeCorrection.invoice.id}`}
          invoice={wholeCorrection.invoice}
          mode={wholeCorrection.mode}
          busy={wholeCorrectionBusy}
          error={wholeCorrectionError}
          onClose={() => {
            if (!wholeCorrectionBusy) setWholeCorrection(null);
          }}
          onSubmit={submitWholeCorrection}
        />
      ) : null}
    </div>
  );
}
