import { Newspaper } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useNews } from './NewsContext.jsx';

// „Uudised” in a student's / parent's menu, right above „Seaded” (owner 2026-12-13); the blue number = unread news
export default function NewsNavItem({ title, onNavigate }) {
  const news = useNews();
  if (!news.enabled) return null;
  return (
    <NavLink to="/uudised" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={title} onClick={onNavigate}>
      <Newspaper size={19} /><span className="nav-label">Uudised</span>
      {news.unread ? <b className="nav-count nav-count--blue" aria-label={`${news.unread} lugemata uudist`}>{news.unread}</b> : null}
    </NavLink>
  );
}
