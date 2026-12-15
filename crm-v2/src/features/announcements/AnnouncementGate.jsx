import { GraduationCap, LogOut } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { announcementsService } from '../../services/firebase/announcements.js';
import AnnouncementResponder from './AnnouncementResponder.jsx';
import AnnouncementText from './AnnouncementText.jsx';
import { isNews } from './announcementModel.js';
import { NewsContext, setLater } from './NewsContext.jsx';
import './announcements.css';

const WAIT_MS = 8000;

// „Teated” (owner 2026-10-24): right after login every active announcement a student / parent has not answered yet
// opens full screen, one after another (oldest first); the CRM opens only after the last one. Logging out stays
// possible. If the server cannot be reached (or is slow), the CRM opens as usual — an announcement never locks
// anyone out.
// „Uudised” (owner 2026-12-13): news items (an announcement with an article) never block — they go to the news context
// (the small „Loe kohe / Hiljem” window, the „Uudised” menu item and page).
const newestFirst = (a, b) => (b.announcement.activeFrom || '').localeCompare(a.announcement.activeFrom || '') || (b.announcement.publishedAt || '').localeCompare(a.announcement.publishedAt || '');
export default function AnnouncementGate({ enabled, user, onSignOut, service = announcementsService, availabilityService, children }) {
  // the answer of the server for one account: { uid, pending }; until it comes (or the wait runs out) the gate loads
  const [state, setState] = useState({ uid: null, pending: [], done: 0, news: [] });
  const uid = user?.uid || '';

  useEffect(() => {
    if (!enabled) return undefined;
    let alive = true;
    const finish = (result) => {
      if (!alive) return;
      const pending = Array.isArray(result?.pending) ? result.pending : [];
      const past = Array.isArray(result?.past) ? result.past : [];
      const news = [...pending, ...past].filter((item) => isNews(item.announcement)).sort(newestFirst);
      setState((current) => (current.uid === uid ? current : { uid, pending: pending.filter((item) => !isNews(item.announcement)), done: 0, news }));
    };
    const timer = globalThis.setTimeout(() => finish({}), WAIT_MS);
    Promise.resolve().then(() => service.mine())
      .then((result) => finish(result))
      .catch(() => finish({}));
    // logging out ends the „Hiljem” of this login: the window comes back next time
    return () => { alive = false; globalThis.clearTimeout(timer); if (uid) setLater(uid, false); };
  }, [enabled, service, uid]);

  // „Tingimused 2027”: the payer's answer ({ consent: 'agree', confirmed } | { consent: 'question', text }); throws the
  // server's message so the page can show it. A question may be followed by „Nõustun”.
  const answer = useCallback(async (item, value) => {
    await service.respond({ announcementId: item.announcement.id, targetKey: item.target.key, answer: value });
    const at = new Date().toISOString();
    const stored = value.consent === 'agree' ? { consent: 'agree' } : { consent: 'question', text: String(value.text || '').trim() };
    setState((current) => ({ ...current, news: current.news.map((entry) => (entry.announcement.id === item.announcement.id && entry.target.key === item.target.key ? { ...entry, response: { answer: stored, answeredAt: entry.response?.answeredAt || at, updatedAt: at } } : entry)) }));
    return true;
  }, [service]);

  const markRead = useCallback(async (item) => {
    if (!item || item.response) return true;
    // a payer who must agree is never marked read by opening the article
    if (item.target?.consent) return true;
    try {
      await service.respond({ announcementId: item.announcement.id, targetKey: item.target.key, answer: {} });
    } catch {
      return false;
    }
    const answeredAt = new Date().toISOString();
    setState((current) => ({ ...current, news: current.news.map((entry) => (entry === item || (entry.announcement.id === item.announcement.id && entry.target.key === item.target.key) ? { ...entry, response: { answer: {}, answeredAt, updatedAt: answeredAt } } : entry)) }));
    return true;
  }, [service]);
  const news = useMemo(() => ({
    enabled: Boolean(enabled) && state.uid === uid,
    items: state.news,
    unread: state.news.filter((item) => !item.response && item.active !== false).length,
    markRead,
    answer,
  }), [answer, enabled, markRead, state.news, state.uid, uid]);

  if (!enabled) return children;
  if (state.uid !== uid) return <div className="announcement-gate announcement-gate--loading" role="status"><span className="state-spinner" aria-hidden="true" /> Laen… · Загрузка…</div>;
  const current = state.pending[0];
  if (!current) return <NewsContext.Provider value={news}>{children}</NewsContext.Provider>;
  const total = state.pending.length + state.done;
  const number = state.done + 1;
  const { announcement, target } = current;
  const titleId = `announcement-${announcement.id}-${target.key}`;
  const next = () => setState((value) => ({ ...value, pending: value.pending.slice(1), done: value.done + 1 }));

  return (
    <div className="announcement-gate" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <header className="announcement-gate__bar">
        <span className="announcement-gate__brand"><GraduationCap size={20} /> KeeleSepp</span>
        {total > 1 ? <span className="announcement-gate__count" aria-label={`Teade ${number} / ${total}`}><span className="announcement-gate__count-long">Teade · Объявление </span>{number} / {total}</span> : null}
        <button type="button" className="announcement-gate__logout" onClick={onSignOut}><LogOut size={16} /> Logi välja · Выйти</button>
      </header>
      <main className="announcement-gate__body">
        <article className="announcement-gate__card" key={`${announcement.id}-${target.key}`}>
          <span className="eyebrow">Teade koolilt · Сообщение от школы</span>
          <h1 id={titleId}>{announcement.title}</h1>
          {target.kind === 'parent' && target.studentId ? <p className="announcement-gate__child">Laps · Ребёнок: <strong>{target.studentName}</strong></p> : null}
          <AnnouncementText body={announcement.body} />
          <AnnouncementResponder item={current} user={user} service={service} {...(availabilityService ? { availabilityService } : {})} onAnswered={next} />
          <p className="form-hint announcement-gate__hint">Pärast vastamist avaneb KeeleSepp. · После ответа откроется KeeleSepp.</p>
        </article>
      </main>
    </div>
  );
}
