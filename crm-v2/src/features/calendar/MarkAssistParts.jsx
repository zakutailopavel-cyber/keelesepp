import { useState } from 'react';
import { Check, Sparkles } from 'lucide-react';
import { DIFFICULTIES, toggleDifficulty } from './lessonDifficulty.js';
import { lessonName, searchLessons } from './markAssist.js';
import { TOPIC_SOURCE } from './lessonTopic.js';
import './lessonNote.css';

// The parts of the mark window next to the note (owner 2026-12-13, mockup markimine-makett.png): the offered course
// lesson with „Muuda”, the note draft of a recorded lesson, and the optional „Mis oli raske?” chips. Used by the
// quick-mark dialog (LessonNoteHost), the lesson panel and Live „Lõpeta tund”.

export const COURSE_SOURCE = Object.freeze({ SUGGESTED: TOPIC_SOURCE.SUGGESTED, TEACHER: 'teacher', RECORDING: 'recording' });
const SOURCE_WORD = { [COURSE_SOURCE.SUGGESTED]: 'pakutud', [COURSE_SOURCE.TEACHER]: 'õpetaja valik', [COURSE_SOURCE.RECORDING]: 'salvestuse järgi' };

/**
 * „Kursuse tund · pakutud”: one row + „Muuda” (a search in the course's lessons).
 *   catalog   the topic catalogue (lessonTopic.js)      lesson / source   what is chosen now
 *   previous  the course lesson of the last mark        suggestion        markAssist's „Salvestuse järgi …” or null
 *   onPick(lesson, source)
 */
export function CourseLessonRow({ catalog, lesson, source = COURSE_SOURCE.SUGGESTED, previous = null, suggestion = null, loading = false, onPick }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  if (loading) return <div className="lmark-course"><span className="lmark__label">Kursuse tund</span><p className="lnote__hint" role="status">Laen kursuse tundi…</p></div>;
  if (!lesson) return null;
  const found = open ? searchLessons(catalog, text, { level: lesson.level }) : [];
  const pick = (next, from) => { onPick(next, from); setOpen(false); setText(''); };
  return <div className="lmark-course">
    <span className="lmark__label">Kursuse tund <b>· {SOURCE_WORD[source] || 'pakutud'}</b></span>
    <div className="lmark-course__box">
      <div><strong>{lessonName(lesson)}</strong>{previous && previous.id !== lesson.id ? <small>eelmine kord: {previous.number ? `${previous.number}. ` : ''}{previous.title}</small> : null}</div>
      <button type="button" className="lmark-course__change" aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? 'Sulge' : 'Muuda'}</button>
    </div>
    {suggestion?.lesson && suggestion.id !== lesson.id ? <button type="button" className="lmark-course__rec" onClick={() => pick(suggestion.lesson, COURSE_SOURCE.RECORDING)}>
      <Sparkles size={14} aria-hidden="true" /> {suggestion.line} <span>Vali see</span>
    </button> : null}
    {open ? <div className="lmark-course__search">
      <input type="search" value={text} onChange={(event) => setText(event.target.value)} placeholder="Otsi kursuse tundi: number või pealkiri" aria-label="Otsi kursuse tundi" autoComplete="off" />
      <ul>{found.map((entry) => <li key={entry.id}><button type="button" onClick={() => pick(entry, COURSE_SOURCE.TEACHER)}>{lessonName(entry)}<small>{entry.moduleTitle}</small></button></li>)}</ul>
      {!found.length ? <p className="lnote__hint">Sellist kursuse tundi ei leitud.</p> : null}
    </div> : null}
  </div>;
}

/** the note drafted from the lesson's recording: the teacher reads it and takes it with one tap („Kinnita mustand”) */
export function NoteDraft({ draft = '', onConfirm }) {
  if (!draft) return null;
  return <div className="lmark-draft" role="group" aria-label="Märkuse mustand salvestuse põhjal">
    <span className="lmark__label"><Sparkles size={14} aria-hidden="true" /> Mustand tunni salvestuse põhjal</span>
    <p>{draft}</p>
    <button type="button" className="lmark-draft__ok" onClick={() => onConfirm(draft)}><Check size={15} aria-hidden="true" /> Kinnita mustand</button>
  </div>;
}

/** „Mis oli raske? · valikuline”: `auto` = the keys pre-selected from the recording's analysis (shown in the hint) */
export function DifficultyChips({ value = [], onChange, auto = [], hint = true }) {
  return <div className="lmark-hard">
    <span className="lmark__label" id="lmark-hard-label">Mis oli raske? <b className="lmark__optional">· valikuline</b></span>
    <div className="lmark-hard__chips" role="group" aria-labelledby="lmark-hard-label">
      {DIFFICULTIES.map((d) => {
        const on = value.includes(d.key);
        return <button type="button" key={d.key} className={on ? 'is-on' : ''} aria-pressed={on} onClick={() => onChange(toggleDifficulty(value, d.key))}>{d.label}</button>;
      })}
    </div>
    {hint ? <p className="lnote__hint">{auto.length ? 'Eelvalitud tunni salvestuse vigade järgi — muuda, kui ei sobi. ' : ''}Läheb õpilase Harjutasse: kordab just neid teemasid. Õpilane ja vanem näevad ainult märkust.</p> : null}
  </div>;
}
