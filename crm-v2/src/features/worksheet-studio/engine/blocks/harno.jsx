/* eslint-disable react-refresh/only-export-components -- block definitions are plain objects that carry View/Editor components */
/* global clearInterval, setInterval */
import { useEffect, useRef, useState } from 'react';
import { Headphones } from 'lucide-react';
import { AudioBar, Line, Md, Photo } from '../ui.jsx';
import { Area, ImagePick, Num, Rows, Select, Text } from '../../editor/fields.jsx';
import { choice, match, plainText, truefalse } from './tasks.jsx';
import { AudioPick, PlaysFields, TRANSCRIPT_HINT } from './extra.jsx';
import { speakers } from './speakers.jsx';
import { DropTask } from './bankDrop.jsx';
import { START_KEY, formatClock, playLimit } from '../metaKeys.js';
import { ListenAudio, ListenTranscript } from '../ListenTranscript.jsx';
import { WrittenMeta, useWrittenStyle } from '../writtenStyle.jsx';
import { Recorder } from './productive.jsx';
import { E9_EXAM, E9_EXAM_DATA, E9_RULE, ENGLISH_EXAMS, EN_STATE_EXAM, EN_STATE_EXAM_DATA, EXAM_PART_DEFAULTS as EXAM_PARTS, HARNO_EXAMS, HARNO_LEVELS, HARNO_PASS, PASS_SHARE, RUBRIC_SCALES, WRITING_GENRES, examFor, examPartDefaults, isEnglishExam } from './harnoScales.js';

export { EXAM_PARTS, PASS_SHARE, RUBRIC_SCALES, WRITING_GENRES };

// Harno B1 exam formats that the older blocks could not show (docs/COURSE_FINAL_SHAPE_B1.md §2.2, §9 item 4).
// Each renders in every host from the one registry: the student's player (interactive), the teacher's check (review),
// the studio (edit) and paper (print). Closed formats carry their answer key; open ones carry their task card.
//   adsmatch      R1  situations ↔ ads / notices (one ad may fit several situations), scored
//   examlisten    L1, L2, L4  a recording + 3-option choice, true / false or matching, scored (L3 = `listening`)
//   examwriting   W1a, W1b, W2a, W2b  the task card (situation, content points, word target) and the answer
//   speakcard     S1b, S2  the idea card of an agreement („kokkulepe”) or the phone role play's question / answer card
//   examrubric    the exam-scale rubric (W1 /8, W2 /12, speaking /20, §2.4), points per criterion
//   exampart      the header of an exam part: minutes, tasks, points and the 80 % target, with a timer on screen; with
//                 `exam` (A2 | B1 | B2 | C1) also how the real Harno exam weighs the part and its pass rule; with `exam`
//                 'EN-RE' (the English state exam) the mock booklet's section header: „Part II · Listening”, minutes,
//                 tasks, items and points, and the exam's own level rule (B1 50–74 %, B2 75–100 %, no part 0)
// The blocks print their fixed words in the sheet's language: `data.lang` 'en' (set by the course builder for an English
// course, admin/course/sheetLanguage.js) or an English exam on the block → English; otherwise Estonian.

export const EXAM_TEXT = {
  et: {
    listenNote: (plays, live) => `Kuulad teksti ${plays === 1 ? 'üks kord' : `${plays} korda`}${live ? ' — õpetaja mängib salvestuse või loeb teksti ette.' : '.'}`,
    listen: 'Kuula', writing: 'Kirjutamine', words: 'sõna', yourText: 'Sinu tekst', answer: 'Vastus',
    wordsLine: (target) => `Sõnu: ______ (eesmärk ${target})`, wordsPill: (n, target) => `${n} sõna · eesmärk ${target}`,
    outcome: 'Kokkulepe:', questionCard: 'Küsimuste kaart', answerCard: 'Vastuste kaart', noRecording: 'Salvestus puudub.',
    total: 'Kokku', points: 'punkti', atLeast: 'eesmärk vähemalt', situation: 'Olukord',
    minutes: 'min', tasks: 'ülesannet', items: 'küsimust', startEnd: 'Algus: ______ Lõpp: ______',
    start: 'Alusta aega', left: 'Aega jäänud', over: 'Aeg on läbi',
  },
  en: {
    listenNote: (plays, live) => `You will hear the recording ${plays === 1 ? 'only once' : plays === 2 ? 'twice' : `${plays} times`}${live ? ' — the teacher plays it or reads the text aloud.' : '.'}`,
    listen: 'Listen', writing: 'Writing', words: 'words', yourText: 'Your text', answer: 'Answer',
    wordsLine: (target) => `Words: ______ (target ${target})`, wordsPill: (n, target) => `${n} words · target ${target}`,
    outcome: 'Outcome:', questionCard: 'Question card', answerCard: 'Answer card', noRecording: 'No recording.',
    total: 'Total', points: 'points', atLeast: 'target at least', situation: 'Item',
    minutes: 'minutes', tasks: 'tasks', items: 'questions', startEnd: 'Start: ______ End: ______',
    start: 'Start the clock', left: 'Time left', over: 'Time is up',
  },
};
// the language of an exam block: its own `lang`, else English for the English state exam
export const examLang = (data) => (data?.lang === 'en' || isEnglishExam(data?.exam) ? 'en' : 'et');
const T = (data) => EXAM_TEXT[examLang(data)];

const lines = (v) => String(v || '').split('\n').map((x) => x.trim()).filter(Boolean);
const LETTERS = 'ABCDEFGHIJKLMN';
const accepted = (answer) => String(answer || '').split(/[|,/]/).map((x) => x.trim().toUpperCase()).filter(Boolean);
const wordCount = (text) => (String(text || '').trim() ? String(text).trim().split(/\s+/).length : 0);

