import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { Check, Copy, Mail, Send } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button, Card, Modal } from '../../components/ui/index.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { lessonSummariesService } from '../../services/firebase/lessonSummaries.js';
import { messagesService } from '../../services/firebase/messages.js';
import { parentReportsService } from '../../services/firebase/parentReports.js';
import { parentSpeechService } from '../../services/firebase/parentSpeech.js';
import { parentReportMailService, svgToPngBase64 } from '../../services/firebase/parentReportMail.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { localDate } from '../../utils/localDate.js';
import { courseTarget } from '../lesson-recording/speechLevelView.js';
import ParentSpeechView from './ParentSpeechView.jsx';
import { NOTES_TEXT, NOTE_MAX, PARENT_SPEECH_CHART, SPEECH_LANGUAGES, notesChanges, notesMessage, parentSpeechSnapshot, speechAltText, speechChanges, speechChartSvg, speechMessage, teacherNotes } from './parentSpeechReport.js';
import { LANGUAGE_LABEL, REPORT_LANGUAGES, defaultMonth, factsForAdmin, monthFacts, monthLabel, parentMessage, reportLanguage } from './parentMonthReport.js';

const api = {
  words: (id) => studentWordsService.listForStudent(id),
  assignments: (id) => homeworkService.listWorksheetAssignmentsByStudentIds([id]),
  homework: (id) => homeworkService.listByStudentIds([id]),
  lessons: (id) => lessonsService.listByStudent(id),
  summaries: (id) => lessonSummariesService.listForStudent(id),
  recordings: (id, user) => lessonRecordingsService.listForStudent({ studentId: id, user, isAdmin: true }),
  reports: (id) => parentReportsService.listForStudent(id),
  markSent: (input) => parentReportsService.markSent(input),
  publishSpeech: (input) => parentSpeechService.publish(input),
  send: (data, user) => messagesService.send(data, user),
  mailRecipients: (id) => parentReportMailService.recipients(id),
  mail: (input) => parentReportMailService.send(input),
  chartPng: (svg) => svgToPngBase64(svg),
};
const SOURCES = ['words', 'assignments', 'homework', 'lessons', 'summaries', 'recordings'];
const when = (iso) => { const d = new Date(iso || ''); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('et-EE'); };

