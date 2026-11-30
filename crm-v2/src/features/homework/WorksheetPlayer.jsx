import { CheckCircle2, Clock3, Send, Star } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { Badge, Button, Modal, Select } from '../../components/ui/index.js';
import DocWorksheetPlayer, { FlowBar } from '../worksheet-studio/DocWorksheetPlayer.jsx';
import { clearLocalAnswers, saveLocalAnswers, startAnswers } from '../worksheet-studio/localAnswers.js';
import { browserOffline, isOfflineError, SAVE_OFFLINE_MESSAGE, SUBMIT_OFFLINE_MESSAGE } from '../../services/firebase/offlineWrite.js';
import { useFlowKeyboard, useScreenFlow } from '../worksheet-studio/sheetFlow.js';
import { petCelebrate } from '../pet/petEvents.js';
import { announcePractice } from '../practice/events.js';
import {
  answerKey,
  blockTitle,
  calculateVisualWorksheetResult,
  calculateWorksheetResult,
  mergeWorksheetResults,
  parseFillText,
  visualAnswerKey,
  visualAnswerMatches,
  visualWorksheetPages,
  visualWorksheetProgress,
  worksheetProgress,
} from './worksheetPlayer.js';

function questionText(question) { return question.q || question.question || question.prompt || 'Küsimus'; }
function questionOptions(question) { return question.opts || question.options || []; }
function pairLeft(pair) { return pair.l || pair.left || pair.from || ''; }
function pairRight(pair) { return pair.r || pair.right || pair.to || ''; }