// ---------- R1: situations ↔ ads ----------
export const adsmatch = {
  type: 'adsmatch', label: 'Olukorrad ja kuulutused (eksam)', group: 'Tekst ja heli', icon: 'Newspaper', task: true, width: 'full', tone: 'cream',
  create: () => ({
    title: 'Leia igale olukorrale sobiv kuulutus.', instruction: 'Kirjuta olukorra kõrvale kuulutuse täht. Üks kuulutus võib sobida mitmele olukorrale.',
    ads: [
      { title: 'Ujula', text: 'Avatud iga päev kell 7–21. Laste ujumistunnid laupäeviti.' },
      { title: 'Raamatukogu', text: 'Uued raamatud ja ajakirjad. Esmaspäeval suletud.' },
      { title: 'Rattarent', text: 'Jalgrattad päevaks või nädalaks. Kiivrid tasuta.' },
    ],
    situations: [
      { text: 'Su poeg tahab ujuma õppida.', answer: 'A' },
      { text: 'Sa tahad nädalavahetusel linnas sõita.', answer: 'C' },
      { text: 'Sa otsid uut ajakirja.', answer: 'B' },
    ],
  }),
  View: ({ data, ctx }) => {
    const ads = data.ads || [];
    const letters = ads.map((_, k) => LETTERS[k]);
    const first = (ctx.start || 0) + (ctx.numFrom ?? 1);
    if (data.layout === 'chips') return <AdsChips data={data} ctx={ctx} first={first} />;
    return (
      <div className="ws-ads">
        <div className="ws-ads-grid">
          {ads.map((ad, k) => (
            <article key={k} className="ws-ad">
              <b className="ws-ad-letter">{LETTERS[k]}</b>
              {ad.title ? <h4>{ad.title}</h4> : null}
              <p><Md text={ad.text} /></p>
            </article>
          ))}
        </div>
        <ol className={`ws-ads-sit ${ctx.exam ? 'is-numbered' : ''}`} start={first}>
          {(data.situations || []).map((s, i) => {
            const key = `${i}`;
            const state = ctx.state(key);
            return (
              <li key={i} className={ctx.exam && ctx.isExample?.(key) ? 'is-example' : undefined}>
                {/* an exam sheet numbers its rows like the other exam tasks (0 = the example, then 1…n); the row is a
                    flex box, so the list's own marker is not drawn */}
                {ctx.exam ? <b className="ws-ads-num">{first + i}.</b> : null}
                <span className="ws-ads-text"><Md text={s.text} /></span>
                {ctx.interactive ? (
                  <select className={`ws-sel ${state ? 'is-' + state : ''}`} value={ctx.get(key) ?? ''} onChange={(e) => ctx.set(key, e.target.value)} aria-label={`${T(data).situation} ${i + 1}`}>
                    <option value="">–</option>{letters.map((l, n) => <option key={l} value={l} label={ctx.flow ? `${l}. ${plainText(ads[n].title || ads[n].text)}` : undefined}>{l}</option>)}
                  </select>
                ) : <span className={`ws-letterbox ${state ? 'is-' + state : ''}`}>{ctx.get(key) || ''}</span>}
              </li>
            );
          })}
        </ol>
      </div>
    );
  },
  answers: (data) => (data.situations || []).map((s, i) => ({ key: `${i}`, accept: accepted(s.answer) })),
  score: (data, get) => (data.situations || []).map((s, i) => ({ key: `${i}`, ok: accepted(s.answer).includes(String(get(`${i}`) || '').trim().toUpperCase()) })),
  example: (data) => (data.situations?.[0] ? { 0: accepted(data.situations[0].answer)[0] } : {}),
  Editor: ({ data, set }) => (
    <>
      <Select label="Vastamise viis" value={data.layout || ''} onChange={(layout) => set({ layout })} options={[['', 'Täht rippmenüüst (Harno R1)'], ['chips', 'Lause lõpud pangast lohistades (e-eksam 2.5)']]} />
      <Rows label="Kuulutused (tähed A, B, C … järjekorras)" rows={data.ads || []} onChange={(ads) => set({ ads })} make={() => ({ title: '', text: '' })} addLabel="Lisa kuulutus" max={10}
        render={(row, patch) => <><Text label="Pealkiri" value={row.title} onChange={(title) => patch({ title })} /><Area label="Tekst" value={row.text} onChange={(text) => patch({ text })} /></>} />
      <Rows label="Olukorrad ja õige täht" rows={data.situations || []} onChange={(situations) => set({ situations })} make={() => ({ text: '', answer: '' })} addLabel="Lisa olukord" max={14}
        render={(row, patch) => (
          <div className="ed-row">
            <input className="ed-input" placeholder="Olukord" value={row.text} onChange={(e) => patch({ text: e.target.value })} />
            <input className="ed-input small" placeholder="A" value={row.answer} onChange={(e) => patch({ answer: e.target.value })} />
          </div>
        )} />
    </>
  ),
};

// The e-exam's task 2.5 (docs/EXAM_9KL_E_EKSAM.md §3): sentence beginnings, the endings in a bank (data.layout 'chips').
// The endings are the ads (A, B …), dragged or tapped into the gap after each beginning (bankDrop.jsx DropTask); the
// answer stays the ending's letter, so the key, the scoring and the mistakes are the dropdown form's.
function AdsChips({ data, ctx, first }) {
  const ads = data.ads || [];
  const situations = data.situations || [];
  const keys = situations.map((_, i) => `${i}`);
  const options = ads.map((ad, k) => ({ oi: k, text: ad.text || ad.title || '' }));
  // DropTask stores the option's number; adsmatch stores its letter
  const lettered = {
    ...ctx,
    get: (k) => { const at = LETTERS.indexOf(String(ctx.get(k) || '').toUpperCase()); return at >= 0 && ctx.get(k) ? at : ''; },
    set: (k, v) => ctx.set(k, v === '' || v === null || v === undefined ? '' : LETTERS[Number(v)]),
  };
  return (
    <DropTask ctx={lettered} keys={keys} options={options} className="is-endings" label={(n) => `Lause ${n} lõpp`} render={({ gap, bank }) => (
      <div className="ws-ads-ends-grid">
        <ol className="ws-ads-ends">
          {situations.map((s, i) => (
            <li key={i} className={ctx.isExample?.(`${i}`) ? 'is-example' : undefined}>
              <b className="ws-ads-num">{first + i}.</b>
              <span className="ws-ads-text"><Md text={String(s.text || '').replace(/\s*…\s*$/, '')} /> {gap(`${i}`, first + i, { wide: true })}</span>
            </li>
          ))}
        </ol>
        {bank(options, { title: 'Lause lõpud' })}
      </div>
    )} />
  );
}

