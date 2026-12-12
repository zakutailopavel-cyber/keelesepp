import { Sparkles, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { languageToolsService } from '../../services/firebase/languageTools.js';
import { WORD_LIMITS, lessonWordsOf, sameWord } from './wordsModel.js';
import OwnWordForm from './OwnWordForm.jsx';
import './vocabulary.css';

const EMPTY = { word: '', translation: '', example: '', forms: '', formItems: [] };

/**
 * Live Classroom drawer „Sõnad”: the teacher writes a new word (translation and example optional) and it goes straight
 * into the student's own word list; the student sees the words of this lesson appear and practises them later.
 */
// `since`: the lesson's start (ISO) — words the student added himself during the lesson count too; `seenAt`: words added
// after it get „uus” (the teacher's side panel: when the tab was last looked at)
export default function LessonWordsPanel({ studentId, invitationId, user, teacher = false, service = studentWordsService, toolsService = languageToolsService, lang = 'et', since = '', seenAt = '' }) {
  const [words, setWords] = useState([]);
  const [ownOpen, setOwnOpen] = useState(false);
  const ownToolsService = toolsService?.checkOwnWord ? toolsService : null;
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    try {
      return service.subscribeForStudent(studentId, (items) => { setWords(items); setError(''); }, (next) => setError(next?.message || 'Sõnu ei saanud laadida.'));
    } catch (next) {
      globalThis.queueMicrotask(() => setError(next?.message || 'Sõnu ei saanud laadida.'));
      return undefined;
    }
  }, [service, studentId]);
  const lessonWords = useMemo(() => lessonWordsOf(words, { invitationId, since, seenAt }), [invitationId, since, seenAt, words]);
  const duplicate = sameWord(words, form.word);
  // „Leia tõlge ja vormid”: TartuNLP translation + Ekilex forms through our server; the teacher can still edit both
  const [looking, setLooking] = useState(false);
  const [lookupNote, setLookupNote] = useState('');
  const lookup = async (auto = false) => {
    const word = form.word.trim();
    if (!word || looking || !toolsService?.lookupWord) return;
    if (auto && (form.translation || form.forms)) return;
    setLooking(true); setLookupNote('');
    try {
      const found = await toolsService.lookupWord({ word, src: lang });
      setForm((current) => (current.word.trim() !== word ? current : {
        ...current,
        translation: current.translation || found.translation || '',
        forms: current.forms || found.forms?.line || '',
        formItems: found.forms?.forms || [],
      }));
      if (lang === 'et' && found.forms && !found.forms.available) setLookupNote('Vormid tulevad, kui EKI sõnastiku võti on serveris seadistatud.');
      else if (lang === 'et' && found.forms && !found.forms.found && !found.forms.line) setLookupNote('Sõnastikust vorme ei leitud — kirjuta need vajadusel ise.');
    } catch (next) {
      if (!auto) setLookupNote(next?.message || 'Tõlget ei saanud.');
    } finally {
      setLooking(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.word.trim() || busy) return;
    setBusy(true);
    setError('');
    try {
      await service.add({ studentId, invitationId, user, ...form });
      setForm(EMPTY);
      event.target.querySelector('input')?.focus?.();
    } catch (next) {
      setError(next?.message || 'Sõna ei saanud lisada.');
    } finally {
      setBusy(false);
    }
  };
  const remove = (item) => service.remove(item.id).catch((next) => setError(next?.message || 'Sõna ei saanud kustutada.'));
  const field = (key, label, extra = {}) => <label className="vw-field"><span>{label}</span>
    <input value={form[key]} maxLength={WORD_LIMITS[key]} onChange={(event) => setForm({ ...form, [key]: event.target.value, ...(key === 'word' ? { formItems: [] } : {}), ...(key === 'forms' ? { formItems: [] } : {}) })} {...extra} /></label>;

  return (
    <div className="vw-panel">
      {teacher ? <form className="vw-form" onSubmit={submit} aria-label="Uus sõna">
        {field('word', 'Sõna või väljend', { required: true, autoComplete: 'off', onBlur: () => lookup(true) })}
        {toolsService?.lookupWord ? <button type="button" className="vw-chip vw-lookup" disabled={looking || !form.word.trim()} onClick={() => lookup(false)}><Sparkles size={13} aria-hidden="true" /> {looking ? 'Otsin…' : lang === 'et' ? 'Leia tõlge ja vormid' : 'Leia tõlge'}</button> : null}
        {field('translation', 'Tõlge või selgitus', { autoComplete: 'off' })}
        {field('example', 'Näitelause', { autoComplete: 'off' })}
        {lang === 'et' ? field('forms', 'Vormid (nt kass, kassi, kassi, kasse)', { autoComplete: 'off' }) : null}
        {lookupNote ? <p className="vw-note" role="status">{lookupNote}</p> : null}
        {duplicate ? <p className="vw-note" role="status">„{duplicate.word}” on õpilase sõnastikus juba olemas.</p> : null}
        <button type="submit" className="vw-btn is-primary" disabled={busy || !form.word.trim()}>Lisa sõnastikku</button>
      </form> : <>
        <p className="vw-note">Õpetaja lisab siia tunni uued sõnad. Need jäävad sinu sõnastikku („Minu õpingud” → „Minu sõnad”).</p>
        {/* the student may add a word himself (owner 2026-11-04): checked and translated, saved to „Minu sõnad” */}
        {!user?.uid || !studentId ? null : ownOpen ? <OwnWordForm studentId={studentId} user={user} words={words} languages={[lang === 'en' ? 'en' : 'et']} service={service} {...(ownToolsService ? { toolsService: ownToolsService } : {})} />
          : <button type="button" className="vw-chip vw-lookup" onClick={() => setOwnOpen(true)}><Sparkles size={13} aria-hidden="true" /> Lisa ise sõna · Добавить своё слово</button>}
      </>}
      {error ? <p className="vw-error" role="alert">{error}</p> : null}
      <h3 className="vw-heading">Selle tunni sõnad ({lessonWords.length})</h3>
      {lessonWords.length ? <ul className="vw-list">{lessonWords.map((item) => <li key={item.id}>
        <span><span className="vw-line">{item.isNew ? <em className="vw-new">uus</em> : null}<strong>{item.word}</strong>{item.translation ? <> — {item.translation}</> : null}{item.source === 'student' ? <small className="vw-by">õpilane lisas</small> : null}</span>{item.forms ? <small className="vw-forms">{item.forms}</small> : null}{item.example ? <small>{item.example}</small> : null}</span>
        {teacher ? <button type="button" className="vw-icon" aria-label={`Kustuta „${item.word}”`} onClick={() => remove(item)}><Trash2 size={15} /></button> : null}
      </li>)}</ul> : <p className="vw-muted">Selles tunnis pole veel sõnu lisatud.</p>}
      <p className="vw-muted">Sõnastikus kokku {words.length} sõna.</p>
    </div>
  );
}