function WorksheetBlock({ block, index, answers, done, readOnly, onAnswer }) {
  const disabled = done || readOnly;
  const set = (key, value) => onAnswer((current) => ({ ...current, [key]: value }));
  const choiceList = (block.questions || []).map((question, questionIndex) => {
    const key = answerKey(block, questionIndex);
    const selected = answers[key];
    return <div className="worksheet-question" key={key}><strong>{questionIndex + 1}. {questionText(question)}</strong><div>{questionOptions(question).filter(Boolean).map((option, optionIndex) => {
      const correct = done && optionIndex === Number(question.correct ?? 0);
      const wrong = done && Number(selected) === optionIndex && !correct;
      return <button type="button" className={`${Number(selected) === optionIndex ? 'is-selected' : ''} ${correct ? 'is-correct' : ''} ${wrong ? 'is-wrong' : ''}`} disabled={disabled} onClick={() => set(key, optionIndex)} key={`${option}-${optionIndex}`}>{option}{correct ? ' ✓' : wrong ? ' ✕' : ''}</button>;
    })}</div></div>;
  });

  return <section className="worksheet-block">
    <header><span>{index + 1}</span><div><strong>{block.label || blockTitle(block.type)}</strong>{block.instruction ? <small>{block.instruction}</small> : null}</div></header>
    {block.type === 'text' ? <p className="worksheet-copy">{block.content || block.text}</p> : null}
    {block.type === 'image' && block.imageUrl ? <figure><img src={block.imageUrl} alt={block.caption || 'Töölehe pilt'} />{block.caption ? <figcaption>{block.caption}</figcaption> : null}</figure> : null}
    {block.type === 'fill' ? <p className="worksheet-fill">{parseFillText(block.text).map((part, partIndex) => part.type === 'text' ? <span key={partIndex}>{part.value}</span> : <label key={partIndex}><span className="sr-only">Lünk {part.index + 1}</span><input value={answers[answerKey(block, part.index)] || ''} disabled={disabled} onChange={(event) => set(answerKey(block, part.index), event.target.value)} />{done && String(answers[answerKey(block, part.index)] || '').trim().toLocaleLowerCase('et') !== part.answer.trim().toLocaleLowerCase('et') ? <small>{part.answer}</small> : null}</label>)}</p> : null}
    {block.type === 'choice' ? <div className="worksheet-questions">{choiceList}</div> : null}
    {block.type === 'reading' ? <><p className="worksheet-passage">{block.passage || block.text}</p><div className="worksheet-questions">{choiceList}</div></> : null}
    {block.type === 'match' ? <div className="worksheet-match">{(block.pairs || []).map((pair, pairIndex) => <label key={answerKey(block, pairIndex)}><strong>{pairIndex + 1}. {pairLeft(pair)}</strong><Select aria-label={`Paar ${pairIndex + 1}`} value={answers[answerKey(block, pairIndex)] || ''} disabled={disabled} onChange={(event) => set(answerKey(block, pairIndex), event.target.value)}><option value="">Vali paar</option>{(block.pairs || []).map((option, optionIndex) => <option value={pairRight(option)} key={`${pairRight(option)}-${optionIndex}`}>{pairRight(option)}</option>)}</Select>{done && answers[answerKey(block, pairIndex)] !== pairRight(pair) ? <small>Õige: {pairRight(pair)}</small> : null}</label>)}</div> : null}
    {block.type === 'writing' ? <><p className="worksheet-task">{block.task || block.prompt}</p><textarea aria-label={`Kirjalik vastus ${index + 1}`} rows={Math.min(Number(block.lines) || 5, 12)} value={answers[block.id] || ''} disabled={disabled} onChange={(event) => set(block.id, event.target.value)} placeholder="Kirjuta vastus siia…" /></> : null}
    {block.type === 'order' ? <><div className="worksheet-words">{String(block.sentence || '').split(/\s+/).filter(Boolean).reverse().map((word, wordIndex) => <span key={`${word}-${wordIndex}`}>{word}</span>)}</div><input className="worksheet-long-input" aria-label={`Järjestatud lause ${index + 1}`} value={answers[block.id] || ''} disabled={disabled} onChange={(event) => set(block.id, event.target.value)} placeholder="Kirjuta õige lause" />{done && String(answers[block.id] || '').trim().toLocaleLowerCase('et') !== String(block.sentence || '').trim().toLocaleLowerCase('et') ? <small className="worksheet-correction">Õige: {block.sentence}</small> : null}</> : null}
    {block.type === 'table' ? <div className="worksheet-table-wrap"><table><thead><tr>{(block.headers || []).map((header, column) => <th key={`${header}-${column}`}>{header}</th>)}</tr></thead><tbody>{Array.from({ length: Math.max(Number(block.rows) || 0, 1) }, (_, row) => <tr key={row}>{(block.headers || []).map((_, column) => <td key={column}><input aria-label={`Tabel ${row + 1}, ${column + 1}`} value={answers[answerKey(block, row, column)] || ''} disabled={disabled} onChange={(event) => set(answerKey(block, row, column), event.target.value)} /></td>)}</tr>)}</tbody></table></div> : null}
    {block.type === 'dialogue' ? <div className="worksheet-dialogue">{(block.lines || []).map((line, lineIndex) => <p key={lineIndex}><strong>{line.speaker}:</strong>{parseFillText(line.text).map((part, partIndex) => part.type === 'text' ? <span key={partIndex}>{part.value}</span> : part.open ? <textarea className="worksheet-dialogue-open" rows={3} aria-label={`Dialoogi vastus ${lineIndex + 1}`} key={partIndex} placeholder={part.answer} value={answers[answerKey(block, lineIndex, part.index)] || ''} disabled={disabled} onChange={(event) => set(answerKey(block, lineIndex, part.index), event.target.value)} /> : <input aria-label={`Dialoogi lünk ${lineIndex + 1}.${part.index + 1}`} key={partIndex} value={answers[answerKey(block, lineIndex, part.index)] || ''} disabled={disabled} onChange={(event) => set(answerKey(block, lineIndex, part.index), event.target.value)} />)}</p>)}</div> : null}
    {block.type === 'error_correction' ? <div className="worksheet-repeat">{(block.sentences || []).map((sentence, sentenceIndex) => <label key={answerKey(block, sentenceIndex)}><span><s>{sentence.wrong}</s></span><input value={answers[answerKey(block, sentenceIndex)] || ''} disabled={disabled} onChange={(event) => set(answerKey(block, sentenceIndex), event.target.value)} placeholder="Parandatud lause" />{done ? <small>Õige: {sentence.correct}</small> : null}</label>)}</div> : null}
    {block.type === 'transformation' ? <div className="worksheet-repeat">{block.example?.from || block.example?.to ? <p className="worksheet-example"><strong>Näide:</strong> {block.example.from} → {block.example.to}</p> : null}{(block.sentences || []).map((sentence, sentenceIndex) => <label key={answerKey(block, sentenceIndex)}><span>{typeof sentence === 'string' ? sentence : sentence.from}</span><input value={answers[answerKey(block, sentenceIndex)] || ''} disabled={disabled} onChange={(event) => set(answerKey(block, sentenceIndex), event.target.value)} placeholder="Muudetud lause" /></label>)}</div> : null}
    {block.type === 'translate' ? <div className="worksheet-repeat">{(block.items || block.pairs || []).map((pair, pairIndex) => <label key={answerKey(block, pairIndex)}><span>{pairLeft(pair)}</span><input value={answers[answerKey(block, pairIndex)] || ''} disabled={disabled} onChange={(event) => set(answerKey(block, pairIndex), event.target.value)} placeholder="Tõlge" />{done ? <small>Õige: {pairRight(pair)}</small> : null}</label>)}</div> : null}
    {!['text', 'image', 'fill', 'choice', 'reading', 'match', 'writing', 'order', 'table', 'dialogue', 'error_correction', 'transformation', 'translate'].includes(block.type) ? <p className="worksheet-copy">{block.content || block.text || block.task || 'Seda ülesandetüüpi saab praegu ainult vaadata.'}</p> : null}
  </section>;
}