// ---------- L1, L2, L4: a recording + choice / true-false / matching ----------
// The items use the shape of the matching task block (questions / statements / pairs) and its answer keys, so the
// player, the teacher's check and the answer key treat them the same way.
// 'speakers' (speakers.jsx): the e-exam's speakers ↔ statements A–I with a letter dropdown per speaker
export const LISTEN_MODES = { choice, truefalse, match, speakers };
const listenInner = (data) => LISTEN_MODES[data?.mode] || choice;

// The e-exam's task 1.3 (docs/EXAM_9KL_E_EKSAM.md §3): short clips, each with its situation line („Kuuled intervjuud …”),
// its own recording (optional: questions[i].audio) and one 3-option question — a table: number · situation · question.
// Used when a choice question carries `situation` or `audio`; the answers stay the choice task's (key = question index).
export const isClipTable = (data) => (data?.mode || 'choice') === 'choice' && (data?.questions || []).some((q) => q.situation || q.audio?.src);
function ClipTable({ data, ctx, id }) {
  const first = ctx.numFrom ?? 1;
  return (
    <ol className="ws-clips">
      {(data.questions || []).map((q, i) => {
        const key = `${i}`;
        const n = (ctx.start || 0) + i + first;
        const example = Boolean(ctx.isExample?.(key));
        // one question, its answer under the task's own key; the options mixed as in the plain choice task
        const one = { ...ctx, start: (ctx.start || 0) + i, get: () => ctx.get(key), set: (_, v) => ctx.set(key, v), state: () => ctx.state(key), interactive: ctx.interactive && !example };
        return (
          <li key={i} className={`ws-clip ${example ? 'is-example' : ''}`}>
            <span className="ws-clip-num">{n === 0 ? 'Näidis' : `${n}.`}</span>
            <div className="ws-clip-sit">
              {q.situation ? <p><Md text={q.situation} /></p> : null}
              {q.audio?.src ? <ListenAudio id={`${id}:${i}`} audio={q.audio} interactive={ctx.interactive || ctx.review} label={T(data).listen} limit={ctx.interactive && !example ? playLimit(data, ctx, i) : null} lang={examLang(data)} /> : null}
            </div>
            <div className="ws-clip-q"><choice.View data={{ questions: [q] }} ctx={one} id={id} /></div>
          </li>
        );
      })}
    </ol>
  );
}
const ONCE = /(kuula|kuulad|kuulate)[^.]*üks kord/i;
export const examlisten = {
  type: 'examlisten', label: 'Kuulamine (eksam): valik, õige/vale, seosta', group: 'Tekst ja heli', icon: 'Headphones', task: true, width: 'full', tone: 'sky',
  create: () => ({
    title: 'Kuula raadiouudist.', instruction: 'Kuulad teksti kaks korda. Vali õige vastus.', mode: 'choice', plays: 2, audio: null,
    transcript: 'Tartus avatakse laupäeval uus linnaraamatukogu. Raamatukogu on avatud iga päev kella kümnest kuueni.',
    questions: [
      { q: 'Mis avatakse laupäeval?', options: '*raamatukogu\nmuuseum\nujula' },
      { q: 'Mis kellani on raamatukogu avatud?', options: '*kuueni\nkümneni\nkaheksani' },
    ],
    statements: [], pairs: [],
  }),
  View: ({ data: raw, ctx, id }) => {
    // a task that says „Kuula üks kord” is played once by the learner, whatever the block's own play count says
    // (b2v7 diagnostics; docs/V7_LESSONS_LEARNED.md 23) — the teacher still plays freely (ListenAudio)
    const data = ONCE.test(raw.instruction || '') ? { ...raw, plays: 1, lockPlays: true } : raw;
    const Inner = listenInner(data).View;
    const plays = Number(data.plays) || 2;
    const clips = isClipTable(data);
    // clips with their own recordings need no player of the whole task
    const ownAudio = clips && (data.questions || []).some((q) => q.audio?.src);
    return (
      <div className={`ws-examlisten ${clips ? 'has-clips' : ''}`}>
        {data.audio?.src ? <ListenAudio id={id} audio={data.audio} interactive={ctx.interactive || ctx.review} label={T(data).listen} limit={ctx.interactive ? playLimit(data, ctx) : null} lang={examLang(data)} />
          : ownAudio ? null : <div className="ws-audio is-print ws-listen-note"><Headphones aria-hidden="true" /><span>{T(data).listenNote(plays, ctx.interactive)}</span></div>}
        <ListenTranscript id={id} type="examlisten" data={data} ctx={ctx} lang={examLang(data)} />
        {clips ? <ClipTable data={data} ctx={ctx} id={id} /> : <Inner data={data} ctx={ctx} id={id} />}
      </div>
    );
  },
  answers: (data) => listenInner(data).answers(data),
  answerText: (data, key, value) => listenInner(data).answerText?.(data, key, value) || '',
  expectedText: (data, key) => listenInner(data).expectedText?.(data, key) || '',
  score: (data, get, block) => listenInner(data).score(data, get, block),
  example: (data) => listenInner(data).example?.(data) || {},
  Editor: ({ data, set }) => {
    const Inner = listenInner(data).Editor;
    return (
      <>
        <Select label="Ülesande vorm" value={data.mode || 'choice'} onChange={(mode) => set({ mode })} options={[['choice', 'Valikvastused (Harno kuulamine 1–2)'], ['truefalse', 'Õige / vale (kuulamine 4)'], ['match', 'Seosta (kõneleja ↔ väide)'], ['speakers', 'Kõnelejad ja väited A–I (e-eksam 1.1)']]} />
        <Num label="Mitu korda kuulatakse" value={data.plays} max={3} onChange={(plays) => set({ plays })} />
        <AudioPick value={data.audio} onChange={(audio) => set({ audio })} />
        <PlaysFields data={data} set={set} />
        <Area label="Kuulamise tekst" rows={4} value={data.transcript} onChange={(transcript) => set({ transcript })} hint={TRANSCRIPT_HINT} />
        {(data.mode || 'choice') === 'choice' ? (
          <Area label="Kõnelõigud (e-eksam 1.3): iga küsimuse olukord eraldi real" rows={4} value={(data.questions || []).map((q) => q.situation || '').join('\n')}
            onChange={(v) => { const sits = v.split('\n'); set({ questions: (data.questions || []).map((q, i) => ({ ...q, situation: sits[i] || '' })) }); }}
            hint="Nt „Kuuled telefonisõnumit.” Kui olukord on kirjas, näidatakse ülesannet tabelina: number · olukord · küsimus." />
        ) : null}
        <Inner data={data} set={set} />
      </>
    );
  },
};

