import { Check, Lock, WalletCards } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Card, FieldHelp, Input, Select } from '../../components/ui/index.js';
import {
  BILLING_MODES, BILLING_MODE_HELP, LESSON_MINUTES, NO_SHOW_HELP, WEEKLY_LESSONS_HELP, cashSubjectsOfPlan, storedCashSubjects, validateRevenuePlan, validateSubjectBilling,
} from '../../services/firebase/revenuePlans.js';
import { cardMonthlyMode, subjectBilling } from '../finance/subjectBilling.js';
import {
  CUSTOM_RATE, DISCOUNT_HOURLY_RATES_CENTS, DISCOUNT_REASON_MAX, GENERAL_RATE, LEGACY_REASON_PLACEHOLDER, LIST_TERMS_LABELS, PRICE_TERMS,
  SAME_RATE, STANDARD_HOURLY_RATE_CENTS, billedSubjectPrice, centsText, hourlyCentsFromLesson, lessonCentsFromHourly, lessonPricesFromTerms, listTermsFor, parseRateCents, priceTermsOf,
  rateChoiceOf, rateLabel, validatePriceTerms,
} from '../finance/priceTerms.js';
import { planAt } from '../finance/priceList.js';
import PayerCoursesNote from './PayerCoursesNote.jsx';
import { mainSubject, subjectsOf } from './subjects.js';
import { groupPriceOf, groupSubjects } from './directionFormat.js';
import { FormatBadge } from './DirectionFormat.jsx';
import { displayDate } from '../finance/finance.js';

const money = (cents) => new Intl.NumberFormat('et-EE', { style: 'currency', currency: 'EUR' }).format(Number(cents || 0) / 100);
const today = () => new Date().toLocaleDateString('sv-SE');
const STANDARD_TEXT = rateLabel(STANDARD_HOURLY_RATE_CENTS);
const NO_CHOICE = { hourlyRate: '', customRate: '', stored: false };
const MODE_SHORT = { advance: 'Kuu ette', actual: 'Pärast toimunud tunde', current: 'Jooksev kuu', package: 'Tunnipakett' };
const modeLabel = (id) => BILLING_MODES.find((mode) => mode.id === id)?.label || id;
const weeklyText = (value) => String(value || '').replace('.', ',');
const NO_SHOW_TEXT = 'Ette teatamata puudumine on tasuline (erandi saab teha tunni juures)';
const CASH_HELP = 'Õpetaja nupp „Toimus” muutub nupuks „Toimus · makstud sularahas”: üks puudutus märgib tunni toimunuks ja raha õpetaja kätte. '
  + 'Summa on selle aine tunni hind tunni pikkuse järgi (õpetaja seda muuta ei saa; vale summa parandad Kassas). Tund tuleb kuuarvelt maha, tunnipaketist tundi ei võeta. Raha ei lähe raamatupidamisse.';
const OWNER_HELP = 'Omaniku enda õpilane, kes maksab talle otse (isiklikule kontole või sularahas). „Kuu arved” ei tee talle kooli arvet ja kuu võrdluses ei ole ta võlglane. Tunnid märgitakse nagu ikka.';
const GROUP_PRICE_HELP = 'Grupitund on kalendrigrupi tund. Grupid arveldatakse kuuarvega: grupitunnid tulevad tavalisele kuuarvele eraldi reale „<aine> · grupp” selle hinnaga. '
  + 'Kui grupi hinda pole, arveldatakse grupitunnid aine individuaalse hinnaga ja arvete juures näed hoiatust. Grupi hind on lihtsalt tunnitasu: soodustuse põhjust pole vaja ka alla 25 € / h. '
  + '„Grupitunde nädalas” läheb ainult tuluprognoosi (kaardi „Tunde nädalas” loeb individuaalseid tunde).';
const slug = (text) => String(text).toLocaleLowerCase('et').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-');

// the stored plan, or the old card field (before the price moved to the private plan) read as a 60-minute price
function pricedPlan(plan, student) {
  if (plan?.lessonPriceCents) return plan;
  const cardCents = Math.round((Number(String(student?.lessonPrice ?? '').replace(',', '.')) || 0) * 100);
  return cardCents > 0 ? { ...(plan || {}), lessonPriceCents: cardCents, lessonMinutes: plan?.lessonMinutes || 60 } : plan;
}


// a price that already starts later (the 2027 price list applied in December) is edited from its own start day: an
// earlier „Kehtib alates” would push it into the history and bring the old terms back
const startOf = (plan) => (/^\d{4}-\d{2}-\d{2}$/.test(String(plan?.validFrom || '')) && plan.validFrom > today() ? plan.validFrom : today());