// „Kuu kokkuvõte vanemale” (admin only, StudentProfilePage; owner 2026-10-23 / 2026-11-04): the admin picks a month, the
// app drafts a short message in the parent's language from stored data only (parentMonthReport.js), the admin edits it,
// copies it to wherever he writes to the family and marks it sent. Nothing goes to the family on its own; „Saada õpilase
// vestlusesse” sends only after the admin's confirmation. Lessons left (balance) are never part of it.
// `speechChart` (default PARENT_SPEECH_CHART = false, owner 2026-12-09): false → the letter's speech part is only the
// teacher's comment („Mis läks paremaks” / „Mida edasi harjutada”), no chart and no level; true → the chart version.
export default function MonthlyReportCard({ student, user, repository = api, now: nowProp, speechChart = PARENT_SPEECH_CHART }) {
  // the moment the card opened (tests pass `now`); read once, not on every render
  const [now] = useState(() => nowProp ?? Date.now());
  const [month, setMonth] = useState(() => defaultMonth(now));
  const [language, setLanguage] = useState(() => reportLanguage(student));
  const [text, setText] = useState(null);
  const [facts, setFacts] = useState([]);
  const [draftMonth, setDraftMonth] = useState('');
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState('');
  const [notice, setNotice] = useState('');
  // „Saada vanemale” (owner 2026-12-09): the card's parent addresses, the admin ticks them and confirms; nothing else sends
  const [mailing, setMailing] = useState(null);
  // „Kuidas kõne areneb” (owner 2026-12-09): the level month by month + „Mis muutus”; the admin may edit the sentences
  // or leave the whole part out. Only in Estonian and Russian letters (the template has no other languages).
  const [speech, setSpeech] = useState(null);
  const [changes, setChanges] = useState([]);
  // the teacher's comment (speechChart false): two texts, prefilled from „Mis muutus”, edited by the admin / teacher
  const [notes, setNotes] = useState({ better: '', next: '' });
  const [withSpeech, setWithSpeech] = useState(true);
  const [factsRaw, setFactsRaw] = useState(null);
  const speechOk = SPEECH_LANGUAGES.includes(language);
  const thisMonth = localDate(new Date(now)).slice(0, 7);

  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => repository.reports?.(student.id)).then((list) => { if (alive) setHistory(Array.isArray(list) ? list : []); }).catch(() => {});
    return () => { alive = false; };
  }, [repository, student.id]);

  const draft = async () => {
    setBusy('draft'); setNotice('');
    const settle = (load) => Promise.resolve().then(load).catch(() => []);
    const loaded = await Promise.all(SOURCES.map((key) => settle(() => repository[key]?.(student.id, user) || [])));
    const data = Object.fromEntries(SOURCES.map((key, index) => [key, Array.isArray(loaded[index]) ? loaded[index] : []]));
    const result = monthFacts({ month, now, ...data });
    const snapshot = parentSpeechSnapshot(data.recordings, { month, target: courseTarget(student) });
    const lines = SPEECH_LANGUAGES.includes(language) ? speechChanges(snapshot, language) : [];
    setFacts(factsForAdmin(result));
    setFactsRaw(result);
    setSpeech(snapshot);
    const prefilled = teacherNotes(lines);
    setChanges(lines);
    setNotes(prefilled);
    setText(compose(result, snapshot, lines, withSpeech, language, prefilled));
    setDraftMonth(month);
    setBusy('');
  };
  function compose(result, snapshot, lines, include, lang = language, texts = notes) {
    const part = !include || !SPEECH_LANGUAGES.includes(lang) ? null : speechChart ? speechMessage(snapshot, lines, lang) : notesMessage(texts, lang);
    return parentMessage({ facts: result, student, language: lang, speech: part });
  }
  // the speech part changed (a sentence edited, the part left out): the text is drafted again from the same data
  const redraft = (lines, include, texts = notes) => { if (factsRaw) setText(compose(factsRaw, speech, lines, include, language, texts)); };
  // another language after the draft: the text and the speech sentences are drafted again in it (edits are lost)
  const chooseLanguage = (lang) => {
    setLanguage(lang);
    if (!factsRaw) return;
    const lines = SPEECH_LANGUAGES.includes(lang) ? speechChanges(speech, lang) : [];
    const prefilled = teacherNotes(lines);
    setChanges(lines);
    setNotes(prefilled);
    setText(compose(factsRaw, speech, lines, withSpeech, lang, prefilled));
  };
  const editChange = (index, value) => { const next = changes.map((c, i) => (i === index ? { ...c, text: value } : c)); setChanges(next); redraft(next, withSpeech); };
  const editNote = (key, value) => { const next = { ...notes, [key]: value }; setNotes(next); redraft(changes, withSpeech, next); };
  const toggleSpeech = (value) => { setWithSpeech(value); redraft(changes, value); };
  // what goes to the cabinet / the e-mail function as `changes`: the „Mis muutus” rows, or the teacher's two texts
  const sentChanges = speechChart ? changes : notesChanges(notes);
  // the speech part is in the letter: chart version always (also „vähe andmeid”), comment version only with some text
  const speechIncluded = Boolean(speech && withSpeech && speechOk && (speechChart || sentChanges.length));
  const copy = async () => {
    try { await globalThis.navigator.clipboard.writeText(text); setNotice('Tekst kopeeritud. Saada see vanemale ise ja vajuta siis „Märgi saadetuks”.'); } catch { globalThis.prompt?.('Kopeeri', text); }
  };
  const record = async (channel) => {
    const saved = await repository.markSent({ studentId: student.id, month: draftMonth, language, text, channel, user });
    setHistory((list) => [saved, ...list]);
    // the family's cabinet „Kõne” shows the speech part of the summary just sent (only when it is in the letter)
    let lost = '';
    if (speechIncluded) {
      await Promise.resolve().then(() => repository.publishSpeech?.({ studentId: student.id, month: draftMonth, language, speech, changes: sentChanges, user }))
        .catch(() => { lost = ' Kõne osa ei jõudnud vanema kabinetti (proovi hiljem uuesti).'; });
    }
    return lost;
  };
  const markSent = async () => {
    setBusy('mark'); setNotice('');
    try { const lost = await record('copy'); setText(null); setNotice(`Märgitud saadetuks.${lost}`); } catch (error) { setNotice(error?.message || 'Ei saanud märkida.'); } finally { setBusy(''); }
  };
  const send = async () => {
    if (!(await askConfirm('Saada see kokkuvõte õpilase vestlusesse (vanem näeb seda „Suhtlus” all)?'))) return;
    setBusy('send'); setNotice('');
    try {
      await repository.send({ studentId: student.id, studentName: student.name, teacher: student.teacher || '', text }, user);
      await record('conversation').catch(() => {});
      setText(null); setNotice('Kokkuvõte saadeti õpilase vestlusesse.');
    } catch (error) { setNotice(error?.message || 'Kokkuvõtet ei saanud saata.'); } finally { setBusy(''); }
  };

  const openMail = async () => {
    setBusy('mail'); setNotice('');
    try {
      const list = await repository.mailRecipients(student.id);
      const free = list.filter((r) => !r.optOut);
      setMailing({ list, chosen: free.length === 1 ? [free[0].email] : [] });
    } catch (error) { setNotice(error?.message || 'Vanema aadresse ei saanud lugeda.'); } finally { setBusy(''); }
  };
  const toggleAddress = (email) => setMailing((m) => ({ ...m, chosen: m.chosen.includes(email) ? m.chosen.filter((e) => e !== email) : [...m.chosen, email] }));
  const mailNow = async (again = false) => {
    setBusy('mailing');
    try {
      const include = speechIncluded;
      const chartPng = include && speechChart && !speech.thin ? await Promise.resolve().then(() => repository.chartPng?.(speechChartSvg(speech, language))).catch(() => '') : '';
      const result = await repository.mail({ studentId: student.id, month: draftMonth, language, text, to: mailing.chosen, again,
        ...(include ? { speech, changes: sentChanges, ...(speechChart ? { chartAlt: speechAltText(speech, language) } : {}) } : {}), ...(chartPng ? { chartPng } : {}) });
      if (result?.duplicate) {
        setBusy('');
        if (await askConfirm(`${monthLabel(draftMonth)} kiri on sellele aadressile juba ${when(result.sentAt)} saadetud. Saada uuesti?`)) await mailNow(true);
        return;
      }
      const sent = Array.isArray(result?.sent) ? result.sent : [];
      const failed = Array.isArray(result?.failed) ? result.failed : [];
      if (sent.length) {
        setHistory((list) => [{ id: `mail-${result.sentAt}`, month: draftMonth, sentAt: result.sentAt, byName: user?.displayName || '', channel: 'email', to: sent }, ...list]);
        setText(null); setMailing(null);
      }
      setNotice(sent.length ? `Saadetud ${when(result.sentAt)} — ${sent.join(', ')}.${failed.length ? ` Ei läinud: ${failed.join(', ')} — proovi uuesti või kopeeri.` : ''}` : 'Kiri ei läinud — proovi uuesti või kopeeri tekst.');
    } catch (error) { setNotice(error?.message || 'Kirja ei saanud saata.'); } finally { setBusy(''); }
  };

  return <Card className="monthly-report">
    <div className="section-heading"><div><span className="eyebrow">Ainult administraatorile</span><h2>Kuu kokkuvõte vanemale</h2></div></div>
    <div className="form-actions monthly-report__setup">
      <label className="field"><span className="field__label">Kuu</span><input type="month" value={month} max={thisMonth} onChange={(event) => setMonth(event.target.value || defaultMonth(now))} /></label>
      <label className="field"><span className="field__label">Keel</span><select value={language} onChange={(event) => chooseLanguage(event.target.value)}>
        {REPORT_LANGUAGES.map((code) => <option key={code} value={code}>{LANGUAGE_LABEL[code]}</option>)}</select></label>
      <Button variant="secondary" loading={busy === 'draft'} onClick={draft}>{text === null ? 'Koosta kokkuvõte' : 'Koosta uuesti'}</Button>
    </div>
    {text !== null ? <>
      <ul className="form-hint" aria-label="Andmed">{facts.map((line) => <li key={line}>{line}</li>)}</ul>
      {speech && !speechChart ? <section className="monthly-report__speech" aria-label="Kõne kirjas">
        <div className="monthly-report__speech-head"><h3>Kõne kirjas · õpetaja kommentaar</h3>
          <small>graafikut ja taset vanemale praegu ei näidata · tekst on eeltäidetud tundide salvestustest, paranda see</small></div>
        {speechOk ? <>
          <label className="monthly-report__check"><input type="checkbox" checked={withSpeech} onChange={(event) => toggleSpeech(event.target.checked)} /> <span>Lisa õpetaja kommentaar kirja</span></label>
          {withSpeech ? <div className="monthly-report__notes">
            {['better', 'next'].map((key) => <label key={key} className="textarea-field"><span>{NOTES_TEXT[language][key]}</span>
              <textarea rows={3} maxLength={NOTE_MAX} value={notes[key]} placeholder={NOTES_TEXT[language].hint[key]}
                onChange={(event) => editNote(key, event.target.value)} /></label>)}
            {!sentChanges.length ? <p className="form-hint">Mõlemad väljad on tühjad — kõne osa kirja ei lähe.</p> : null}
          </div> : null}
        </> : <p className="form-hint">Kõne osa on ainult eesti- ja venekeelses kirjas.</p>}
      </section> : null}
      {speech && speechChart ? <section className="monthly-report__speech" aria-label="Kõne areng kirjas">
        <div className="monthly-report__speech-head"><h3>Kõne areng kirjas · eelvaade</h3>
          <small>{speech.thin ? 'vähe andmeid: kirjas on ainult üks rida' : `${speech.months.length} kuud · tase speechLevel v2 · ainult kuud, kus on ≥ 2 tundi ja usaldus pole esialgne`}</small></div>
        {speechOk ? <>
          <label className="monthly-report__check"><input type="checkbox" checked={withSpeech} onChange={(event) => toggleSpeech(event.target.checked)} /> <span>Lisa kõne areng kirja</span></label>
          {withSpeech ? <div className="monthly-report__speech-body">
            <ParentSpeechView snapshot={speech} language={language} changes={changes} heading={false} />
            {changes.length ? <div className="monthly-report__edit">
              <b>„Mis muutus” — muuda või tühjenda rida</b>
              {changes.map((c, i) => <label key={c.key}><span>{c.dir === 'up' ? '↑ paremaks' : c.dir === 'down' ? '↓ kordame' : '= püsib'}</span>
                <input type="text" maxLength={240} value={c.text} onChange={(event) => editChange(i, event.target.value)} /></label>)}
            </div> : null}
          </div> : null}
        </> : <p className="form-hint">Kõne osa on ainult eesti- ja venekeelses kirjas.</p>}
      </section> : null}
      <label className="textarea-field"><span>Kontrolli ja paranda enne saatmist ({monthLabel(draftMonth)}, {LANGUAGE_LABEL[language]} keeles)</span>
        <textarea rows={14} maxLength={4000} value={text} onChange={(event) => setText(event.target.value)} /></label>
      <div className="form-actions monthly-report__actions">
        <Button variant="secondary" disabled={!text.trim()} onClick={copy}><Copy size={15} /> Kopeeri</Button>
        <Button loading={busy === 'mail'} disabled={!text.trim() || Boolean(busy)} onClick={openMail}><Mail size={15} /> Saada vanemale</Button>
        <Button variant="secondary" loading={busy === 'mark'} disabled={!text.trim() || Boolean(busy)} onClick={markSent}><Check size={15} /> Märgi saadetuks</Button>
        <Button variant="secondary" loading={busy === 'send'} disabled={!text.trim() || Boolean(busy)} onClick={send}><Send size={15} /> Saada õpilase vestlusesse</Button>
        <Button variant="secondary" disabled={Boolean(busy)} onClick={() => setText(null)}>Loobu</Button>
      </div>
    </> : <p className="form-hint">Lühike kiri valitud kuu kohta vanema keeles: toimunud tunnid, teemad, arvud tunnisalvestustest, sõnad ja kodutööd. Midagi ei saadeta ise — kopeeri tekst, saada see ise ja märgi saadetuks.</p>}
    {notice ? <p className="form-hint" role="status">{notice}</p> : null}
    {mailing ? <Modal open title="Saada kokkuvõte vanemale?" onClose={() => setMailing(null)}
      footer={<><Button variant="secondary" onClick={() => setMailing(null)}>Tagasi</Button><Button loading={busy === 'mailing'} disabled={!mailing.chosen.length || Boolean(busy)} onClick={() => mailNow(false)}><Mail size={15} /> Saada</Button></>}>
      <p>{monthLabel(draftMonth)}, {LANGUAGE_LABEL[language]} keeles{speechIncluded ? (speechChart ? (!speech.thin ? ', kõne arengu graafikuga' : '') : ', õpetaja kommentaariga kõne kohta') : ''}. Kiri läheb KeeleSepa aadressilt; kui vanem vastab, tuleb vastus kooli postkasti.</p>
      {mailing.list.length ? <fieldset className="monthly-report__to"><legend>Kellele (vanema aadressid kaardilt)</legend>
        {mailing.list.map((r) => <label key={r.email} className="monthly-report__check"><input type="checkbox" disabled={r.optOut} checked={mailing.chosen.includes(r.email)} onChange={() => toggleAddress(r.email)} /> <span>{r.email}{r.optOut ? ' — loobunud kirjadest' : ''}</span></label>)}
      </fieldset> : <p className="form-hint">Kaardil ei ole vanema e-posti. Lisa see kaardile või kopeeri tekst.</p>}
    </Modal> : null}
    {history.length ? <div className="monthly-report__history"><h3>Saadetud</h3><ul>{history.slice(0, 6).map((item) => <li key={item.id}>{monthLabel(item.month)} · {when(item.sentAt)} · {item.byName || '—'}{item.channel === 'conversation' ? ' · vestlusesse' : item.channel === 'email' ? ` · e-post: ${(item.to || []).join(', ')}` : ''}</li>)}</ul></div> : null}
  </Card>;
}