// ---------- W1, W2: the Harno writing task card ----------
// The e-exam's W1 (docs/EXAM_9KL_E_EKSAM.md §3): the friend's e-mail as a card, with the notes to answer in the margin
// and an arrow from each note to its sentence („Vastan”, „Pole sellega nõus!”). data.letter = [{ text, note, side }]
// (side 'left' | 'right', default right; a line without text is an empty line), data.letterSubject = „Teema” of the mail.
// On a phone the notes stand under their sentence. Printed the same way as on screen.
export const hasLetter = (data) => Array.isArray(data?.letter) && data.letter.some((l) => String(l?.text || '').trim());
function LetterCard({ data }) {
  const rows = data.letter || [];
  return (
    <figure className="ws-letter" aria-label="Kiri märkmetega">
      <div className="ws-letter-mail">
        <div className="ws-letter-bar"><b>e-kiri</b></div>
        {data.letterSubject ? <div className="ws-letter-subject"><span>Teema:</span> <b>{data.letterSubject}</b></div> : null}
      </div>
      <div className="ws-letter-body">
        {rows.map((row, i) => {
          const text = String(row?.text || '').trim();
          const note = String(row?.note || '').trim();
          return (
            <div key={i} className={`ws-letter-row ${note ? `has-note is-${row.side === 'left' ? 'left' : 'right'}` : ''} ${text ? '' : 'is-blank'}`}>
              <p className="ws-letter-text">{text ? <Md text={text} /> : ' '}</p>
              {note ? <span className="ws-letter-note"><i className="ws-letter-arrow" aria-hidden="true" /><b><Md text={note} /></b></span> : null}
            </div>
          );
        })}
      </div>
    </figure>
  );
}
const target = (data) => (examLang(data) === 'en' && Number(data.minWords) === Number(data.maxWords) ? `${data.minWords} ${T(data).words}` : `${data.minWords}–${data.maxWords} ${T(data).words}`);
export const examwriting = {
  type: 'examwriting', label: 'Kirjutamisülesanne (eksam)', group: 'Kõne ja kirjutamine', icon: 'FilePenLine', task: true, width: 'full', tone: 'cream',
  create: () => ({
    title: 'Kirjuta teade.', instruction: 'Kirjuta umbes 50 sõna. Kirjuta kõigist neljast punktist.', genre: 'teade',
    situation: 'Sa ei saa homme töökaaslasega kokku leppitud ajal kohtuda.',
    points: 'miks sa ei saa tulla\nmillal sa saad\nkus te võiksite kohtuda\nmida sa kaasa võtad',
    questions: '', opening: 'Tere, Kati!', closing: '', minWords: 40, maxWords: 60, lines: 8,
  }),
  View: ({ data, ctx }) => {
    const questions = lines(data.questions);
    const points = lines(data.points);
    const text = ctx.get('text') || '';
    const n = wordCount(text);
    const inRange = n >= Number(data.minWords || 0) && n <= Number(data.maxWords || Infinity);
    const written = useWrittenStyle() && (ctx.interactive || ctx.review);
    return (
      <div className="ws-examwrite">
        <div className="ws-taskcard">
          <span className="ws-taskcard-kind">{WRITING_GENRES[data.genre] || T(data).writing}{questions.length ? '' : ` · ${data.about || target(data)}`}</span>
          {data.situation ? <p><Md text={data.situation} /></p> : null}
          {hasLetter(data) ? <LetterCard data={data} /> : null}
          {points.length ? <ul className="ws-bullets">{points.map((p, i) => <li key={i}><Md text={p} /></li>)}</ul> : null}
        </div>
        {questions.length ? (
          <ol className="ws-rq ws-questionnaire" start={(ctx.start || 0) + 1}>
            {questions.map((q, i) => (
              <li key={i}><div className="ws-q"><Md text={q} /></div>
                <Line interactive={ctx.interactive} value={ctx.get(`q${i}`)} onChange={(v) => ctx.set(`q${i}`, v)} state={ctx.state(`q${i}`)} width="100%" label={`${T(data).answer} ${i + 1}`} />
              </li>
            ))}
          </ol>
        ) : (
          <div className="ws-guidedletter">
            {data.opening ? <p>{data.opening}</p> : null}
            <textarea className="ws-ruled" readOnly={!ctx.interactive} tabIndex={ctx.interactive ? 0 : -1} rows={Number(data.lines) || 10} value={text} onChange={(e) => ctx.set('text', e.target.value)} aria-label={T(data).yourText} />
            {data.closing ? <p>{data.closing}</p> : null}
            {/* data.about (e-exam): the counter only counts, „u 100 sõna” beside it, no range colours — as in EIS */}
            {written ? <WrittenMeta parts={data.about ? [`${n} ${T(data).words}`, data.about] : [T(data).wordsPill(n, target(data))]} />
              : data.about && (ctx.interactive || ctx.review) ? <span className="ws-pill" role="status">{n} {T(data).words} · {data.about}</span>
              : ctx.interactive || ctx.review ? <span className={`ws-pill ${inRange ? 'ok' : 'warn'}`}>{T(data).wordsPill(n, target(data))}</span> : <small>{data.about ? `${T(data).wordsLine(data.about)}` : T(data).wordsLine(target(data))}</small>}
          </div>
        )}
      </div>
    );
  },
  answerKeys: (data) => (lines(data.questions).length ? lines(data.questions).map((_, i) => `q${i}`) : ['text']),
  Editor: ({ data, set }) => (
    <>
      <Select label="Žanr" value={data.genre} onChange={(genre) => set({ genre })} options={Object.entries(WRITING_GENRES)} />
      <Num label="Soovituslik aeg, min (0 = pole)" value={data.minutes} min={0} max={240} onChange={(v) => set({ minutes: v })} />
      <Area label="Olukord" value={data.situation} onChange={(situation) => set({ situation })} />
      <Text label="Kiri: teema (e-eksam 1. ülesanne)" value={data.letterSubject} onChange={(letterSubject) => set({ letterSubject })} />
      <Rows label="Kiri: laused ja märkmed servas" rows={data.letter || []} onChange={(letter) => set({ letter })} make={() => ({ text: '', note: '', side: 'right' })} addLabel="Lisa kirja rida" max={20}
        render={(row, patch) => (
          <>
            <input className="ed-input" placeholder="Kirja lause(d)" value={row.text || ''} onChange={(e) => patch({ text: e.target.value })} />
            <div className="ed-row">
              <input className="ed-input" placeholder="Märge servas (nt Vastan)" value={row.note || ''} onChange={(e) => patch({ note: e.target.value })} />
              <select className="ed-input small" value={row.side || 'right'} onChange={(e) => patch({ side: e.target.value })} aria-label="Märkme pool"><option value="right">paremal</option><option value="left">vasakul</option></select>
            </div>
          </>
        )} />
      <Area label="Sisupunktid (iga rida eraldi)" rows={5} value={data.points} onChange={(points) => set({ points })} />
      <Area label="Küsimustiku küsimused (ainult küsimustikul)" rows={5} value={data.questions} onChange={(questions) => set({ questions })} />
      <Text label="Algus" value={data.opening} onChange={(opening) => set({ opening })} />
      <Text label="Lõpetus" value={data.closing} onChange={(closing) => set({ closing })} />
      <div className="ed-row"><Num label="Min sõnu" value={data.minWords} max={400} onChange={(minWords) => set({ minWords })} /><Num label="Max sõnu" value={data.maxWords} max={400} onChange={(maxWords) => set({ maxWords })} /></div>
      <Num label="Kirjutamisridu" value={data.lines} max={30} onChange={(value) => set({ lines: value })} />
    </>
  ),
};

