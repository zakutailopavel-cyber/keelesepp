// KeeleSepp помощник — Telegram bot that turns forwarded chat pieces into CRM tasks („Ülesanded”).
// Runs on the owner's Mac (owner 2026-12-02): long polling (no server, no open port), a local model through Ollama
// (nothing leaves the computer except Telegram itself), tasks are written to Firestore with the service account —
// create-only, and only after the owner presses „Добавить”.
//
// Files next to this script: .env (TELEGRAM_BOT_TOKEN, PAIR_CODE), state.json (offset, paired users, pending drafts),
// bot.log. Start: ./run.sh (launchd keeps it running, see com.keelesepp.tasksbot.plist).

const fs = require('fs');
const path = require('path');
const https = require('https');
const http = require('http');

const DIR = __dirname;
const env = Object.fromEntries(fs.readFileSync(path.join(DIR, '.env'), 'utf8').split('\n').filter((l) => l.includes('=')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim()]));
const TOKEN = env.TELEGRAM_BOT_TOKEN;
const PAIR_CODE = env.PAIR_CODE || '';
const BOT_USERNAME = env.BOT_USERNAME || 'keelesepp_bot';
const MENTION = new RegExp(`@${BOT_USERNAME}`, 'gi');
const MODEL = process.env.BOT_MODEL || env.MODEL || 'gemma3:12b';
const GATHER_MS = Number(env.GATHER_MS) || 25000; // wait for more forwarded messages before parsing
const STATE_FILE = path.join(DIR, 'state.json');

const admin = require('firebase-admin');
admin.initializeApp();
const db = admin.firestore();

// CRM staff the tasks can go to (users collection, 2026-12-02). Telegram user → CRM user is set when pairing.
// people and names live in config.json (local only, never in the public repo; see config.example.json)
const CONFIG = JSON.parse(fs.readFileSync(path.join(DIR, 'config.json'), 'utf8'));
const STAFF = CONFIG.staff;
const OWNER = CONFIG.owner; // { first, gen, nick, fullName, teacherKey }
const ADMIN = CONFIG.admin; // { first, gen, fullName }
const DEFAULT_ASSIGNEE = STAFF[0];
const CATEGORIES = { general: 'общее', parent: 'родитель', payment: 'оплата', lesson: 'урок', technical: 'баг/техника' };
const PRIORITY = { high: 'срочно', normal: 'обычно', low: 'не срочно' };

// ---------- state ----------
function loadState() {
  try { return JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch { return { offset: 0, users: {}, drafts: {} }; }
}
let state = loadState();
const saveState = () => fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), { mode: 0o600 });
const log = (...a) => fs.appendFileSync(path.join(DIR, 'bot.log'), `${new Date().toISOString()} ${a.join(' ')}\n`);

