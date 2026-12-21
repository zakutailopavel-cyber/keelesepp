import { depthProblems } from './didactics/depth.js';
import { BLOCKS } from './engine/registry.js';
import { diagramHasContent } from './engine/blocks/diagramModel.js';
import { SHEET_MINUTES, sheetMinutes } from './didactics/timeEstimate.js';
import { didacticCheck, sheetFreeWords } from './didactics/didacticCheck.js';
import { sheetTextParts } from './didactics/sheetText.js';
import { sheetLevelWords } from './didactics/wordLevels.js';
import { isExamSheet } from './engine/examMode.js';

const text = (value) => String(value || '').trim();
const rows = (value) => String(value || '').split('\n').filter((x) => x.trim());

// `forms`: the EKI level vocabularies, once loaded (didactics/levelVocabulary.js); `phrasal`: the multi-word verbs;
// `lex`: all five levels (loadLevelLexicon) for the words above the course level
export function analyzeWorksheet(document, { forms = null, phrasal = null, lex = null } = {}) {
  const issues = [];
  if (!text(document?.meta?.title) || text(document.meta.title) === 'Uus tööleht') issues.push({ level: 'warning', code: 'title', text: 'Anna töölehele sisuline pealkiri.' });
  if (!document?.blocks?.length) issues.push({ level: 'error', code: 'blocks', text: 'Lisa vähemalt üks ülesanne või sisublokk.' });
  const taskBlocks = (document?.blocks || []).filter((block) => BLOCKS[block.type]?.task);
  if (!taskBlocks.length) issues.push({ level: 'error', code: 'tasks', text: 'Lisa vähemalt üks õpilase tegevust nõudev ülesanne.' });
  taskBlocks.forEach((block, index) => {
    const d = block.data || {};
    const name = `${index + 1}. ${BLOCKS[block.type]?.label || block.type}`;
    if (!text(d.title)) issues.push({ level: 'error', code: `${block.id}:title`, text: `${name}: pealkiri puudub.` });
    if (!text(d.instruction)) issues.push({ level: 'warning', code: `${block.id}:instruction`, text: `${name}: juhis puudub.` });
    if (block.type === 'choice' && !(d.questions || []).every((q) => String(q.options || '').includes('*'))) issues.push({ level: 'error', code: `${block.id}:answers`, text: `${name}: märgi igas küsimuses vähemalt üks õige vastus tärniga.` });
    if (['gaps', 'dialogue', 'listening'].includes(block.type) && !JSON.stringify(d).includes('[')) issues.push({ level: 'error', code: `${block.id}:answers`, text: `${name}: lisa vähemalt üks vastus nurksulgudes.` });
    if (['wordforms', 'errorfix', 'crossword'].includes(block.type) && !(d.rows || []).every((r) => text(r.answer))) issues.push({ level: 'error', code: `${block.id}:answers`, text: `${name}: mõnel real puudub õige vastus.` });
    if (block.type === 'dictation' && !rows(d.sentences).length) issues.push({ level: 'error', code: `${block.id}:sentences`, text: `${name}: etteütluse tekst puudub.` });
    if (block.type === 'adsmatch' && !(d.situations || []).every((x) => String(x.answer || '').split(/[|,/]/).map((l) => l.trim().toUpperCase()).filter(Boolean).every((l) => 'ABCDEFGHIJKLMN'.indexOf(l) >= 0 && 'ABCDEFGHIJKLMN'.indexOf(l) < (d.ads || []).length) && String(x.answer || '').trim())) issues.push({ level: 'error', code: `${block.id}:answers`, text: `${name}: igal olukorral peab olema olemasoleva kuulutuse täht.` });
    if (block.type === 'examlisten' && (d.mode || 'choice') === 'choice' && !(d.questions || []).every((q) => String(q.options || '').includes('*'))) issues.push({ level: 'error', code: `${block.id}:answers`, text: `${name}: märgi igas küsimuses õige vastus tärniga.` });
    // the e-exam's speakers ↔ statements: every speaker has a letter of a statement, and no letter twice
    if (block.type === 'examlisten' && d.mode === 'speakers') {
      const letters = (d.speakers || []).map((s) => String(s.answer || '').trim().toUpperCase());
      const valid = letters.every((l) => l && 'ABCDEFGHIJKLMNOP'.indexOf(l) >= 0 && 'ABCDEFGHIJKLMNOP'.indexOf(l) < (d.claims || []).length);
      if (!(d.speakers || []).length || !valid || new Set(letters).size !== letters.length) issues.push({ level: 'error', code: `${block.id}:answers`, text: `${name}: igal kõnelejal peab olema oma väite täht (iga täht üks kord).` });
    }
    if (block.type === 'examlisten' && !d.audio?.src && !(d.questions || []).some((q) => q.audio?.src)) issues.push({ level: 'warning', code: `${block.id}:audio`, text: `${name}: helifail puudub. Õpetaja saab teksti ise ette lugeda.` });
    if (block.type === 'listening' && !d.audio?.src) issues.push({ level: 'warning', code: `${block.id}:audio`, text: `${name}: helifail puudub. Õpetaja saab teksti ise ette lugeda.` });
    if (block.type === 'diagram' && !diagramHasContent(d)) issues.push({ level: 'error', code: `${block.id}:nodes`, text: `${name}: skeemil pole ühtegi kasti.` });
    if (block.type === 'video' && !d.file?.src && !String(d.url || '').trim()) issues.push({ level: 'warning', code: `${block.id}:video`, text: `${name}: video link või fail puudub.` });
    if (block.type === 'image' && !d.img?.src) issues.push({ level: 'warning', code: `${block.id}:image`, text: `${name}: pilt puudub.` });
  });
  // tips (do not block publishing): a balanced, not too long sheet
  const types = taskBlocks.map((block) => block.type);
  for (let i = 2; i < types.length; i += 1) {
    if (types[i] === types[i - 1] && types[i] === types[i - 2]) {
      issues.push({ level: 'tip', code: `${taskBlocks[i].id}:same-type`, text: `Nõuanne: ülesanded ${i - 1}–${i + 1} on sama tüüpi (${BLOCKS[types[i]]?.label || types[i]}). Vaheldus hoiab tähelepanu.` });
      break;
    }
  }
  if (taskBlocks.length > 10) issues.push({ level: 'tip', code: 'long', text: `Nõuanne: lehel on ${taskBlocks.length} ülesannet. Kas jagad selle kahe tunni peale?` });
  if (!Object.keys(document?.meta?.goals || {}).length) issues.push({ level: 'warning', code: 'goals', text: 'Lisa vähemalt üks õpieesmärk, et tulemusi saaks eesmärkide kaupa jälgida.' });
  // the level's didactic norms (didactics/levels.js): never blocking, shown as warnings and tips
  const didactics = didacticCheck(document || {}, { forms, phrasal });
  issues.push(...didactics.issues);
  // words above the course level (didactics/wordLevels.js, owner 2026-12-21): a warning that lists them, B1 words on an
  // early A2 sheet a tip. Never an error — the teacher decides; Salvesta / Avalda are never stopped by it. Estonian
  // sheets only; an exam sheet follows the real exam's texts (as the vocabulary check, EXAM_EXEMPT).
  const levelWords = lex && (document?.meta?.language || 'et') === 'et' && document?.blocks?.length && !isExamSheet(document)
    ? sheetLevelWords(sheetTextParts(document), lex, { level: didactics.level, free: sheetFreeWords(document) }) : null;
  if (levelWords?.hard.length) {
    const { policy, hard } = levelWords;
    issues.push({ level: 'warning', code: 'level-words', words: hard, text: `${hard.length} sõna üle kursuse taseme (tase ${policy.label}, lubatud ${policy.allowed[0]}–${policy.ceiling}): ${hard.slice(0, 8).map((x) => x.text).join(', ')}${hard.length > 8 ? ' …' : ''}. Õpilane ei ole neid sõnu veel õppinud. Asenda lihtsamaga või lisa „Tunni sõnadesse” selgitusega.` });
  }
  if (levelWords?.advice.length) {
    const { policy, advice } = levelWords;
    issues.push({ level: 'tip', code: 'level-advice', words: advice, text: `Nõuanne: ${advice.length} sõna on taseme ${policy.advice} omad (${advice.slice(0, 6).map((x) => x.text).join(', ')}). Kontrolli, kas need on selle tunni sõnad.` });
  }
  // how long the learner works on it (didactics/timeEstimate.js); a lesson sheet takes 40–55 min
  const minutes = sheetMinutes(document || {});
  // methodology v5 (meta.methodV5): a lesson budget of 75 min over three sheets, not 40–55 min per sheet
  if (document?.blocks?.length && !document?.meta?.methodV5 && minutes < SHEET_MINUTES.min) issues.push({ level: 'tip', code: 'minutes', text: `Nõuanne: töö võtab umbes ${minutes} min. Terve tunni leht on ${SHEET_MINUTES.min}–${SHEET_MINUTES.max} min — lisa ülesandeid või punkte.` });
  // depth (didactics/depth.js, owner 2026-10-14): is there enough real work at the level? A lesson sheet only (a level
  // and a lesson phase); never blocking here — the course modules enforce it in admin/course/quality.js
  if (document?.meta?.level && document?.meta?.phase && !document.meta.shortSheet) {
    depthProblems(document).forEach((problem) => issues.push({ level: 'warning', code: `depth:${problem.code}`, text: `Sügavus: ${problem.text}`, blocks: problem.blocks || [] }));
  }
  const errors = issues.filter((issue) => issue.level === 'error');
  return { ready: errors.length === 0, minutes, issues, errors, warnings: issues.filter((issue) => issue.level === 'warning'), tips: issues.filter((issue) => issue.level === 'tip'), didactics, levelWords };
}