function clampPercent(value) {
  const number = Number(value);
  return Math.max(0, Math.min(1, Number.isFinite(number) ? number : 0)) * 100;
}

// Fields placed on a scanned page are too small for a finger on a phone: the page is shown whole with numbered dots at
// the fields' places (it can be enlarged inside its own box), the fields themselves stand under it as a numbered list.
// The answers are the same keys as on the page.
function VisualWorksheetList({ page, answers, done, readOnly, onAnswer }) {
  const [zoomed, setZoomed] = useState(false);
  const [activeWord, setActiveWord] = useState('');
  const disabled = done || readOnly;
  const url = page.file.url || page.file.downloadUrl || '';
  const set = (key, value) => onAnswer((current) => ({ ...current, [key]: value }));
  const numbered = page.elements.filter((element) => element.type !== 'word');
  const words = page.elements.filter((element) => element.type === 'word');
  const dot = (element) => ({ left: `${clampPercent(Number(element.x) + (Number(element.w) || 0) / 2)}%`, top: `${clampPercent(Number(element.y) + (Number(element.h) || 0) / 2)}%` });
  return <figure className="visual-worksheet-page is-list">
    <div className={`visual-list-canvas ${zoomed ? 'is-zoomed' : ''}`}>
      <div className="visual-list-inner">
        <img src={url} alt={`${page.file.name || 'Tööleht'} · leht ${page.fileIndex + 1}`} draggable="false" />
        {numbered.map((element, index) => <span className="visual-list-dot" style={dot(element)} key={visualAnswerKey(page.fileIndex, element)} aria-hidden="true">{index + 1}</span>)}
      </div>
    </div>
    <button type="button" className="visual-list-zoom" aria-pressed={zoomed} onClick={() => setZoomed((value) => !value)}>{zoomed ? 'Näita tervet lehte' : 'Suurenda lehte'}</button>
    <ol className="visual-list-fields">
      {numbered.map((element, index) => {
        const key = visualAnswerKey(page.fileIndex, element);
        const label = element.label || element.placeholder || `Vastus ${index + 1}`;
        const status = done ? visualAnswerMatches(element, answers[key]) : null;
        const mark = status === true ? ' is-correct' : status === false ? ' is-wrong' : '';
        if (element.type === 'checkbox') return <li key={key}><label className={`visual-list-check${mark}`}><input type="checkbox" checked={Boolean(answers[key])} disabled={disabled} onChange={(event) => set(key, event.target.checked)} /><span>{label}</span></label></li>;
        return <li key={key}><label className={`visual-list-field${mark}`}><span>{label}</span>
          {element.type === 'textarea' ? <textarea rows={4} value={answers[key] ?? ''} disabled={disabled} onChange={(event) => set(key, event.target.value)} placeholder={element.placeholder || ''} />
            : element.type === 'choice' ? <select value={answers[key] ?? ''} disabled={disabled} onChange={(event) => set(key, event.target.value)}><option value="">Vali…</option>{(element.options || []).filter(Boolean).map((option, optionIndex) => <option value={option} key={`${option}-${optionIndex}`}>{option}</option>)}</select>
              : <input value={answers[key] ?? ''} disabled={disabled} onChange={(event) => set(key, event.target.value)} placeholder={element.placeholder || ''} autoComplete="off" autoCorrect="off" autoCapitalize="none" />}
        </label></li>;
      })}
    </ol>
    {words.length ? <div className="visual-list-words">{words.map((element) => <button type="button" key={visualAnswerKey(page.fileIndex, element)} aria-expanded={activeWord === element.id} onClick={() => setActiveWord((current) => (current === element.id ? '' : element.id))}>{element.text || element.lemma || 'Sõna'}{activeWord === element.id ? <small>{element.translation || 'Selgitus puudub'}</small> : null}</button>)}</div> : null}
    <figcaption><strong>Leht {page.fileIndex + 1}</strong><span>{page.file.name || 'Tööleht'}</span></figcaption>
  </figure>;
}

