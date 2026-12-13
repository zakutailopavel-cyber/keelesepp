/* eslint-disable react-refresh/only-export-components -- a small context with its helpers */
// „Ajakiri” (variant B, owner 2026-12-10): how a written task looks in the learner's player — white paper, the task's
// question in a large serif, ruled lines, the student's text in black serif, under it one line of counts in capitals.
// Only the learner's own sheet turns it on (DocWorksheetPlayer, a context): print, the studio, the teacher's views,
// the live lesson and the e-exam keep their look. docs/WORKSHEET_STUDIO_V1.md
import { createContext, useContext } from 'react';
import './writtenStyle.css';

// null = off; { saved: 'Salvestatud 10:41' | 'Salvestan…' | '' } = on
export const WrittenStyleContext = createContext(null);
export const useWrittenStyle = () => useContext(WrittenStyleContext);

// „„Kas kaugtöö …?” Kirjuta 250–300 sõna.” → { question: 'Kas kaugtöö …?', rest: 'Kirjuta 250–300 sõna.' }.
// Without a quoted question the whole instruction is the question.
const QUOTED = /[„“"«]([^„“”"«»]{3,}?)[”“"»]/;
export function splitPrompt(text) {
  const value = String(text || '').trim();
  const match = value.match(QUOTED);
  if (!match) return { question: value, rest: '' };
  const rest = `${value.slice(0, match.index)} ${value.slice(match.index + match[0].length)}`.replace(/\s+/g, ' ').trim();
  return { question: match[1].trim(), rest };
}

// the word target of a written task: the block's own minWords/maxWords, else „250–300 sõna” / „vähemalt 120 sõna” in its
// instruction (the writing block counts sentences, but its instruction usually names words) — null when there is none
const RANGE_WORDS = /(\d{2,4})\s*[–—-]\s*(\d{2,4})\s*sõna/i;
const MIN_WORDS = /(?:vähemalt|min\.?)\s*(\d{2,4})\s*sõna/i;
export function wordGoal(data = {}) {
  const min = Number(data.minWords) || 0;
  if (min > 0) return { min, max: Number(data.maxWords) || 0 };
  const text = String(data.instruction || '');
  const range = text.match(RANGE_WORDS);
  if (range) return { min: Number(range[1]), max: Number(range[2]) };
  const least = text.match(MIN_WORDS);
  return least ? { min: Number(least[1]), max: 0 } : null;
}
// „19 / 250–300 sõna” with a target, „19 sõna” without
export const wordsPart = (n, goal) => (goal ? `${n} / ${goal.min}${goal.max ? `–${goal.max}` : '+'} sõna` : `${n} sõna`);

export const wordCount = (value) => (String(value || '').trim() ? String(value).trim().split(/\s+/).length : 0);

// „19 / 250–300 SÕNA · 2 LAUSET · SALVESTATUD 10:41” — the line under the paper (capitals come from CSS)
export function WrittenMeta({ parts }) {
  const style = useWrittenStyle();
  const shown = parts.filter(Boolean);
  return (
    <div className="ws-wmeta" role="status">
      <span>{shown.join(' · ')}</span>
      {style?.saved ? <span className="ws-wmeta-saved">{style.saved}</span> : null}
    </div>
  );
}