// ---------- S1b, S2: idea card and the phone role play's cards ----------
export const speakcard = {
  type: 'speakcard', label: 'Rääkimiskaart (eksam): kokkulepe, telefonikõne', group: 'Kõne ja kirjutamine', icon: 'Phone', task: true, width: 'full', tone: 'green',
  create: () => ({
    title: 'Leppige kokku.', instruction: 'Arutage paarilisega ja leppige kokku üks lahendus.', mode: 'agreement',
    situation: 'Teie sõber kolib uude korterisse. Te tahate talle koos kingituse osta.',
    ideas: [{ text: 'taim', img: null }, { text: 'raamat', img: null }, { text: 'kinkekaart', img: null }, { text: 'lamp', img: null }],
    outcome: 'Mida te ostate ja miks?',
    cardA: { label: 'Küsimuste kaart', role: 'Sa helistad spordiklubisse.', items: 'Kas on vaba aega?\nKui palju maksab?\nKus see asub?' },
    cardB: { label: 'Vastuste kaart', role: 'Sa töötad spordiklubis.', items: 'Vabad ajad: E ja K kell 18\nHind: 10 eurot kord\nAadress: Pikk 5' },
    minSec: 180, maxSec: 300,
  }),
  View: ({ data, ctx }) => (
    <div className={`ws-speakcard is-${data.mode === 'phone' ? 'phone' : 'agreement'}`}>
      {data.situation ? <p className="ws-speakcard-sit"><Md text={data.situation} /></p> : null}
      {data.mode === 'phone' ? (
        <div className="ws-rolecards">
          {[data.cardA, data.cardB].map((card, k) => (
            <section key={k}><b>{card?.label || (k ? T(data).answerCard : T(data).questionCard)}</b><p><Md text={card?.role} /></p>
              <ol>{lines(card?.items).map((x, i) => <li key={i}><Md text={x} /></li>)}</ol>
            </section>
          ))}
        </div>
      ) : (
        <>
          <div className="ws-ideas">{(data.ideas || []).map((idea, i) => (
            <figure key={i} className="ws-idea">{idea.img?.src ? <Photo img={idea.img} aspect="4:3" alt={idea.text} /> : null}<figcaption><Md text={idea.text} /></figcaption></figure>
          ))}</div>
          {data.outcome ? <p className="ws-speakcard-goal"><b>{T(data).outcome}</b> <Md text={data.outcome} /></p> : null}
        </>
      )}
      {ctx.interactive && !ctx.liveLesson ? <Recorder ctx={ctx} target={[Number(data.minSec) || 180, Number(data.maxSec) || 300]} /> : null}
      {ctx.review && !ctx.liveLesson ? (ctx.get('audioUrl') ? <div className="ws-rec"><audio controls src={ctx.get('audioUrl')} /><span className="ws-pill">{ctx.get('seconds') || 0} s</span></div> : <div className="ws-hint">{T(data).noRecording}</div>) : null}
    </div>
  ),
  evidence: (data, get) => ({ recorded: !!get('audioUrl'), seconds: get('seconds') || 0 }),
  Editor: ({ data, set }) => (
    <>
      <Select label="Kaart" value={data.mode} onChange={(mode) => set({ mode })} options={[['agreement', 'Kokkulepe ideekaardiga (rääkimine 1)'], ['phone', 'Telefonikõne: küsimuste ja vastuste kaart (rääkimine 2)']]} />
      <Area label="Olukord" value={data.situation} onChange={(situation) => set({ situation })} />
      {data.mode === 'phone' ? (
        <>
          <Text label="Kaart A: roll" value={data.cardA?.role} onChange={(role) => set({ cardA: { ...data.cardA, role } })} />
          <Area label="Kaart A: mida küsida (iga rida eraldi)" value={data.cardA?.items} onChange={(items) => set({ cardA: { ...data.cardA, items } })} />
          <Text label="Kaart B: roll" value={data.cardB?.role} onChange={(role) => set({ cardB: { ...data.cardB, role } })} />
          <Area label="Kaart B: info vastamiseks (iga rida eraldi)" value={data.cardB?.items} onChange={(items) => set({ cardB: { ...data.cardB, items } })} />
        </>
      ) : (
        <>
          <Rows label="Ideed (pilt valikuline)" rows={data.ideas || []} onChange={(ideas) => set({ ideas })} make={() => ({ text: '', img: null })} addLabel="Lisa idee" max={8}
            render={(row, patch) => <><Text label="Idee" value={row.text} onChange={(text) => patch({ text })} /><ImagePick label="" value={row.img} aspect="4:3" onChange={(img) => patch({ img })} allowAspect={false} word={row.text || ''} /></>} />
          <Text label="Milles kokku leppida" value={data.outcome} onChange={(outcome) => set({ outcome })} />
        </>
      )}
      <div className="ed-row"><Num label="Min sekundit" value={data.minSec} max={900} onChange={(minSec) => set({ minSec })} /><Num label="Max sekundit" value={data.maxSec} max={900} onChange={(maxSec) => set({ maxSec })} /></div>
    </>
  ),
};

