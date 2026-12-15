import { ArrowLeft, ChevronRight, Newspaper } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { EmptyState, LoadingState } from '../../components/ui/index.js';
import { day } from './announcementModel.js';
import { articleList, articleOf } from './articles/index.js';
import { useNews } from './NewsContext.jsx';
import ConsentBox from './ConsentBox.jsx';
import './news.css';

// „Uudised” (owner 2026-12-13). A student / parent sees only the news items the server sent to them (NewsContext);
// staff (and the admin's preview of a learner) see the articles as a preview, with the owner's open questions marked.
const dateOf = (iso) => (iso ? day(iso.slice(0, 10)) : '');
const initialLang = () => {
  try { const saved = globalThis.localStorage?.getItem('keelesepp.news.lang'); if (saved === 'et' || saved === 'ru') return saved; } catch { /* no storage */ }
  return /^et\b/i.test(globalThis.navigator?.language || '') ? 'et' : 'ru';
};

function LangSwitch({ lang, onChange }) {
  return (
    <div className="news-lang" role="group" aria-label="Keel · Язык">
      {[['et', 'ET', 'Eesti'], ['ru', 'RU', 'Русский']].map(([value, short, label]) => (
        <button key={value} type="button" lang={value} aria-pressed={lang === value} aria-label={label} className={lang === value ? 'is-on' : ''} onClick={() => onChange(value)}>{short}</button>
      ))}
    </div>
  );
}

export function NewsListPage() {
  const news = useNews();
  const rows = news.enabled
    ? news.items.map((item) => ({ key: `${item.announcement.id}-${item.target.key}`, to: `/uudised/${encodeURIComponent(item.announcement.id)}`, title: item.announcement.title, date: item.announcement.activeFrom, unread: !item.response, consent: Boolean(item.target?.consent) && item.response?.answer?.consent !== 'agree' }))
    : articleList().map((article) => ({ key: article.id, to: `/uudised/${article.id}`, title: `${article.title.et} · ${article.title.ru}`, date: article.date, unread: false, preview: true }));
  return (
    <div className="page-content news-list">
      <header className="news-list__head">
        <span className="news-list__eyebrow"><Newspaper size={14} aria-hidden="true" /> Uudised · Новости</span>
        <h1>Kooli uudised</h1>
        <p>Новости школы — читайте, когда удобно.</p>
        {!news.enabled ? <p className="news-flag-note">Eelvaade töötajale: siin on kõik artiklid. Õpilane / vanem näeb ainult talle „Teated” all saadetud uudiseid.</p> : null}
      </header>
      {!rows.length ? <EmptyState title="Uudiseid veel pole · Новостей пока нет" description="Kui kool saadab uudise, näete seda siin. · Когда школа пришлёт новость, она появится здесь." /> : (
        <ul className="news-list__items">
          {rows.map((row) => (
            <li key={row.key}>
              <Link to={row.to} className={row.unread ? 'is-unread' : ''}>
                <span><strong>{row.title}</strong><small>{dateOf(row.date)}{row.consent ? ' · ootab nõusolekut · ждёт согласия' : row.unread ? ' · lugemata · не прочитано' : ''}{row.preview ? ' · eelvaade' : ''}</small></span>
                {row.unread ? <b className="news-dot" aria-label="lugemata" /> : null}
                <ChevronRight size={18} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function useArticle(articleId) {
  const [state, setState] = useState({ id: null, Component: null, failed: false });
  useEffect(() => {
    const article = articleOf(articleId);
    if (!article) return undefined;
    let alive = true;
    article.load().then((module) => { if (alive) setState({ id: articleId, Component: module.default, failed: false }); })
      .catch(() => { if (alive) setState({ id: articleId, Component: null, failed: true }); });
    return () => { alive = false; };
  }, [articleId]);
  return state.id === articleId ? state : { id: null, Component: null, failed: false };
}

export function NewsArticlePage() {
  const { id = '' } = useParams();
  const news = useNews();
  const { user } = useAuth();
  const [lang, setLangState] = useState(initialLang);
  const setLang = (value) => { setLangState(value); try { globalThis.localStorage?.setItem('keelesepp.news.lang', value); } catch { /* no storage */ } };
  const item = news.enabled ? news.items.find((entry) => entry.announcement.id === id) : null;
  // a learner opens only their own news (by announcement id); staff open an article by its id as a preview
  const articleId = news.enabled ? item?.announcement.articleId : (articleOf(id) ? id : '');
  const preview = !news.enabled;
  const article = useArticle(articleId);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const tried = useRef('');

  // opening the article marks it read (the same „Loetud” answer the administrator sees under „Vastused”)
  useEffect(() => {
    if (!item || item.response || tried.current === id) return;
    tried.current = id;
    news.markRead(item).then((ok) => setFailed(!ok));
  }, [id, item, news]);

  const markRead = async () => {
    if (!item) return;
    setBusy(true);
    const ok = await news.markRead(item);
    setFailed(!ok); setBusy(false);
  };

  const back = <Link to="/uudised" className="news-back"><ArrowLeft size={18} aria-hidden="true" /> Uudised</Link>;
  if (!articleId || !articleOf(articleId)) {
    return (
      <div className="page-content news-list">
        {back}
        <EmptyState title="Uudist ei leitud · Новость не найдена" description="See uudis ei ole teile saadetud või on see lõppenud. · Эта новость вам не отправлялась или уже закончилась." />
      </div>
    );
  }
  const readAt = item?.response ? (item.response.answeredAt || item.response.updatedAt || '') : '';
  const { Component } = article;
  return (
    <div className="news-page">
      <div className="news-page__bar">
        {back}
        <LangSwitch lang={lang} onChange={setLang} />
      </div>
      {article.failed ? <p className="form-error" role="alert">Uudist ei õnnestunud laadida · Не удалось загрузить новость. Värskendage lehte · Обновите страницу.</p> : null}
      {!Component && !article.failed ? <LoadingState label="Laen… · Загрузка…" /> : null}
      {Component ? (
        <Component
          lang={lang}
          preview={preview}
          date={item?.announcement.activeFrom || articleOf(articleId).date}
          read={{ done: Boolean(item?.response), at: readAt, busy, failed, available: Boolean(item), consent: Boolean(item?.target?.consent) }}
          onRead={markRead}
          extra={item?.target?.consent
            ? <ConsentBox lang={lang} response={item.response} onAnswer={(value) => news.answer(item, value)} />
            : (preview && articleOf(articleId)?.consent ? <ConsentBox lang={lang} preview /> : null)}
          viewer={user?.displayName || ''}
        />
      ) : null}
    </div>
  );
}
