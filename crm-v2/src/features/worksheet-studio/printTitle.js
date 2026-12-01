import { useEffect } from 'react';

// Owner 2026-11-29: „при скачивании название листа и фаза сразу писалась”. Browsers name a „Save as PDF” file after
// document.title, which is „KeeleSepp” on every page. While printing, the title becomes the sheet's own name:
// „A2-003 Olen, elan, räägin — 2 Harjuta”. It covers the menu's „PDF / Prindi” and Cmd/Ctrl+P alike.
const PHASE_NAMES = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta', opik: 'Õpik' };
const clean = (value) => String(value || '').replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();

export function printFileTitle({ lessonId = '', title = '', phase = '', phaseLabel = '' } = {}) {
  const id = clean(lessonId) && lessonId !== 'new' ? clean(lessonId).toUpperCase() : '';
  const label = clean(phaseLabel) || PHASE_NAMES[phase] || '';
  const name = clean(title);
  const head = [id, name].filter(Boolean).join(' ');
  if (!head) return '';
  return (label && !name.toLocaleLowerCase('et').includes(label.toLocaleLowerCase('et')) ? `${head} — ${label}` : head).slice(0, 150);
}

// sets document.title for the print dialog and puts the page's own title back afterwards
export function usePrintTitle(fileTitle) {
  useEffect(() => {
    if (!fileTitle || typeof window === 'undefined') return undefined;
    let saved = null;
    const before = () => { if (saved === null) { saved = document.title; document.title = fileTitle; } };
    const after = () => { if (saved !== null) { document.title = saved; saved = null; } };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => { after(); window.removeEventListener('beforeprint', before); window.removeEventListener('afterprint', after); };
  }, [fileTitle]);
}
