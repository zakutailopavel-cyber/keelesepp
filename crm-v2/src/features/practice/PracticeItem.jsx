import { useEffect, useRef } from 'react';
import { Mic, Volume2 } from 'lucide-react';
import { TYPE_LABELS, fullSentence, inputOf } from './engine/items.js';
import { playEstonian, preloadWordAudio } from '../vocabulary/wordAudio.js';

// What the learner sees above the answer: the task in one line (Estonian, with the learner's language under it), then
// the sentence with its gap, the sentence to rewrite with its cue, or the play button of a listening item. A picture item
// shows its word picture; a sentence item of a course lesson with art shows the lesson's scene above it.
export function ItemPrompt({ item, lang = 'ru', filled = '' }) {
  if (item.ownKey) return <OwnPrompt item={item} lang={lang} filled={filled} />;
  const label = TYPE_LABELS[item.type] || TYPE_LABELS.form;
  const input = inputOf(item);
  return (
    <div className="pr-prompt">
      <p className="pr-prompt__task">
        <strong>{item.type === 'transform' && item.fix ? 'Paranda viga' : label.et}</strong>
        {lang !== 'et' && label[lang] ? <span lang={lang}>{item.type === 'transform' && item.fix ? (lang === 'ru' ? 'Исправь ошибку' : 'Fix the mistake') : label[lang]}</span> : null}
      </p>
      {item.scene?.src ? <figure className="pr-scene"><img src={item.scene.src} alt={item.scene.alt || ''} loading="lazy" decoding="async" /></figure> : null}
      {item.type === 'picture' ? <figure className="pr-picture"><img src={item.picture?.src} alt="Pilt: mis sõna see on?" decoding="async" /></figure> : null}
      {item.type === 'hear' ? <HearButton word={item.word} /> : null}
      {item.type === 'listen' ? <ListenButton item={item} /> : null}
      {item.type === 'transform' ? (
        <div className="pr-source">
          <p className="pr-source__text" lang="et">{item.from}</p>
          {item.cue ? <p className="pr-source__cue"><span aria-hidden="true">→</span> <span lang="et">{item.cue}</span></p> : null}
          {input === 'tiles' ? <p className="pr-source__how">Pane uus lause sõnadest kokku.</p> : null}
        </div>
      ) : null}
      {item.type === 'form' || item.type === 'connector' ? <GapSentence item={item} filled={filled} /> : null}
    </div>
  );
}

const OWN_TEXT = {
  title: { ru: 'Исправь свою фразу', en: 'Fix your own sentence' },
  said: { ru: 'Ты сказал на уроке:', en: 'You said in the lesson:' },
  how: { ru: 'Как правильно?', en: 'What is right?' },
  say: { ru: 'Скажи правильную фразу вслух', en: 'Say the right sentence aloud' },
  new: { ru: 'Та же форма в новой фразе', en: 'The same form in a new sentence' },
};
// „Vea ring” (engine/errorLoop.js): which of the three cards of a confirmed error this is
const LOOP_STEP = { vali: '1 / 3', ütle: '2 / 3', uus: '3 / 3' };
const shortDate = (iso) => {
  const at = Date.parse(iso || '');
  if (!Number.isFinite(at)) return '';
  return new Date(at).toLocaleDateString('et-EE', { day: 'numeric', month: 'short', timeZone: 'Europe/Tallinn' }).replace(/\.$/, '');
};

// his sentence with the place of the error framed (saidSpan = [from, to) words), as said in the lesson
function SaidSentence({ text, span }) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  if (!Array.isArray(span) || span[0] >= span[1] || span[1] > words.length) return <>„{text}”</>;
  const head = words.slice(0, span[0]).join(' ');
  const body = words.slice(span[0], span[1]).join(' ');
  const tail = words.slice(span[1]).join(' ');
  return <>„{head ? `${head} ` : ''}<span className="pr-own__mark">{body}</span>{tail ? ` ${tail}` : ''}”</>;
}

