// „Harjutusse lähevad” (owner 2026-12-09, mockup harjuta-own 02): the rows of the block and when the learner gets them.
// Pure; the block is OwnPracticeBlock.jsx.
import { grammarLabel } from '../practice/engine/grammar.js';
import { ownTaskKind, spanOf } from '../practice/engine/ownSentences.js';
import { errorKey } from './errorReview.js';
import { isUnsureError } from './countableErrors.js';

export const clock = (ms) => { const s = Math.floor((Number(ms) || 0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const TASK = { choice: 'vali vorm', word: 'kirjuta sõna', tiles: 'pane sõnad järjekorda', type: 'kirjuta lause' };
const SHORT_TOPIC = { order: 'sõnajärg', cases: 'kohakäänded', form: 'vorm', verb: 'tegusõna vorm', missing: 'puuduv sõna', extra: 'liigne sõna', vocab: 'sõnavalik' };
export const words = (text) => String(text || '').split(/\s+/).filter(Boolean);
const OTHER_MAX = 3;
const DAY_MS = 86400000;

const tallinnDay = (ms) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'Europe/Tallinn' });
const dayName = (ms) => new Date(ms).toLocaleDateString('et-EE', { day: 'numeric', month: 'short', timeZone: 'Europe/Tallinn' }).replace(/\.$/, '');
const hourOf = (ms) => new Date(ms).toLocaleTimeString('et-EE', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Tallinn' });
// when the learner gets them: „homme 8. dets kell 8:00” / „8. dets kell 8:00” / already
export function whenVisible(visibleFrom, now = Date.now()) {
  const at = Date.parse(visibleFrom || '');
  if (!Number.isFinite(at) || at <= now) return { open: true, text: Number.isFinite(at) ? `Õpilane näeb neid alates ${dayName(at)}.` : 'Õpilane näeb neid juba Harjutuses.' };
  const tomorrow = tallinnDay(at) === tallinnDay(now + DAY_MS);
  return { open: false, text: `${tomorrow ? 'homme ' : ''}${dayName(at)} kell ${hourOf(at)}.` };
}

/** the rows of the block: the Mac's practice sentences (with a switch), then the switched-off ones of the analysis */
export function practiceRows(stats, analysis) {
  const hidden = stats?.hidden && typeof stats.hidden === 'object' ? stats.hidden : {};
  const listed = (Array.isArray(stats?.practice) ? stats.practice : []).filter((p) => p?.said && p?.corrected);
  const rows = listed.map((p) => {
    const key = /^[a-z0-9]{1,40}$/.test(String(p.key || '')) ? p.key : '';
    const span = spanOf(p);
    return {
      key, said: p.said, corrected: p.corrected, startMs: p.startMs, span, rule: String(p.rule || ''),
      topic: p.rule ? grammarLabel(p.rule, 'et') : SHORT_TOPIC[p.topic] || '',
      task: TASK[ownTaskKind(p)] || '', on: !key || !hidden[key], switchable: Boolean(key), why: '',
    };
  });
  const seen = new Set(rows.map((r) => r.key).filter(Boolean));
  const fits = (e) => e?.said && e?.corrected && e.source !== 'teacher' && words(e.said).length >= 3 && words(e.said).length <= 22;
  const other = [
    ...(analysis?.dismissedErrors || []).filter(fits).map((e) => ({ e, why: 'Märgitud „Pole viga”' })),
    ...(analysis?.errors || []).filter((e) => fits(e) && isUnsureError(e)).map((e) => ({ e, why: 'Kahtlane parandus (mudel ei ole kindel)' })),
  ].filter(({ e }) => !seen.has(e.key || errorKey(e))).slice(0, OTHER_MAX).map(({ e, why }) => ({
    key: e.key || errorKey(e), said: e.said, corrected: why.startsWith('Märgitud') ? '' : e.corrected, startMs: e.startMs, span: null,
    topic: SHORT_TOPIC[String(e.kind || '').includes('sõnajärg') ? 'order' : 'form'], task: '', on: false, switchable: false, why,
  }));
  return [...rows, ...other];
}