// ---------- the exam-scale rubrics (§2.4): W1 /8, W2 /12, speaking /20 ----------
// the target under the rubric: the course's 80 %, but the 9th-grade e-exam's scales show that exam's B1 rule (60 %),
// as its part header does — a mock sheet must not say 60 % in the header and 80 % under the task
export const rubricShare = (scale) => (scale === 'E9W' || scale === 'E9S' ? E9_RULE.levels[0][1] : PASS_SHARE);
export const rubricTotal = (criteria = []) => criteria.reduce((n, c) => n + (Number(c.max) || 0), 0);
export const examrubric = {
  type: 'examrubric', label: 'Hindamisjuhend (eksami skaala)', group: 'Kõne ja kirjutamine', icon: 'ClipboardCheck', task: true, width: 'full', tone: 'white',
  // its answers (the points) are the teacher's: not asked of the learner, not in her „n/N vastust” (registry answerProgress)
  staffOnly: true,
  create: () => ({ title: 'Hindamine.', instruction: 'Märgi iga kriteeriumi punktid.', scale: 'W2', criteria: RUBRIC_SCALES.W2.criteria }),
  View: ({ data, ctx }) => {
    const criteria = data.criteria || [];
    const total = rubricTotal(criteria);
    const got = criteria.reduce((n, _, i) => n + (Number(ctx.get(`${i}`)) || 0), 0);
    const anyGiven = criteria.some((_, i) => ctx.get(`${i}`) !== undefined && ctx.get(`${i}`) !== '');
    const share = rubricShare(data.scale);
    // the points are the teacher's: only staff click them; the learner sees the criteria and the scale read-only
    // (self-assessment is the checklist blocks `rubric` / `selfcheck`, not this one)
    const canScore = Boolean(ctx.interactive && ctx.staff);
    return (
      <div className="ws-examrubric">
        <table>
          <tbody>
            {criteria.map((c, i) => (
              <tr key={i}>
                <th scope="row"><b>{c.name}</b>{c.hint ? <small>{c.hint}</small> : null}</th>
                <td>{Array.from({ length: (Number(c.max) || 0) + 1 }, (_, p) => {
                  const on = ctx.get(`${i}`) === p;
                  return canScore
                    ? <button type="button" key={p} className={`ws-pt ${on ? 'on' : ''}`} aria-label={`${c.name}: ${p} ${T(data).points}`} aria-pressed={on} onClick={() => ctx.set(`${i}`, p)}>{p}</button>
                    : <span key={p} className={`ws-pt ${on ? 'on' : ''}`}>{p}</span>;
                })}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="ws-examrubric-total">{T(data).total}: <b>{anyGiven ? got : '___'}</b> / {total} {T(data).points} · {T(data).atLeast} {Math.ceil(total * share)} ({Math.round(share * 100)} %)</p>
      </div>
    );
  },
  answerKeys: (data) => (data.criteria || []).map((_, i) => `${i}`),
  Editor: ({ data, set }) => (
    <>
      <Select label="Skaala" value={data.scale} onChange={(scale) => set({ scale, ...(RUBRIC_SCALES[scale] ? { criteria: RUBRIC_SCALES[scale].criteria } : {}) })} options={[['W1', 'Kirjutamine 1 (8 p)'], ['W2', 'Kirjutamine 2 (12 p)'], ['S', 'Rääkimine (20 p)'], ['EW1', 'Inglise keele riigieksam: kiri (9 p)'], ['EW2', 'Inglise keele riigieksam: aruanne / essee (16 p)'], ['ES', 'Inglise keele riigieksam: suuline osa (20 p)'], ['IW', 'IELTS Writing (4 × 0–9)'], ['IS', 'IELTS Speaking (4 × 0–9)'], ['custom', 'Oma kriteeriumid']]} />
      <Rows label="Kriteeriumid" rows={data.criteria || []} onChange={(criteria) => set({ criteria, scale: 'custom' })} make={() => ({ name: '', max: 3, hint: '' })} addLabel="Lisa kriteerium" max={8}
        render={(row, patch) => <><Text label="Kriteerium" value={row.name} onChange={(name) => patch({ name })} /><Text label="Selgitus" value={row.hint} onChange={(hint) => patch({ hint })} /><Num label="Max punkte" value={row.max} max={10} onChange={(max) => patch({ max })} /></>} />
    </>
  ),
};

// ---------- the header of an exam part: time, tasks, points, the 80 % target ----------
// the real exam's line (harnoScales.js HARNO_EXAMS): raw points → the points in the result, and the pass rule
const inPart = (part) => part.toLowerCase().replace(/mine$/, 'mises');
const realMinutes = (p) => (p.from ? `${p.from}–${p.minutes}` : `${p.minutes}`);
const sameTime = (p, minutes) => Number(minutes) >= (p.from || p.minutes) && Number(minutes) <= p.minutes;
// the English state exam (EN-RE): the part in the real exam and its own level rule (B1 50–74 %, B2 75–100 %, no part 0)
export function englishPartLine(skill, points, minutes) {
  const exam = EN_STATE_EXAM_DATA;
  const p = exam.parts[skill];
  if (!p) return '';
  const real = `Part ${p.number} ${p.part} takes ${p.minutes} minutes and gives ${p.weighted} of the ${exam.total} points${p.items ? ` (${p.items} questions, ${p.perItem} points each)` : ''}`;
  const same = Number(points) === p.raw && Number(minutes) === p.minutes;
  const where = same ? `As in the English state exam: ${real}.` : `In the English state exam, ${real}.`;
  const once = p.once ? ` Task ${p.once.join(', ')} is played only once, the others twice.` : '';
  const turn = p.turnSec ? ` Speak for at least ${Math.floor(p.turnSec / 60)} min ${p.turnSec % 60} s in each task.` : '';
  const [[b2, b2min], [b1, b1min]] = exam.rule.levels;
  return `${where}${once}${turn} ${b2} = ${Math.round(b2min * 100)}–100 % of the total, ${b1} = ${Math.round(b1min * 100)}–${Math.round(b2min * 100) - 1} %; no part may be 0 points.`;
}
// IELTS, TOEFL iBT, Cambridge B2 First (examFormats.js): the part as the exam has it, and its score scale
export function internationalPartLine(exam, skill) {
  const e = examFor(exam);
  const p = e?.parts[skill];
  if (!p) return '';
  return `${e.name}, ${p.part}: ${p.note} ${e.scale.note}`;
}
// the 9th-grade e-exam (E9): the part's minutes, points and items, and its certificate rule
export function e9PartLine(skill) {
  const p = E9_EXAM_DATA.parts[skill];
  if (!p) return '';
  const items = p.items ? ` ${p.items} küsimust annavad kokku ${p.weighted} punkti.` : '';
  const where = skill === 'S' ? ' Suuline osa tehakse intervjueerijaga, mitte arvutis.' : ' Kui aeg saab läbi, suletakse osa ja vastused salvestatakse.';
  return `9. klassi e-eksamil kestab ${p.part.toLowerCase()} ${realMinutes(p)} minutit ja annab ${p.weighted} punkti ${E9_EXAM_DATA.total}-st.${items}${where} B1-taseme tunnistus: vähemalt ${Math.round(E9_EXAM_DATA.rule.levels[0][1] * 100)} % punktidest ja ükski osa ei ole 0 punkti.`;
}
export function harnoPartLine(level, skill, points, minutes) {
  if (level === E9_EXAM) return e9PartLine(skill);
  if (level === EN_STATE_EXAM) return englishPartLine(skill, points, minutes);
  if (isEnglishExam(level)) return internationalPartLine(level, skill);
  const exam = HARNO_EXAMS[level];
  const p = exam?.parts[skill];
  if (!p) return '';
  const same = p.raw && Number(points) === p.raw && sameTime(p, minutes);
  const weigh = !p.raw || p.raw === p.weighted
    ? `Harno ${level} eksamil annab ${p.part.toLowerCase()} lõpptulemuses ${p.weighted} punkti ${exam.total}-st${sameTime(p, minutes) ? '' : ` (${realMinutes(p)} min)`}.`
    : same ? `Harno ${level} eksamil kaalutakse need ${p.raw} punkti lõpptulemuses ${p.weighted} punktiks.`
      : `Harno ${level} eksamil on ${inPart(p.part)} ${p.raw} punkti (${realMinutes(p)} min), mis kaalutakse lõpptulemuses ${p.weighted} punktiks.`;
  const need = Math.ceil(exam.total * HARNO_PASS.share);
  return `${weigh} Eksam on sooritatud, kui kokku on vähemalt ${need} punkti ${exam.total}-st (${Math.round(HARNO_PASS.share * 100)} %) ja ükski osa ei ole 0 punkti.`;
}
function PartTimer({ minutes, text = EXAM_TEXT.et }) {
  const [left, setLeft] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const start = () => {
    const end = Date.now() + minutes * 60000;
    clearInterval(timer.current);
    setLeft(minutes * 60);
    timer.current = setInterval(() => {
      const s = Math.max(0, Math.round((end - Date.now()) / 1000));
      setLeft(s);
      if (!s) clearInterval(timer.current);
    }, 500);
  };
  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return left === null
    ? <button type="button" className="ws-recbtn" onClick={start}>{text.start}</button>
    : <span className={`ws-pill ${left ? '' : 'warn'}`} role="timer">{left ? `${text.left} ${fmt(left)}` : text.over}</span>;
}
// The exam mode's clock on the part header (data.lock, docs/E_EXAM_ENGINE.md): the start is kept with the answers
// („blockId:$startedAt”), so a reload goes on counting; the player shows the same countdown sticky over the sheet and
// locks and hands in the sheet at 0 (DocWorksheetPlayer, engine/examMode.js). Here: the start button, then the time left.
export function useSecondsLeft(deadline) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!deadline) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [deadline]);
  return deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null;
}
function LockedTimer({ ctx, minutes, text }) {
  const startedAt = Number(ctx.get(START_KEY)) || 0;
  const left = useSecondsLeft(startedAt ? startedAt + minutes * 60000 : 0);
  if (!startedAt) return <button type="button" className="ws-recbtn ws-exam-start" onClick={() => ctx.set(START_KEY, Date.now())}>{text.start} ({minutes} {text.minutes})</button>;
  return <span className={`ws-pill ${left ? '' : 'warn'}`} role="timer">{left ? `${text.left} ${formatClock(left)}` : text.over}</span>;
}
// the section header of an English mock: „Part II · Listening” (the state exam), „IELTS Academic · Listening” (the others)
export function examPartHeading(data) {
  if (!isEnglishExam(data?.exam) || String(data.part || '').startsWith('Part ')) return data?.part;
  if (data.exam === EN_STATE_EXAM) {
    const number = EN_STATE_EXAM_DATA.parts[data.skill]?.number;
    return number ? `Part ${number} · ${data.part}` : data.part;
  }
  const name = examFor(data.exam).name;
  return String(data.part || '').startsWith(name) ? data.part : `${name} · ${data.part}`;
}
export const exampart = {
  type: 'exampart', label: 'Eksami osa (aeg ja punktid)', group: 'Kujundus', icon: 'Timer', task: false, width: 'full', tone: 'sky',
  create: () => ({ skill: 'R', ...EXAM_PARTS.R, target: 80, note: 'Loe kõik ülesanded läbi ja vasta igale küsimusele.' }),
  View: ({ data, ctx }) => {
    const points = Number(data.points) || 0;
    const target = Number(data.target) || 0;
    const harno = harnoPartLine(data.exam, data.skill, points, data.minutes);
    const text = T(data);
    // the English state exam's booklet header: „Part II · Listening” (the part's number from the exam data)
    const heading = examPartHeading(data);
    return (
      <div className={`ws-exampart${heading !== data.part ? ' is-booklet' : ''}`}>
        <h4>{heading}</h4>
        <div className="ws-exampart-facts">
          <span><b>{data.minutes}</b> {text.minutes}</span>
          {data.tasks ? <span><b>{data.tasks}</b> {text.tasks}</span> : null}
          {data.items ? <span><b>{data.items}</b> {text.items}</span> : null}
          {points ? <span><b>{points}</b> {text.points}</span> : null}
          {points && target ? <span>{text.atLeast} <b>{Math.ceil((points * target) / 100)}</b> p ({target} %)</span> : null}
        </div>
        {data.note ? <p><Md text={data.note} /></p> : null}
        {harno ? <p className="ws-exampart-harno">{harno}</p> : null}
        {ctx.interactive && data.lock ? <LockedTimer ctx={ctx} minutes={Number(data.minutes) || 0} text={text} />
          : ctx.interactive ? <PartTimer minutes={Number(data.minutes) || 0} text={text} /> : <p className="ws-exampart-time">{text.startEnd}</p>}
      </div>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Select label="Osa" value={data.skill} onChange={(skill) => set({ skill, ...(examPartDefaults(data.exam, skill) || EXAM_PARTS[skill]) })} options={Object.entries(EXAM_PARTS).map(([k, v]) => [k, v.part])} />
      <Select label="Harno eksam (kaalumine ja lävend)" value={data.exam || ''} onChange={(exam) => set({ exam, ...(exam === E9_EXAM ? examPartDefaults(E9_EXAM, data.skill) || {} : {}) })} options={[['', '—'], ...HARNO_LEVELS.map((l) => [l, `${l}-tase`]), [E9_EXAM, '9. klassi e-eksam (B1/B2)'], ...ENGLISH_EXAMS.map((e) => [e, e === EN_STATE_EXAM ? 'Inglise keele riigieksam (B1/B2)' : examFor(e).name])]} />
      <label className="ed-check"><input type="checkbox" checked={Boolean(data.lock)} onChange={(e) => set({ lock: e.target.checked })} /> Eksamirežiim: õpilane alustab aega, kell on alati näha ja aja lõppedes leht lukustub ning esitatakse</label>
      <label className="ed-check"><input type="checkbox" checked={Boolean(data.convert)} onChange={(e) => set({ convert: e.target.checked })} /> Tulemuses näita osa punkte (õiged vastused teisendatakse osa punktideks)</label>
      <div className="ed-row"><Num label="Minutid" value={data.minutes} max={120} onChange={(minutes) => set({ minutes })} /><Num label="Ülesandeid" value={data.tasks} max={10} onChange={(tasks) => set({ tasks })} /><Num label="Punkte" value={data.points} max={100} onChange={(points) => set({ points })} /></div>
      <Num label="Eesmärk %" value={data.target} min={0} max={100} onChange={(value) => set({ target: value })} />
      <Area label="Märkus" value={data.note} onChange={(note) => set({ note })} />
    </>
  ),
};

export const harnoBlocks = { adsmatch, examlisten, examwriting, speakcard, examrubric, exampart };