// ---------- Telegram ----------
async function tg(method, body = {}) {
  try { return await tgOnce(method, body); } catch (e) {
    const wait = Number((String(e.message).match(/retry after (\d+)/) || [])[1]);
    if (wait && wait <= 60) { await new Promise((r) => setTimeout(r, (wait + 1) * 1000)); return tgOnce(method, body); }
    throw e;
  }
}
function tgOnce(method, body = {}) {
  const data = JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = https.request({ hostname: 'api.telegram.org', path: `/bot${TOKEN}/${method}`, method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, timeout: 70000 }, (res) => {
      let out = ''; res.on('data', (c) => { out += c; }); res.on('end', () => {
        try { const j = JSON.parse(out); j.ok ? resolve(j.result) : reject(new Error(`${method}: ${j.description}`)); } catch (e) { reject(e); }
      });
    });
    req.on('timeout', () => req.destroy(new Error('timeout'))); req.on('error', reject); req.end(data);
  });
}
function download(filePath) {
  return new Promise((resolve, reject) => {
    https.get(`https://api.telegram.org/file/bot${TOKEN}/${filePath}`, (res) => { const chunks = []; res.on('data', (c) => chunks.push(c)); res.on('end', () => resolve(Buffer.concat(chunks))); }).on('error', reject);
  });
}
const send = (chat_id, text, extra = {}) => tg('sendMessage', { chat_id, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ---------- model ----------
// models without structured output in this Ollama (gemma4, qwen3.5): ask for JSON in words and cut it out of the text
async function ollama(body) {
  const res = await ollamaRaw(body);
  if (body.format && /structured output/i.test(res.error || '')) {
    const { format, ...rest } = body;
    const messages = rest.messages.map((m, i) => (i === 0 && m.role === 'system' ? { ...m, content: `${m.content}\n\nОтветь ТОЛЬКО одним JSON-объектом без пояснений и без \`\`\`, строго по схеме:\n${JSON.stringify(format)}` } : m));
    return ollamaRaw({ ...rest, messages });
  }
  if (res.error) throw new Error(`model: ${res.error}`);
  return res;
}
function parseJson(text = '') {
  const t = String(text).replace(/```(json)?/g, '');
  try { return JSON.parse(t); } catch {}
  const a = t.indexOf('{'); const b = t.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch {} }
  return null;
}
function ollamaRaw(body) {
  const data = JSON.stringify(body);
  return new Promise((resolve, reject) => {
    const req = http.request({ hostname: '127.0.0.1', port: 11434, path: '/api/chat', method: 'POST', headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) }, timeout: 300000 }, (res) => {
      let out = ''; res.on('data', (c) => { out += c; }); res.on('end', () => { try { resolve(JSON.parse(out)); } catch (e) { reject(e); } });
    });
    req.on('timeout', () => req.destroy(new Error('model timeout'))); req.on('error', reject); req.end(data);
  });
}
const tallinnToday = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn' }).format(new Date());
const weekday = () => new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Tallinn', weekday: 'long' }).format(new Date());

const SCHEMA = {
  type: 'object',
  properties: {
    tasks: { type: 'array', items: { type: 'object', properties: {
      title: { type: 'string' }, assignee: { type: 'string' }, dueDate: { type: 'string' },
      priority: { type: 'string', enum: ['high', 'normal', 'low'] }, category: { type: 'string', enum: Object.keys(CATEGORIES) },
      quote: { type: 'string' }, details: { type: 'string' },
    }, required: ['title', 'assignee', 'dueDate', 'priority', 'category', 'quote', 'details'] } },
  },
  required: ['tasks'],
};

// „мозг” (owner 2026-12-02): what the team kept and what it threw away teaches the next parse
function remember(kind, task) {
  state.feedback = state.feedback || { pos: [], neg: [] };
  const list = state.feedback[kind];
  list.push({ title: task.title, assignedTo: task.assignedTo, category: task.category, quote: task.quote || '' });
  if (list.length > 40) list.splice(0, list.length - 40);
  saveState();
}
function feedbackExamples() {
  const fb = state.feedback || { pos: [], neg: [] };
  const line = (t) => `- «${t.title}» (${t.assignedTo}, ${t.category})${t.quote ? ` ← «${t.quote.slice(0, 90)}»` : ''}`;
  const pos = fb.pos.slice(-8).map(line).join('\n');
  const neg = fb.neg.slice(-8).map(line).join('\n');
  return `${pos ? `\nТакие задачи команда ПРИНЯЛА (делай похоже):\n${pos}` : ''}${neg ? `\nТакие задачи команда ОТКЛОНИЛА (не предлагай похожее):\n${neg}` : ''}`;
}

async function extractTasks(text, images = []) {
  const staff = STAFF.map((s) => `- ${s.name} (${s.role}; зовут также: ${s.aka.join(', ')})`).join('\n');
  const system = `Ты помощник директора языковой школы KeeleSepp (Таллинн). Из куска переписки или скриншота вытащи КОНКРЕТНЫЕ рабочие задачи: что нужно сделать, исправить, проверить, кому позвонить или написать, что оплатить.
Не делай задач из шуток, болтовни, эмоций, приветствий и уже сделанного («готово», «закрыл»). Если задач нет — верни пустой список.
Сегодня ${tallinnToday()} (${weekday()}). Сроки переводи в даты YYYY-MM-DD («сегодня», «завтра», «до пятницы», «до 5-го»). Нет срока — пустая строка.
Исполнитель — одно имя из списка сотрудников точно как написано (латиницей). Если не ясно — "${DEFAULT_ASSIGNEE.name}". «Я»/«мне» в сообщениях директора = ${DEFAULT_ASSIGNEE.name}; баги и ошибки сайта/CRM = ${DEFAULT_ASSIGNEE.name}.
Сотрудники:
${staff}
priority: high если «срочно», «горит», ошибка в деньгах или уроках; иначе normal.
category: technical — баги сайта/CRM; payment — счета, оплаты, деньги; parent — связаться с родителем; lesson — уроки, расписание, материалы; general — остальное.
title: по-русски, начинается с глагола, КОНКРЕТНО — что именно не так или что именно сделать, с деталями из переписки (цифры, где, у кого); до 120 символов. Плохо: «Исправить баг в туннипакетах». Хорошо: «Тунни-пакет: урок 120 мин списывает 2 урока вместо 1 — исправить».
Задачу ставь тому, кто должен её СДЕЛАТЬ: «я скину тебе» от ${OWNER.gen} → задача ${OWNER.gen}; «не забудь глянуть» от ${ADMIN.gen} ${OWNER.dat} → задача ${OWNER.gen}.
Если сотрудник пишет, что в CRM/календаре/на сайте что-то «не могу», «не работает», «не даёт», «нет кнопки», «снял/посчитал не так» — это БАГ СИСТЕМЫ: category technical, исполнитель ${DEFAULT_ASSIGNEE.name}, title описывает, ЧТО система не даёт сделать (например «Группа: нельзя вернуть отметку посещения в „без статуса”»). Ученик в таком сообщении — только пример, не исполнитель.
Дата, о которой идёт речь в переписке (урок в воскресенье), — НЕ срок задачи.
«Срочно» без даты → срок сегодня. Не придумывай срок, если о нём ничего не сказано.
Жалоба или рассуждение без просьбы что-то сделать («выходит -4 евро», «25 год, а не 26») — НЕ задача, если прямо не сказано, что нужно исправить.
Разговор с ботом Паспарту или о нём (как ему себя вести, что ему запомнить, его списки и кнопки) — НЕ задача для CRM. Просьба или идея улучшить CRM/сайт («хочу отдельную секцию», «нужно реализовать», «можно прикрутить кнопку», «питч для обновы») — это ОДНА задача technical для ${DEFAULT_ASSIGNEE.name}: title = суть идеи одной фразой, details = все пункты идеи кратким списком. Длинное сообщение с идеей — не пустой список!
Справочник фирмы (термины, кто чем занимается):
${readKnowledge(false).slice(0, 6000)}
quote: самая важная фраза из переписки дословно, до 150 символов.
details: подробности задачи (пункты, цифры, кто что просил), до 800 символов; можно пусто.${feedbackExamples()}`;
  const res = await ollama({ model: MODEL, stream: false, format: SCHEMA, ...(/^(qwen3|gemma4)/.test(MODEL) ? { think: false } : {}), options: { temperature: 0.1 }, messages: [
    { role: 'system', content: system },
    { role: 'user', content: `Переписка:\n${text || '(только скриншот)'}`, ...(images.length ? { images } : {}) },
  ] });
  const parsed = parseJson(res.message?.content) || { tasks: [] };
  return (parsed.tasks || []).filter((t) => String(t.title || '').trim()).slice(0, 10).map((t) => {
    const who = STAFF.find((s) => s.name.toLowerCase() === String(t.assignee || '').toLowerCase()) || STAFF.find((s) => s.aka.some((a) => a.toLowerCase() === String(t.assignee || '').toLowerCase())) || DEFAULT_ASSIGNEE;
    const due = /^\d{4}-\d{2}-\d{2}$/.test(t.dueDate || '') ? t.dueDate : '';
    return { title: String(t.title).trim().slice(0, 160), assignedTo: who.name, assignedToUid: who.uid, dueDate: due, priority: PRIORITY[t.priority] ? t.priority : 'normal', category: CATEGORIES[t.category] ? t.category : 'general', quote: String(t.quote || '').trim().slice(0, 200), details: String(t.details || '').trim().slice(0, 1200), keep: true };
  });
}

// ---------- CRM ----------
async function createTasks(draft, owner) {
  const crm = STAFF.find((s) => s.uid === owner.crmUid) || DEFAULT_ASSIGNEE;
  const batch = db.batch();
  const ids = [];
  const nowIso = new Date().toISOString();
  for (const task of draft.tasks.filter((t) => t.keep)) {
    const ref = db.collection('tasks').doc();
    ids.push(ref.id);
    batch.create(ref, {
      title: task.title, assignedTo: task.assignedTo, assignedToUid: task.assignedToUid, dueDate: task.dueDate,
      priority: task.priority, category: task.category, status: 'open',
      createdByUid: crm.uid, createdByName: crm.name, createdByRole: crm.role, createdAt: tallinnToday(),
      openedByUids: [crm.uid],
      source: 'telegram', sourceAt: draft.at, sourceQuote: task.quote, ...(task.details ? { details: task.details, replies: [{ id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, text: task.details, byUid: crm.uid, byName: `${crm.name} (Паспарту)`, createdAt: nowIso, seenBy: [crm.uid] }], lastReplyAt: nowIso, lastReplyBy: `${crm.name} (Паспарту)`, lastReplyText: task.details.slice(0, 300) } : {}), sourceText: draft.text.slice(0, 4000), sourceChat: draft.chatTitle || '',
    });
    batch.create(db.collection('activityLog').doc(), {
      type: 'task.created', label: 'Lisati ülesanne (Telegram)', meta: { taskId: ref.id, taskTitle: task.title, assignedTo: task.assignedTo, source: 'telegram' },
      studentId: '', studentName: '', byUid: crm.uid, byName: crm.name, byRole: crm.role, createdAt: nowIso, date: nowIso.slice(0, 10),
    });
  }
  if (ids.length) await batch.commit();
  return ids;
}

// ---------- drafts ----------
const fmtDate = (d) => (d ? d.slice(8, 10) + '.' + d.slice(5, 7) : 'без срока');
function draftText(draft, picking = false) {
  if (!draft.tasks.length) return 'Задач не нашёл. Если они там есть — напиши одной строкой, что сделать.';
  const lines = draft.tasks.map((t, i) => `${picking ? (t.keep ? '☑️' : '⬜️') : `${i + 1}.`} <b>${esc(t.title)}</b>\n   <i>${esc(t.assignedTo.split(' ')[0])} · ${fmtDate(t.dueDate)} · ${CATEGORIES[t.category]}${t.priority === 'high' ? ' · срочно' : ''}</i>${t.details ? `\n   📝 ${esc(t.details.slice(0, 140))}${t.details.length > 140 ? '…' : ''}` : ''}`);
  return `${picking ? 'Отметь нужные' : `Нашёл ${draft.tasks.length === 1 ? '1 задачу' : `${draft.tasks.length} задач${draft.tasks.length < 5 ? 'и' : ''}`}`}:\n\n${lines.join('\n\n')}`;
}
function draftKeyboard(id, draft, picking = false) {
  if (!draft.tasks.length) return undefined;
  if (picking) {
    const rows = draft.tasks.map((t, i) => [{ text: `${t.keep ? '☑️' : '⬜️'} ${i + 1}. ${t.title.slice(0, 40)}`, callback_data: `t:${id}:${i}` }]);
    rows.push([{ text: '✅ Добавить отмеченные', callback_data: `a:${id}` }, { text: '✕ Отмена', callback_data: `x:${id}` }]);
    return { inline_keyboard: rows };
  }
  return { inline_keyboard: [[{ text: '✅ Добавить все', callback_data: `a:${id}` }, { text: '☑️ Выбрать', callback_data: `p:${id}` }, { text: '✕ Не надо', callback_data: `x:${id}` }]] };
}

// ---------- gathering ----------
const buffers = new Map(); // chatId → { parts: [], images: [], timer, title }
function messageText(m) {
  const from = m.forward_origin?.sender_user ? [m.forward_origin.sender_user.first_name, m.forward_origin.sender_user.last_name].filter(Boolean).join(' ')
    : m.forward_origin?.sender_user_name || m.forward_origin?.chat?.title || m.forward_sender_name || (m.from ? [m.from.first_name, m.from.last_name].filter(Boolean).join(' ') : '');
  const body = m.text || m.caption || '';
  return body ? `${from ? `${from}: ` : ''}${body}` : '';
}
async function photoBase64(m) {
  const sizes = m.photo || [];
  const best = sizes.filter((p) => (p.width || 0) <= 1600).pop() || sizes[sizes.length - 1];
  if (!best) return null;
  const file = await tg('getFile', { file_id: best.file_id });
  return (await download(file.file_path)).toString('base64');
}
async function gather(chatId, m, title) {
  const buf = buffers.get(chatId) || { parts: [], images: [], title };
  const text = messageText(m);
  if (text) buf.parts.push(text);
  if (m.photo) { try { const b = await photoBase64(m); if (b) buf.images.push(b); } catch (e) { log('photo', e.message); } }
  if (m.reply_to_message) { const t = messageText(m.reply_to_message); if (t && !buf.parts.includes(t)) buf.parts.unshift(t); if (m.reply_to_message.photo) { try { const b = await photoBase64(m.reply_to_message); if (b) buf.images.push(b); } catch {} } }
  clearTimeout(buf.timer);
  const first = !buffers.has(chatId);
  buffers.set(chatId, buf);
  // kept on disk: a restart while gathering does not lose the forwarded messages (2026-12-02); pictures are re-read
  state.pending = state.pending || {};
  state.pending[chatId] = { parts: buf.parts, title: buf.title || '', at: new Date().toISOString() };
  saveState();
  if (first) await send(chatId, '👀 Читаю… досылай, если есть ещё — разберу через полминуты тишины.').catch(() => {});
  buf.timer = setTimeout(() => flush(chatId).catch((e) => { log('flush', e.stack); send(chatId, `Не получилось разобрать: ${esc(e.message)}`).catch(() => {}); }), GATHER_MS);
}
async function flush(chatId) {
  const buf = buffers.get(chatId); buffers.delete(chatId);
  if (state.pending) { delete state.pending[chatId]; saveState(); }
  if (!buf) return;
  const text = buf.parts.join('\n').replace(MENTION, '').trim();
  await tg('sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {});
  const started = Date.now();
  const tasks = await extractTasks(text, buf.images.slice(0, 4));
  const id = Math.random().toString(36).slice(2, 10);
  const draft = { chatId, text, at: new Date().toISOString(), chatTitle: buf.title || '', tasks };
  state.drafts[id] = draft;
  // keep only the last 30 drafts
  const ids = Object.keys(state.drafts); if (ids.length > 30) ids.slice(0, ids.length - 30).forEach((k) => delete state.drafts[k]);
  saveState();
  log('draft', id, tasks.length, `${Date.now() - started}ms`);
  await send(chatId, draftText(draft), { reply_markup: draftKeyboard(id, draft) });
}


// ---------- CRM tools (read-only worker, tools/crm-worker.mjs) ----------
const { spawn } = require('child_process');
const CRM_DIR = env.CRM_DIR || path.join(require('os').homedir(), '.keelesepp-helpers/crm-main/crm-v2');
let worker = null; let workerReady = null; let reqSeq = 0; const waiting = new Map();
function startWorker() {
  worker = spawn(process.execPath, [path.join(DIR, 'tools', 'crm-worker.mjs'), CRM_DIR], { env: process.env, stdio: ['pipe', 'pipe', 'pipe'] });
  workerReady = new Promise((resolve) => {
    let buf = '';
    worker.stdout.on('data', (chunk) => {
      buf += chunk; let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i); buf = buf.slice(i + 1);
        let msg; try { msg = JSON.parse(line); } catch { continue; }
        if (msg.ready) { log('crm worker ready', msg.tools.join(',')); resolve(true); continue; }
        const w = waiting.get(msg.id); if (w) { waiting.delete(msg.id); msg.error ? w.reject(new Error(msg.error)) : w.resolve(msg.result); }
      }
    });
  });
  worker.stderr.on('data', (c) => log('crm worker err', String(c).slice(0, 300)));
  worker.on('exit', (code) => { log('crm worker exit', code); for (const w of waiting.values()) w.reject(new Error('CRM недоступна')); waiting.clear(); setTimeout(startWorker, 5000); });
}
async function crm(tool, args = {}, owner = false, button = false) {
  await Promise.race([workerReady, new Promise((_, r) => setTimeout(() => r(new Error('CRM загружается, попробуй через минуту')), 90000))]);
  const id = ++reqSeq;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    worker.stdin.write(`${JSON.stringify({ id, tool, args, owner, button })}\n`);
    setTimeout(() => { if (waiting.delete(id)) reject(new Error('CRM думает слишком долго')); }, 120000);
  });
}
const fn = (name, description, properties = {}, required = []) => ({ type: 'function', function: { name, description, parameters: { type: 'object', properties, required } } });
const str = (description) => ({ type: 'string', description });
const CRM_TOOLS = [
  fn('billing_status', 'Кому не выставлены месячные счета за месяц (как страница CRM «Kuu arved»), наличные отдельно', { month: str('YYYY-MM') }, ['month']),
  fn('schedule', 'Уроки (индивидуальные и групповые) за даты, можно по учителю или ученику', { from: str('YYYY-MM-DD'), to: str('YYYY-MM-DD, не дальше 31 дня'), teacher: str('имя учителя, можно часть'), student: str('имя ученика или группы') }, ['from']),
  fn('unmarked_lessons', 'Прошедшие уроки, не отмеченные в CRM', { days: { type: 'number', description: 'за сколько дней назад, по умолчанию 7' }, teacher: str('учитель') }),
  fn('student_info', 'Карточка ученика: учитель, предметы, уровень, оплата, остаток пакета, последние уроки, неоплаченные счета', { name: str('имя ученика (можно кириллицей)') }, ['name']),
  fn('debts', 'Все неоплаченные счета (долги): сколько, на какую сумму, сколько из них просрочено, список. Вызывай без параметров.'),
  fn('tasks', 'Открытые задачи команды (CRM Ülesanded)', { assignee: str('исполнитель, можно часть имени') }),
  fn('groups', 'Группы: учитель, ученики, расписание'),
  fn('packages_low', 'Ученики на тунни-пакетах, у которых кончаются уроки', { max: { type: 'number' } }),
  fn('brief', 'Сводка дня: уроки по учителям, окна и накладки учителя, неотмеченные вчера, задачи со сроком, счета, пакеты', { date: str('YYYY-MM-DD'), teacher: str('учитель, для окон') }),
  fn('lesson_analysis', 'Что было на последних уроках ученика по ночному анализу записи: итог, что получилось, темы ошибок, примеры; какие записи ещё ждут расшифровки', { name: str('ученик'), count: { type: 'number', description: 'сколько уроков, 1–3' } }, ['name']),
  fn('weekly_report', 'Неделя школы: сколько учеников занимаются в Harjuta, входы, домашние, неотмеченные уроки по учителям'),
  fn('set_reminder', 'Поставить напоминание человеку, который пишет (или в этот чат): придёт в указанное время', { when: str('YYYY-MM-DD HH:MM по Таллину'), text: str('о чём напомнить') }, ['when', 'text']),
  fn('at_risk', 'Ученики в зоне риска ухода: давно не было уроков и ничего не запланировано, или два пропуска подряд; отдельно старые карточки без уроков 60+ дней', { days: { type: 'number', description: 'сколько дней без уроков считать риском, по умолчанию 7' } }),
  fn('prepare_invoices', 'ПОДГОТОВИТЬ месячные счета за месяц (как «Kuu arved»): покажет список и кнопку; создаются только после ✅ админа, родителям сами не отправляются', { month: str('YYYY-MM') }, ['month']),
  fn('propose_archive', 'ПРЕДЛОЖИТЬ архивировать карточки учеников без уроков за N дней (покажет список с галочками; архивирует только после ✅ админа; вернуть можно)', { days: { type: 'number', description: 'дней без уроков, по умолчанию 30' } }),
  fn('remember', 'Записать правило или пояснение команды в долгую память (с подписью, кто сказал). Вызывай, когда тебя просят запомнить или дают тебе правило поведения.', { note: str('правило коротко, своими словами') }, ['note']),
  fn('recent_drafts', 'Что спрашивающий сам недавно пересылал Паспарту в личку и что из этого стало (только его собственные пересылки)'),
  fn('create_task', 'ПРЕДЛОЖИТЬ новую задачу в CRM (человек подтвердит кнопкой). Исполнитель по умолчанию — тот, кто пишет. Вызывай ОТДЕЛЬНО для каждой задачи из списка.', { details: str('заметки к задаче: контакты, детали, история — всё, что не влезает в короткий заголовок'), title: str('что сделать, коротко (до 80 символов), с глагола; детали — в details'), assignee: str('имя сотрудника; пусто = кто пишет'), dueDate: str('YYYY-MM-DD или пусто'), priority: { type: 'string', enum: ['high', 'normal', 'low'] } }, ['title']),
  fn('change_task', 'ПРЕДЛОЖИТЬ изменение задачи CRM (закрыть, перенести срок, переназначить, срочность). Само не меняет: человек подтвердит кнопкой.', { query: str('слова из названия задачи'), action: { type: 'string', enum: ['done', 'reopen', 'due', 'assign', 'priority', 'note'] }, value: str('для due — YYYY-MM-DD; для assign — имя сотрудника; для priority — high/normal/low; для note — текст заметки (добавится комментарием к задаче)') }, ['query', 'action']),
];
// the calendar the model cannot count itself: this week and next week (Mon–Sun), tomorrow
function weekDates() {
  const today = tallinnToday();
  const d = new Date(`${today}T12:00:00Z`);
  const dow = (d.getUTCDay() + 6) % 7; // Monday = 0
  const iso = (offset) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + offset); return x.toISOString().slice(0, 10); };
  return `Завтра ${iso(1)}. Эта неделя: ${iso(-dow)} … ${iso(6 - dow)}. Следующая неделя: ${iso(7 - dow)} … ${iso(13 - dow)}.`;
}
const ASSISTANT = (extra = '') => `Ты — Паспарту, помощник команды языковой школы KeeleSepp в Таллинне (директор ${OWNER.fullName}, админ ${ADMIN.fullName}). Живёшь в их Telegram.
Характер: остроумный, слегка саркастичный, с иронией, но доброжелательный и всегда по делу. Пишешь по-русски, коротко и ясно, списки — короткими строками.
ФАКТЫ О ФИРМЕ (уроки, ученики, счета, долги, группы, задачи, пакеты) бери ТОЛЬКО из инструментов CRM — вызывай их, прежде чем отвечать. Никогда не выдумывай имена, цифры, даты. Если инструмент не дал ответа — так и скажи.
О СЕБЕ (отвечай так, если спрашивают, что ты умеешь или как тебя учить): тебя можно учить прямо в чате — «Паспарту, запомни: <правило>» (запомню надолго, с подписью кто сказал; слово ${OWNER.gen} главнее), «Паспарту, что ты запомнил?», «Паспарту, забудь <слово>»; если ответить на твоё сообщение поправкой — ты предложишь её запомнить. Ты читаешь весь чат, но вмешиваешься только когда зовут по имени или когда нашёл задачи. Задачи из переписки записываешь в CRM через 3 минуты, лишнее снимают ✕.
Что ты уже умеешь — в changelog.json (о новом ты сам объявляешь в чате после обновления). ЖЁСТКОЕ ПРАВИЛО ВЛАДЕЛЬЦА: любое изменение данных CRM — только через кнопку «Да/Нет» у человека; ты только готовишь предложение (prepare_invoices, propose_archive, change_task, create_task). Ты читаешь CRM. Счета ты только ГОТОВИШЬ через prepare_invoices (создаёт их человек кнопкой). Менять задачи можешь только через change_task: это создаёт кнопку подтверждения, а меняет человек нажатием. НИКОГДА не пиши «записываю задачу», «поставил задачу», «закрыл», «сформирую», «сейчас сделаю» (после change_task говори «подтверди кнопкой ниже») — задачи записывает отдельный механизм после паузы в чате, не ты в этом ответе. Слово «запомнил» говори ТОЛЬКО если в этом ответе вызвал remember. Если человек присылает СПИСОК задач и просит занести/сопоставить — сам вызови tasks, затем для каждой задачи из списка, которой нет в CRM, вызови create_task (короткий title + всё остальное в details: контакты, даты, кто что обещал), а к уже существующим добавь change_task action=note с новыми деталями. Не пересказывай список текстом и не жди «Да» словами — кнопки появятся сами под ответом.
Если человек предупреждает «пришлю в следующем сообщении» — коротко ответь «жду» (одна фраза) и ничего не перечисляй.
Слова «кнопкой ниже» пиши только если в этом ответе вызвал create_task / change_task / prepare_invoices / propose_archive.
Это живой разговор: отвечай на смысл, а не на ключевые слова; если просьба понятна из предыдущих реплик — делай, не переспрашивай; переспрашивай только когда без уточнения действительно нельзя. Никогда не называй людям свои инструменты и их имена (tasks, debts, recent_drafts и т. п.) и не проси людей их «вызывать» — вызывай сам. Если спрашивают про то, что присылали тебе в личку, или про «потерянную» задачу — сам посмотри recent_drafts (там видно, какие задачи были сняты и не добавились) и tasks.
Если человек прямо просит что-то сделать или записать («нужно закончить…», «поставь задачу…», «запиши…») — предложи create_task.
«Кто должен» = ВСЕ неоплаченные счета (count и sum из debts), а не только просроченные; просроченные называй отдельно. Говори «долгов нет» только если инструмент вернул count 0. Не перекладывай вопрос на людей («${ADMIN.first} сейчас сформирует») — сам вызови инструмент и ответь. Сегодня ${tallinnToday()} (${weekday()}), часовой пояс Таллинн. ${weekDates()} «Январь» без года = ближайший будущий январь. Если у ученика есть записи, ждущие ночной расшифровки (waitingForNight), скажи об этом: «урок от … ещё расшифровывается, будет утром». Для расписания на неделю передавай в schedule from = понедельник, to = воскресенье; «сегодня» и «завтра» — один день; прошедшие уроки помечай «прошёл».${extra}`;
// a short conversation with the model that may call CRM tools (up to 4 rounds)
// the firm's handbook (knowledge.md, edited as plain text; read on every answer, no restart); the owner's part only in his own chat
const readKnowledge = (owner) => ['knowledge.md', 'knowledge-learned.md', ...(owner ? ['knowledge-owner.md'] : [])].map((f) => { try { return fs.readFileSync(path.join(DIR, f), 'utf8'); } catch { return ''; } }).join('\n\n');
// gemma4 sometimes leaks its reasoning channel („thought <channel|>…”); tool names never reach people
function cleanAnswer(text = '') {
  let t = String(text);
  t = t.replace(/^[\s\S]*?<\/?channel\|?>/i, '').replace(/<\|?[a-z_]+\|?>/gi, '').replace(/^\s*thought\s*/i, '');
  t = t.replace(/\s*\(?(через|с помощью|в)?\s*`?(create_task|change_task|recent_drafts|prepare_invoices|propose_archive|set_reminder|billing_status|student_info|lesson_analysis|weekly_report|unmarked_lessons|packages_low|at_risk|remember|tasks|debts|schedule|groups|brief)`?\)?/gi, '');
  return t.replace(/\*\*/g, '').trim();
}
async function agentAnswer(history, question, { owner = false, images = [], proposals = [], reminderTarget = null, newTasks = [], askerUid = '', invoicePlans = [], archivePlans = [], askerName = '' } = {}) {
  const messages = [
    { role: 'system', content: ASSISTANT(owner ? `\nСейчас с тобой лично ${OWNER.first} (владелец): можно показывать всё, включая его ФИЛ-счета.` : `\nЭто общий рабочий чат: ФИЛ-счета ${OWNER.gen} не обсуждай.`) + `\n\nСПРАВОЧНИК ФИРМЫ:\n${readKnowledge(owner)}` },
    ...(history ? [{ role: 'user', content: `Предыдущие реплики разговора (продолжай его: местоимения «он», «это», «а дальше?» относятся к ним):\n${history}` }, { role: 'assistant', content: 'Помню, продолжаю разговор.' }] : []),
    { role: 'user', content: question, ...(images.length ? { images } : {}) },
  ];
  // a teacher sees in the CRM only lessons and learners, no money (rules: canViewFinance = admin/finance) — the same here
  const asker = STAFF.find((x) => x.uid === askerUid);
  const TEACHER_TOOLS = new Set(['schedule', 'unmarked_lessons', 'student_info', 'lesson_analysis', 'tasks', 'set_reminder', 'create_task', 'remember', 'groups']);
  // finance only for admin / finance staff; everyone else (teachers, unknown people in a group) gets the teacher set
  const teacherOnly = !(asker && ['admin', 'finance'].includes(asker.role));
  const tools = teacherOnly ? CRM_TOOLS.filter((t) => TEACHER_TOOLS.has(t.function.name)) : CRM_TOOLS;
  if (teacherOnly) messages[0].content += `\nС тобой ${asker ? `учитель ${asker.name}` : 'не админ'}: о деньгах, счетах, ценах, долгах и оплате НЕ говори — это видят только админ и бухгалтер. Справочник о ценах не пересказывай.`;
  for (let round = 0; round < 6; round += 1) {
    const res = await ollama({ model: MODEL, stream: false, tools, options: { temperature: 0.4, num_ctx: 16384 }, ...(/^(qwen3|gemma4)/.test(MODEL) ? { think: false } : {}), messages });
    const msg = res.message || {};
    const calls = msg.tool_calls || [];
    if (!calls.length) return cleanAnswer(msg.content || '');
    messages.push({ role: 'assistant', content: msg.content || '', tool_calls: calls });
    for (const call of calls) {
      const name = call.function?.name; const args = call.function?.arguments || {};
      let result;
      const parsedArgs = typeof args === 'string' ? JSON.parse(args) : args;
      if (teacherOnly && !TEACHER_TOOLS.has(name)) {
        result = { error: 'нет доступа' };
      } else if (name === 'remember') {
        result = learn(parsedArgs.note || '', askerName || 'команда') ? { saved: true } : { error: 'пустое правило' };
      } else if (name === 'propose_archive') {
        try { const c = await crm('archive_candidates', parsedArgs, false); archivePlans.push(c); result = { prepared: true, count: c.count, note: 'Скажи коротко, сколько нашёл; ниже список с галочками и кнопкой. Сам ничего не архивируй.' }; } catch (e) { result = { error: e.message }; }
      } else if (name === 'prepare_invoices') {
        try { const plan = await crm('invoice_plan', parsedArgs, false); invoicePlans.push(plan); result = { prepared: true, invoices: plan.invoices, sum: plan.sum, skipped: plan.skipped.length, noPrice: plan.noPrice, note: 'Скажи коротко итог; ниже будет список и кнопка «Создать». Сам ничего не создавай.' }; } catch (e) { result = { error: e.message }; }
      } else if (name === 'create_task') {
        const who = STAFF.find((x) => parsedArgs.assignee && (x.name.toLowerCase().includes(String(parsedArgs.assignee).toLowerCase()) || x.aka.some((a) => a.toLowerCase() === String(parsedArgs.assignee).toLowerCase()))) || STAFF.find((x) => x.uid === askerUid) || DEFAULT_ASSIGNEE;
        const task = { details: String(parsedArgs.details || '').slice(0, 1500), title: String(parsedArgs.title || '').slice(0, 160), assignedTo: who.name, assignedToUid: who.uid, dueDate: /^\d{4}-\d{2}-\d{2}$/.test(parsedArgs.dueDate || '') ? parsedArgs.dueDate : '', priority: ['high', 'low'].includes(parsedArgs.priority) ? parsedArgs.priority : 'normal', category: 'general', quote: question.slice(0, 200), keep: true };
        newTasks.push(task);
        result = { proposed: true, task: `${task.title} — ${who.name}`, note: 'Скажи, что ниже кнопка «Добавить».' };
      } else if (name === 'set_reminder') {
        result = addReminder(parsedArgs, reminderTarget);
      } else if (name === 'recent_drafts') {
        // only the asker's own forwards (privacy: nobody sees what another person sent to the bot privately)
        const mine = Object.entries(state.users || {}).filter(([, u]) => askerUid && u.crmUid === askerUid).map(([id]) => Number(id));
        const chats = new Set(mine);
        result = mine.length ? Object.values(state.drafts || {}).filter((d) => chats.has(d.chatId)).slice(-8).map((d) => ({ when: d.at, text: d.text.slice(0, 300), tasks: d.tasks.map((t) => `${t.title} — ${t.keep ? 'отмечена' : 'снята'}`), addedToCrm: Boolean(d.done) && d.tasks.some((t) => t.keep) })) : { error: 'показываю только твои собственные пересылки' };
      } else if (name === 'change_task') {
        result = await proposeTaskChange(parsedArgs, proposals);
      } else {
        try { result = await crm(name, parsedArgs, owner); } catch (e) { result = { error: e.message }; }
        if (teacherOnly && name === 'student_info' && Array.isArray(result)) result = result.map(({ billing, openInvoices, packageLessonsLeft, packageLessonsUsed, ...rest }) => rest);
      }
      log('tool', name, JSON.stringify(args).slice(0, 120));
      messages.push({ role: 'tool', tool_name: name, content: JSON.stringify(result).slice(0, 12000) });
    }
  }
  return 'Я запутался в собственных справках. Спроси попроще 🙃';
}




// ---------- напоминания (owner 2026-12-03) ----------
// state.reminders: [{ id, at: 'YYYY-MM-DD HH:MM' (Tallinn), text, chatId, threadId, who }] — sent by the minute tick
function addReminder({ when = '', text = '' }, target) {
  if (!target) return { error: 'не знаю, куда прислать' };
  if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(when)) return { error: 'время нужно в виде YYYY-MM-DD HH:MM' };
  if (when <= `${tallinnToday()} ${tallinnTime()}`) return { error: 'это время уже прошло' };
  const id = Math.random().toString(36).slice(2, 10);
  state.reminders = [...(state.reminders || []), { id, at: when, text: String(text).slice(0, 500), ...target }].slice(-200);
  saveState();
  target.created?.push({ id, at: when, text });
  log('reminder set', when, String(text).slice(0, 60));
  return { ok: true, at: when, note: 'Скажи коротко, когда напомнишь; кнопка отмены будет под ответом.' };
}
async function tickReminders() {
  const now = `${tallinnToday()} ${tallinnTime()}`;
  const due = (state.reminders || []).filter((r) => r.at <= now);
  if (!due.length) return;
  state.reminders = (state.reminders || []).filter((r) => r.at > now); saveState();
  for (const r of due) await sendIn(r.chatId, r.threadId, `⏰ ${r.who ? `${esc(r.who)}, ` : ''}напоминаю: ${esc(r.text)}`).catch((e) => log('reminder', e.message));
}
async function sendReminderButtons(chatId, threadId, created) {
  for (const r of created) await sendIn(chatId, threadId, `⏰ Напомню ${esc(r.at.slice(8, 10))}.${esc(r.at.slice(5, 7))} в ${esc(r.at.slice(11))}: ${esc(r.text)}`, { reply_markup: { inline_keyboard: [[{ text: '↩️ Отменить', callback_data: `rx:${r.id}` }]] } });
}


async function sendNewTasks(chatId, threadId, tasks, text, byUid) {
  if (!tasks.length) return;
  const id = Math.random().toString(36).slice(2, 10);
  const draft = { chatId, threadId, text, at: new Date().toISOString(), chatTitle: '', tasks, byUid };
  state.drafts[id] = draft; saveState();
  await sendIn(chatId, threadId, draftText(draft), { reply_markup: draftKeyboard(id, draft) });
}


// ---------- счета от Паспарту (owner 2026-12-03: „да, создай учётку Паспарту в CRM”) ----------
// The bot signs in as its own CRM user „Паспарту (бот)” (users/paspartu-bot, role admin) with a custom token — no
// password — and calls the same invoice API as the „Kuu arved” button. Only after ✅ of an admin; invoices are created,
// never e-mailed here (sending stays „Saada” in the CRM). The plan is computed again at ✅: changed → nothing is made.
const BOT_UID = 'paspartu-bot';
let botToken = { value: '', exp: 0 };
async function botIdToken() {
  if (botToken.value && Date.now() < botToken.exp) return botToken.value;
  const custom = await admin.auth().createCustomToken(BOT_UID);
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithCustomToken?key=${env.FIREBASE_WEB_KEY}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: custom, returnSecureToken: true }) });
  const data = await res.json();
  if (!data.idToken) throw new Error('бот не смог войти в CRM');
  botToken = { value: data.idToken, exp: Date.now() + 50 * 60 * 1000 };
  return botToken.value;
}
async function invoiceApi(pathName, payload) {
  const res = await fetch(`https://us-central1-keelesepp-5136b.cloudfunctions.net/manualInvoiceApi${pathName}`, { method: 'POST', headers: { Authorization: `Bearer ${await botIdToken()}`, 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}
const ADMIN_UIDS = new Set(STAFF.filter((x) => x.role === 'admin').map((x) => x.uid));
const groupLabel = (g) => `${g.students.join(' + ')} — ${Math.round(g.totalCents / 100)} €`;
function invoicePlanText(p) {
  const kept = p.groups.filter((g) => g.keep);
  const sum = Math.round(kept.reduce((n, g) => n + g.totalCents, 0) / 100);
  return [`🧾 <b>Счета за ${esc(p.month)}: отмечено ${kept.length} из ${p.groups.length} на ${sum} €</b>`,
    'Нажмите на счёт, чтобы снять или вернуть галочку; 🔍 — подробно (уроки, цена, корректировка, срок).',
    p.skipped.length ? `<b>Не выставляю:</b>\n${list(p.skipped, 15)}` : '', p.noPrice.length ? `<b>Нет цены:</b> ${esc(p.noPrice.join(', '))}` : '',
    `Создаются в CRM от «Паспарту (бот)». Родителям <b>не отправляю</b> — «Saada» в CRM. Счета по ФИЛ ${OWNER.gen} выставляет ${OWNER.first}.`].filter(Boolean).join('\n\n');
}
function invoicePlanKeyboard(id, p) {
  const rows = p.groups.map((g, i) => [{ text: `${g.keep ? '☑️' : '⬜️'} ${groupLabel(g)}`.slice(0, 60), callback_data: `it:${id}:${i}` }, { text: '🔍', callback_data: `id:${id}:${i}` }]);
  const kept = p.groups.filter((g) => g.keep).length;
  rows.push([{ text: `✅ Создать отмеченные (${kept})`, callback_data: `ic:${id}` }, { text: '✕ Нет', callback_data: `ix:${id}` }]);
  rows.push([{ text: '☑️ Отметить все', callback_data: `ia:${id}` }, { text: '⬜️ Снять все', callback_data: `in:${id}` }]);
  return { inline_keyboard: rows };
}
async function sendInvoicePlans(chatId, threadId, plans) {
  for (const plan of plans) {
    if (!plan.invoices) { await sendIn(chatId, threadId, `За ${esc(plan.month)} выставлять нечего${plan.alreadyInvoiced ? ` (уже выставлено: ${plan.alreadyInvoiced})` : ''}.`); continue; }
    const id = Math.random().toString(36).slice(2, 10);
    const p = { month: plan.month, skipped: plan.skipped, noPrice: plan.noPrice, groups: plan.groups.map((g) => ({ ...g, keep: true })), at: Date.now() };
    state.invoicePlans = state.invoicePlans || {}; state.invoicePlans[id] = p;
    const ids = Object.keys(state.invoicePlans); if (ids.length > 10) delete state.invoicePlans[ids[0]];
    saveState();
    await sendIn(chatId, threadId, invoicePlanText(p).slice(0, 4000), { reply_markup: invoicePlanKeyboard(id, p) });
  }
}
function invoiceDetail(g, month) {
  const items = g.payload.items || [g.payload];
  const lines = items.map((it) => `• ${esc(it.subject || 'основной предмет')}${it.format === 'group' ? ' (группа)' : ''}: ${it.plannedUnits} ур.${it.correctionUnits ? `, корректировка ${it.correctionUnits > 0 ? '+' : ''}${it.correctionUnits}${it.correctionNote ? ` (${esc(it.correctionNote)})` : ''}` : ''}`);
  return `🔍 <b>${esc(g.students.join(' + '))}</b> — ${Math.round(g.totalCents / 100)} €\nМесяц ${esc(month)}, срок оплаты ${esc(g.payload.due || '—')}\n${lines.join('\n')}${items.length > 1 ? '\n(одним счётом на плательщика)' : ''}`;
}
async function executeInvoicePlan(saved, presser) {
  const fresh = await crm('invoice_plan', { month: saved.month }, false);
  const byPayer = new Map(fresh.groups.map((g) => [g.payerKey, g]));
  let made = 0; const failed = []; const fie = []; const changed = [];
  for (const g of saved.groups.filter((x) => x.keep)) {
    const now = byPayer.get(g.payerKey);
    // only what the person saw: the same payer with the same total, not yet invoiced
    if (!now || now.totalCents !== g.totalCents) { changed.push(g.students.join(' + ')); continue; }
    try { await invoiceApi(now.path, now.payload); made += 1; } catch (e) { (/omanik|owner/i.test(e.message) ? fie : failed).push(`${g.students.join(' + ')}: ${e.message}`); }
  }
  log('invoices', saved.month, 'made', made, 'failed', failed.length, 'fie', fie.length, 'changed', changed.length, 'by', presser);
  return { made, failed, fie, changed };
}


// ---------- архивация карточек только по кнопке ----------
function archiveText(p, done = '') {
  const rows = p.students.map((x) => `${x.keep ? '☑️' : '⬜️'} ${esc(x.name)} (${esc(x.teacher)}) — последний урок ${esc(x.lastLesson)}`);
  return `${done || `🗄 <b>Архивировать ${p.students.filter((x) => x.keep).length} из ${p.students.length}?</b> Нет уроков ${p.days} дней и ничего не запланировано. Нажмите на имя, чтобы снять галочку. Карточки не удаляются — вернуть можно.`}\n\n${rows.join('\n')}`;
}
function archiveKeyboard(id, p) {
  const rows = p.students.map((x, i) => [{ text: `${x.keep ? '☑️' : '⬜️'} ${x.name}`.slice(0, 60), callback_data: `at:${id}:${i}` }]);
  rows.push([{ text: '✅ Да, архивировать отмеченных', callback_data: `ac:${id}` }, { text: '✕ Нет', callback_data: `ax:${id}` }]);
  return { inline_keyboard: rows };
}
async function sendArchivePlans(chatId, threadId, plans) {
  for (const c of plans) {
    if (!c.count) { await sendIn(chatId, threadId, `Карточек без уроков за ${c.days} дней нет.`); continue; }
    const id = Math.random().toString(36).slice(2, 10);
    const p = { days: c.days, students: c.students.map((x) => ({ ...x, keep: true })) };
    state.archivePlans = state.archivePlans || {}; state.archivePlans[id] = p;
    const ids = Object.keys(state.archivePlans); if (ids.length > 10) delete state.archivePlans[ids[0]];
    saveState();
    const msg = await sendIn(chatId, threadId, archiveText(p).slice(0, 4000), { reply_markup: archiveKeyboard(id, p) });
    p.messageId = msg.message_id; saveState();
  }
}
// guarded per card: only a card still active is archived; who confirmed goes to archivedBy and the activity log
async function setActive(ids, active, presser) {
  const crmUser = STAFF.find((x) => x.uid === presser.crmUid) || DEFAULT_ASSIGNEE;
  const now = new Date().toISOString(); let n = 0;
  for (const sid of ids) {
    const ref = db.collection('students').doc(sid);
    await db.runTransaction(async (t) => {
      const cur = (await t.get(ref)).data();
      if (!cur || (cur.active !== false) === active) return;
      t.update(ref, { active, updatedAt: now.slice(0, 10), ...(active ? { restoredAt: now } : { archivedAt: now, archivedBy: `${crmUser.name} через Паспарту`, archivedVia: 'telegram' }) });
      t.create(db.collection('activityLog').doc(), { type: active ? 'student.restored' : 'student.archived', label: active ? 'Õpilane taastati (Telegram)' : 'Õpilane arhiveeriti (Telegram)', meta: { source: 'telegram' }, studentId: sid, studentName: cur.name || '', byUid: crmUser.uid, byName: crmUser.name, byRole: crmUser.role, createdAt: now, date: now.slice(0, 10) });
      n += 1;
    });
  }
  log(active ? 'restored' : 'archived', n, 'by', crmUser.name);
  return n;
}

// ---------- поручения владельца по кнопкам (owner 2026-12-03: „перед любым действием с данными — наше да или нет”) ----------
// state.ownerActions[id] = { title, items: [{ label, kind, args, status }] }; each item has its own ✅ button, plus „all”.
// Every executor re-checks the record first (guarded): a changed record is skipped, nothing is deleted for good.
const ACTIONS = {
  // the CRM's „Tühista arve”: the number and the reason stay in the history (manualInvoiceApi /cancel)
  async cancel_invoice({ invoiceId, reason }) {
    const inv = (await db.collection('invoices').doc(invoiceId).get()).data();
    if (!inv) return 'счёта нет';
    if (inv.status === 'Tühistatud') return 'уже отменён';
    if ((Number(inv.paidAmountCents) || 0) > 0 || inv.status === 'Makstud') return 'по счёту уже есть оплата — не отменяю';
    await invoiceApi('/cancel', { invoiceId, reason, afterSending: Boolean(inv.invoiceEmailSentAt || inv.emailSentAt), requestId: `invoice_cancel-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` });
    return `отменён ${inv.num || ''}`.trim();
  },
  // „Lõpeta sari”: the weekly series stops after the given date (calendarGrid.planDelete, scope series)
  async end_series({ scheduleId, lastDate }, presser) {
    const ref = db.collection('schedule').doc(scheduleId);
    const cur = (await ref.get()).data();
    if (!cur) return 'урока нет';
    if (cur.endDate && cur.endDate <= lastDate) return `уже заканчивается ${cur.endDate}`;
    const now = new Date().toISOString(); const who = STAFF.find((x) => x.uid === presser.crmUid) || DEFAULT_ASSIGNEE;
    await ref.update({ endDate: lastDate, updatedAtIso: now });
    await db.collection('activityLog').add({ type: 'schedule.series_ended', label: `${cur.studentName || 'Tund'}: sari lõpeb ${lastDate}`, studentId: cur.studentId || '', studentName: cur.studentName || '', byUid: who.uid, byName: `${who.name} через Паспарту`, byRole: who.role, createdAt: now, date: now.slice(0, 10), meta: { scheduleId, endDate: lastDate, previousEndDate: cur.endDate || '', source: 'telegram' } });
    return `последний урок ${lastDate}`;
  },
  async archive_student({ studentId }, presser) {
    const n = await setActive([studentId], false, presser);
    return n ? 'в архиве' : 'уже в архиве';
  },
};
function ownerActionKeyboard(id, plan) {
  const rows = plan.items.map((it, i) => [{ text: `${it.status ? '✔️' : '✅'} ${it.label}${it.status ? ` — ${it.status}` : ''}`.slice(0, 64), callback_data: it.status ? `ox:${id}:noop` : `oa:${id}:${i}` }]);
  if (plan.items.some((it) => !it.status)) rows.push([{ text: '✅ Сделать всё', callback_data: `oa:${id}:all` }, { text: '✕ Ничего не делать', callback_data: `ox:${id}` }]);
  return { inline_keyboard: rows };
}
async function sendOwnerActions(chatId, plan) {
  const id = Math.random().toString(36).slice(2, 10);
  state.ownerActions = state.ownerActions || {}; state.ownerActions[id] = plan;
  const ids = Object.keys(state.ownerActions); if (ids.length > 20) delete state.ownerActions[ids[0]];
  saveState();
  return send(chatId, plan.text, { reply_markup: ownerActionKeyboard(id, plan) });
}
async function onOwnerAction(q, kind, id, index) {
  const me = userOf(q.from);
  const plan = state.ownerActions?.[id];
  if (!me || !ADMIN_UIDS.has(me.crmUid)) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Только для админа', show_alert: true });
  if (!plan) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже решено' });
  if (index === 'noop') return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже сделано' });
  tg('answerCallbackQuery', { callback_query_id: q.id, text: kind === 'ox' ? 'Ок, ничего не делаю' : 'Делаю…' }).catch(() => {});
  if (kind === 'ox') {
    delete state.ownerActions[id]; saveState();
    return tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: `${plan.text}\n\n✕ Ничего не менял.`, parse_mode: 'HTML' }).catch(() => {});
  }
  const todo = index === 'all' ? plan.items.filter((it) => !it.status) : [plan.items[Number(index)]].filter((it) => it && !it.status);
  // a second press while the first is still running must not run it again (owner 2026-12-03: „ошибка” after a double tap)
  todo.forEach((it) => { it.status = '…'; });
  for (const it of todo) {
    try { it.status = await ACTIONS[it.kind](it.args, me); } catch (e) { it.status = /already cancelled/i.test(e.message) ? 'уже отменён' : `ошибка: ${e.message}`.slice(0, 60); }
    log('owner action', it.kind, JSON.stringify(it.args), it.status);
  }
  saveState();
  return tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: plan.text, parse_mode: 'HTML', reply_markup: ownerActionKeyboard(id, plan) }).catch(() => {});
}

