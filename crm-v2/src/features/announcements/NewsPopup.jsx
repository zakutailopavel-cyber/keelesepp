import { Newspaper } from 'lucide-react';
import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { isLater, setLater, useNews } from './NewsContext.jsx';
import './news.css';

// „Uudised” (owner 2026-12-13, mock-up „aken”): after login a small window over the home page — not a full-screen gate.
// „Loe kohe” opens the article (opening it marks it read); „Hiljem” hides the window until the next login.
export default function NewsPopup({ user }) {
  const news = useNews();
  const navigate = useNavigate();
  const location = useLocation();
  const uid = user?.uid || '';
  const [later, setLaterState] = useState(() => isLater(uid));
  const [dismissed, setDismissed] = useState(false);
  if (!news.enabled || later || dismissed || location.pathname.startsWith('/uudised')) return null;
  // only a news item still running asks (an ended one stays in „Uudised”)
  const item = news.items.find((entry) => !entry.response && entry.active !== false);
  if (!item) return null;
  const { announcement } = item;
  const titleId = `news-popup-${announcement.id}`;
  const close = () => { setLater(uid, true); setLaterState(true); };
  const open = () => { setDismissed(true); navigate(`/uudised/${encodeURIComponent(announcement.id)}`); };
  return (
    <div className="news-popup" role="dialog" aria-modal="false" aria-labelledby={titleId}>
      <div className="news-popup__card">
        <span className="news-popup__eyebrow"><Newspaper size={13} aria-hidden="true" /> Uudis · Новость</span>
        <h2 id={titleId}>{announcement.title}</h2>
        {announcement.body ? <p className="news-popup__body">{announcement.body}</p> : null}
        {news.unread > 1 ? <p className="news-popup__more">Lugemata uudiseid · Непрочитанных новостей: {news.unread}</p> : null}
        <div className="news-popup__actions">
          {item.target?.consent
            ? <button type="button" className="news-popup__primary" onClick={open}><strong>Loe ja nõustu</strong><small>Прочитать и согласиться</small></button>
            : <button type="button" className="news-popup__primary" onClick={open}><strong>Loe kohe</strong><small>Прочитать сейчас</small></button>}
          <button type="button" className="news-popup__secondary" onClick={close}><strong>Hiljem</strong><small>Позже — напомним при следующем входе</small></button>
        </div>
      </div>
    </div>
  );
}