// „Paranda oma lause” (owner 2026-12-09, mockup harjuta-own 01): his sentence from the lesson with the error framed,
// then the right form to pick / the word to type in the gap, or the sentence to build / type
function OwnPrompt({ item, lang, filled }) {
  const input = inputOf(item);
  const local = (key) => (lang !== 'et' ? OWN_TEXT[key][lang] || OWN_TEXT[key].ru : '');
  const date = shortDate(item.lessonDate);
  const step = item.loop ? LOOP_STEP[item.loopStep] || '' : '';
  if (item.type === 'say' || item.loopStep === 'uus') {
    const say = item.type === 'say';
    return (
      <div className="pr-prompt pr-own">
        <p className="pr-prompt__task">
          <strong>{say ? 'Ütle valjusti' : 'Uus lause · sama vorm'}</strong>
          {local(say ? 'say' : 'new') ? <span lang={lang}>{local(say ? 'say' : 'new')}</span> : null}
        </p>
        <p className="pr-own__chip"><Mic size={14} aria-hidden="true" /> Sinu viga tunnist{date ? ` · ${date}` : ''}{step ? ` · ${step}` : ''}</p>
        {say ? null : <>
          <p className="pr-own__how">Vali õige vorm{local('how') ? <span lang={lang}> · {local('how')}</span> : null}</p>
          <p className="pr-own__gap" lang="et">{item.before ? `${item.before} ` : ''}<span className={`pr-own__slot${filled ? ' is-filled' : ''}`} aria-label={filled ? `lünk: ${filled}` : 'lünk'}>{filled || '\u00a0'}</span>{item.after ? `${/^[.,!?;:…”»)]/.test(item.after) ? '' : ' '}${item.after}` : ''}</p>
        </>}
      </div>
    );
  }
  return (
    <div className="pr-prompt pr-own">
      <p className="pr-prompt__task">
        <strong>Paranda oma lause</strong>
        {local('title') ? <span lang={lang}>{local('title')}</span> : null}
      </p>
      <p className="pr-own__chip"><Mic size={14} aria-hidden="true" /> Sinu lause tunnist{date ? ` · ${date}` : ''}{step ? ` · ${step}` : ''}</p>
      <div className="pr-source pr-own__said">
        <p className="pr-own__label">Tunnis ütlesid nii{local('said') ? <span lang={lang}> · {local('said')}</span> : null}</p>
        <p className="pr-source__text" lang="et"><SaidSentence text={item.from} span={item.saidSpan} /></p>
      </div>
      {item.type === 'form' ? <>
        <p className="pr-own__how">Kuidas on õige?{local('how') ? <span lang={lang}> · {local('how')}</span> : null}</p>
        <p className="pr-own__gap" lang="et">{item.before ? `${item.before} ` : ''}<span className={`pr-own__slot${filled ? ' is-filled' : ''}`} aria-label={filled ? `lünk: ${filled}` : 'lünk'}>{filled || '\u00a0'}</span>{item.after ? `${/^[.,!?;:…”»)]/.test(item.after) ? '' : ' '}${item.after}` : ''}</p>
      </> : <p className="pr-source__how">{input === 'tiles' ? 'Pane õige lause sõnadest kokku.' : 'Kirjuta õige lause.'}</p>}
    </div>
  );
}

function GapSentence({ item, filled }) {
  return (
    <div className="pr-gap-card">
      {item.cue && !item.before && !item.after ? (
        <p className="pr-gap-card__sentence" lang="et"><span className="pr-base-word">{item.base}</span> <span aria-hidden="true">→</span> {item.cue} <Gap filled={filled} /></p>
      ) : (
        <p className="pr-gap-card__sentence" lang="et">
          {item.before ? `${item.before} ` : ''}<Gap filled={filled} />{item.after ? `${/^[.,!?;:…”»)]/.test(item.after) ? '' : ' '}${item.after}` : ''}
        </p>
      )}
      {item.base && (item.before || item.after) ? <p className="pr-gap-card__base">Algvorm: <span lang="et">{item.base}</span></p> : null}
    </div>
  );
}

const Gap = ({ filled }) => <span className={`pr-gap${filled ? ' is-filled' : ''}`} aria-label={filled ? `lünk: ${filled}` : 'lünk'}>{filled || ' '}</span>;

function ListenButton({ item }) {
  // the stored Neurokõne recording when there is one (slowed down for „Aeglaselt”), else the browser's Estonian voice
  const text = fullSentence(item);
  useEffect(() => { preloadWordAudio([text]); }, [text]);
  const say = (slow) => playEstonian(text, { slow });
  return (
    <div className="pr-listen">
      <button type="button" className="pr-listen__play" onClick={() => say(false)} aria-label="Kuula lauset">
        <Volume2 size={30} aria-hidden="true" />
      </button>
      <button type="button" className="pr-listen__slow" onClick={() => say(true)}>Aeglaselt</button>
    </div>
  );
}

// „Kuula ja vali pilt”: the word plays once when the item opens (the tap on „Edasi” allows it), and again on each tap
function HearButton({ word }) {
  const played = useRef('');
  useEffect(() => {
    preloadWordAudio([word]);
    if (played.current === word) return;
    played.current = word;
    playEstonian(word);
  }, [word]);
  return (
    <div className="pr-listen">
      <button type="button" className="pr-listen__play" onClick={() => playEstonian(word)} aria-label="Kuula sõna">
        <Volume2 size={30} aria-hidden="true" />
      </button>
      <button type="button" className="pr-listen__slow" onClick={() => playEstonian(word, { slow: true })}>Aeglaselt</button>
    </div>
  );
}

// After a picture item: the picture, the word, its meaning and the sound (owner 2026-11-25: practice like Duolingo)
export function WordReveal({ item, lang = 'ru' }) {
  const played = useRef('');
  useEffect(() => {
    if (played.current === item.id) return;
    played.current = item.id;
    playEstonian(item.word);
  }, [item.id, item.word]);
  return (
    <div className="pr-reveal">
      <img src={item.picture?.src} alt="" aria-hidden="true" decoding="async" />
      <p className="pr-reveal__text">
        <b lang="et">{item.word}</b>
        {item.meaning ? <span lang={lang === 'en' ? undefined : 'ru'}>{item.meaning}</span> : null}
      </p>
      <button type="button" className="pr-reveal__play" onClick={() => playEstonian(item.word)} aria-label={`Kuula: ${item.word}`}>
        <Volume2 size={22} aria-hidden="true" />
      </button>
    </div>
  );
}