function VisualWorksheetPage({ page, answers, done, readOnly, onAnswer }) {
  const [activeWord, setActiveWord] = useState('');
  const disabled = done || readOnly;
  const url = page.file.url || page.file.downloadUrl || '';
  const set = (key, value) => onAnswer((current) => ({ ...current, [key]: value }));
  const elementStyle = (element) => ({
    left: `${clampPercent(element.x)}%`,
    top: `${clampPercent(element.y)}%`,
    width: `${Math.max(1, clampPercent(element.w))}%`,
    height: `${Math.max(1, clampPercent(element.h))}%`,
  });

  return <figure className="visual-worksheet-page">
    <div className="visual-worksheet-canvas">
      <img src={url} alt={`${page.file.name || 'Tööleht'} · leht ${page.fileIndex + 1}`} draggable="false" />
      <div className="visual-worksheet-layer">
        {page.elements.map((element, elementIndex) => {
          const key = visualAnswerKey(page.fileIndex, element);
          const label = element.label || element.placeholder || `Vastus ${elementIndex + 1}`;
          const status = done ? visualAnswerMatches(element, answers[key]) : null;
          const className = `visual-worksheet-control visual-worksheet-${element.type}${status === true ? ' is-correct' : status === false ? ' is-wrong' : ''}`;
          if (element.type === 'word') return <button key={key} type="button" className="visual-worksheet-word" style={elementStyle(element)} aria-label={element.text || element.lemma || 'Sõna'} onClick={() => setActiveWord((current) => current === element.id ? '' : element.id)}><span className="sr-only">{element.text || element.lemma || 'Sõna'}</span>{activeWord === element.id ? <span className="visual-word-tip">{element.translation || element.text || element.lemma || 'Selgitus puudub'}</span> : null}</button>;
          if (element.type === 'input') return <input key={key} className={className} style={elementStyle(element)} aria-label={label} value={answers[key] ?? ''} disabled={disabled} onChange={(event) => set(key, event.target.value)} placeholder={element.placeholder || ''} autoComplete="off" />;
          if (element.type === 'textarea') return <textarea key={key} className={className} style={elementStyle(element)} aria-label={label} value={answers[key] ?? ''} disabled={disabled} onChange={(event) => set(key, event.target.value)} placeholder={element.placeholder || ''} />;
          if (element.type === 'choice') return <select key={key} className={className} style={elementStyle(element)} aria-label={label} value={answers[key] ?? ''} disabled={disabled} onChange={(event) => set(key, event.target.value)}><option value="">Vali…</option>{(element.options || []).filter(Boolean).map((option, optionIndex) => <option value={option} key={`${option}-${optionIndex}`}>{option}</option>)}</select>;
          if (element.type === 'checkbox') return <label key={key} className={className} style={elementStyle(element)} title={label}><input type="checkbox" aria-label={label} checked={Boolean(answers[key])} disabled={disabled} onChange={(event) => set(key, event.target.checked)} /></label>;
          return null;
        })}
      </div>
    </div>
    <figcaption><strong>Leht {page.fileIndex + 1}</strong><span>{page.file.name || 'Tööleht'}</span></figcaption>
  </figure>;
}

export function VisualWorksheetSubmissionPreview({ files = [], answers = {} }) {
  const pages = useMemo(() => visualWorksheetPages(files), [files]);
  if (!pages.length) return null;
  return <div className="visual-worksheet-pages visual-worksheet-pages--review">{pages.map((page) => <VisualWorksheetPage page={page} answers={answers} done readOnly onAnswer={() => {}} key={`${page.file.url || page.file.name}-${page.fileIndex}`} />)}</div>;
}

