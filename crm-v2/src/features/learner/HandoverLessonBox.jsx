import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { handoverCardsService } from '../../services/firebase/handoverCards.js';
import HandoverCardView from './HandoverCardView.jsx';
import { cardIdFor, cardState, resultOf } from './handoverCard.js';
import './handover.css';

// „Üleandmiskaart” of one lesson, where the lesson is: the calendar's lesson panel and the lesson room („Eesmärgid”).
// The substitute (the lesson's teacher, `forTeacherUid`) reads the card and taps the result; the admin and the
// card's own teacher see its state and a link to „Profiil”, where it is made. The card is opened by its id only
// (lesson + date) — the rules check that the lesson is still the substitute's. Nothing shows for other lessons.
export default function HandoverLessonBox({ scheduleId, date, studentId = '', isSubstitute = false, canManage = false, service = handoverCardsService, viewer = null, clipService = undefined }) {
  const auth = useContext(AuthContext)?.user || null;
  const user = viewer || auth;
  const id = scheduleId && date ? cardIdFor(scheduleId, date) : '';
  const [card, setCard] = useState(undefined);
  useEffect(() => {
    if (!id || !service) return undefined;
    let live = true;
    Promise.resolve().then(() => service.get(id)).then((found) => { if (live) setCard(found); }).catch(() => { if (live) setCard(null); });
    return () => { live = false; };
  }, [id, service]);
  if (!id || card === undefined) return null;
  const mine = Boolean(card && user?.uid && card.forTeacherUid === user.uid && card.status === 'confirmed');
  if (mine || (isSubstitute && card)) {
    const save = async (patch) => { await service.update(id, { ...patch, updatedAt: new Date().toISOString() }); setCard((c) => ({ ...c, ...patch })); };
    return <HandoverCardView card={card} author={card.createdByName || ''} cardId={id} clipService={clipService}
      onResult={(input) => save({ result: resultOf({ ...input, user: user || {}, now: Date.now() }) })}
      onEnough={(enough) => save({ enough })} />;
  }
  if (!canManage) return null;
  const state = cardState(card);
  return (
    <section className="hc-line" aria-label="Üleandmiskaart">
      <b>Üleandmiskaart</b> <span className={`hc-state is-${state.key}`}>{state.text}</span>
      {studentId ? <Link to={`/students/${studentId}?tab=summary`}>{card ? 'Ava Profiilis' : 'Koosta Profiilis'}</Link> : null}
    </section>
  );
}