// ---------- изменения задач только по кнопке ----------
const TASK_ACTIONS = { done: 'закрыть', reopen: 'открыть снова', due: 'срок →', assign: 'исполнитель →', priority: 'срочность →', note: 'добавить заметку' };
async function proposeTaskChange({ query = '', action = '', value = '' }, proposals) {
  if (!TASK_ACTIONS[action]) return { error: 'неизвестное действие' };
  const words = String(query).toLowerCase().split(/\s+/).filter((w) => w.length > 2).map((w) => w.slice(0, Math.max(4, w.length - 2)));
  const snap = await db.collection('tasks').get();
  const open = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter((t) => (action === 'reopen' ? t.status === 'done' : t.status !== 'done'));
  const score = (t) => words.filter((w) => String(t.title || '').toLowerCase().includes(w)).length;
  const found = open.map((t) => ({ t, n: score(t) })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, 3).map((x) => x.t);
  if (!found.length) return { error: `задачу по словам «${query}» не нашёл` };
  let patch = {};
  if (action === 'done') patch = { status: 'done' };
  if (action === 'reopen') patch = { status: 'open' };
  if (action === 'due') { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { error: 'нужна дата YYYY-MM-DD' }; patch = { dueDate: value }; }
  if (action === 'assign') { const who = STAFF.find((x) => x.name.toLowerCase().includes(String(value).toLowerCase()) || x.aka.some((a) => a.toLowerCase() === String(value).toLowerCase())); if (!who) return { error: `сотрудника «${value}» не знаю` }; patch = { assignedTo: who.name, assignedToUid: who.uid }; }
  if (action === 'priority') { if (!['high', 'normal', 'low'].includes(value)) return { error: 'priority: high/normal/low' }; patch = { priority: value }; }
  if (action === 'note') { if (!String(value).trim()) return { error: 'пустая заметка' }; patch = { note: String(value).slice(0, 1500) }; }
  proposals.push({ action, value, patch, tasks: found.map((t) => ({ id: t.id, title: t.title, before: action === 'note' ? {} : Object.fromEntries(Object.keys(patch).map((k) => [k, t[k] ?? ''])) })) });
  return { proposed: true, candidates: found.map((t) => t.title), note: 'Скажи человеку, что ниже кнопка подтверждения; сам ничего не меняй.' };
}
async function sendProposals(chatId, threadId, proposals) {
  for (const p of proposals) {
    const id = Math.random().toString(36).slice(2, 10);
    state.changes = state.changes || {};
    state.changes[id] = { ...p, at: Date.now() };
    const ids = Object.keys(state.changes); if (ids.length > 40) delete state.changes[ids[0]];
    saveState();
    const label = p.action === 'note' ? `заметка: «${String(p.value).slice(0, 60)}${String(p.value).length > 60 ? '…' : ''}»` : `${TASK_ACTIONS[p.action]}${p.value ? ` ${p.value}` : ''}`;
    const rows = p.tasks.map((t, i) => [{ text: `✅ ${label}: ${t.title.slice(0, 45)}`, callback_data: `tc:${id}:${i}` }]);
    rows.push([{ text: 'Отмена', callback_data: `tn:${id}` }]);
    await sendIn(chatId, threadId, p.tasks.length > 1 ? `Нашёл несколько задач — какую ${esc(label)}?` : `Подтверди: ${esc(label)} — «${esc(p.tasks[0].title)}»`, { reply_markup: { inline_keyboard: rows } });
  }
}
// guarded: the field still holds what was seen when proposed; the old values go to the activity log
async function applyTaskChange(change, index, actor) {
  const t = change.tasks[Number(index)];
  if (!t) throw new Error('нет такой задачи');
  const crmUser = STAFF.find((x) => x.uid === actor.crmUid) || DEFAULT_ASSIGNEE;
  const ref = db.collection('tasks').doc(t.id);
  const nowIso = new Date().toISOString();
  await db.runTransaction(async (tr) => {
    const cur = (await tr.get(ref)).data();
    if (!cur) throw new Error('задача удалена');
    for (const [k, v] of Object.entries(t.before)) if ((cur[k] ?? '') !== v) throw new Error('задачу уже изменили — повтори вопрос');
    if (change.patch.note) {
      // a note is a comment on the task (the CRM shows task replies), the same shape as the CRM writes
      const reply = { id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`, text: change.patch.note, byUid: crmUser.uid, byName: `${crmUser.name} (Паспарту)`, createdAt: nowIso, seenBy: [crmUser.uid] };
      tr.set(ref, { replies: [...(cur.replies || []), reply].slice(-30), lastReplyAt: nowIso, lastReplyBy: reply.byName, lastReplyByUid: crmUser.uid, lastReplyText: reply.text, lastReplySeenBy: [crmUser.uid] }, { merge: true });
      tr.create(db.collection('activityLog').doc(), { type: 'task.reply', label: 'Ülesandele vastati (Telegram)', meta: { taskId: t.id, taskTitle: t.title, reply: reply.text.slice(0, 300), source: 'telegram' }, studentId: '', studentName: '', byUid: crmUser.uid, byName: crmUser.name, byRole: crmUser.role, createdAt: nowIso, date: nowIso.slice(0, 10) });
      return;
    }
    const next = { ...change.patch, updatedAt: nowIso, updatedByUid: crmUser.uid, updatedByName: crmUser.name, updatedVia: 'telegram' };
    if (change.patch.status) { const done = change.patch.status === 'done'; Object.assign(next, { doneAt: done ? tallinnToday() : '', doneByUid: done ? crmUser.uid : '', doneByName: done ? crmUser.name : '' }); }
    tr.set(ref, next, { merge: true });
    tr.create(db.collection('activityLog').doc(), { type: change.patch.status === 'done' ? 'task.done' : 'task.updated', label: 'Ülesannet muudeti (Telegram)', meta: { taskId: t.id, taskTitle: t.title, before: t.before, after: change.patch, source: 'telegram' }, studentId: '', studentName: '', byUid: crmUser.uid, byName: crmUser.name, byRole: crmUser.role, createdAt: nowIso, date: nowIso.slice(0, 10) });
  });
  log('task changed', t.id, JSON.stringify(change.patch));
  return t;
}

// ---------- по расписанию (owner 2026-12-03: „улучшаем дальше”): утро и вечер, текст только из данных CRM ----------
// 07:30 Павлу в личку — его день; 08:00 в рабочий чат — день школы; 21:00 Павлу — завтра и хвосты сегодняшнего дня.
const OWNER_CHAT = () => Object.entries(state.users || {}).find(([, u]) => u.crmUid === DEFAULT_ASSIGNEE.uid)?.[0];
const GROUP_CHAT = () => Object.keys(state.groups || {})[0];
const list = (arr, max = 12) => arr.slice(0, max).map((x) => `• ${esc(x)}`).join('\n') + (arr.length > max ? `\n• … и ещё ${arr.length - max}` : '');
const dayName = (iso) => new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${iso}T12:00:00Z`));
async function ownerMorning() {
  const b = await crm('brief', { date: tallinnToday(), teacher: OWNER.teacherKey }, true);
  const parts = [`☕ <b>Доброе утро, ${OWNER.nick}.</b> ${esc(dayName(b.day))}`];
  parts.push(b.mine.length ? `<b>Твои уроки (${b.mine.length}):</b>\n${list(b.mine, 20)}` : 'Уроков у тебя сегодня нет. Подозрительно.');
  if (b.windows.length) parts.push(`<b>Окна:</b> ${esc(b.windows.join(', '))}`);
  if (b.overlaps.length) parts.push(`👥 <b>В одно время (объединённые или накладка?):</b>\n${list(b.overlaps)}`);
  const myUnmarked = b.unmarkedYesterday.filter((x) => new RegExp(`\\(${OWNER.teacherKey}\\)$`).test(x));
  if (myUnmarked.length) parts.push(`<b>Не отмечено вчера:</b>\n${list(myUnmarked)}`);
  const myTasks = b.tasksDue.filter((x) => x.includes(`— ${OWNER.teacherKey}`));
  if (myTasks.length) parts.push(`<b>Задачи со сроком:</b>\n${list(myTasks, 8)}`);
  return parts.join('\n\n');
}
async function schoolMorning() {
  const b = await crm('brief', { date: tallinnToday() }, false);
  const parts = [`🌅 <b>Доброе утро, команда.</b> ${esc(dayName(b.day))} · уроков сегодня: ${b.lessons}`];
  const teachers = Object.entries(b.byTeacher).map(([t, l]) => `${t.split(' ')[0]}: ${l.length}`);
  if (teachers.length) parts.push(esc(teachers.join(' · ')));
  if (b.unmarkedYesterday.length) parts.push(`<b>Вчера не отмечено (${b.unmarkedYesterday.length}):</b>\n${list(b.unmarkedYesterday)}`);
  if (b.tasksDue.length) parts.push(`<b>Задачи на сегодня и просроченные (${b.tasksDue.length}):</b>\n${list(b.tasksDue, 10)}`);
  if (b.invoicesDue.count) parts.push(`<b>Счета со сроком до 3 дней:</b> ${b.invoicesDue.count} на ${esc(b.invoicesDue.sum)}${b.invoicesDue.overdue ? ` (просрочено ${b.invoicesDue.overdue})` : ''}`);
  if (b.packagesEmpty.length) parts.push(`<b>Пакеты на исходе:</b>\n${list(b.packagesEmpty)}`);
  try { const line = await unreadByTeacherLine(); if (line) parts.push(line); } catch (e) { log('unread line', e.message); }
  try { const r = await crm('at_risk', {}, false); if (r.atRisk) parts.push(`<b>⚠️ В зоне риска (${r.atRisk}) — связаться:</b>\n${list(r.list, 8)}`); } catch (e) { log('at_risk', e.message); }
  return parts.join('\n\n');
}
async function ownerEvening() {
  const tomorrow = (() => { const d = new Date(`${tallinnToday()}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); })();
  const b = await crm('brief', { date: tomorrow, teacher: OWNER.teacherKey }, true);
  const parts = [`🌙 <b>Завтра</b> ${esc(dayName(b.day))}: ${b.mine.length ? `${b.mine.length} уроков, ${esc(b.firstLast)}` : 'уроков нет'}`];
  if (b.mine.length) parts.push(list(b.mine, 20));
  if (b.windows.length) parts.push(`<b>Окна:</b> ${esc(b.windows.join(', '))}`);
  if (b.overlaps.length) parts.push(`👥 <b>В одно время (объединённые или накладка?):</b>\n${list(b.overlaps)}`);
  const todayUnmarked = b.unmarkedYesterday.filter((x) => new RegExp(`\\(${OWNER.teacherKey}\\)$`).test(x));
  const ownerTg = Number(OWNER_CHAT());
  try { const sum = await daySummary(ownerTg); if (sum) parts.push(`<b>📒 Сводка дня по личке:</b>\n${esc(sum).slice(0, 2500)}`); } catch (e) { log('day summary', e.message); }
  const waits = waitingList(ownerTg);
  if (waits.length) parts.push(`<b>Ждут твоего ответа:</b>\n${list(waits, 8)}`);

  return parts.join('\n\n');
}
async function mondayReport() {
  const r = await crm('weekly_report', {}, false);
  const pct = (a, b) => (b ? `${Math.round((a / b) * 100)} %` : '—');
  return [`📊 <b>Неделя ${esc(r.period)}</b>`,
    `Harjuta: ≥3 дней — <b>${r.practice3plus}</b> из ${r.learnerAccounts} (${pct(r.practice3plus, r.learnerAccounts)}), хоть раз — ${r.practiceAny}${r.topPractice.length ? `\nМолодцы: ${esc(r.topPractice.join(', '))}` : ''}`,
    `Заходили в кабинет: ${r.logins} из ${r.learnerAccounts}`,
    `Домашние: выполнено ${r.homework.done} из ${r.homework.given} (${pct(r.homework.done, r.homework.given)})`,
    `Неотмеченные уроки: ${r.unmarkedLessons}${Object.keys(r.unmarkedByTeacher).length ? ` (${esc(Object.entries(r.unmarkedByTeacher).map(([t, n]) => `${t} ${n}`).join(', '))})` : ''}`].join('\n\n');
}
const SCHEDULE = [
  // morning briefs catch up until 12:00 if the Mac slept through them (2026-12-03: battery ran out at night)
  { at: '07:30', key: 'ownerMorning', chat: OWNER_CHAT, make: ownerMorning, catchUp: 270 },
  { at: '08:00', key: 'schoolMorning', chat: GROUP_CHAT, make: schoolMorning, catchUp: 240 },
  { at: '21:00', key: 'ownerEvening', chat: OWNER_CHAT, make: ownerEvening },
  { at: '09:00', key: 'mondayReport', chat: GROUP_CHAT, make: mondayReport, weekday: 1 },
];
const tallinnTime = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
// the Mac is the server: warn the owner once when it runs on battery and drops below 25 % (2026-12-03: died at night at 1 %)
let lastBattCheck = 0;
function tickBattery() {
  if (Date.now() - lastBattCheck < 10 * 60000) return; lastBattCheck = Date.now();
  require('child_process').exec('pmset -g batt', (err, out) => {
    if (err) return;
    const pct = Number((out.match(/(\d+)%/) || [])[1]); const onBattery = /Battery Power/.test(out);
    state.battWarned = state.battWarned || false;
    if (!onBattery) { if (state.battWarned) { state.battWarned = false; saveState(); } return; }
    if (pct < 25 && !state.battWarned && OWNER_CHAT()) {
      state.battWarned = true; saveState();
      send(OWNER_CHAT(), `🔋 Мак-сервер на батарее, осталось ${pct} %. Подключи зарядку, иначе я усну и утренние сводки не придут.`).catch(() => {});
    }
  });
}
async function tickSchedule() {
  tickBattery();
  state.sent = state.sent || {};
  const today = tallinnToday(); const now = tallinnTime();
  // a one-time unmute asked by the owner (2026-12-03: „утром включишь”): state.unmuteOn = 'YYYY-MM-DD HH:MM'
  if (state.unmuteOn && `${today} ${now}` >= state.unmuteOn) { require('child_process').exec('osascript -e "set volume without output muted"'); log('unmuted'); delete state.unmuteOn; saveState(); }
  for (const job of SCHEDULE) {
    // due when its time has come today and it was not sent today; a job more than 2 h late (the Mac slept) is skipped
    const late = (() => { const [h, m] = job.at.split(':').map(Number); const [nh, nm] = now.split(':').map(Number); return nh * 60 + nm - (h * 60 + m); })();
    if (late < 0 || late > (job.catchUp || 120) || state.sent[job.key] === today) continue;
    if (job.weekday !== undefined && new Date(`${today}T12:00:00Z`).getUTCDay() !== job.weekday) continue;
    const chat = job.chat();
    if (!chat) continue;
    state.sent[job.key] = today; saveState();
    try { const body = await job.make(); await send(chat, late > 30 ? `<i>⏰ С опозданием: Мак спал.</i>\n\n${body}` : body); log('sent', job.key, late > 30 ? `late ${late}m` : ''); } catch (e) { log('schedule', job.key, e.stack); }
  }
}


// ---------- «я научился» (owner 2026-12-03: „пускай он сообщает о том, что научился делать”) ----------
// changelog.json: [{ id, text }]; every entry not yet announced goes to the work chat once, after a restart
async function announceNewSkills() {
  let entries = [];
  try { entries = JSON.parse(fs.readFileSync(path.join(DIR, 'changelog.json'), 'utf8')); } catch { return; }
  state.announced = state.announced || [];
  const fresh = entries.filter((e) => e.id && !state.announced.includes(e.id));
  const chat = GROUP_CHAT();
  if (!fresh.length || !chat) return;
  const text = `🆕 <b>Паспарту обновился. Теперь я умею:</b>\n\n${fresh.map((e) => `• ${esc(e.text)}`).join('\n\n')}`;
  await send(chat, text);
  state.announced.push(...fresh.map((e) => e.id)); saveState();
  log('announced', fresh.map((e) => e.id).join(','));
}


// ---------- личный помощник: ваша личка через «Telegram для бизнеса» (owner 2026-12-03: „7 сделай, используя мой комп”) ----------
// READ-ONLY: the bot never sends anything through the business connection (no business_connection_id is ever passed),
// so it cannot answer anyone in the owner's name. Messages are parsed by the local model only. Every found event,
// promise or request comes to the owner's own chat with the bot, with buttons (reminder / dismiss); nothing is written
// to the CRM. Messages are kept only per chat in memory and a short tail in state (for „who waits for an answer”).
const PERSONAL_PAUSE_MS = 120000;
const personalBufs = new Map(); // chatId → { lines, name, timer }
function ownerOfConnection(connectionId) {
  const c = state.business?.[connectionId];
  return c && c.enabled !== false ? c : null;
}
async function onBusinessConnection(bc) {
  state.business = state.business || {};
  state.business[bc.id] = { userId: bc.user?.id, crmUid: userOf(bc.user)?.crmUid || '', chatId: bc.user_chat_id, enabled: bc.is_enabled !== false, canReply: Boolean(bc.can_reply || bc.rights?.can_reply), at: new Date().toISOString() };
  saveState();
  log('business connection', bc.id, bc.is_enabled !== false ? 'on' : 'off');
  const paired = userOf(bc.user);
  if (!paired) return null;
  return send(bc.user_chat_id, bc.is_enabled !== false
    ? `🔗 Подключился к вашей личке.\nЧитаю переписку и присылаю сюда: события и встречи, ваши обещания, кто ждёт ответа. <b>Отвечать от вашего имени не буду никогда.</b>${bc.can_reply || bc.rights?.can_reply ? '\n\n⚠️ В настройках у бота включено право отвечать — его лучше выключить: Настройки → Telegram для бизнеса → Чат-боты → права.' : ''}`
    : '🔌 Отключился от вашей лички. Больше её не читаю.');
}
async function onBusinessMessage(m) {
  const conn = ownerOfConnection(m.business_connection_id);
  if (!conn) return null;
  const mine = m.from?.id === conn.userId;
  const chatName = [m.chat.first_name, m.chat.last_name].filter(Boolean).join(' ') || m.chat.title || m.chat.username || 'контакт';
  const text = m.text || m.caption || '';
  // who waits for an answer: the contact's last message time vs the owner's last reply (kept per chat)
  state.waiting = state.waiting || {};
  const wKey = `${conn.userId}:${m.chat.id}`;
  const w = state.waiting[wKey] || { name: chatName, owner: conn.userId };
  const at = (m.date || Date.now() / 1000) * 1000;
  if (mine) { w.answeredAt = Math.max(w.answeredAt || 0, at); } else { w.lastFromThem = Math.max(w.lastFromThem || 0, at); w.lastText = text.slice(0, 160); w.name = chatName; }
  state.waiting[wKey] = w; saveState();
  if (!text) return null;
  appendDayLog(conn.userId, chatName, `${mine ? 'я' : chatName}: ${text}`, new Date((m.date || Date.now() / 1000) * 1000));
  const person = STAFF.find((x) => x.uid === conn.crmUid) || STAFF.find((x) => x.uid === userOf({ id: conn.userId })?.crmUid);
  const first = person ? (person.aka?.[0] || person.name.split(' ')[0]) : 'Владелец';
  const bufKey = `${conn.userId}:${m.chat.id}`;
  const buf = personalBufs.get(bufKey) || { lines: [], name: chatName, ownerChat: conn.chatId, person, first, chatKey: bufKey };
  buf.lines.push(`${mine ? first : chatName}: ${text}`.slice(0, 1000));
  if (buf.lines.length > 40) buf.lines.shift();
  clearTimeout(buf.timer);
  personalBufs.set(bufKey, buf);
  buf.timer = setTimeout(() => processPersonal(bufKey).catch((e) => log('personal', e.stack)), PERSONAL_PAUSE_MS);
  return null;
}
const PERSONAL_SCHEMA = { type: 'object', properties: { items: { type: 'array', items: { type: 'object', properties: {
  kind: { type: 'string', enum: ['event', 'promise', 'request'] }, what: { type: 'string' }, date: { type: 'string' }, time: { type: 'string' }, fromTime: { type: 'string' }, remindAt: { type: 'string' },
}, required: ['kind', 'what', 'date', 'time', 'fromTime', 'remindAt'] } } }, required: ['items'] };
async function processPersonal(chatId) {
  const buf = personalBufs.get(chatId); personalBufs.delete(chatId);
  if (!buf || !buf.lines.length) return;
  const who = buf.first || OWNER.first;
  const system = `Ты личный помощник: ${who} (${buf.person ? `${buf.person.role === 'admin' ? 'работает в языковой школе' : 'работает в языковой школе'}` : 'владелец'}, Таллинн). Ниже кусок личной переписки (${who} — это «${who}» в репликах) с «${state.contactNames?.[buf.chatKey] || buf.name}». Найди только то, что требует действий от ${who}:
- event: встреча, визит, урок, дело с датой/временем (врач, «в субботу в 12», «давай в четверг в 17»);
- promise: ${who} пообещал(а) что-то сделать («скину завтра», «позвоню вечером», «оплачу до пятницы»);
- request: ${who} о чём-то просят и ждут ответа или действия.
Шутки, болтовня, уже сделанное — не включай. Ничего не нашёл — пустой список.
Сегодня ${tallinnToday()} (${weekday()}). ${weekDates()}
date: YYYY-MM-DD или пусто; time: HH:MM или пусто — НОВОЕ время; fromTime: HH:MM — если это ПЕРЕНОС (урок/встреча стояли в одно время и договорились на другое, «в 12 стоит — давай в 11»), прежнее время, иначе пусто; remindAt: «YYYY-MM-DD HH:MM» — когда разумно напомнить (за 1–2 часа до события, утром в день обещания), или пусто. what — коротко по-русски, с именем собеседника.`;
  const res = await ollama({ model: MODEL, stream: false, format: PERSONAL_SCHEMA, options: { temperature: 0.1 }, ...(/^(qwen3|gemma4)/.test(MODEL) ? { think: false } : {}), messages: [{ role: 'system', content: system }, { role: 'user', content: buf.lines.join('\n') }] });
  const items = ((parseJson(res.message?.content) || {}).items || []).filter((x) => String(x.what || '').trim()).slice(0, 5);
  log('personal parse', buf.name, buf.lines.length, items.length);
  for (const it of items) await sendPersonalItem(buf.ownerChat, buf.name, it, buf.person, buf.chatKey);
}
// the contact behind a personal chat, learned from the calendar (2026-12-03: a student's Telegram nick „leftsoon”
// instead of her name): chatKey → CRM student name, kept in state.contactNames
async function sendPersonalItem(ownerChat, name, it, person, chatKey = '') {
  const icon = { event: '📅', promise: '🤝', request: '❓' }[it.kind] || '•';
  state.contactNames = state.contactNames || {};
  let shown = state.contactNames[chatKey] ? `${state.contactNames[chatKey]} (${name})` : name;
  const when = [it.date ? dayName(it.date) : '', it.time || ''].filter(Boolean).join(', ');
  let conflict = ''; let moved = '';
  if (it.kind === 'event' && it.date && it.time) {
    try {
      const b = await crm('brief', { date: it.date, teacher: person ? person.name.split(' ')[0] : OWNER.teacherKey }, person ? person.uid === DEFAULT_ASSIGNEE.uid : true);
      const toMin = (x) => { const [h, mm] = String(x).split(':').map(Number); return h * 60 + (mm || 0); };
      const span = (l) => l.split(' ')[0].split('–').map(toMin);
      const t = toMin(it.time);
      // a move: the lesson that stood at the old time is this contact's lesson — it is not a clash with itself
      let own = '';
      if (/^\d{1,2}:\d{2}$/.test(it.fromTime || '')) {
        own = b.mine.find((l) => span(l)[0] === toMin(it.fromTime)) || '';
        if (own) {
          const student = own.replace(/^\S+\s+/, '').replace(/\s*\(.*$/, '').trim();
          const len = span(own)[1] - span(own)[0];
          if (student && chatKey) { state.contactNames[chatKey] = student; saveState(); shown = `${student} (${name})`; }
          moved = `\n🔁 <b>Перенос урока:</b> ${esc(student || own)} ${esc(it.fromTime)} → ${esc(it.time)}. В календаре CRM пока стоит ${esc(it.fromTime)}.`;
          it.move = { date: it.date, fromTime: it.fromTime.padStart(5, '0'), toTime: it.time.padStart(5, '0'), teacher: person ? person.name.split(' ')[0] : OWNER.teacherKey, student };
          it.length = len;
        }
      }
      const len = it.length || 60;
      // a real clash only: the new time overlaps another lesson (back to back is fine)
      const hit = b.mine.filter((l) => l !== own).filter((l) => { const [a, z] = span(l); return t < z && t + len > a; });
      if (hit.length) conflict = `\n⚠️ <b>Накладка:</b> в это время у тебя ${esc(hit.join(', '))}`;
    } catch (e) { log('conflict', e.message); }
  }
  const id = Math.random().toString(36).slice(2, 10);
  state.personal = state.personal || {}; state.personal[id] = { ...it, name, at: Date.now() };
  const ids = Object.keys(state.personal); if (ids.length > 60) delete state.personal[ids[0]];
  saveState();
  const remind = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(it.remindAt || '') ? it.remindAt : '';
  const rows = [[...(remind ? [{ text: `⏰ Напомнить ${remind.slice(8, 10)}.${remind.slice(5, 7)} ${remind.slice(11)}`, callback_data: `pr:${id}` }] : []), { text: '⏰ Завтра 9:00', callback_data: `pm:${id}` }, { text: '✕', callback_data: `px:${id}` }]];
  // only the owner's own lessons (the worker writes only for the owner); a staff member's personal chat gets the hint only
  if (it.move && (!person || person.uid === DEFAULT_ASSIGNEE.uid)) rows.unshift([{ text: `📅 Перенести в календаре ${it.move.fromTime} → ${it.move.toTime}`, callback_data: `pv:${id}` }]);
  await send(ownerChat, `${icon} <b>${esc(it.what)}</b>${when ? `\n${esc(when)}` : ''}\n<i>из переписки с ${esc(shown)}</i>${moved}${conflict}`, { reply_markup: { inline_keyboard: rows } });
}
async function onPersonalCallback(q, kind, id) {
  const it = state.personal?.[id];
  if (!it) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже решено' });
  // „📅 Перенести в календаре” — the owner's yes by button (2026-12-03); the reminder buttons stay
  if (kind === 'pv') {
    const me = userOf(q.from);
    if (!it.move || me?.crmUid !== DEFAULT_ASSIGNEE.uid) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Переносить может только Павел' });
    let note;
    try {
      const r = await crm('move_lesson', { ...it.move, actor: `${OWNER.first} через Паспарту` }, true, true);
      note = r.ok ? `✅ Перенёс в календаре: ${r.student || it.move.student} ${it.move.fromTime} → ${it.move.toTime}. Отменить можно в календаре CRM (перетащить обратно).` : `Не перенёс: ${r.reason}.`;
      log('lesson moved', JSON.stringify(it.move), r.ok ? 'ok' : r.reason);
    } catch (e) { note = `Не получилось: ${e.message}`; }
    delete it.move; saveState();
    const kb = (q.message.reply_markup?.inline_keyboard || []).filter((row) => !row.some((b) => String(b.callback_data || '').startsWith('pv:')));
    await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: `${q.message.text}\n\n${note}`, reply_markup: { inline_keyboard: kb } }).catch(() => {});
    return tg('answerCallbackQuery', { callback_query_id: q.id });
  }
  delete state.personal[id]; saveState();
  let note = '✕ Ок, пропускаю.';
  if (kind === 'pr' || kind === 'pm') {
    const tomorrow = (() => { const d = new Date(`${tallinnToday()}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); })();
    const at = kind === 'pr' ? it.remindAt : `${tomorrow} 09:00`;
    const r = addReminder({ when: at, text: `${it.what} (${it.name})` }, { chatId: q.message.chat.id, threadId: 0, who: '' });
    note = r.ok ? `⏰ Напомню ${at.slice(8, 10)}.${at.slice(5, 7)} в ${at.slice(11)}.` : `Не получилось: ${r.error}`;
  }
  await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: `${q.message.text}\n\n${note}` }).catch(() => {});
  return tg('answerCallbackQuery', { callback_query_id: q.id });
}
// evening: who has been waiting for the owner's answer more than 3 hours (from the business chats)
function waitingList(ownerTgId = null) {
  const now = Date.now();
  return Object.values(state.waiting || {}).filter((w) => (!ownerTgId || !w.owner || w.owner === ownerTgId) && w.lastFromThem && (!w.answeredAt || w.answeredAt < w.lastFromThem) && now - w.lastFromThem > 3 * 3600000 && now - w.lastFromThem < 4 * 86400000)
    .sort((a, b) => a.lastFromThem - b.lastFromThem).map((w) => `${w.name}: «${w.lastText || '…'}»`);
}


