// text helpers of the „Räägi” screens (dates in Estonian, the struck / right words of a correction)
// „Ma elan ~~Tallinna~~ Tallinnas” — the words of the span struck, the right ones after
export function spanParts(said = '', corrected = '', span = null) {
  const a = String(said).split(/\s+/).filter(Boolean);
  const b = String(corrected).split(/\s+/).filter(Boolean);
  if (!span?.said || !span?.corrected) return { before: '', wrong: said, right: corrected, after: '' };
  const bare = (s) => s.replace(/[.!?,;:]+$/, '');
  const after = b.slice(span.corrected[1]).join(' ');
  return {
    before: a.slice(0, span.said[0]).join(' '),
    wrong: bare(a.slice(span.said[0], span.said[1]).join(' ')),
    right: bare(b.slice(span.corrected[0], span.corrected[1]).join(' ')),
    after,
    // the sentence's last mark when the changed words end it („Tallinnas” + „.”), written without a space
    end: !after && span.corrected[1] >= b.length ? ((b[b.length - 1] || '').match(/[.!?]$/)?.[0] || '') : '',
  };
}

export const WEEKDAYS = ['pühapäev', 'esmaspäev', 'teisipäev', 'kolmapäev', 'neljapäev', 'reede', 'laupäev'];
export function greeting(t = Date.now()) {
  const h = new Date(t).getHours();
  return h < 11 ? 'Tere hommikust!' : h < 17 ? 'Tere päevast!' : 'Tere õhtust!';
}
export const ddmm = (t = Date.now()) => { const d = new Date(t); return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`; };
export const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