function LegacyWorksheetPlayer({ assignment, repository, readOnly = false, onClose, onSubmitted }) {
  const blocks = useMemo(() => assignment.worksheetData?.blocks || [], [assignment]);
  const visualPages = useMemo(() => visualWorksheetPages(assignment.files || []), [assignment]);
  // the device copy of the answers (localAnswers.js) when it is newer than the stored ones
  const [answers, setRawAnswers] = useState(() => startAnswers(assignment, { readOnly }).answers);
  const [submitted, setSubmitted] = useState(assignment.status === 'done');
  const finished = useRef(false);
  const [score, setScore] = useState(assignment.score || null);
  // a talk sheet with only open answers has nothing to score: no „0/14 õiget” banner, not even from an old stored score
  const checkable = useMemo(() => Boolean(calculateWorksheetResult(blocks, {}).score || calculateVisualWorksheetResult(assignment.files || [], {}).score), [blocks, assignment]);
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [error, setError] = useState('');
  const [difficulty, setDifficulty] = useState(assignment.selfAssessment?.difficulty || '');
  const [comment, setComment] = useState(assignment.selfAssessment?.comment || '');
  const [assessmentSaved, setAssessmentSaved] = useState(Boolean(assignment.selfAssessment));
  // this old player has no autosave: „Salvestatud” is true only until the next answer
  // every change is also kept on this device: no network never loses the work
  const setAnswers = (update) => {
    setRawAnswers((current) => { const next = typeof update === 'function' ? update(current) : update; saveLocalAnswers(assignment.id, next); return next; });
    setDraftSaved(false);
  };
  const flow = useScreenFlow();
  useFlowKeyboard(flow && !submitted && !readOnly);
  const structuredProgress = useMemo(() => worksheetProgress(blocks, answers), [answers, blocks]);
  const visualProgress = useMemo(() => visualWorksheetProgress(assignment.files || [], answers), [answers, assignment]);
  const progress = useMemo(() => ({
    answered: structuredProgress.answered + visualProgress.answered,
    total: structuredProgress.total + visualProgress.total,
    complete: structuredProgress.complete && visualProgress.complete,
  }), [structuredProgress, visualProgress]);

  const saveDraft = async () => {
    setSavingDraft(true); setError('');
    try {
      if (browserOffline()) throw new Error(SAVE_OFFLINE_MESSAGE);
      const saved = await repository.saveWorksheetDraft({ assignmentId: assignment.id, answers });
      // already submitted elsewhere: show the submitted work (Fable review U5)
      if (saved?.skipped && saved.status === 'done') { showStored(saved); onSubmitted?.(); return; }
      setDraftSaved(true); onSubmitted?.();
    } catch (saveError) { setError(saveError.message || 'Töölehe salvestamine ebaõnnestus.'); }
    finally { setSavingDraft(false); }
  };

  const showStored = (saved) => {
    clearLocalAnswers(assignment.id);
    if (saved.answers && typeof saved.answers === 'object') setRawAnswers(saved.answers);
    setScore(saved.score || null); setSubmitted(true);
  };
  // once: a write that lands after the timeout and a successful retry both report success
  const finishSubmit = (result, saved) => {
    if (finished.current) return;
    finished.current = true;
    clearLocalAnswers(assignment.id);
    if (saved?.alreadyDone) { showStored(saved); onSubmitted?.(); return; }
    announcePractice({ kind: 'worksheet' }); // the day streak (Fable U2); no XP: homework XP comes from the records
    setScore(result.score); setSubmitted(true); setError(''); onSubmitted?.(); petCelebrate({ xp: 15 });
  };

  const submit = async () => {
    if (!progress.complete) { setError(`Täida kõik vastused (${progress.answered}/${progress.total}).`); return; }
    setSaving(true); setError('');
    try {
      if (browserOffline()) throw new Error(SUBMIT_OFFLINE_MESSAGE);
      const result = mergeWorksheetResults(
        calculateWorksheetResult(blocks, answers),
        calculateVisualWorksheetResult(assignment.files || [], answers),
      );
      try {
        finishSubmit(result, await repository.submitWorksheet({ assignmentId: assignment.id, answers, ...result }));
      } catch (writeError) {
        // timed out without network, but may still land: then the sheet is submitted after all
        if (isOfflineError(writeError) && writeError.pending) writeError.pending.then((saved) => finishSubmit(result, saved)).catch(() => {});
        throw writeError;
      }
    } catch (submitError) { setError(submitError.message || 'Töölehe esitamine ebaõnnestus.'); }
    finally { setSaving(false); }
  };

  const saveAssessment = async () => {
    setSaving(true); setError('');
    try { await repository.saveSelfAssessment({ assignmentId: assignment.id, difficulty, comment }); setAssessmentSaved(true); onSubmitted?.(); }
    catch (assessmentError) { setError(assessmentError.message || 'Tagasiside salvestamine ebaõnnestus.'); }
    finally { setSaving(false); }
  };

  const hasWork = blocks.length > 0 || visualPages.length > 0;
  const footer = !submitted && !readOnly && hasWork
    ? <>{flow ? null : <span className="worksheet-progress">{progress.answered}/{progress.total} vastust{draftSaved ? ' · Salvestatud' : ''}</span>}<Button variant="secondary" loading={savingDraft} onClick={saveDraft}>Salvesta</Button>{flow ? null : <Button variant="secondary" onClick={onClose}>Sulge</Button>}<Button loading={saving} onClick={submit}><Send size={17} /> Esita tööleht</Button></>
    : <Button variant="secondary" onClick={onClose}>Sulge</Button>;

  const Page = flow ? VisualWorksheetList : VisualWorksheetPage;
  return <Modal open title={assignment.title} onClose={onClose} className={`modal--worksheet ${flow ? 'modal--sheet-flow' : ''}`} footer={footer}>
    <article className={`worksheet-player ${flow ? 'ws-narrow' : ''}`}>
      {flow && !submitted && !readOnly && hasWork ? <FlowBar answered={progress.answered} total={progress.total} state={draftSaved ? 'saved' : 'idle'} saved={draftSaved} /> : null}
      <header><div><span className="eyebrow">{assignment.subject || 'Õppetöö'} · {assignment.level || 'Tööleht'}</span><p>{assignment.topic || assignment.note || 'Õpetaja määratud tööleht'}</p></div>{submitted ? <Badge tone="success">Esitatud</Badge> : readOnly ? <Badge tone="neutral">Ainult vaatamiseks</Badge> : <Badge tone="info">Täitmisel</Badge>}</header>
      {assignment.note ? <div className="worksheet-note"><strong>Õpetaja märkus</strong><p>{assignment.note}</p></div> : null}
      {submitted && score && checkable ? <div className="worksheet-result"><CheckCircle2 size={24} /><div><strong>{score.pct}% · {score.correct}/{score.total} õiget</strong><span>{score.pct >= 80 ? 'Suurepärane töö!' : score.pct >= 50 ? 'Tubli! Vaata vead üle.' : 'Harjuta veel ja küsi õpetajalt abi.'}</span></div></div> : null}
      {error ? <div className="action-error" role="alert">{error}<button onClick={() => setError('')}>×</button></div> : null}
      {visualPages.length ? <div className="visual-worksheet-pages">{visualPages.map((page) => <Page page={page} answers={answers} done={submitted} readOnly={readOnly} onAnswer={setAnswers} key={`${page.file.url || page.file.name}-${page.fileIndex}`} />)}</div> : null}
      {blocks.length ? <div className="worksheet-blocks">{blocks.map((block, index) => <WorksheetBlock block={{ ...block, id: block.id || `block-${index}` }} index={index} answers={answers} done={submitted} readOnly={readOnly} onAnswer={setAnswers} key={block.id || `${block.type}-${index}`} />)}</div> : null}
      {!hasWork ? <div className="worksheet-empty">Töölehel ei ole täidetavaid ülesandeid.</div> : null}
      {submitted ? <section className="worksheet-assessment"><div><Star size={21} /><div><strong>Kuidas tööleht tundus?</strong><span>Tagasiside aitab õpetajal järgmisi ülesandeid kohandada.</span></div></div>{assessmentSaved ? <p><CheckCircle2 size={17} /> Tagasiside salvestatud. Aitäh!</p> : <><Select id="worksheet-difficulty" label="Raskusaste" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="">Vali</option><option value="1">Väga lihtne</option><option value="2">Lihtne</option><option value="3">Paras</option><option value="4">Raske</option><option value="5">Väga raske</option></Select><label className="textarea-field"><span>Kommentaar</span><textarea rows="3" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Mis oli raske või jäi arusaamatuks?" /></label><Button loading={saving} disabled={!difficulty} onClick={saveAssessment}>Saada tagasiside</Button></>}</section> : null}
      {readOnly && !submitted ? <div className="worksheet-readonly"><Clock3 size={19} /><p>Õpilane ei ole seda töölehte veel esitanud.</p></div> : null}
    </article>
  </Modal>;
}

// Structured worksheets from the Worksheet Studio (assignment.worksheetDoc) open in the new player;
// everything assigned before keeps the v1 player.
export default function WorksheetPlayer(props) {
  return props.assignment?.worksheetDoc?.blocks?.length ? <DocWorksheetPlayer {...props} /> : <LegacyWorksheetPlayer {...props} />;
}