function formOf(plan, student, priceList = null) {
  const priced = pricedPlan(plan, student);
  // the list the stored price was saved under (null = a price from before the price list)
  const savedList = listTermsFor({ priceList, validFrom: plan?.validFrom || today(), student });
  const terms = priceTermsOf(priced, savedList);
  const choice = (subject, more) => ({ ...more, ...(savedList ? { fixed: false, generalCents: savedList.rates[subject] || 0 } : {}) });
  const discount = terms.priceTerms === 'discount';
  const minutes = String(priced?.lessonMinutes || 60);
  const extra = subjectsOf(student || {}).filter((subject) => subject !== mainSubject(student || {}));
  // with further subjects the card's own subject may stay at the standard rate while another is discounted
  const allowGeneral = extra.length > 0;
  return {
    priceTerms: terms.priceTerms,
    legacy: terms.legacy,
    allowGeneral,
    // a fixed rate, or „Muu” prefilled with a stored rate that is none of them (kept to the cent until edited)
    ...(discount && priced?.lessonPriceCents ? rateChoiceOf(priced.lessonPriceCents, minutes, choice(mainSubject(student || {}), { allowGeneral })) : NO_CHOICE),
    discountReason: terms.discountReason,
    lessonMinutes: minutes,
    weeklyLessons: String(plan?.weeklyLessons || student?.weeklyLessons || 1).replace('.', ','),
    billingMode: plan?.billingMode || 'advance',
    chargeNoShow: plan ? plan.chargeNoShow !== false : true,
    validFrom: startOf(plan),
    // „Maksab sularahas” (owner 2026-11-11): the subjects paid in cash at the lesson (stored ["*"] = every subject)
    cashSubjects: cashSubjectsOfPlan(plan, subjectsOf(student || {})),
    paysOwnerDirectly: plan?.paysOwnerDirectly === true,
    // billing per subject (owner 2026-11-06): a further subject's own mode / weekly lessons / no-show rule; '' or null =
    // „Sama mis kaardil” (the card's value, which the main subject's tab edits)
    subjectBilling: Object.fromEntries(extra.map((subject) => {
      const billing = subjectBilling(plan, subject, mainSubject(student || {}));
      return [subject, {
        billingMode: billing.own.billingMode ? billing.billingMode : '',
        weeklyLessons: billing.own.weeklyLessons ? weeklyText(billing.weeklyLessons) : '',
        chargeNoShow: billing.own.chargeNoShow ? billing.chargeNoShow : null,
      }];
    })),
    // „Individuaalne / Grupp” (2026-11-18): the group price of a subject with a group direction (or a stored one), typed
    // as an hourly rate + lesson length; an untouched stored price keeps its cents exactly
    groupPrices: Object.fromEntries(groupSubjects(student || {}, plan).map((subject) => {
      const own = groupPriceOf(plan, subject);
      const key = Object.keys(plan?.groupPrices || {}).find((name) => name.toLocaleLowerCase('et') === subject.toLocaleLowerCase('et'));
      const weekly = weeklyText(key ? plan.groupPrices[key].weeklyLessons || '' : '');
      return [subject, own ? { rate: centsText(hourlyCentsFromLesson(own.lessonPriceCents, own.lessonMinutes)), lessonMinutes: String(own.lessonMinutes), storedCents: own.lessonPriceCents, weeklyLessons: weekly } : { rate: '', lessonMinutes: '60', storedCents: 0, weeklyLessons: weekly }];
    })),
    // further subjects of the card (owner 2026-10-20): the same choices plus „sama kui kaardil” and the standard rate
    subjects: Object.fromEntries(extra.map((subject) => {
      const own = priced?.subjectPrices?.[subject];
      const ownMinutes = own?.lessonMinutes || minutes;
      return [subject, {
        ...(discount && own?.lessonPriceCents ? rateChoiceOf(own.lessonPriceCents, ownMinutes, choice(subject, { allowGeneral: true })) : { ...NO_CHOICE, hourlyRate: SAME_RATE }),
        lessonMinutes: String(ownMinutes),
      }];
    })),
  };
}

