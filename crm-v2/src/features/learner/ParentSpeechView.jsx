import { ArrowDown, ArrowUp, Equal, Info } from 'lucide-react';
import { SPEECH_TEXT, speechAltText, speechChanges, speechChartUrl, speechLanguage, speechLead, validSnapshot } from './parentSpeechReport.js';
import './parentSpeech.css';

const ICON = { up: ArrowUp, same: Equal, down: ArrowDown };
// the Russian hint after an Estonian heading (the family cabinet), nothing otherwise
function Ru({ show, children }) {
  return show ? <span className="ps-ru" lang="ru"> · {children}</span> : null;
}

/**
 * The speech part of „Kokkuvõte vanemale” (owner 2026-12-09, mockup docs/review/vanema-kokkuvote-2026-12/): the lead
 * („С сентября: A2 → A2+”), the chart (one image, the same the e-mail carries, every number in its alt text), „Mis
 * muutus” and the note „hinnang tundide salvestuste põhjal, mitte eksam”. `changes`: the admin's edited sentences
 * (default: speechChanges). Used in the admin's preview and in the family's cabinet. Logic: parentSpeechReport.js.
 */
export default function ParentSpeechView({ snapshot, language = 'ru', changes, heading = true, ru = false }) {
  if (!validSnapshot(snapshot)) return null;
  const lang = speechLanguage(language);
  const T = SPEECH_TEXT[lang];
  const hint = ru && lang !== 'ru';
  if (snapshot.thin) return <div className="ps-speech is-thin" lang={lang}>
    <p className="ps-thin">{T.thin}<Ru show={hint}>{SPEECH_TEXT.ru.thin}</Ru></p>
    <small>{T.thinWhy(snapshot.lessons || 0)}</small>
  </div>;
  const list = Array.isArray(changes) ? changes.filter((c) => c && String(c.text || '').trim()) : speechChanges(snapshot, lang);
  return <div className="ps-speech" lang={lang}>
    {heading ? <h3 className="ps-label">{T.heading}<Ru show={hint}>{SPEECH_TEXT.ru.heading.toLowerCase()}</Ru></h3> : null}
    <p className="ps-lead">{speechLead(snapshot, lang)}</p>
    <img className="ps-chart" src={speechChartUrl(snapshot, lang)} alt={speechAltText(snapshot, lang)} width="340" />
    {list.length ? <>
      <h3 className="ps-label">{T.changes}<Ru show={hint}>{SPEECH_TEXT.ru.changes.toLowerCase()}</Ru></h3>
      <ul className="ps-changes">{list.map((c) => {
        const Icon = ICON[c.dir] || Equal;
        return <li key={c.key || c.text} className={`is-${c.dir || 'same'}`}><span className="ps-dot" aria-label={c.dir === 'up' ? 'paremaks' : c.dir === 'down' ? 'kordame' : 'püsib'}><Icon size={14} aria-hidden="true" /></span><span>{c.text}</span></li>;
      })}</ul>
    </> : null}
    <p className="ps-note"><Info size={14} aria-hidden="true" /><span><b>{T.exam}</b> {T.examMore}<Ru show={hint}>{SPEECH_TEXT.ru.exam.toLowerCase()}</Ru></span></p>
  </div>;
}
