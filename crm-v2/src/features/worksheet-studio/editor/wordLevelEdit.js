// The sheet changes of the level checker („Täpsemalt: sõnade tase”, WordLevelTools.jsx): add words to the lesson's
// „Tunni sõnad”, leave a word allowed on this sheet, replace a word with a simpler one. Pure: doc in, doc out.
import { createBlock } from '../engine/registry.js';
import { sheetFreeWords } from '../didactics/didacticCheck.js';

const lower = (value) => String(value || '').toLocaleLowerCase('et');
const uniq = (list) => { const seen = new Set(); return list.filter((x) => { const k = lower(x).trim(); if (!k || seen.has(k)) return false; seen.add(k); return true; }); };

// words not yet free on the sheet (box or allowed list)
export function newWords(doc, words) {
  const free = new Set(sheetFreeWords(doc).map(lower));
  return uniq(words).filter((w) => !free.has(lower(w)));
}

// → the doc with `words` (base forms) in the first „Tunni sõnad” box; without a box a new one opens the sheet
export function addLessonWords(doc, words) {
  const add = newWords(doc, words);
  if (!add.length) return doc;
  const blocks = doc.blocks || [];
  const at = blocks.findIndex((b) => b.type === 'vocab');
  if (at >= 0) {
    const box = blocks[at];
    const current = String(box.data?.words || '').trim();
    const words = current ? `${current}${current.includes('\n') ? '\n' : ', '}${add.join(current.includes('\n') ? '\n' : ', ')}` : add.join(', ');
    return { ...doc, blocks: blocks.map((b, i) => (i === at ? { ...b, data: { ...b.data, words } } : b)) };
  }
  const box = createBlock('vocab');
  box.data = { ...box.data, title: 'Tunni sõnad', words: add.join(', ') };
  return { ...doc, blocks: [box, ...blocks] };
}

// → the doc with `words` in meta.allowedWords („Jäta lubatuks”: this sheet only, the learner sees nothing)
export function allowWords(doc, words) {
  const current = Array.isArray(doc?.meta?.allowedWords) ? doc.meta.allowedWords : [];
  const next = uniq([...current, ...words]);
  return next.length === current.length ? doc : { ...doc, meta: { ...doc.meta, allowedWords: next } };
}

export function disallowWord(doc, word) {
  const current = Array.isArray(doc?.meta?.allowedWords) ? doc.meta.allowedWords : [];
  return { ...doc, meta: { ...doc.meta, allowedWords: current.filter((w) => lower(w) !== lower(word)) } };
}

// every whole-word `from` in the strings of one block (or every block when blockId is empty) → `to`, keeping a capital
// first letter. → { doc, count }
export function replaceWord(doc, blockId, from, to) {
  const esc = String(from).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\p{L}\\p{M}])${esc}(?![\\p{L}\\p{M}])`, 'giu');
  let count = 0;
  const swap = (value) => {
    if (typeof value === 'string') {
      return value.replace(re, (hit) => { count += 1; return /^\p{Lu}/u.test(hit) ? to.charAt(0).toLocaleUpperCase('et') + to.slice(1) : to; });
    }
    if (Array.isArray(value)) return value.map(swap);
    if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === 'id' || k === 'src' ? v : swap(v)]));
    return value;
  };
  const blocks = (doc.blocks || []).map((b) => (!blockId || b.id === blockId ? { ...b, data: swap(b.data) } : b));
  return { doc: count ? { ...doc, blocks } : doc, count };
}

// the selected text's size for the menu header: „Valitud: 44 sõna, 5 lauset”
export function selectionSize(text) {
  const words = (String(text).match(/\p{L}[\p{L}\p{M}’'-]*/gu) || []).length;
  const sentences = String(text).split(/(?<=[.!?…])\s+|\n+/).filter((s) => /\p{L}/u.test(s)).length;
  return { words, sentences };
}

// the first whole-word `word` in the text of `scope` (case ignored) as a DOM Range, or null
export function findWordRange(scope, word) {
  const page = scope?.ownerDocument;
  if (!page || !word) return null;
  const esc = String(word).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\p{L}\\p{M}])${esc}(?![\\p{L}\\p{M}])`, 'iu');
  const walker = page.createTreeWalker(scope, 4); // text nodes
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const m = re.exec(node.textContent);
    if (m) { const range = page.createRange(); range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length); return range; }
  }
  return null;
}
