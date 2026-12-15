import { useState } from 'react';
import { when } from './announcementModel.js';

// „Tingimused 2027” (owner 2026-12-15, mock-up 1): at the end of a news item the payer (a parent, or a student without a
// parent account) agrees to the new terms — „Nõustun” only with the „I have read” tick, and it is final — or asks a
// question (the administrator sees it under „Vastused”). After a question „Nõustun” stays possible.
const TEXT = {
  et: {
    h: 'Kas nõustute uute tingimustega?', sub: 'Kehtivad alates 1.01.2027.',
    tick: 'Olen läbi lugenud hinnad, soodustused ja puudumiste reeglid.',
    agree: 'Nõustun', ask: 'Mul on küsimus', send: 'Saada küsimus', cancel: 'Tagasi',
    placeholder: 'Teie küsimus administraatorile', agreed: (at) => `Nõustusite ${at}`, asked: 'Teie küsimus on saadetud. Administraator vastab teile.',
    note: 'Küsimustega võite alati kirjutada administraatorile.', preview: 'Eelvaade: nupud töötavad ainult maksjal (vanem või ilma vanemata õpilane).',
    fail: 'Ei õnnestunud saata. Proovige uuesti.',
  },
  ru: {
    h: 'Согласны ли вы с новыми условиями?', sub: 'Действуют с 1.01.2027.',
    tick: 'Я прочитал(а) цены, скидки и правила пропусков.',
    agree: 'Согласен(на)', ask: 'У меня вопрос', send: 'Отправить вопрос', cancel: 'Назад',
    placeholder: 'Ваш вопрос администратору', agreed: (at) => `Вы согласились ${at}`, asked: 'Ваш вопрос отправлен. Администратор вам ответит.',
    note: 'С вопросами всегда можно написать администратору.', preview: 'Предпросмотр: кнопки работают только у плательщика (родитель или ученик без родителя).',
    fail: 'Не удалось отправить. Попробуйте ещё раз.',
  },
};

export default function ConsentBox({ lang = 'ru', response = null, preview = false, onAnswer }) {
  const t = TEXT[lang] || TEXT.ru;
  const [read, setRead] = useState(false);
  const [asking, setAsking] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const answer = response?.answer || {};
  if (answer.consent === 'agree') {
    return <div className="consent-box consent-box--done" role="status"><strong>✓ {t.agreed(when(response.updatedAt || response.answeredAt))}</strong><small>{t.note}</small></div>;
  }
  const send = async (value) => {
    if (!onAnswer) return;
    setBusy(true); setError('');
    try { await onAnswer(value); setAsking(false); setText(''); } catch (problem) { setError(problem?.message || t.fail); }
    setBusy(false);
  };
  const off = preview || busy;
  return (
    <section className="consent-box" aria-labelledby="consent-box-title" lang={lang}>
      <h2 id="consent-box-title">{t.h}</h2>
      <p className="consent-box__sub">{t.sub}</p>
      {preview ? <p className="consent-box__preview">{t.preview}</p> : null}
      {answer.consent === 'question' ? <p className="consent-box__asked" role="status">{t.asked}<br /><i>„{answer.text}”</i></p> : null}
      <label className="consent-box__tick"><input type="checkbox" checked={read} disabled={off} onChange={(event) => setRead(event.target.checked)} /> <span>{t.tick}</span></label>
      {asking ? (
        <div className="consent-box__ask">
          <textarea aria-label={t.placeholder} placeholder={t.placeholder} rows={4} maxLength={2000} value={text} disabled={busy} onChange={(event) => setText(event.target.value)} />
          <div className="consent-box__row">
            <button type="button" className="consent-box__primary" disabled={busy || !text.trim()} onClick={() => send({ consent: 'question', text: text.trim() })}>{t.send}</button>
            <button type="button" className="consent-box__secondary" disabled={busy} onClick={() => setAsking(false)}>{t.cancel}</button>
          </div>
        </div>
      ) : (
        <div className="consent-box__row">
          <button type="button" className="consent-box__primary" disabled={off || !read} onClick={() => send({ consent: 'agree', confirmed: true })}>{t.agree}</button>
          <button type="button" className="consent-box__secondary" disabled={off} onClick={() => setAsking(true)}>{t.ask}</button>
        </div>
      )}
      {error ? <p className="consent-box__error" role="alert">{error}</p> : null}
      <small className="consent-box__note">{t.note}</small>
    </section>
  );
}