// Finance v2 §1: the lesson price and billing settings of one student. Admin edits, finance role reads;
// teachers and parents never get this card (the price is stored only in studentRevenuePlans).
// Price terms (2026-10-29): „Üldtingimused” bills the standard hourly rate, „Soodustus” one of the fixed discount
// rates (20 / 15 / 12 €) or an own rate („Muu”), always with a reason; a stored price off these rates shows as „Muu”
// and stays as it is until the admin edits it.
// Hinnakiri 2027 (owner 2026-12-13): with `priceList` (finance/priceList.js) a price that starts on or after the list's
// first day is „Hinnakirjast” (the rate of the subject and level) or „Erihind põhjusega”; `payer` ({ cards, plans } of
// the same parent account) shows the multi-course discount. Without `priceList` the card works as before.
export default function BillingSettingsCard({ student, plan, canEdit, onSave, priceList = null, payer = null }) {
  const initial = useMemo(() => formOf(plan, student, priceList), [plan, student, priceList]);
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { setForm(initial); setErrors({}); }, [initial]);

  const subjects = subjectsOf(student || {});
  const main = mainSubject(student || {});
  const [activeSubject, setActiveSubject] = useState(main);
  const tabRefs = useRef({});
  const priced = pricedPlan(plan, student);
  // the list terms of the price being edited (it starts on the form's „Kehtib alates”); null = before the price list
  const listTerms = useMemo(() => listTermsFor({ priceList, validFrom: form.validFrom, student }), [priceList, form.validFrom, student]);
  const prices = lessonPricesFromTerms(form, initial, priced, listTerms, main);
  const general = form.priceTerms === 'general';
  const set = (patch) => { setForm((current) => ({ ...current, ...patch })); setMessage(''); };
  const setSubject = (subject, patch) => set({ subjects: { ...form.subjects, [subject]: { ...form.subjects[subject], ...patch } } });
  const setGroupPrice = (subject, patch) => set({ groupPrices: { ...form.groupPrices, [subject]: { ...form.groupPrices[subject], ...patch } } });
  // the group prices as the plan stores them: { subject: { lessonPrice, lessonMinutes, weeklyLessons } }
  // (revenuePlans validateGroupPrices); a plain hourly rate, no price terms or discount reason (owner 2026-11-18)
  const groupValues = () => {
    const errors = {};
    const values = {};
    Object.entries(form.groupPrices || {}).forEach(([subject, row]) => {
      const text = String(row.rate || '').trim();
      const weekly = String(row.weeklyLessons || '').trim();
      if (!text && !weekly) return;
      const was = initial.groupPrices?.[subject];
      const kept = was?.storedCents && text === was.rate && String(row.lessonMinutes) === String(was.lessonMinutes);
      const hourly = parseRateCents(text);
      if (text && !kept && (!hourly || hourly > 1000000)) { errors[`group:${subject}`] = 'Sisesta grupi tunnitasu eurodes, nt 12 või 12,50.'; return; }
      const cents = !text ? 0 : kept ? was.storedCents : lessonCentsFromHourly(hourly, row.lessonMinutes);
      values[subject] = { lessonPrice: cents ? String(cents / 100) : '', lessonMinutes: String(row.lessonMinutes || '60'), weeklyLessons: weekly };
    });
    return { errors, values };
  };
  const setBilling = (subject, patch) => set({ subjectBilling: { ...form.subjectBilling, [subject]: { ...form.subjectBilling[subject], ...patch } } });
  // the overrides the form holds now, as the plan will store them (empty fields = the card's value)
  const billingValues = Object.fromEntries(Object.entries(form.subjectBilling || {}).map(([subject, row]) => [subject, {
    ...(row.billingMode ? { billingMode: row.billingMode } : {}),
    ...(String(row.weeklyLessons || '').trim() ? { weeklyLessons: row.weeklyLessons } : {}),
    ...(typeof row.chargeNoShow === 'boolean' ? { chargeNoShow: row.chargeNoShow } : {}),
  }]).filter(([, row]) => Object.keys(row).length));
  // what the invoices will do with these settings (finance/subjectBilling.js, the same file the server uses)
  const draftPlan = { billingMode: form.billingMode, weeklyLessons: Number(String(form.weeklyLessons).replace(',', '.')) || 0, chargeNoShow: form.chargeNoShow, subjectBilling: validateSubjectBilling(billingValues).billing };
  const layout = cardMonthlyMode(draftPlan, subjects, main);
  const save = async (event) => {
    event.preventDefault();
    const terms = validatePriceTerms(form, initial, listTerms, main);
    // a rate error sits in a subject's tab: show the first such tab
    const billingCheck = validateSubjectBilling(billingValues);
    const billingErrors = Object.fromEntries(Object.entries(billingCheck.errors).map(([subject, text]) => [`billing:${subject}`, text]));
    const group = groupValues();
    const wrong = subjects.find((subject) => (subject === main ? terms.errors.hourlyRate : terms.errors[`subject:${subject}`] || billingErrors[`billing:${subject}`]) || group.errors[`group:${subject}`]);
    if (wrong) setActiveSubject(wrong);
    const values = {
      lessonPrice: String(prices.lessonPriceCents / 100),
      lessonMinutes: form.lessonMinutes,
      weeklyLessons: form.weeklyLessons,
      billingMode: form.billingMode,
      chargeNoShow: form.chargeNoShow,
      validFrom: form.validFrom,
      priceTerms: form.priceTerms,
      hourlyRateCents: prices.hourlyRateCents,
      discountReason: general ? '' : String(form.discountReason || '').trim(),
      // also when only an old entry is stored (e.g. for the main subject): the saved map is exactly what the tabs show
      // per-subject billing: sent when a subject has its own or had it (then the emptied map removes it); a card without
      // any keeps its plan without the field (bills exactly as before)
      ...(Object.keys(billingValues).length || Object.keys(plan?.subjectBilling || {}).length ? { subjectBilling: billingValues } : {}),
      // „Maksab sularahas”: sent when a subject pays in cash or did (the emptied list removes it)
      ...(form.cashSubjects.length || (plan?.cashSubjects || []).length ? { cashSubjects: storedCashSubjects(form.cashSubjects, subjects) } : {}),
      ...(form.paysOwnerDirectly || plan?.paysOwnerDirectly ? { paysOwnerDirectly: form.paysOwnerDirectly } : {}),
      // group prices: sent when the card has a group direction or had a group price (the emptied map removes it)
      ...(Object.keys(form.groupPrices || {}).length || Object.keys(plan?.groupPrices || {}).length ? { groupPrices: group.values } : {}),
      ...(Object.keys(form.subjects).length || Object.keys(plan?.subjectPrices || {}).length ? { subjectPrices: Object.fromEntries(Object.entries(prices.subjectPrices).map(([subject, own]) => [subject, { lessonPrice: String(own.lessonPriceCents / 100), lessonMinutes: String(own.lessonMinutes) }])) } : {}),
    };
    const check = terms.valid ? validateRevenuePlan(values) : { valid: false, errors: {} };
    const mixed = layout.mixedTiming ? { mixedTiming: '„Pärast toimunud tunde” ja „Kuu ette” / „Jooksev kuu” ei saa olla ühel kaardil koos: kuuarve on üks. Vali ainetele sama viis või ühele tunnipakett.' } : {};
    setErrors({ ...terms.errors, ...billingErrors, ...group.errors, ...mixed, ...(check.errors.weeklyLessons ? { weeklyLessons: check.errors.weeklyLessons } : {}) });
    if (check.errors.weeklyLessons && !wrong) setActiveSubject(main);
    if (!terms.valid || !check.valid || !billingCheck.valid || layout.mixedTiming || Object.keys(group.errors).length) return;
    setSaving(true);
    try { await onSave(values); setMessage('Arveldusseaded salvestatud.'); }
    catch (error) { setErrors({ form: error.message || 'Salvestamine ebaõnnestus.' }); }
    finally { setSaving(false); }
  };
  const history = [...(plan?.priceHistory || [])].reverse();
  // the saved plan under the list in force on its own start day (null = a price from before the list)
  const savedList = useMemo(() => listTermsFor({ priceList, validFrom: plan?.validFrom || today(), student }), [priceList, plan, student]);
  const savedTerms = plan?.lessonPriceCents ? priceTermsOf(plan, savedList) : null;
  // „hinnakirjast” subjects whose stored price is no longer the list's (the level changed since the price was saved)
  const offList = savedList && savedTerms?.priceTerms === 'general' ? subjects.map((subject) => {
    const billed = billedSubjectPrice(plan, subject, main);
    const stored = hourlyCentsFromLesson(billed.lessonPriceCents, billed.lessonMinutes);
    const listed = savedList.rates[subject] || 0;
    return listed && stored !== listed ? { subject, stored, listed, row: savedList.rows[subject] } : null;
  }).filter(Boolean) : [];
  // a plan that starts later: until then the invoices bill what it replaced (finance/priceList.js planAt)
  const before = plan?.validFrom > today() ? planAt(plan, today()) : null;
  const pending = before && before !== plan ? before : null;
  const priceLine = (cents, minutes) => `${money(cents)} / ${minutes} min`;
  const many = subjects.length > 1;
  const cardHourly = prices.hourlyRateCents ? rateLabel(prices.hourlyRateCents) : 'määramata';
  const listLabel = (subject) => (listTerms.rates[subject] ? `Hinnakirjast ${rateLabel(listTerms.rates[subject])}` : 'Hinnakirjast (hind puudub)');
  const rateChoices = (isMain, subject) => [
    ...(isMain ? [] : [{ id: SAME_RATE, label: `Kaardi hind (${main}) · ${cardHourly}` }]),
    ...(!isMain || form.allowGeneral ? [{ id: GENERAL_RATE, label: listTerms ? listLabel(subject) : `Üldtingimused ${STANDARD_TEXT}` }] : []),
    // owner 2026-12-13: the fixed discount rates end with the price list; a stored one stays visible until it is replaced
    ...DISCOUNT_HOURLY_RATES_CENTS.filter((cents) => !listTerms || (isMain ? form.hourlyRate : form.subjects[subject]?.hourlyRate) === String(cents)).map((cents) => ({ id: String(cents), label: listTerms ? `${rateLabel(cents)} (lõpeb)` : rateLabel(cents) })),
    { id: CUSTOM_RATE, label: 'Muu' },
  ];
  // one subject of the card, edited the same way for every subject: the main subject's fields are the card's own
  // (lessonPriceCents / lessonMinutes), a further subject's are its subjectPrices entry
  const cardPrice = { lessonPriceCents: prices.lessonPriceCents, lessonMinutes: Number(form.lessonMinutes) || 60 };
  const subjectTab = (subject) => {
    if (subject === main) return { row: form, was: initial, patch: set, isMain: true, error: errors.hourlyRate || errors.weeklyLessons || errors[`group:${subject}`], price: cardPrice, fallback: false };
    const own = prices.subjectPrices[subject];
    const row = form.subjects[subject] || {};
    // „Kaardi hind”: billed at the card's rate (left unwritten, or written at that rate by its own length)
    const same = !general && (row.hourlyRate ?? SAME_RATE) === SAME_RATE;
    return { row, was: initial.subjects[subject] || {}, patch: (patch) => setSubject(subject, patch), isMain: false, error: errors[`subject:${subject}`] || errors[`billing:${subject}`] || errors[`group:${subject}`], price: own || cardPrice, fallback: same || !own };
  };
  const shownSubject = subjects.includes(activeSubject) ? activeSubject : subjects[0];
  const focusTab = (index) => {
    const next = subjects[(index + subjects.length) % subjects.length];
    setActiveSubject(next);
    tabRefs.current[next]?.focus();
  };
  const staleMainPrice = plan?.subjectPrices?.[main]?.lessonPriceCents ? plan.subjectPrices[main] : null;
  const modeOf = (subject) => (subject === main ? form.billingMode : form.subjectBilling?.[subject]?.billingMode || form.billingMode);

  // Arveldus / Tunde nädalas / no-show of one subject (owner 2026-11-06): the main subject's tab edits the card's own
  // values; a further subject shows „Sama mis kaardil” until the admin gives it its own value
  const billingFields = (subject) => {
    if (subject === main) {
      return <div className="billing-settings__billing" data-billing-fields={subject}>
        {many ? <p className="billing-settings__billing-note">Põhiaine seaded on kaardi seaded: teised ained kasutavad neid, kui neile pole oma määratud.</p> : null}
        <Select label="Arveldus" help={BILLING_MODE_HELP} value={form.billingMode} disabled={!canEdit} onChange={(e) => set({ billingMode: e.target.value })}>
          {BILLING_MODES.map((mode) => <option key={mode.id} value={mode.id}>{mode.label}</option>)}
        </Select>
        <Input label="Tunde nädalas" help={WEEKLY_LESSONS_HELP} helpExample="2 või 1,5" inputMode="decimal" value={form.weeklyLessons} error={errors.weeklyLessons} disabled={!canEdit} onChange={(e) => set({ weeklyLessons: e.target.value })} />
        <div className="billing-settings__check"><label><input type="checkbox" checked={form.chargeNoShow} disabled={!canEdit} onChange={(e) => set({ chargeNoShow: e.target.checked })} /> {NO_SHOW_TEXT}</label><FieldHelp label="Ette teatamata puudumine" text={NO_SHOW_HELP} /></div>
      </div>;
    }
    const row = form.subjectBilling?.[subject] || {};
    const inherit = (label, value, onOwn) => <p className="billing-settings__inherited">
      <span>Sama mis kaardil: <strong>{value}</strong></span>
      {canEdit ? <Button type="button" variant="secondary" aria-label={`${label}: määra ainele ${subject} oma`} onClick={onOwn}>Määra sellele ainele</Button> : null}
    </p>;
    const back = (label, field, empty) => (canEdit ? <Button type="button" variant="secondary" className="billing-settings__back" aria-label={`${label}: sama mis kaardil`} onClick={() => setBilling(subject, { [field]: empty })}>Sama mis kaardil</Button> : null);
    const fieldLabel = (label, help, id) => <span className="field__label billing-settings__field-label" id={id}>{label} <FieldHelp label={label} text={help} /></span>;
    const id = slug(subject);
    return <div className="billing-settings__billing" data-billing-fields={subject}>
      <div className="billing-settings__own" role="group" aria-labelledby={`billing-mode-${id}`} data-billing-own="billingMode">
        {row.billingMode ? <>
          <Select label="Arveldus" help={BILLING_MODE_HELP} value={row.billingMode} disabled={!canEdit} onChange={(e) => setBilling(subject, { billingMode: e.target.value })}>
            {BILLING_MODES.map((mode) => <option key={mode.id} value={mode.id}>{mode.label}</option>)}
          </Select>
          {back('Arveldus', 'billingMode', '')}
        </> : <>{fieldLabel('Arveldus', BILLING_MODE_HELP, `billing-mode-${id}`)}{inherit('Arveldus', modeLabel(form.billingMode), () => setBilling(subject, { billingMode: form.billingMode }))}</>}
      </div>
      <div className="billing-settings__own" role="group" aria-labelledby={`billing-weekly-${id}`} data-billing-own="weeklyLessons">
        {row.weeklyLessons !== '' && row.weeklyLessons !== undefined ? <>
          <Input label="Tunde nädalas" help={WEEKLY_LESSONS_HELP} helpExample="2 või 1,5" inputMode="decimal" value={row.weeklyLessons} disabled={!canEdit} onChange={(e) => setBilling(subject, { weeklyLessons: e.target.value })} />
          {back('Tunde nädalas', 'weeklyLessons', '')}
        </> : <>{fieldLabel('Tunde nädalas', WEEKLY_LESSONS_HELP, `billing-weekly-${id}`)}{inherit('Tunde nädalas', `kaardi arvu sees (${form.weeklyLessons} nädalas)`, () => setBilling(subject, { weeklyLessons: form.weeklyLessons || '1' }))}</>}
      </div>
      <div className="billing-settings__own" role="group" aria-labelledby={`billing-noshow-${id}`} data-billing-own="chargeNoShow">
        {typeof row.chargeNoShow === 'boolean' ? <>
          <div className="billing-settings__check"><label><input type="checkbox" checked={row.chargeNoShow} disabled={!canEdit} onChange={(e) => setBilling(subject, { chargeNoShow: e.target.checked })} /> {NO_SHOW_TEXT}</label><FieldHelp label="Ette teatamata puudumine" text={NO_SHOW_HELP} /></div>
          {back('Ette teatamata puudumine', 'chargeNoShow', null)}
        </> : <>{fieldLabel('Ette teatamata puudumine', NO_SHOW_HELP, `billing-noshow-${id}`)}{inherit('Ette teatamata puudumine', form.chargeNoShow ? 'tasuline' : 'tasuta', () => setBilling(subject, { chargeNoShow: form.chargeNoShow }))}</>}
      </div>
      {modeOf(subject) === 'package' ? <p className="billing-settings__billing-note" role="note">{subject}: kuuarvet ei tehta — tunnid võetakse selle aine tunnipaketist (Finantsid → Tunnipakett).</p> : null}
    </div>;
  };

  // „Grupp” of this subject (2026-11-18): its own price per lesson; the individual price above is the fallback
  const groupSection = (subject, tab) => {
    const row = form.groupPrices?.[subject];
    if (!row) return null;
    const id = `group-rate-${slug(subject)}`;
    const hourly = parseRateCents(row.rate);
    const was = initial.groupPrices?.[subject];
    const kept = was?.storedCents && String(row.rate).trim() === was.rate && String(row.lessonMinutes) === String(was.lessonMinutes);
    const cents = kept ? was.storedCents : lessonCentsFromHourly(hourly, row.lessonMinutes);
    return <div className="billing-settings__group" data-billing-group={subject}>
      <p className="billing-settings__group-title"><FormatBadge format="group" /> {subject} · grupp <FieldHelp label="Grupi hind" text={GROUP_PRICE_HELP} /></p>
      <Input id={id} label="Grupi tunnitasu (€ / h)" inputMode="decimal" placeholder="nt 12" value={row.rate} error={errors[`group:${subject}`]} disabled={!canEdit} onChange={(e) => setGroupPrice(subject, { rate: e.target.value })} />
      <Select label="Grupitunni pikkus" value={String(row.lessonMinutes || '60')} disabled={!canEdit} onChange={(e) => setGroupPrice(subject, { lessonMinutes: e.target.value })}>
        {LESSON_MINUTES.map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
      </Select>
      <Input label="Grupitunde nädalas (prognoos)" inputMode="decimal" placeholder="nt 2" value={row.weeklyLessons || ''} disabled={!canEdit} onChange={(e) => setGroupPrice(subject, { weeklyLessons: e.target.value })} />
      <p className="billing-settings__billing-note billing-settings__group-note" role="note">Grupp arveldatakse kuuarvega: grupitunnid tulevad tavalisele kuuarvele reale „{subject} · grupp”.</p>
      <p className="billing-settings__lesson-price" data-billing-group-price={subject}>
        {String(row.rate || '').trim() && cents
          ? <>Grupitunni hind: <strong>{priceLine(cents, Number(row.lessonMinutes) || 60)}</strong></>
          : <strong className="billing-settings__missing">Grupi hind määramata — grupitunnid arveldatakse individuaalse hinnaga{tab.price.lessonPriceCents ? ` (${priceLine(tab.price.lessonPriceCents, tab.price.lessonMinutes)})` : ''}</strong>}
      </p>
    </div>;
  };

  const tabPanel = (subject) => {
    const tab = subjectTab(subject);
    const choice = tab.row.hourlyRate ?? SAME_RATE;
    const custom = !general && choice === CUSTOM_RATE;
    const lesson = tab.price.lessonPriceCents;
    return <div className="billing-settings__panel" role="tabpanel" id={`billing-panel-${slug(subject)}`} aria-labelledby={`billing-tab-${slug(subject)}`} data-billing-subject={subject}>
      {general && listTerms ? (
        listTerms.rates[subject]
          ? <p className="billing-settings__auto" role="note" data-billing-list={subject}>Tunni hind tuleb hinnakirjast ({listTerms.rows[subject]} · {rateLabel(listTerms.rates[subject])}): <strong>{priceLine(lesson, tab.price.lessonMinutes)}</strong>.</p>
          : <p className="billing-settings__auto billing-settings__offlist" role="alert" data-billing-list={subject}>{tab.error || (listTerms.issues[subject] === 'subject' ? 'Seda ainet hinnakirjas ei ole — vali „Erihind põhjusega”.' : 'Hinnakirjas pole hinda: õpilasel puudub tase. Lisa tase (Õppesuunad) või vali „Erihind põhjusega”.')}</p>
      ) : general ? (
        <p className="billing-settings__auto" role="note">Tunni hind arvutatakse üldtariifist {STANDARD_TEXT}: <strong>{priceLine(lesson, tab.price.lessonMinutes)}</strong>.</p>
      ) : <fieldset className="billing-settings__switch" disabled={!canEdit}>
        <legend>Tunnitasu</legend>
        <div role="radiogroup" aria-label="Tunnitasu">
          {rateChoices(tab.isMain, subject).map((item) => <label key={item.id || 'same'} className={choice === item.id ? 'is-active' : ''}>
            <input type="radio" name={`hourlyRate-${slug(subject)}`} value={item.id} checked={choice === item.id} onChange={() => tab.patch({ hourlyRate: item.id })} />
            {item.label}
          </label>)}
        </div>
        {custom ? null : tab.error ? <span className="field__error" role="alert">{tab.error}</span> : null}
      </fieldset>}
      {custom ? <Input label={listTerms ? 'Erihind (€ / h)' : 'Oma tunnitasu (€ / h)'} inputMode="decimal" placeholder={tab.was.customRate || 'nt 18,50'} value={tab.row.customRate || ''} error={tab.error} disabled={!canEdit} onChange={(e) => tab.patch({ customRate: e.target.value })} /> : null}
      <Select label="Tunni pikkus" value={String(tab.row.lessonMinutes || '60')} disabled={!canEdit} onChange={(e) => tab.patch({ lessonMinutes: e.target.value })}>
        {LESSON_MINUTES.map((minutes) => <option key={minutes} value={minutes}>{minutes} min</option>)}
      </Select>
      {general ? null : <p className="billing-settings__lesson-price" data-billing-price={subject}>
        {!lesson ? <strong className="billing-settings__missing">Hind määramata</strong>
          : tab.fallback ? <>Oma hinda pole — arvel kehtib kaardi hind: <strong>{rateLabel(hourlyCentsFromLesson(lesson, tab.price.lessonMinutes))}</strong> · tund {priceLine(lesson, tab.price.lessonMinutes)}</>
          : <>Tunni hind: <strong>{priceLine(lesson, tab.price.lessonMinutes)}</strong> · tunnitasu {rateLabel(hourlyCentsFromLesson(lesson, tab.price.lessonMinutes))}</>}
        {tab.fallback && canEdit ? <> <Button type="button" variant="secondary" onClick={() => tab.patch({ hourlyRate: CUSTOM_RATE, customRate: '' })}>Määra oma hind</Button></> : null}
      </p>}
      {groupSection(subject, tab)}
      {tab.isMain && staleMainPrice ? <p className="billing-settings__changed" role="note">Selle aine jaoks on salvestatud ka vana eraldi hind {priceLine(staleMainPrice.lessonPriceCents, staleMainPrice.lessonMinutes || 60)}: kuuarve võtab ülal oleva hinna, tunnipakett vana. „Salvesta” jätab alles ainult ülal oleva hinna.</p> : null}
      {billingFields(subject)}
      <div className="billing-settings__check" data-billing-cash={subject}>
        <label><input type="checkbox" checked={form.cashSubjects.includes(subject)} disabled={!canEdit}
          onChange={(e) => set({ cashSubjects: e.target.checked ? [...form.cashSubjects, subject] : form.cashSubjects.filter((name) => name !== subject) })} /> Maksab sularahas{many ? ` (${subject})` : ''}</label>
        <FieldHelp label="Maksab sularahas" text={CASH_HELP} />
      </div>
    </div>;
  };

  return (
    <Card className="profile-wide billing-settings">
      <div className="section-heading">
        <div><span className="eyebrow"><Lock size={13} /> Näevad ainult administraator ja raamatupidaja</span><h2>Arveldus</h2></div>
        {plan?.lessonPriceCents ? <div className="billing-settings__summary">
          {many ? <ul className="billing-settings__saved">{subjects.map((subject) => {
            const billed = billedSubjectPrice(plan, subject, main);
            return <li key={subject}>{subject}: <strong>{priceLine(billed.lessonPriceCents, billed.lessonMinutes)}</strong>{billed.fallback ? ' (kaardi hind)' : ''}</li>;
          })}</ul> : <strong className="billing-settings__price">{priceLine(plan.lessonPriceCents, plan.lessonMinutes || 60)}</strong>}
          {groupSubjects(student || {}, plan).length ? <ul className="billing-settings__saved" aria-label="Grupi hinnad">{groupSubjects(student || {}, plan).map((subject) => {
            const own = groupPriceOf(plan, subject);
            return <li key={subject}>{subject} · grupp: {own ? <strong>{priceLine(own.lessonPriceCents, own.lessonMinutes)}</strong> : <span className="billing-settings__missing">grupi hind puudub</span>}</li>;
          })}</ul> : null}
          <span className={`billing-settings__terms billing-settings__terms--${savedTerms.priceTerms}${savedList ? ' billing-settings__terms--list' : ''}`}>{savedList ? (savedTerms.priceTerms === 'general' ? 'hinnakirjast' : 'Erihind') : savedTerms.priceTerms === 'general' ? `Üldtingimused · ${STANDARD_TEXT}` : 'Soodustus'}</span>
        </div> : <span className="billing-settings__missing">Hind määramata</span>}
      </div>
      {pending ? <p className="billing-settings__pending" role="note" data-billing-pending>Uus hind kehtib alates <strong>{displayDate(plan.validFrom)}</strong>. Kuni selle päevani arveldatakse varasema hinnaga: {priceLine(pending.lessonPriceCents, pending.lessonMinutes || 60)}.</p> : null}
      {offList.length ? <p className="billing-settings__offlist" role="alert" data-billing-offlist>{offList.map((item) => `${item.subject}: tase on nüüd ${item.row} — hinnakirjas ${rateLabel(item.listed)}, kaardil ${rateLabel(item.stored)}`).join('; ')}. {canEdit ? 'Vajuta „Salvesta”, et hind uueneks alates valitud päevast.' : 'Administraator uuendab hinna.'}</p> : null}
      {priceList && payer ? <PayerCoursesNote student={student} plan={plan} payer={payer} priceList={priceList} /> : null}
      <form className="billing-settings__form" onSubmit={save}>
        <fieldset className="billing-settings__switch" disabled={!canEdit}>
          <legend>Hinnatingimused</legend>
          <div role="radiogroup" aria-label="Hinnatingimused">
            {PRICE_TERMS.map((item) => <label key={item.id} className={form.priceTerms === item.id ? 'is-active' : ''}>
              <input type="radio" name="priceTerms" value={item.id} checked={form.priceTerms === item.id} onChange={() => set({ priceTerms: item.id })} />
              {listTerms ? LIST_TERMS_LABELS[item.id] : item.id === 'general' ? `${item.label} · ${STANDARD_TEXT}` : item.label}
            </label>)}
          </div>
        </fieldset>
        {general ? null : <div className="field billing-settings__reason">
          <label className="field__label" htmlFor="billing-discount-reason">{listTerms ? 'Erihinna põhjus' : 'Soodustuse põhjus'}</label>
          <textarea id="billing-discount-reason" rows={2} className={errors.discountReason ? 'is-invalid' : ''} maxLength={DISCOUNT_REASON_MAX} value={form.discountReason} disabled={!canEdit}
            placeholder={form.legacy && !form.discountReason ? LEGACY_REASON_PLACEHOLDER : listTerms ? 'nt kooli kulul, töötaja laps' : 'nt mitu kursust, mitu last peres'}
            aria-invalid={errors.discountReason ? 'true' : undefined} onChange={(e) => set({ discountReason: e.target.value })} />
          <small>{String(form.discountReason || '').length} / {DISCOUNT_REASON_MAX}</small>
          {errors.discountReason ? <span className="field__error" role="alert">{errors.discountReason}</span> : null}
        </div>}
        {/* one tab per subject of the card (#bug 2026-11-06, Oleksiy): every subject edits its own rate and length */}
        <div className="billing-settings__tabs" role="tablist" aria-label="Ained">
          {subjects.map((subject, index) => {
            const tab = subjectTab(subject);
            const selected = subject === shownSubject;
            return <button key={subject} type="button" role="tab" id={`billing-tab-${slug(subject)}`} aria-controls={`billing-panel-${slug(subject)}`} aria-selected={selected} tabIndex={selected ? 0 : -1}
              ref={(node) => { tabRefs.current[subject] = node; }} className={`billing-settings__tab${selected ? ' is-active' : ''}`}
              onClick={() => setActiveSubject(subject)}
              onKeyDown={(event) => { if (event.key === 'ArrowRight') { event.preventDefault(); focusTab(index + 1); } if (event.key === 'ArrowLeft') { event.preventDefault(); focusTab(index - 1); } }}>
              <span>{subject}</span>
              <small>{tab.price.lessonPriceCents ? priceLine(tab.price.lessonPriceCents, tab.price.lessonMinutes) : 'Hind määramata'}{many ? ` · ${MODE_SHORT[modeOf(subject)] || ''}` : ''}</small>
              {tab.error ? <span className="billing-settings__tab-alert" title={tab.error}>!</span> : null}
            </button>;
          })}
        </div>
        {tabPanel(shownSubject)}
        {errors.mixedTiming ? <p className="action-error billing-settings__mixed" role="alert">{errors.mixedTiming}</p> : null}
        {many ? <p className="billing-settings__shared-title">Ühine kõigile ainetele</p> : null}
        <div className="billing-settings__check" data-billing-owner>
          <label><input type="checkbox" checked={form.paysOwnerDirectly} disabled={!canEdit} onChange={(e) => set({ paysOwnerDirectly: e.target.checked })} /> Maksab otse omanikule (kooli arvet ei tehta)</label>
          <FieldHelp label="Maksab otse omanikule" text={OWNER_HELP} />
        </div>
        <Input label="Kehtib alates" type="date" help="Päev, millest uus hind või tunni pikkus kehtib. Varasemad tunnid jäävad vana hinnaga (Varasemad hinnad)." value={form.validFrom} disabled={!canEdit} onChange={(e) => set({ validFrom: e.target.value })} />
        {listTerms && !general ? <p className="billing-settings__changed" role="note">Erihinnaga kaardile mitme kursuse soodustus ei lisandu (kursus loeb siiski maksja kursuste hulka).</p> : null}
        {priceList && !listTerms ? <p className="billing-settings__changed" role="note" data-billing-oldterms>Hinnakiri kehtib alates {displayDate(priceList.validFrom)}: selle päevaga algav hind tuleb hinnakirjast, soodushinnad {DISCOUNT_HOURLY_RATES_CENTS.map((cents) => centsText(cents)).join(' / ')} € / h lõpevad päev varem.</p> : null}
        {plan?.priceTermsChangedAt ? <p className="billing-settings__changed">Hinnatingimused muudetud {displayDate(String(plan.priceTermsChangedAt).slice(0, 10))}{plan.priceTermsChangedBy ? ` · ${plan.priceTermsChangedBy}` : ''}</p> : null}
        {errors.form ? <p className="action-error" role="alert">{errors.form}</p> : null}
        {canEdit ? <div className="billing-settings__actions">{message ? <span role="status"><Check size={16} /> {message}</span> : null}<Button type="submit" loading={saving}><WalletCards size={17} /> Salvesta</Button></div> : null}
      </form>
      {history.length ? (
        <details className="billing-settings__history"><summary>Varasemad hinnad ({history.length})</summary>
          <ul>{history.map((item, index) => <li key={index}>{money(item.lessonPriceCents)} / {item.lessonMinutes || 60} min · {item.validFrom || 'algusest'} – {item.validTo}{item.priceTerms === 'discount' ? ` · soodustus${item.discountReason ? `: ${item.discountReason}` : ''}` : item.priceTerms === 'general' ? ' · üldtingimused' : ''}</li>)}</ul>
        </details>
      ) : null}
    </Card>
  );
}
