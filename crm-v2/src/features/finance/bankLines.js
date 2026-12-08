// „Pank ise arvutab” (owner 2026-12-05): every line of an LHV account statement — in and out — for the owner alone.
// The firm's statement (scope 'firm') shows in „Firma kuu”, the owner's own account (scope 'personal') in „Minu raha”.
// Pure: parsing, the category of a line and the month's summary. The page loads and saves (ownerBankLines, owner only).
//
// A line's category is worked out on reading (so better rules apply to old lines too); only the owner's own choice
// („Kontrolli” → a category) is stored, and it teaches the next lines from the same counterparty.
import { accountKey, nameKeyOf, normalizeBankDate, parseBankAmount, parseDelimitedLine } from './bankReconciliation.js';

const headerKey = (value) => String(value || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();

// LHV „Konto väljavõte” CSV in Estonian, English and Russian
const COLUMNS = {
  date: ['kuupäev', 'date', 'дата'],
  amount: ['summa', 'amount', 'сумма'],
  direction: ['deebet/kreedit (d/c)', 'debit/credit (d/c)', 'дебет/кредит (d/c)'],
  counterparty: ['saaja/maksja nimi', 'sender/receiver name', "beneficiary's name", 'имя плательщика/получателя', 'имя получателя/плательщика'],
  account: ['saaja/maksja konto', 'sender/receiver account', "beneficiary's account", 'счёт плательщика/получателя', 'счет плательщика/получателя', 'счёт получателя/плательщика'],
  description: ['selgitus', 'description', 'details', 'пояснение'],
  reference: ['viitenumber', 'reference number', 'номер ссылки', 'ссылочный номер'],
  archiveId: ['arhiveerimistunnus', 'archiving code', 'признак архивирования', 'архивный признак'],
  currency: ['valuuta', 'currency', 'валюта'],
  ownAccount: ['kliendi konto', 'kliendi konto:', 'customer account', "client's account", 'счёт клиента', 'счёт клиента:', 'счет клиента'],
};

function separatorOf(line) {
  const count = (separator) => line.split(separator).length;
  return [';', '\t', ','].sort((a, b) => count(b) - count(a))[0];
}

// → { lines: [{date, amountCents (+ in / − out), counterparty, account, description, reference, archiveId}], ownAccount, errors }
export function parseStatementLines(text) {
  const rows = String(text || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim());
  if (rows.length < 2) return { lines: [], ownAccount: '', errors: ['Failis pole pangaridu.'] };
  const separator = separatorOf(rows[0]);
  const headers = parseDelimitedLine(rows[0], separator).map(headerKey);
  const at = Object.fromEntries(Object.entries(COLUMNS).map(([key, names]) => [key, headers.findIndex((header) => names.map(headerKey).includes(header))]));
  if (at.date < 0 || at.amount < 0) return { lines: [], ownAccount: '', errors: ['Väljavõttel peavad olema kuupäeva ja summa veerud (LHV CSV).'] };
  const lines = [];
  const errors = [];
  let ownAccount = '';
  rows.slice(1).forEach((row, index) => {
    const cells = parseDelimitedLine(row, separator);
    const cell = (key) => (at[key] >= 0 ? clean(cells[at[key]]) : '');
    const currency = cell('currency');
    if (currency && !/^eur$/i.test(currency)) return;
    const date = normalizeBankDate(cell('date'));
    const amount = parseBankAmount(cell('amount'));
    if (!date || amount === null) { errors.push(`Rida ${index + 2}: kuupäeva või summat ei õnnestunud lugeda.`); return; }
    // LHV writes outgoing sums with a minus; a file without the minus still says D
    const outgoing = amount < 0 || /^d/i.test(cell('direction'));
    const amountCents = Math.round(Math.abs(amount) * 100) * (outgoing ? -1 : 1);
    if (!amountCents) return;
    ownAccount = ownAccount || accountKey(cell('ownAccount'));
    lines.push({
      date,
      amountCents,
      counterparty: cell('counterparty').slice(0, 120),
      account: accountKey(cell('account')),
      description: cell('description').slice(0, 240),
      reference: cell('reference').slice(0, 40),
      archiveId: cell('archiveId').slice(0, 60),
    });
  });
  return { lines, ownAccount, errors };
}

// one stable id per line: LHV's archive code, else the line's own content (the n-th same line of a day keeps its n)
export function bankLineId(scope, line, repeat = 0) {
  if (line.archiveId) return `${scope}-${line.archiveId.replace(/[^A-Za-z0-9_-]/g, '')}`.slice(0, 120);
  const source = [line.date, line.amountCents, line.account, line.counterparty, line.description, repeat].join('|');
  let hash = 5381;
  for (let index = 0; index < source.length; index += 1) hash = ((hash * 33) ^ source.charCodeAt(index)) >>> 0;
  return `${scope}-${line.date}-${hash.toString(36)}`;
}

// the lines a new upload adds: those not saved yet (an upload of the same or an overlapping period adds nothing twice).
// A line typed in by hand from the bank app (owner 2026-12-05: phone screenshots, no archive id) stands for the
// statement line of the same day and amount: that statement line is not added a second time (each hand line once).
// A line typed in by hand (no archive code) stands for ONE statement line of the same day and amount, so the CSV
// does not add it a second time. Same day + amount alone is not enough when the statement has several such lines from
// different people (two students paying 24 € on one day): then the payer's name must match too. Unsure → the line is
// added (a visible duplicate is better than a lost payment).
const nameWords = (value) => new Set(nameKeyOf(value).split(' ').filter((word) => word.length >= 3 && word !== 'ou'));
const sameName = (a, b) => { const wa = nameWords(a); return [...nameWords(b)].some((word) => wa.has(word)); };

export function newBankLines(scope, parsed, savedIds, savedLines = []) {
  const seen = new Map();
  const dayKey = (line) => `${line.date}|${Math.round(Number(line.amountCents) || 0)}`;
  const manual = new Map();
  savedLines.filter((line) => !line.archiveId).forEach((line) => {
    manual.set(dayKey(line), [...(manual.get(dayKey(line)) || []), line]);
  });
  // a hand line already paired with a statement line saved earlier (the CSV came first, the screenshot was typed
  // later) is used up: it must not hide a second, real payment of the same day and amount in a later upload
  savedLines.filter((line) => line.archiveId).forEach((line) => {
    const hand = manual.get(dayKey(line));
    if (!hand?.length) return;
    const i = hand.findIndex((h) => sameName(h.counterparty, line.counterparty));
    hand.splice(i < 0 ? 0 : i, 1);
  });
  const lines = parsed.map((line) => {
    const key = [line.date, line.amountCents, line.account, line.counterparty, line.description].join('|');
    const repeat = seen.get(key) || 0;
    seen.set(key, repeat + 1);
    return { ...line, id: bankLineId(scope, line, repeat), scope, month: line.date.slice(0, 7) };
  }).filter((line) => !savedIds.has(line.id));
  const candidates = new Map();
  lines.filter((line) => line.archiveId).forEach((line) => candidates.set(dayKey(line), [...(candidates.get(dayKey(line)) || []), line]));
  const covered = new Set();
  candidates.forEach((group, key) => {
    const hand = [...(manual.get(key) || [])];
    if (!hand.length) return;
    // one payer on that day and amount (one line, or the same name on every line): day + amount is enough
    const onePayer = new Set(group.map((line) => nameKeyOf(line.counterparty))).size === 1;
    group.forEach((line) => {
      const i = onePayer ? 0 : hand.findIndex((h) => sameName(h.counterparty, line.counterparty));
      if (i < 0 || !hand.length) return;
      hand.splice(i, 1);
      covered.add(line);
    });
  });
  return lines.filter((line) => !covered.has(line));
}

export const FIRM_CATEGORIES = [
  { key: 'students', label: 'Õpilaste maksed', kind: 'in' },
  { key: 'ownerIn', label: 'Omanikult', kind: 'in' },
  { key: 'otherIn', label: 'Muu tulu', kind: 'in' },
  { key: 'salary', label: 'Palgad', kind: 'out' },
  { key: 'tax', label: 'Maksud', kind: 'out' },
  { key: 'rent', label: 'Üür ja kommunaal', kind: 'out' },
  { key: 'software', label: 'Tarkvara ja teenused', kind: 'out' },
  { key: 'goods', label: 'Ostud ja tarvikud', kind: 'out' },
  { key: 'ownerOut', label: 'Omanikule', kind: 'out' },
  { key: 'fees', label: 'Pangatasud', kind: 'out' },
  { key: 'otherOut', label: 'Muu kulu', kind: 'out' },
];

export const PERSONAL_CATEGORIES = [
  { key: 'students', label: 'Õpilastelt', kind: 'in' },
  { key: 'firm', label: 'Firmast', kind: 'in' },
  { key: 'otherIn', label: 'Muu tulu', kind: 'in' },
  { key: 'home', label: 'Kodu ja kommunaal', kind: 'out' },
  { key: 'food', label: 'Toit ja pood', kind: 'out' },
  { key: 'car', label: 'Auto ja sõit', kind: 'out' },
  { key: 'family', label: 'Pere', kind: 'out' },
  { key: 'savings', label: 'Säästud', kind: 'out' },
  { key: 'software', label: 'Tellimused', kind: 'out' },
  { key: 'tax', label: 'Maksud', kind: 'out' },
  { key: 'otherOut', label: 'Muu kulu', kind: 'out' },
];

export const categoriesOf = (scope) => (scope === 'personal' ? PERSONAL_CATEGORIES : FIRM_CATEGORIES);
const KEYS = new Set([...FIRM_CATEGORIES, ...PERSONAL_CATEGORIES].map((item) => item.key));
export const isBankCategory = (key) => KEYS.has(key);

const TAX = /maksu- ja tolliamet|maksu-\s*ja\s*tolliamet|emta\b|tax and customs/i;
const FEES = /teenustasu|kuutasu|service fee|комиссия|hooldustasu|^lhv\b|lhv pank/i;
const SALARY = /\bpalk|töötasu|tootasu|puhkusetasu|\bsalary|зарплат|tunnitasu/i;
const RENT = /üür|\buur\b|üüri|rent\b|residents|kommunaal|elekter|eesti energia|elering|elektrum|enefit|tallinna vesi|kinnisvara|korteriühistu|\bkü\b/i;
const SOFTWARE = /apple\.com|anthropic|openai|chatgpt|google|notion|miro|zoom|canva|vercel|github|adobe|microsoft|zone media|zone\.ee|telia|tele2|elisa|figma|dropbox|spotify|netflix|youtube|icloud|firebase|cloudflare/i;
const GOODS = /rahva raamat|apollo|euronics|k-rauta|bauhof|ikea|jysk|kontoritarbed|büroo|biroo|office|hea vesi|dpd|omniva|smartpost|itella/i;
const FOOD = /rimi|lidl|prisma|selver|maxima|coop|konsum|grossi|kohvik|cafe|restoran|mcdonald|hesburger|pood|bakery|pagar/i;
const CAR = /circle k|neste|alexela|olerex|terminal|citybee|bolt|uber|parkimine|europark|ühistransport|elron|peugeot|stellantis|autopesu|rehv/i;
const SAVINGS = /saving|säästu|sääst|kogumis|investeeri|pension/i;
const CARD = /^\(\.\.\d{4}\)/;

// the category of one line by the rules. who: { ownerKey, teacherKeys:Set, studentKeys:Set, payerAccounts:Set }
export function categoryOf(line, scope, who = {}) {
  const text = `${line.counterparty} ${line.description}`;
  const nameKey = nameKeyOf(line.counterparty);
  const isOwner = Boolean(who.ownerKey && nameKey && nameKey === who.ownerKey);
  if (line.amountCents > 0) {
    if (scope === 'firm' && isOwner) return 'ownerIn';
    if (scope === 'personal' && isOwner) return 'firm';
    if ((nameKey && who.studentKeys?.has(nameKey)) || (line.account && who.payerAccounts?.has(line.account))) return 'students';
    return '';
  }
  if (TAX.test(text)) return 'tax';
  if (FEES.test(text) && !CARD.test(line.description)) return 'fees';
  if (scope === 'firm') {
    if (isOwner) return 'ownerOut';
    if (SALARY.test(line.description) || (nameKey && who.teacherKeys?.has(nameKey))) return 'salary';
    if (RENT.test(text)) return 'rent';
    if (SOFTWARE.test(text)) return 'software';
    if (GOODS.test(text) || FOOD.test(text)) return 'goods';
    return '';
  }
  if (isOwner || SAVINGS.test(line.description)) return 'savings';
  if (RENT.test(text)) return 'home';
  if (SOFTWARE.test(text)) return 'software';
  if (CAR.test(text)) return 'car';
  if (FOOD.test(text)) return 'food';
  return '';
}

// what the owner taught: his own choices on earlier lines, by the counterparty's account, else by name
export function learnedCategories(lines) {
  const learned = new Map();
  [...lines].filter((line) => line.categoryBy === 'owner' && line.category).sort((a, b) => String(a.date).localeCompare(String(b.date))).forEach((line) => {
    // an account that both pays and is paid (the owner's own) is told apart by the sign: keep in/out apart
    const sign = line.amountCents > 0 ? 'in' : 'out';
    if (line.account) learned.set(`${sign}:${line.account}`, line.category);
    const key = nameKeyOf(line.counterparty);
    if (key) learned.set(`${sign}:n:${key}`, line.category);
  });
  return learned;
}

export function whoFrom({ ownerName = '', teachers = [], students = [], payerAccounts = [], lines = [] } = {}) {
  return {
    ownerKey: nameKeyOf(ownerName),
    teacherKeys: new Set(teachers.map((teacher) => nameKeyOf(teacher.name || teacher.displayName || '')).filter(Boolean)),
    studentKeys: new Set(students.flatMap((student) => [student.name, student.payerName, student.parentName]).map(nameKeyOf).filter(Boolean)),
    payerAccounts: new Set(payerAccounts.map(accountKey).filter(Boolean)),
    learnedLines: learnedCategories(lines),
  };
}

// the line with its category: the owner's choice first, then what he taught, then the rules ('' = „Kontrolli”)
export function categorized(line, scope, who = {}) {
  if (line.categoryBy === 'owner' && isBankCategory(line.category)) return { ...line, categoryKey: line.category, auto: false };
  const sign = line.amountCents > 0 ? 'in' : 'out';
  const learnedMap = who.learnedLines || new Map();
  const taught = learnedMap.get(`${sign}:${line.account}`) || learnedMap.get(`${sign}:n:${nameKeyOf(line.counterparty)}`);
  const key = taught || categoryOf(line, scope, who);
  return { ...line, categoryKey: key, auto: true };
}

// the month on the bank: in, out, by category, the lines to check, and the balance now
// balance: the owner types the balance once (internet bank, with its date); the lines after that date move it
export function bankMonth({ lines = [], scope = 'firm', month, who = {}, balanceCents = null, balanceDate = '' } = {}) {
  const all = lines.filter((line) => (line.scope || 'firm') === scope).map((line) => categorized(line, scope, who));
  const monthLines = all.filter((line) => line.date.slice(0, 7) === month).sort((a, b) => b.date.localeCompare(a.date) || a.amountCents - b.amountCents);
  const labels = new Map(categoriesOf(scope).map((item) => [item.key, item.label]));
  const groups = new Map();
  monthLines.forEach((line) => {
    if (!line.categoryKey) return;
    const group = groups.get(line.categoryKey) || { key: line.categoryKey, label: labels.get(line.categoryKey) || line.categoryKey, cents: 0, count: 0 };
    group.cents += line.amountCents;
    group.count += 1;
    groups.set(line.categoryKey, group);
  });
  const byCategory = [...groups.values()].sort((a, b) => Math.abs(b.cents) - Math.abs(a.cents));
  const inCents = monthLines.filter((line) => line.amountCents > 0).reduce((sum, line) => sum + line.amountCents, 0);
  const outCents = -monthLines.filter((line) => line.amountCents < 0).reduce((sum, line) => sum + line.amountCents, 0);
  const lastDate = all.reduce((last, line) => (line.date > last ? line.date : last), '');
  const hasBalance = Number.isFinite(balanceCents) && /^\d{4}-\d{2}-\d{2}$/.test(balanceDate || '');
  const balance = hasBalance
    ? { cents: balanceCents + all.filter((line) => line.date > balanceDate).reduce((sum, line) => sum + line.amountCents, 0), date: lastDate > balanceDate ? lastDate : balanceDate }
    : null;
  return {
    lines: monthLines,
    inCents,
    outCents,
    netCents: inCents - outCents,
    byCategory,
    toCheck: monthLines.filter((line) => !line.categoryKey),
    count: monthLines.length,
    total: all.length,
    lastDate,
    balance,
  };
}

// which account each card was loaded from (this browser): the firm's file in „Minu konto” or the other way round is
// stopped before anything is saved
const accountKeyOf = (scope) => `keelesepp.bankAccount.${scope}`;
const remembered = (scope) => { try { return globalThis.localStorage?.getItem(accountKeyOf(scope)) || ''; } catch { return ''; } };
export const rememberAccount = (scope, account) => { try { if (account) globalThis.localStorage?.setItem(accountKeyOf(scope), account); } catch { /* private mode */ } };
export function accountWarning(scope, account) {
  if (!account) return '';
  const other = scope === 'personal' ? 'firm' : 'personal';
  if (remembered(other) === account) return `See on ${other === 'firm' ? 'firma' : 'sinu isikliku'} konto väljavõte (${account}). Laadi see teise kaardile.`;
  const mine = remembered(scope);
  if (mine && mine !== account) return `Siia on varem laaditud konto ${mine}, see fail on kontolt ${account}.`;
  return '';
}