// ---------- режим учителя (owner 2026-12-03: „будет напоминать учителям, что им делать”) ----------
// every paired teacher gets in the private chat with the bot: 08:15 the day's lessons (+ the last lesson's focus of
// each student when the night analysis has it), 20:00 today's lessons not marked yet. Read-only.
const teacherChats = () => Object.entries(state.users || {}).map(([chat, u]) => ({ chat, staff: STAFF.find((x) => x.uid === u.crmUid) })).filter((x) => x.staff && x.staff.role === 'teacher');
const teacherKey = (staff) => staff.name.split(' ')[0];
async function teacherMorning(staff) {
  const b = await crm('brief', { date: tallinnToday(), teacher: teacherKey(staff) }, false);
  if (!b.mine.length) return '';
  const parts = [`☀️ <b>Доброе утро, ${esc(teacherKey(staff))}!</b> Сегодня уроков: ${b.mine.length}`, list(b.mine, 20)];
  const lastWeekUnmarked = b.unmarkedYesterday.filter((x) => x.endsWith(`(${teacherKey(staff)})`));
  if (lastWeekUnmarked.length) parts.push(`<b>Вчера не отмечено:</b>\n${list(lastWeekUnmarked)}\nОтметь в CRM, пожалуйста — по отметкам считаются счета и зарплата.`);
  return parts.join('\n\n');
}
async function teacherEvening(staff) {
  const tomorrow = (() => { const d = new Date(`${tallinnToday()}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); })();
  const b = await crm('brief', { date: tomorrow, teacher: teacherKey(staff) }, false);
  const today = b.unmarkedYesterday.filter((x) => x.endsWith(`(${teacherKey(staff)})`));
  if (!today.length) return '';
  return `🌙 <b>${esc(teacherKey(staff))}, не отмечены сегодняшние уроки (${today.length}):</b>\n${list(today)}\n\nОтметь в CRM → Kalender (Toimus / Puudus). 10 секунд на урок.`;
}
// 21:00 to everyone else connected through „Telegram для бизнеса” (the owner gets it in his evening brief)
async function tickBusinessEvening() {
  const now = tallinnTime(); const today = tallinnToday();
  const [nh, nm] = now.split(':').map(Number); const late = nh * 60 + nm - 21 * 60;
  if (late < 0 || late > 120) return;
  state.sent = state.sent || {};
  for (const c of Object.values(state.business || {})) {
    if (c.enabled === false || String(c.chatId) === String(OWNER_CHAT())) continue;
    const key = `bizEvening:${c.userId}`;
    if (state.sent[key] === today) continue;
    state.sent[key] = today; saveState();
    const waits = waitingList(c.userId);
    let sum = ''; try { sum = await daySummary(c.userId); } catch (e) { log('day summary', e.message); }
    const parts = [sum ? `<b>📒 Сводка дня по личке:</b>\n${esc(sum).slice(0, 2500)}` : '', waits.length ? `<b>Ждут твоего ответа:</b>\n${list(waits, 10)}` : ''].filter(Boolean);
    if (parts.length) await send(c.chatId, `🌙 ${parts.join('\n\n')}`).catch((e) => log('biz evening', e.message));
  }
}
async function tickMarkLists() {
  const now = tallinnTime(); const today = tallinnToday();
  const [nh, nm] = now.split(':').map(Number); const late = nh * 60 + nm - 20 * 60;
  if (late < 0 || late > 180) return;
  state.sent = state.sent || {};
  for (const [chat, u] of Object.entries(state.users || {})) {
    const staff = STAFF.find((x) => x.uid === u.crmUid);
    if (!staff) continue;
    const key = `markList:${chat}`;
    if (state.sent[key] === today) continue;
    state.sent[key] = today; saveState();
    try { await sendMarkList(chat, staff, today); } catch (e) { log('mark list', e.message); }
  }
}
async function tickTeachers() {
  state.sent = state.sent || {};
  const today = tallinnToday(); const now = tallinnTime();
  for (const [at, kind, make] of [['08:15', 'tMorning', teacherMorning]]) {
    const [h, m] = at.split(':').map(Number); const [nh, nm] = now.split(':').map(Number);
    const late = nh * 60 + nm - (h * 60 + m);
    if (late < 0 || late > 120) continue;
    for (const t of teacherChats()) {
      const key = `${kind}:${t.chat}`;
      if (state.sent[key] === today) continue;
      state.sent[key] = today; saveState();
      try { const text = await make(t.staff); if (text) await send(t.chat, text); } catch (e) { log('teacher', kind, e.message); }
    }
  }
}


// ---------- сводка дня по личке (owner 2026-12-03: „в контексте не понятно про встречи — сводку дай”) ----------
// The day's messages of each connected person are kept in daylog/<telegram id>-<date>.json on this Mac only (7 days),
// and at 21:00 the local model writes a short summary per contact: what was agreed, meetings, what is on the person.
const DAYLOG = path.join(DIR, 'daylog');
function appendDayLog(ownerId, chatName, line, when = new Date()) {
  try {
    fs.mkdirSync(DAYLOG, { recursive: true, mode: 0o700 });
    const file = path.join(DAYLOG, `${ownerId}-${tallinnDay(when)}.json`);
    let data = {}; try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
    (data[chatName] ||= []).push(`${tallinnClock(when)} ${line}`.slice(0, 800));
    if (data[chatName].length > 300) data[chatName].shift();
    fs.writeFileSync(file, JSON.stringify(data), { mode: 0o600 });
    // older than 7 days: removed
    for (const f of fs.readdirSync(DAYLOG)) { const d = (f.match(/(\d{4}-\d{2}-\d{2})\.json$/) || [])[1]; if (d && d < shiftIso(tallinnToday(), -7)) fs.unlinkSync(path.join(DAYLOG, f)); }
  } catch (e) { log('daylog', e.message); }
}
function tallinnDay(d) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Tallinn' }).format(d); }
function tallinnClock(d) { return new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit', hour12: false }).format(d); }
function shiftIso(iso, days) { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + days); return d.toISOString().slice(0, 10); }
async function daySummary(ownerId, day = tallinnToday()) {
  let data = {}; try { data = JSON.parse(fs.readFileSync(path.join(DAYLOG, `${ownerId}-${day}.json`), 'utf8')); } catch { return ''; }
  const chats = Object.entries(data).filter(([, lines]) => lines.length);
  if (!chats.length) return '';
  const text = chats.map(([name, lines]) => `### ${name}\n${lines.slice(-80).join('\n')}`).join('\n\n').slice(0, 24000);
  const res = await ollama({ model: MODEL, stream: false, options: { temperature: 0.2, num_ctx: 32768 }, ...(/^(qwen3|gemma4)/.test(MODEL) ? { think: false } : {}), messages: [
    { role: 'system', content: `Ты личный помощник. Ниже личные переписки за ${day} («я» — владелец). Для КАЖДОГО собеседника, где было что-то важное, одна-две строки: о чём договорились, встречи (с датой/временем), что обещал «я», что просят от «я», что осталось без ответа. Пустую болтовню пропускай. Формат: «Имя — суть». Коротко, по-русски, без выдумок.` },
    { role: 'user', content: text },
  ] });
  return String(res.message?.content || '').trim();
}


// ---------- отметка уроков из Telegram (owner 2026-12-03: „1 2 и 5”) ----------
// 20:00 every paired staff member who taught today gets each unmarked individual lesson with buttons. A tap writes the
// SAME lesson record the CRM calendar writes (lessons/{schedule_<id>_<date>_<student>}, accountingSource crm_v2 — the
// server then moves package credits), as that teacher, created only if it does not exist yet. Cash-paying and group
// lessons are not marked here (the cash goes to the teacher's own box, a group has attendance per child).
const MARKS = { t: 'Toimunud', p: 'Puudus_p', e: 'Puudus_eta' };
const MARK_LABEL = { Toimunud: '✅ Toimus', Puudus_p: '🟡 Puudus (teatas)', Puudus_eta: '🔴 Puudus' };
const lessonDocId = (scheduleId, date, studentId) => `schedule_${scheduleId}_${date}_${studentId}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 240);
async function sendMarkList(chatId, staff, day = tallinnToday()) {
  const list = await crm('unmarked_day', { date: day, teacherUid: staff.uid }, false);
  if (!list.length) return 0;
  state.marks = state.marks || {};
  const head = await send(chatId, `🌙 <b>${esc(staff.name.split(' ')[0])}, отметь уроки за ${esc(day.slice(8, 10))}.${esc(day.slice(5, 7))} (${list.length}):</b>`);
  void head;
  for (const l of list) {
    const id = Math.random().toString(36).slice(2, 10);
    state.marks[id] = { ...l, by: staff.uid, at: Date.now() };
    const text = `${esc(l.time)} · <b>${esc(l.studentName)}</b>${l.duration !== 60 ? ` · ${l.duration} мин` : ''}`;
    const markup = l.cash
      ? { inline_keyboard: [[{ text: '💶 Наличные — отметь в CRM', url: 'https://crm.epkoolitus.ee/calendar' }]] }
      : { inline_keyboard: [[{ text: '✅ Toimus', callback_data: `lm:${id}:t` }, { text: '🟡 Teatas', callback_data: `lm:${id}:p` }, { text: '🔴 Puudus', callback_data: `lm:${id}:e` }]] };
    await send(chatId, text, { reply_markup: markup });
  }
  const ids = Object.keys(state.marks); if (ids.length > 400) ids.slice(0, ids.length - 400).forEach((k) => delete state.marks[k]);
  saveState();
  return list.length;
}
async function onMarkCallback(q, id, code) {
  const l = state.marks?.[id]; const status = MARKS[code];
  const presser = userOf(q.from); const staff = presser && STAFF.find((x) => x.uid === presser.crmUid);
  if (!l || !status) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже отмечено' });
  if (!staff || (staff.uid !== l.teacherUid && staff.role !== 'admin')) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Это урок другого учителя', show_alert: true });
  const ref = db.collection('lessons').doc(lessonDocId(l.scheduleId, l.date, l.studentId));
  const now = new Date().toISOString();
  let already = false;
  try {
    await db.runTransaction(async (t) => {
      const cur = await t.get(ref);
      if (cur.exists) { already = true; return; }
      t.create(ref, { scheduleId: l.scheduleId, occurrenceDate: l.date, studentId: l.studentId, studentName: l.studentName, teacher: l.teacher || staff.name, teacherUid: l.teacherUid || staff.uid, subject: l.subject || 'Eesti keel', topic: '', topicLevel: '', topicModule: '', topicLessonId: '', notes: '', date: l.date, time: l.time, duration: Math.max(5, l.duration || 60), status, accountingSource: 'crm_v2', createdAt: now, createdByUid: staff.uid, createdByName: staff.name, markedVia: 'telegram' });
      if (!l.recurring) t.set(db.collection('schedule').doc(l.scheduleId), { status, updatedAtIso: now }, { merge: true });
      t.create(db.collection('activityLog').doc(), { type: 'lesson.completed', label: `${l.studentName || 'Õpilane'} tund märgitud (Telegram)`, studentId: l.studentId, studentName: l.studentName, byUid: staff.uid, byName: staff.name, byRole: staff.role, createdAt: now, date: l.date, meta: { lessonId: ref.id, scheduleId: l.scheduleId, status, source: 'telegram' } });
    });
  } catch (e) { log('mark', e.message); return tg('answerCallbackQuery', { callback_query_id: q.id, text: `Не получилось: ${e.message}`.slice(0, 190), show_alert: true }); }
  delete state.marks[id]; saveState();
  log('marked', ref.id, status, 'by', staff.name);
  await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: `${esc(l.time)} · <b>${esc(l.studentName)}</b> — ${already ? 'уже было отмечено в CRM' : MARK_LABEL[status]}`, parse_mode: 'HTML', ...(already ? {} : { reply_markup: { inline_keyboard: [[{ text: '↩️ Ошибся — исправлю в CRM', url: 'https://crm.epkoolitus.ee/calendar' }]] } }) }).catch(() => {});
  return tg('answerCallbackQuery', { callback_query_id: q.id, text: already ? 'Уже было отмечено' : 'Отмечено' });
}

// ---------- подсказка перед уроком: за 15 минут ----------
async function tickBeforeLesson() {
  const soon = await crm('starting_soon', { from: 14, to: 16 }, false);
  if (!soon.length) return;
  state.hinted = state.hinted || {};
  const chatOfUid = new Map(Object.entries(state.users || {}).map(([chat, u]) => [u.crmUid, chat]));
  for (const o of soon) {
    if (state.hinted[o.key] || o.isGroup || !o.studentId) continue;
    const chat = chatOfUid.get(o.teacherUid);
    if (!chat) continue;
    state.hinted[o.key] = Date.now(); saveState();
    const h = await crm('student_hint', { studentId: o.studentId }, false).catch(() => null);
    if (!h) continue;
    const parts = [`⏱ <b>${esc(o.time)} — ${esc(h.name)}</b>${h.level ? ` (${esc(h.level)})` : ''}`];
    if (h.lastLesson) parts.push(`Прошлый урок: ${esc(h.lastLesson)}`);
    if (h.analysis?.focus?.length) parts.push(`<b>Над чем работать</b> (запись ${esc(h.analysis.date)}):\n${list(h.analysis.focus, 3)}`);
    if (h.analysis?.examples?.length) parts.push(`Примеры:\n${list(h.analysis.examples, 3)}`);
    if (h.homework) parts.push(`Домашка: ${esc(h.homework)}`);
    await send(chat, parts.join('\n\n')).catch((e) => log('hint', e.message));
  }
  const old = Date.now() - 2 * 86400000;
  for (const [k, t] of Object.entries(state.hinted)) if (t < old) delete state.hinted[k];
}

// ---------- голосовые сообщения: распознаю локально (whisper.cpp, как транскрибатор) ----------
const { execFile } = require('child_process');
const WHISPER = env.WHISPER_BIN || '/opt/homebrew/bin/whisper-cli';
const WHISPER_MODEL = env.WHISPER_MODEL || path.join(require('os').homedir(), 'KeeleSeppTranscriber', 'models', 'ggml-large-v3-turbo.bin');
const FFMPEG = env.FFMPEG_BIN || (fs.existsSync('/opt/homebrew/bin/ffmpeg') ? '/opt/homebrew/bin/ffmpeg' : '/opt/homebrew/opt/ffmpeg-full/bin/ffmpeg');
const run = (bin, args) => new Promise((resolve, reject) => execFile(bin, args, { maxBuffer: 32 * 1024 * 1024, timeout: 180000 }, (err, out, errOut) => (err ? reject(new Error(String(errOut || err.message).slice(0, 300))) : resolve(out))));
async function voiceToText(fileId) {
  const file = await tg('getFile', { file_id: fileId });
  const audio = await download(file.file_path);
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'pasp-voice-'));
  try {
    const src = path.join(tmp, 'in.oga'); const wav = path.join(tmp, 'in.wav');
    fs.writeFileSync(src, audio);
    await run(FFMPEG, ['-y', '-loglevel', 'error', '-i', src, '-ar', '16000', '-ac', '1', wav]);
    const out = await run(WHISPER, ['-m', WHISPER_MODEL, '-l', 'auto', '-t', '6', '-f', wav, '-nt', '-np']);
    return String(out).replace(/\s+/g, ' ').trim();
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

// ---------- Паспарту в группе (owner 2026-12-02: „он реально в чате будет сидеть… сам вычленять из нашего пиздежа
// нужное и всем раздавать задачи”) ----------
// Reads every message of a group where a paired user talks (privacy mode off or the bot is a group admin). After a
// pause it parses the talk; found tasks are announced with a 3-minute „✕” window and then written to CRM by itself.
// Called by name („Паспарту, …”, a reply to it, @mention) it answers in the chat.
const GROUP_PAUSE_MS = Number(env.GROUP_PAUSE_MS) || 90000;
const GROUP_MAX_LINES = 30;
const COMMIT_MS = Number(env.COMMIT_MS) || 180000;
const groupBufs = new Map(); // `${chatId}:${threadId}` → { chatId, threadId, lines, images, timer, title }
const groupHistory = new Map(); // same key → last 40 lines (context for answers)
const nameOf = (u = {}) => [u.first_name, u.last_name].filter(Boolean).join(' ') || u.username || '';
const CALLED = /(^|[^а-яё])(пасп[ао]рт[уоа]|паспорту|passepartout|пасик)/i;

function groupAllowed(m) {
  state.groups = state.groups || {};
  const id = String(m.chat.id);
  if (!state.groups[id] && userOf(m.from)) { state.groups[id] = { title: m.chat.title || '', since: new Date().toISOString() }; saveState(); log('group on', id, m.chat.title || ''); }
  return Boolean(state.groups[id]);
}
function pushHistory(key, line) {
  const h = groupHistory.get(key) || [];
  h.push(line); if (h.length > 40) h.shift();
  groupHistory.set(key, h);
}
async function onGroupMessage(m) {
  if (!groupAllowed(m)) return null;
  const threadId = m.is_topic_message ? m.message_thread_id : 0;
  const key = `${m.chat.id}:${threadId}`;
  const body = m.text || m.caption || '';
  const line = body ? `${nameOf(m.from)}: ${body}` : '';
  if (line) pushHistory(key, line);
  const called = CALLED.test(body) || new RegExp(`@${BOT_USERNAME}`, 'i').test(body) || m.reply_to_message?.from?.username === BOT_USERNAME;
  if (called) {
    // detached: a 20–60 s answer must not hold the other updates (buttons, messages)
    return void handleCalled(m, key, threadId, body).catch((e) => log('called', e.stack));
  }
  return gatherGroup(m, key, threadId, body, line);
}
async function handleCalled(m, key, threadId, body) {
  {
    const memo = memoryCommand(body, m.from);
    if (memo) return sendIn(m.chat.id, threadId, esc(memo), { reply_to_message_id: m.message_id });
    // a reply to Паспарту that corrects him: offer to remember, then answer as usual
    if (m.reply_to_message?.from?.username === BOT_USERNAME) await offerToRemember(m, threadId);
    return answerInGroup(m, key, threadId, body);
  }
}
async function gatherGroup(m, key, threadId, body, line) {
  if (!line && !m.photo) return null;
  const buf = groupBufs.get(key) || { chatId: m.chat.id, threadId, lines: [], images: [], title: m.chat.title || '' };
  if (line) buf.lines.push(line);
  if (m.photo && buf.images.length < 3) { try { const b = await photoBase64(m); if (b) buf.images.push(b); } catch {} }
  clearTimeout(buf.timer);
  groupBufs.set(key, buf);
  if (buf.lines.length >= GROUP_MAX_LINES) return processGroup(key);
  buf.timer = setTimeout(() => processGroup(key).catch((e) => log('group', e.stack)), GROUP_PAUSE_MS);
  return null;
}
const sendIn = (chatId, threadId, text, extra = {}) => send(chatId, text, { ...(threadId ? { message_thread_id: threadId } : {}), ...extra });
const norm = (t) => String(t || '').toLowerCase().replace(/[^a-zа-яё0-9]+/gi, ' ').trim();
async function processGroup(key, { force = false } = {}) {
  const buf = groupBufs.get(key); groupBufs.delete(key);
  if (!buf || (!buf.lines.length && !buf.images.length)) return;
  clearTimeout(buf.timer);
  const text = buf.lines.join('\n');
  let tasks = await extractTasks(text, buf.images);
  // already written or already proposed: not again
  const seen = new Set([...(state.recentTitles || []).map(norm)]);
  tasks = tasks.filter((t) => !seen.has(norm(t.title)));
  log('group parse', key, buf.lines.length, tasks.length);
  if (!tasks.length) { if (force) await sendIn(buf.chatId, buf.threadId, 'Перечитал — задач тут не вижу. Только чувства. 🙂'); return; }
  const id = Math.random().toString(36).slice(2, 10);
  const draft = { chatId: buf.chatId, threadId: buf.threadId, text, at: new Date().toISOString(), chatTitle: buf.title, tasks, group: true };
  state.drafts[id] = draft; saveState();
  const msg = await sendIn(buf.chatId, buf.threadId, groupDraftText(draft), { reply_markup: groupKeyboard(id, draft) });
  draft.messageId = msg.message_id; saveState();
  // owner 2026-12-03: „перед любым действием с данными системы сначала наше да или нет через кнопки” — no auto-commit
}
function groupDraftText(draft, done = false) {
  const kept = draft.tasks.filter((t) => t.keep);
  const lines = draft.tasks.map((t, i) => `${t.keep ? (done ? '📌' : `${i + 1}.`) : '✕'} ${t.keep ? '' : '<s>'}<b>${esc(t.title)}</b>${t.keep ? '' : '</s>'}\n   <i>${esc(t.assignedTo.split(' ')[0])} · ${fmtDate(t.dueDate)}${t.priority === 'high' ? ' · срочно' : ''}</i>`);
  if (done) return kept.length ? `📌 Записал в CRM → Ülesanded:\n\n${lines.filter((l) => !l.startsWith('✕')).join('\n')}` : '✕ Ничего не записал — всё отменили.';
  return `📝 Нашёл в разговоре задачи. Записать в CRM? (✕ — снять лишнюю)\n\n${lines.join('\n\n')}`;
}
function groupKeyboard(id, draft) {
  const row = draft.tasks.map((t, i) => ({ text: `${t.keep ? '✕' : '↩️'} ${i + 1}`, callback_data: `g:${id}:${i}` }));
  return { inline_keyboard: [row.slice(0, 6), [{ text: '✅ Да, записать', callback_data: `gc:${id}` }, { text: '✕ Нет', callback_data: `gx:${id}` }]] };
}
async function commitGroup(id) {
  const draft = state.drafts[id];
  if (!draft || draft.done) return;
  draft.done = true; saveState();
  const kept = draft.tasks.filter((t) => t.keep);
  draft.tasks.forEach((t) => remember(t.keep ? 'pos' : 'neg', t));
  let ids = [];
  if (kept.length) ids = await createTasks(draft, { crmUid: draft.byUid || DEFAULT_ASSIGNEE.uid });
  state.recentTitles = [...(state.recentTitles || []), ...draft.tasks.map((t) => t.title)].slice(-80); saveState();
  log('group created', ids.join(','));
  await tg('editMessageText', { chat_id: draft.chatId, message_id: draft.messageId, text: groupDraftText(draft, true), parse_mode: 'HTML' }).catch((e) => log('edit', e.message));
}
async function onGroupCallback(q, kind, id, index) {
  const draft = state.drafts[id];
  if (!draft || draft.done) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже записано' });
  if (kind === 'g') { const t = draft.tasks[Number(index)]; if (t) t.keep = !t.keep; }
  if (kind === 'gx') draft.tasks.forEach((t) => { t.keep = false; });
  saveState();
  if (kind === 'gc' || kind === 'gx') { await commitGroup(id); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
  await tg('editMessageText', { chat_id: draft.chatId, message_id: draft.messageId, text: groupDraftText(draft), parse_mode: 'HTML', reply_markup: groupKeyboard(id, draft) }).catch(() => {});
  return tg('answerCallbackQuery', { callback_query_id: q.id });
}

// answers when called by name: short, to the point, a little ironic; never invents facts
async function openTasksSummary() {
  const snap = await db.collection('tasks').where('status', 'in', ['open', 'in_progress']).limit(60).get();
  return snap.docs.map((d) => d.data()).map((t) => `- ${t.title} — ${t.assignedTo || '?'}${t.dueDate ? `, до ${t.dueDate}` : ''}${t.priority === 'high' ? ', срочно' : ''}`).join('\n');
}

// ---------- долгая память (owner 2026-12-02: admin's explanations must be remembered) ----------
// „Паспарту, запомни: …” / a correction answered with [Да] → knowledge-learned.md (who, when). „забудь …” removes it.
// The owner's word wins: a note from the owner is marked and the model is told so.
const LEARNED = path.join(DIR, 'knowledge-learned.md');
const LEARNED_HEAD = `# Запомнил из чата (правила и пояснения команды)\nСлово ${OWNER.gen} главнее: если пояснения расходятся — верь пометке «${OWNER.first}».\n`;
const learnedLines = () => { try { return fs.readFileSync(LEARNED, 'utf8').split('\n').filter((l) => l.startsWith('- ')); } catch { return []; } };
function saveLearned(lines) { fs.writeFileSync(LEARNED, `${LEARNED_HEAD}\n${lines.join('\n')}\n`, { mode: 0o600 }); }
function learn(note, who) {
  const clean = String(note).replace(/\s+/g, ' ').trim().slice(0, 400);
  if (!clean) return false;
  const lines = learnedLines();
  lines.push(`- ${clean} — ${who}, ${tallinnToday()}`);
  saveLearned(lines.slice(-120));
  log('learned', who, clean.slice(0, 80));
  return true;
}
function forget(what) {
  const w = String(what).toLowerCase().trim();
  const lines = learnedLines();
  const keep = lines.filter((l) => !w || !l.toLowerCase().includes(w));
  saveLearned(keep);
  return lines.length - keep.length;
}
const whoIs = (from) => { const u = userOf(from); const st = u && STAFF.find((x) => x.uid === u.crmUid); return st ? st.name.split(' ')[0] : nameOf(from); };
const MEMO = /(?:^|[\s,])(?:запомни|запиши в память|учти на будущее)[:\s,-]+([\s\S]+)/i;
const FORGET = /(?:^|[\s,])забудь[:\s,-]+([\s\S]+)/i;
// returns a reply text when the message was about memory, else null
function memoryCommand(text, from) {
  const f = text.match(FORGET);
  if (f) { const n = forget(f[1]); return n ? `Забыл (${n}). 🧽` : 'Такого не помню — нечего забывать.'; }
  const m = text.match(MEMO);
  if (m && learn(m[1], whoIs(from))) return `Запомнил: «${m[1].trim().slice(0, 200)}». Теперь буду учитывать.`;
  if (/что ты (запомнил|помнишь)|список запомн/i.test(text)) { const l = learnedLines(); return l.length ? `Запомнил ${l.length}:\n${l.slice(-30).join('\n')}` : 'Пока ничего не запоминал.'; }
  return null;
}
// a reply to one of Паспарту's answers that sounds like a correction → offer to remember it
const CORRECTION = /^(нет|не так|неверно|неправильно|ошиб|на самом деле|вообще-то|это не|у него|у неё|у нее|не\s)/i;
async function offerToRemember(m, threadId) {
  const text = (m.text || '').trim();
  if (!text || !CORRECTION.test(text) || text.length < 8) return false;
  const id = Math.random().toString(36).slice(2, 10);
  state.memos = state.memos || {};
  state.memos[id] = { text, who: whoIs(m.from), at: Date.now() };
  const ids = Object.keys(state.memos); if (ids.length > 30) delete state.memos[ids[0]];
  saveState();
  await sendIn(m.chat.id, threadId, `Понял, поправку учту в этом разговоре. Запомнить надолго?\n«${esc(text.slice(0, 300))}»`, { reply_to_message_id: m.message_id, reply_markup: { inline_keyboard: [[{ text: '🧠 Запомнить', callback_data: `my:${id}` }, { text: 'Нет', callback_data: `mn:${id}` }]] } });
  return true;
}

async function answerInGroup(m, key, threadId, body) {
  await tg('sendChatAction', { chat_id: m.chat.id, action: 'typing', ...(threadId ? { message_thread_id: threadId } : {}) }).catch(() => {});
  // „запиши / поставь задачу / раздай задачи”: parse the talk right now
  if (/запиш|постав.*задач|раздай|задач[уи]? (для|на)|добавь в crm|в црм/i.test(body)) {
    const buf = groupBufs.get(key) || { chatId: m.chat.id, threadId, lines: [], images: [], title: m.chat.title || '' };
    const ctx = (groupHistory.get(key) || []).slice(-15);
    buf.lines = [...new Set([...ctx, ...buf.lines])];
    groupBufs.set(key, buf);
    return processGroup(key, { force: true });
  }
  const history = (groupHistory.get(key) || []).slice(-25).join('\n');
  let answer;
  const proposals = []; const newTasks = []; const invoicePlans = []; const archivePlans = []; const reminderTarget = { chatId: m.chat.id, threadId, who: whoIs(m.from), created: [] };
  const repliedTo = m.reply_to_message ? `(в ответ на сообщение ${m.reply_to_message.from?.username === BOT_USERNAME ? 'твоё' : nameOf(m.reply_to_message.from)}: «${String(m.reply_to_message.text || m.reply_to_message.caption || '').slice(0, 700)}») ` : '';
  try { answer = await agentAnswer(history, `${nameOf(m.from)} пишет тебе ${repliedTo}: ${body}`, { owner: false, proposals, reminderTarget, newTasks, invoicePlans, archivePlans, askerUid: userOf(m.from)?.crmUid || '', askerName: whoIs(m.from) }); } catch (e) { log('agent', e.stack); answer = `Что-то сломалось: ${e.message}`; }
  answer = String(answer || '').slice(0, 3500) || 'Хм. Я задумался и забыл, о чём думал.';
  pushHistory(key, `Паспарту: ${answer}`);
  log('answer', key, String(answer).slice(0, 100).replace(/\n/g, ' '));
  await sendIn(m.chat.id, threadId, esc(answer), { reply_to_message_id: m.message_id });
  await sendReminderButtons(m.chat.id, threadId, reminderTarget.created);
  await sendNewTasks(m.chat.id, threadId, newTasks, body, userOf(m.from)?.crmUid);
  await sendInvoicePlans(m.chat.id, threadId, invoicePlans);
  await sendArchivePlans(m.chat.id, threadId, archivePlans);
  return sendProposals(m.chat.id, threadId, proposals);
}

// ---------- updates ----------
const userOf = (from) => from && state.users[String(from.id)];

// ---------- CRM «Suhtlus» → Telegram (owner 2026-12-03) ----------
// A new message from a student or parent in the CRM comes to the admins and to that student's teacher (only their own
// students — never to the teachers' group, which gets one count line in the morning). „Ответить”: the person writes the
// reply here, sees it once more and it goes to the CRM only after „Отправить”, in that person's own name.
const INCOMING_ROLES = new Set(['student', 'parent']);
const EXTERNAL = new Set(['facebook', 'instagram']);
const chatOfCrmUid = (uid) => Object.entries(state.users || {}).find(([, u]) => u.crmUid === uid)?.[0] || '';
const staffByName = (name) => STAFF.find((x) => x.name === name) || null;
function crmMsgTargets(msg) {
  const out = new Set(STAFF.filter((x) => x.role === 'admin').map((x) => chatOfCrmUid(x.uid)).filter(Boolean));
  const teacher = staffByName(msg.teacher);
  if (teacher) { const chat = chatOfCrmUid(teacher.uid); if (chat) out.add(chat); }
  return [...out];
}
async function notifyCrmMessage(id, msg) {
  state.crmMsgs = state.crmMsgs || {};
  if (state.crmMsgs[id]) return;
  const external = EXTERNAL.has(msg.channel);
  const who = msg.fromRole === 'parent' ? `родитель (${esc(msg.fromName || '')})` : 'ученик';
  const text = `💬 <b>${esc(msg.studentName || msg.fromName || 'Сообщение')}</b> — ${who}${msg.teacher ? ` · учитель ${esc(String(msg.teacher).split(' ')[0])}` : ''}${external ? ` · ${esc(msg.channel)}` : ''}\n\n${esc(String(msg.text || '').slice(0, 1500))}`;
  const keyboard = external
    ? { inline_keyboard: [[{ text: '👁 Прочитано', callback_data: `mk:${id}` }]] }
    : { inline_keyboard: [[{ text: '✍️ Ответить', callback_data: `mr:${id}` }, { text: '👁 Прочитано', callback_data: `mk:${id}` }]] };
  const chats = crmMsgTargets(msg);
  state.crmMsgs[id] = { studentId: msg.studentId || '', studentName: msg.studentName || '', teacher: msg.teacher || '', at: msg.createdAt || '', sent: [] };
  for (const chat of chats) {
    try { const r = await send(chat, text + (external ? '\n\n<i>Ответить можно в CRM → Suhtlus.</i>' : ''), { reply_markup: keyboard }); state.crmMsgs[id].sent.push([chat, r.message_id]); } catch (e) { log('crm msg send', e.message); }
  }
  // keep the last 300
  const keys = Object.keys(state.crmMsgs); if (keys.length > 300) keys.slice(0, keys.length - 300).forEach((k) => delete state.crmMsgs[k]);
  saveState(); log('crm message', id, chats.length);
}
function watchCrmMessages() {
  state.crmMsgSince = state.crmMsgSince || new Date().toISOString(); saveState();
  db.collection('messages').where('createdAt', '>', state.crmMsgSince).onSnapshot((snap) => {
    snap.docChanges().forEach((change) => {
      if (change.type !== 'added') return;
      const msg = change.doc.data();
      if (!INCOMING_ROLES.has(msg.fromRole) && !EXTERNAL.has(msg.channel)) return;
      notifyCrmMessage(change.doc.id, msg).catch((e) => log('crm msg', e.message));
    });
  }, (e) => { log('crm msg watch', e.message); setTimeout(watchCrmMessages, 60000); });
}
const mayAnswer = (staff, m) => staff && (staff.role === 'admin' || staff.name === m.teacher);
async function markConversationRead(studentId) {
  const snap = await db.collection('messages').where('studentId', '==', studentId).where('read', '==', false).get();
  const incoming = snap.docs.filter((d) => INCOMING_ROLES.has(d.data().fromRole));
  if (!incoming.length) return 0;
  const batch = db.batch(); incoming.forEach((d) => batch.update(d.ref, { read: true })); await batch.commit();
  return incoming.length;
}
async function onCrmMsgCallback(q, kind, id) {
  const me = userOf(q.from); const staff = me && STAFF.find((x) => x.uid === me.crmUid);
  const ans = (text, alert = false) => tg('answerCallbackQuery', { callback_query_id: q.id, text, show_alert: alert }).catch(() => {});
  const chat = q.message.chat.id;
  if (kind === 'mr' || kind === 'mk') {
    const m = state.crmMsgs?.[id];
    if (!m) return ans('Сообщение уже старое — открой CRM → Suhtlus', true);
    if (!mayAnswer(staff, m)) return ans('Это не твой ученик', true);
    if (kind === 'mk') { const n = await markConversationRead(m.studentId).catch((e) => { log('mark read', e.message); return -1; }); return ans(n < 0 ? 'Не получилось' : 'Отмечено прочитанным'); }
    state.replyWait = state.replyWait || {};
    state.replyWait[chat] = { id, at: Date.now() }; saveState();
    await ans('Пиши ответ');
    return send(chat, `✍️ Напиши ответ для <b>${esc(m.studentName)}</b> одним сообщением. Перед отправкой покажу его ещё раз. «отмена» — не отвечать.`);
  }
  const d = state.replyDrafts?.[id];
  if (!d) return ans('Уже решено');
  if (d.byUid !== me?.crmUid) return ans('Отправить может только тот, кто писал', true);
  if (kind === 'mx') { delete state.replyDrafts[id]; saveState(); await tg('editMessageText', { chat_id: chat, message_id: q.message.message_id, text: '✕ Не отправил.' }).catch(() => {}); return ans('Ок'); }
  if (d.done) return ans('Уже отправлено');
  d.done = true; saveState();
  try {
    const createdAt = new Date().toISOString();
    const ref = db.collection('messages').doc();
    const value = { channel: 'internal', conversationId: d.studentId, studentId: d.studentId, studentName: d.studentName, teacher: d.teacher, text: d.text, fromUid: staff.uid, fromName: staff.name, fromRole: staff.role, createdAt, date: createdAt.slice(0, 10), read: false, via: 'telegram' };
    const batch = db.batch();
    batch.set(ref, value);
    batch.set(db.collection('activityLog').doc(), { type: 'message.sent', label: `Sõnum saadetud: ${d.studentName}`, studentId: d.studentId, studentName: d.studentName, byUid: staff.uid, byName: staff.name, byRole: staff.role, createdAt, date: createdAt.slice(0, 10), meta: { messageId: ref.id, channel: 'internal', conversationId: d.studentId, textLength: d.text.length, via: 'telegram' } });
    await batch.commit();
    await markConversationRead(d.studentId).catch(() => {});
    log('crm reply', d.studentId, staff.name);
    await tg('editMessageText', { chat_id: chat, message_id: q.message.message_id, text: `✅ Отправлено в CRM от имени ${staff.name.split(' ')[0]} → ${d.studentName}:\n\n«${d.text.slice(0, 1500)}»` }).catch(() => {});
    return ans('Отправлено');
  } catch (e) {
    d.done = false; saveState(); log('crm reply', e.message);
    return ans(`Не получилось: ${e.message}`.slice(0, 190), true);
  }
}
// the next text of a person who pressed „Ответить” (within 30 min) becomes the reply draft
async function takeReplyText(m, text) {
  const wait = state.replyWait?.[m.chat.id];
  if (!wait || !text) return false;
  delete state.replyWait[m.chat.id]; saveState();
  if (Date.now() - wait.at > 30 * 60000) return false;
  if (/^(отмена|не надо|cancel)$/i.test(text)) { await send(m.chat.id, 'Ок, не отвечаю.'); return true; }
  const orig = state.crmMsgs?.[wait.id];
  const me = userOf(m.from); const staff = me && STAFF.find((x) => x.uid === me.crmUid);
  if (!orig || !mayAnswer(staff, orig)) return false;
  const rid = `r${Date.now().toString(36)}`;
  state.replyDrafts = state.replyDrafts || {};
  state.replyDrafts[rid] = { studentId: orig.studentId, studentName: orig.studentName, teacher: orig.teacher, text: text.slice(0, 4000), byUid: staff.uid, at: Date.now() };
  const keys = Object.keys(state.replyDrafts); if (keys.length > 50) keys.slice(0, keys.length - 50).forEach((k) => delete state.replyDrafts[k]);
  saveState();
  await send(m.chat.id, `Отправить в CRM от имени <b>${esc(staff.name.split(' ')[0])}</b> → <b>${esc(orig.studentName)}</b>?\n\n«${esc(text.slice(0, 1500))}»`, { reply_markup: { inline_keyboard: [[{ text: '✅ Отправить', callback_data: `ms:${rid}` }, { text: '✕ Отмена', callback_data: `mx:${rid}` }]] } });
  return true;
}
// teachers' group, morning: only counts — who has unread student messages (no texts, no names of students)
async function unreadByTeacherLine() {
  const snap = await db.collection('messages').where('read', '==', false).get();
  const by = {};
  snap.docs.map((d) => d.data()).filter((x) => INCOMING_ROLES.has(x.fromRole)).forEach((x) => { const t = String(x.teacher || 'без учителя').split(' ')[0]; by[t] = (by[t] || 0) + 1; });
  const list = Object.entries(by).map(([t, n]) => `${t} ${n}`);
  return list.length ? `💬 <b>Непрочитанные сообщения учеников в CRM:</b> ${esc(list.join(', '))}` : '';
}

async function onMessage(m) {
  // a voice message: turned into text locally, then handled as if typed (owner 2026-12-03)
  if ((m.voice || m.audio) && userOf(m.from)) {
    try {
      await tg('sendChatAction', { chat_id: m.chat.id, action: 'typing', ...(m.is_topic_message ? { message_thread_id: m.message_thread_id } : {}) }).catch(() => {});
      const heard = await voiceToText((m.voice || m.audio).file_id);
      log('voice', m.from.id, heard.slice(0, 80));
      if (!heard) return null;
      if (m.chat.type === 'private') await send(m.chat.id, `🎙 <i>${esc(heard.slice(0, 600))}</i>`);
      m = { ...m, text: heard, voice: undefined, audio: undefined };
    } catch (e) { log('voice', e.message); return send(m.chat.id, 'Не разобрал голосовое — попробуй ещё раз или текстом.'); }
  }
  return onMessageText(m);
}
async function onMessageText(m) {
  const chatId = m.chat.id;
  const text = (m.text || '').trim();
  if (text.startsWith('/start')) {
    const code = text.split(/\s+/)[1] || '';
    if (userOf(m.from)) return send(chatId, 'Я тебя знаю 🙂 Пересылай переписку — сделаю задачи.');
    const pair = (env.PAIR_CODES || PAIR_CODE).split(',').map((p) => p.trim()).find((p) => p && p.split(':')[0] === code);
    if (!pair) { log('denied start', m.from.id, m.from.username || ''); return send(chatId, 'Этот бот только для команды KeeleSepp.'); }
    const crmUid = pair.split(':')[1] || DEFAULT_ASSIGNEE.uid;
    state.users[String(m.from.id)] = { crmUid, name: m.from.first_name || '', pairedAt: new Date().toISOString() };
    saveState(); log('paired', m.from.id, crmUid);
    return send(chatId, `Готово, ${esc(STAFF.find((s) => s.uid === crmUid)?.name || '')}. Пересылай мне кусок переписки или скриншот — я предложу задачи для CRM. В группе: ответь на сообщение и упомяни @${BOT_USERNAME}.`);
  }
  if (m.chat.type === 'group' || m.chat.type === 'supergroup') return onGroupMessage(m);
  if (!userOf(m.from)) { log('ignored', m.from?.id); return null; }
  if (m.chat.type === 'private' && await takeReplyText(m, text)) return null;
  if (text === '/help') return send(chatId, 'Перешли мне сообщения (можно несколько подряд) или скриншот. Через полминуты пришлю задачи — нажми «Добавить», и они появятся в CRM → Ülesanded.\nВ группе: ответь на нужное сообщение и упомяни меня.');
  if (/^отмет(ь|ить)( уроки)?/i.test(text)) {
    const me = userOf(m.from); const staff = me && STAFF.find((x) => x.uid === me.crmUid);
    if (!staff) return null;
    const yesterday = shiftIso(tallinnToday(), -1);
    const n = (await sendMarkList(chatId, staff, yesterday)) + (await sendMarkList(chatId, staff, tallinnToday()));
    return n ? null : send(chatId, 'За вчера и сегодня у тебя всё отмечено 👍');
  }
  if (/^(сводка|итоги)( дня| за сегодня| за вчера| вчера)?$/i.test(text) || /сводк[ау] (по )?личк/i.test(text)) {
    await tg('sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {});
    const askYesterday = /вчера/i.test(text);
    const today = tallinnToday(); const yesterday = shiftIso(today, -1);
    const parts = [];
    for (const day of askYesterday ? [yesterday] : [yesterday, today]) {
      // without „вчера”: yesterday is added only before noon, so a morning „сводка” covers the evening too
      if (!askYesterday && day === yesterday && tallinnTime() >= '12:00') continue;
      const sum = await daySummary(m.from.id, day).catch((e) => `Не получилось: ${e.message}`);
      if (sum) parts.push(`📒 <b>Сводка по личке за ${day === today ? 'сегодня' : 'вчера'}:</b>\n${esc(sum).slice(0, 1900)}`);
    }
    const off = !Object.values(state.business || {}).some((b) => b.enabled && b.userId === m.from.id);
    if (!parts.length) return send(chatId, off ? 'Личка сейчас не подключена, поэтому читать нечего. Подключить: Настройки → Telegram для бизнеса → Чат-боты.' : 'В личке пока ничего не накопилось (читаю с момента подключения).');
    return send(chatId, parts.join('\n\n') + (off ? '\n\n<i>Личка сейчас отключена — новое не читаю.</i>' : ''));
  }
  const memoReply = text ? memoryCommand(text, m.from) : null;
  if (memoReply) return send(chatId, esc(memoReply));
  // own typed text is a conversation (owner 2026-12-02: questions about the firm); forwards and screenshots → tasks
  const forwarded = Boolean(m.forward_origin || m.forward_date || m.photo);
  if (!forwarded && text && !/^(запиши|задач|раздай|добавь)/i.test(text) && !buffers.has(chatId)) {
    await tg('sendChatAction', { chat_id: chatId, action: 'typing' }).catch(() => {});
    const me = userOf(m.from);
    let answer;
    const proposals = []; const newTasks = []; const invoicePlans = []; const archivePlans = []; const reminderTarget = { chatId, threadId: 0, who: '', created: [] };
    // the private conversation is remembered (last 16 lines, 2 hours) — „он туго понимает разговор” (admin 2026-12-03)
    state.dialog = state.dialog || {};
    const dlg = (state.dialog[chatId] || []).filter((x) => Date.now() - x.t < 2 * 3600000).slice(-16);
    const history = dlg.map((x) => `${x.who}: ${x.text}`).join('\n');
    try { answer = await agentAnswer(history, text, { owner: me.crmUid === DEFAULT_ASSIGNEE.uid, proposals, reminderTarget, newTasks, invoicePlans, archivePlans, askerUid: me.crmUid, askerName: whoIs(m.from) }); } catch (e) { log('agent', e.stack); answer = `Что-то сломалось: ${e.message}`; }
    dlg.push({ who: whoIs(m.from) || 'человек', text: text.slice(0, 600), t: Date.now() }, { who: 'Паспарту', text: String(answer || '').slice(0, 600), t: Date.now() });
    state.dialog[chatId] = dlg.slice(-16); saveState();
    await send(chatId, esc(String(answer || '…').slice(0, 3500)));
    await sendReminderButtons(chatId, 0, reminderTarget.created);
    await sendNewTasks(chatId, 0, newTasks, text, me.crmUid);
    await sendInvoicePlans(chatId, 0, invoicePlans);
    await sendArchivePlans(chatId, 0, archivePlans);
    return sendProposals(chatId, 0, proposals);
  }
  return gather(chatId, m, '');
}
async function onCallback(q) {
  const owner = userOf(q.from);
  const [kind, id, index] = String(q.data || '').split(':');
  if (kind === 'oa' || kind === 'ox') return onOwnerAction(q, kind, id, index);
  if (['mr', 'mk', 'ms', 'mx'].includes(kind)) return onCrmMsgCallback(q, kind, id);
  if (['at', 'ac', 'ax', 'ar'].includes(kind)) {
    const p = state.archivePlans?.[id];
    if (!owner || !ADMIN_UIDS.has(owner.crmUid)) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Архивировать может только админ', show_alert: true });
    if (!p) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже решено' });
    const chat = q.message.chat.id; const mid = q.message.message_id;
    if (kind === 'at') { const x = p.students[Number(index)]; if (x && !p.done) x.keep = !x.keep; saveState(); await tg('editMessageText', { chat_id: chat, message_id: mid, text: archiveText(p).slice(0, 4000), parse_mode: 'HTML', reply_markup: archiveKeyboard(id, p) }).catch(() => {}); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
    if (kind === 'ax') { delete state.archivePlans[id]; saveState(); await tg('editMessageText', { chat_id: chat, message_id: mid, text: '✕ Ничего не архивирую.' }).catch(() => {}); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
    if (kind === 'ac') {
      if (p.done) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже архивировано' });
      const ids = p.students.filter((x) => x.keep).map((x) => x.id);
      if (!ids.length) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Ничего не отмечено', show_alert: true });
      p.done = true; p.archived = ids; saveState();
      const n = await setActive(ids, false, owner);
      await tg('editMessageText', { chat_id: chat, message_id: mid, text: archiveText({ ...p, students: p.students.filter((x) => x.keep) }, `🗄 Архивировано: <b>${n}</b>. Карточки целы — вернуть можно.`).slice(0, 4000), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: '↩️ Вернуть всех', callback_data: `ar:${id}` }]] } }).catch(() => {});
      return tg('answerCallbackQuery', { callback_query_id: q.id });
    }
    if (kind === 'ar') {
      const n = await setActive(p.archived || [], true, owner);
      delete state.archivePlans[id]; saveState();
      await tg('editMessageText', { chat_id: chat, message_id: mid, text: `↩️ Вернул из архива: ${n}.` }).catch(() => {});
      return tg('answerCallbackQuery', { callback_query_id: q.id });
    }
  }
  if (['it', 'id', 'ia', 'in', 'ic', 'ix'].includes(kind)) {
    const p = state.invoicePlans?.[id];
    if (!owner || !ADMIN_UIDS.has(owner.crmUid)) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Счета — только для админа', show_alert: true });
    if (!p || p.busy) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже решено' });
    const chat = q.message.chat.id; const mid = q.message.message_id; const thread = q.message.message_thread_id || 0;
    const redraw = () => tg('editMessageText', { chat_id: chat, message_id: mid, text: invoicePlanText(p).slice(0, 4000), parse_mode: 'HTML', reply_markup: invoicePlanKeyboard(id, p) }).catch(() => {});
    if (kind === 'id') { const g = p.groups[Number(index)]; if (g) await sendIn(chat, thread, invoiceDetail(g, p.month)); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
    if (kind === 'it') { const g = p.groups[Number(index)]; if (g) g.keep = !g.keep; saveState(); await redraw(); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
    if (kind === 'ia' || kind === 'in') { p.groups.forEach((g) => { g.keep = kind === 'ia'; }); saveState(); await redraw(); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
    if (kind === 'ix') { delete state.invoicePlans[id]; saveState(); await tg('editMessageText', { chat_id: chat, message_id: mid, text: '✕ Счета не создаю.' }).catch(() => {}); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
    const kept = p.groups.filter((g) => g.keep);
    if (!kept.length) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Ничего не отмечено', show_alert: true });
    p.busy = true; saveState();
    await tg('answerCallbackQuery', { callback_query_id: q.id, text: `Создаю ${kept.length}…` });
    await tg('editMessageReplyMarkup', { chat_id: chat, message_id: mid, reply_markup: { inline_keyboard: [] } }).catch(() => {});
    const who = (STAFF.find((x) => x.uid === owner.crmUid) || {}).name || '';
    let text;
    try {
      const r = await executeInvoicePlan(p, who);
      text = [`✅ Создал в CRM счетов: <b>${r.made}</b> из ${kept.length} (подтвердил ${esc(who)}). Родителям не отправлял — «Saada» в CRM.`,
        r.changed.length ? `<b>Изменились, пока вы смотрели — не создал:</b>\n${list(r.changed, 10)}` : '',
        r.fie.length ? `<b>Выставляет ${OWNER.first} (ФИЛ):</b>\n${list(r.fie, 10)}` : '', r.failed.length ? `<b>Не получилось:</b>\n${list(r.failed, 10)}` : ''].filter(Boolean).join('\n\n');
    } catch (e) { text = `Не получилось: ${esc(e.message)}`; }
    delete state.invoicePlans[id]; saveState();
    await sendIn(chat, thread, text);
    return null;
  }
  if (kind === 'lm') return onMarkCallback(q, id, index);
  if (['pr', 'pm', 'px', 'pv'].includes(kind)) { if (!owner) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Нет доступа' }); return onPersonalCallback(q, kind, id); }
  if (kind === 'rx') {
    const had = (state.reminders || []).length;
    state.reminders = (state.reminders || []).filter((r) => r.id !== id); saveState();
    await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: had > state.reminders.length ? '↩️ Напоминание отменено.' : 'Уже напомнил или отменено.' }).catch(() => {});
    return tg('answerCallbackQuery', { callback_query_id: q.id });
  }
  if (kind === 'tc' || kind === 'tn') {
    const change = state.changes?.[id];
    if (!owner) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Нет доступа' });
    if (!change) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже решено' });
    delete state.changes[id]; saveState();
    let text = 'Ок, ничего не меняю.';
    if (kind === 'tc') { try { const t = await applyTaskChange(change, index, owner); text = `✅ Готово: ${TASK_ACTIONS[change.action]}${change.value ? ` ${change.value}` : ''} — «${t.title}»`; } catch (e) { text = `Не получилось: ${e.message}`; } }
    await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: esc(text), parse_mode: 'HTML' }).catch(() => {});
    return tg('answerCallbackQuery', { callback_query_id: q.id });
  }
  if (kind === 'my' || kind === 'mn') {
    const memo = state.memos?.[id];
    if (!memo) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже решено' });
    delete state.memos[id]; saveState();
    if (kind === 'my') learn(memo.text, memo.who);
    await tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text: kind === 'my' ? `🧠 Запомнил: «${esc(memo.text.slice(0, 300))}» — ${esc(memo.who)}` : 'Ок, не запоминаю.', parse_mode: 'HTML' }).catch(() => {});
    return tg('answerCallbackQuery', { callback_query_id: q.id });
  }
  if (kind === 'g' || kind === 'gc' || kind === 'gx') { if (!owner) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Нет доступа' }); const d0 = state.drafts[id]; if (d0 && !d0.byUid) { d0.byUid = owner.crmUid; } return onGroupCallback(q, kind, id, index); }
  const draft = state.drafts[id];
  if (!owner || !draft) return tg('answerCallbackQuery', { callback_query_id: q.id, text: owner ? 'Черновик устарел' : 'Нет доступа' });
  const edit = (text, markup) => tg('editMessageText', { chat_id: q.message.chat.id, message_id: q.message.message_id, text, parse_mode: 'HTML', reply_markup: markup });
  if (kind === 'x') { draft.tasks.forEach((t) => remember('neg', t)); delete state.drafts[id]; saveState(); await edit('✕ Не добавлял. Запомнил, что такое не нужно.'); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
  if (kind === 'p') { await edit(draftText(draft, true), draftKeyboard(id, draft, true)); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
  if (kind === 't') { const t = draft.tasks[Number(index)]; if (t) t.keep = !t.keep; saveState(); await edit(draftText(draft, true), draftKeyboard(id, draft, true)); return tg('answerCallbackQuery', { callback_query_id: q.id }); }
  if (kind === 'a') {
    if (draft.done) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Уже добавлено' });
    // nothing ticked: say so instead of „Добавлено: 0” (admin 2026-12-02)
    if (!draft.tasks.some((t) => t.keep)) return tg('answerCallbackQuery', { callback_query_id: q.id, text: 'Ничего не отмечено — нажми на задачу, чтобы поставить ☑️', show_alert: true });
    draft.done = true; saveState();
    draft.tasks.forEach((t) => remember(t.keep ? 'pos' : 'neg', t));
    try {
      const ids = await createTasks(draft, owner);
      log('created', ids.join(','));
      const kept = draft.tasks.filter((t) => t.keep);
      await edit(`✅ Добавлено в CRM → Ülesanded: ${ids.length}\n\n${kept.map((t) => `• ${esc(t.title)} — <i>${esc(t.assignedTo.split(' ')[0])}, ${fmtDate(t.dueDate)}</i>`).join('\n')}\n\nhttps://crm.epkoolitus.ee/tasks`);
    } catch (e) {
      draft.done = false; saveState(); log('create failed', e.stack);
      await send(q.message.chat.id, `Не получилось записать в CRM: ${esc(e.message)}`);
    }
    return tg('answerCallbackQuery', { callback_query_id: q.id });
  }
  return tg('answerCallbackQuery', { callback_query_id: q.id });
}

async function loop() {
  log('start', MODEL);
  startWorker();
  watchCrmMessages();
  setInterval(() => { tickSchedule().catch((e) => log('tick', e.message)); tickReminders().catch((e) => log('remind', e.message)); tickTeachers().catch((e) => log('teachers', e.message)); tickBusinessEvening().catch((e) => log('biz', e.message)); tickMarkLists().catch((e) => log('marks', e.message)); tickBeforeLesson().catch((e) => log('hint', e.message)); }, 60000);
  setTimeout(() => announceNewSkills().catch((e) => log('announce', e.message)), 15000);
  // group drafts whose 3 minutes ran out while the bot was down: write them now; the rest when their time comes
  // group drafts wait for ✅ (no auto-commit since 2026-12-03)
  // messages gathered before a restart: parse them now
  for (const [chatId, saved] of Object.entries(state.pending || {})) {
    buffers.set(Number(chatId), { parts: saved.parts || [], images: [], title: saved.title || '' });
    setTimeout(() => flush(Number(chatId)).catch((e) => log('flush', e.stack)), 3000);
  }
  await tg('setMyCommands', { commands: [{ command: 'help', description: 'Как пользоваться' }] }).catch(() => {});
  for (;;) {
    try {
      const updates = await tg('getUpdates', { offset: state.offset, timeout: 50, allowed_updates: ['message', 'callback_query', 'business_connection', 'business_message'] });
      for (const u of updates) {
        state.offset = u.update_id + 1; saveState();
        try {
          if (u.business_connection) await onBusinessConnection(u.business_connection);
          else if (u.business_message) await onBusinessMessage(u.business_message);
          else if (u.message) await onMessage(u.message);
          // buttons never wait behind a slow answer (Telegram drops a callback after ~15 s)
          else if (u.callback_query) onCallback(u.callback_query).catch((e) => log('callback', e.stack));
        } catch (e) { log('update', e.stack); }
      }
    } catch (e) { log('poll', e.message); await new Promise((r) => setTimeout(r, 5000)); }
  }
}
if (require.main === module) loop();
module.exports = { sendOwnerActions, extractTasks, draftText, agentAnswer, startWorker, ownerMorning, schoolMorning, ownerEvening, mondayReport };
