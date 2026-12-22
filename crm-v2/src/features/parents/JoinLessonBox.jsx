import { Video } from 'lucide-react';

// „Liitu tunniga (laps)” (owner 2026-12-22): a child without a login of their own (a 6-year-old) joins the Live Classroom
// lesson through the parent's account — the parent's session is the child in the room (functions/live-guest.js
// joinAsParent). One row per child whose lesson is on now or whose teacher sent the invitation; the button names the
// child, so a parent of two knows whom they bring in.
export default function JoinLessonBox({ items = [], busy = '', error = '', readOnly = false, onJoin }) {
  if (!items.length) return null;
  return <section className="pd-join" aria-label="Tund käib">
    {items.map((item) => <div key={item.key} className="pd-join__row">
      <span className="pd-join__icon" aria-hidden="true"><Video size={20} /></span>
      <div className="pd-join__text">
        <h2>{item.invited ? `${item.teacher || 'Õpetaja'} kutsub tundi: ${item.name}` : `Tund algab: ${item.name}`}</h2>
        <p>{[item.subject, item.time ? `kell ${item.time}` : ''].filter(Boolean).join(' · ')}{item.invited ? '' : ' · kui õpetaja on tundi alustanud, saad kohe liituda'}</p>
        <p className="pd-join__ru" lang="ru">{item.invited ? `Учитель зовёт на урок: ${item.name}` : `Урок начинается: ${item.name}`} · вы входите за ребёнка</p>
      </div>
      {readOnly ? null : <button type="button" className="pd-join__btn" disabled={Boolean(busy)} onClick={() => onJoin(item)}>
        <Video size={17} aria-hidden="true" /> {busy === item.key ? 'Avan tundi…' : `Liitu tunniga (${item.name})`}<span lang="ru"> · войти</span>
      </button>}
    </div>)}
    {error ? <p className="pd-join__error" role="alert">{error}</p> : null}
  </section>;
}
