// Where the words above the course level stand on the drawn sheet (LevelMarks.jsx): for every block with such words
// (wordLevels.js sheetLevelWords byBlock), every whole-word place of each word (each part of a multi-word verb) in the
// block's text nodes → [{ range, item, blockId, cls: 'c1' | 'b2' | 'unk' }]. Fields being edited are skipped.
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const lower = (s) => String(s || '').toLocaleLowerCase('et');
const SKIP = 'input, textarea, select, [contenteditable="true"], .ws-tiptap, .st-blockbar, [role="toolbar"], [aria-hidden="true"]';

export function levelRanges(root, byBlock) {
  const out = [];
  Object.entries(byBlock || {}).forEach(([blockId, items]) => {
    const byWord = new Map();
    items.forEach((item) => item.parts.forEach((p) => { if (!byWord.has(lower(p.text))) byWord.set(lower(p.text), item); }));
    if (!byWord.size) return;
    const re = new RegExp(`(?<![\\p{L}\\p{M}])(${[...byWord.keys()].sort((a, b) => b.length - a.length).map(esc).join('|')})(?![\\p{L}\\p{M}])`, 'giu');
    const sel = globalThis.CSS?.escape ? globalThis.CSS.escape(blockId) : blockId;
    root.querySelectorAll(`.ws-page [data-block="${sel}"]`).forEach((card) => {
      const walker = root.ownerDocument.createTreeWalker(card, 4 /* NodeFilter.SHOW_TEXT */);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.nodeValue.trim() || node.parentElement?.closest(SKIP)) continue;
        re.lastIndex = 0;
        let m;
        while ((m = re.exec(node.nodeValue))) {
          const item = byWord.get(lower(m[1]));
          const range = root.ownerDocument.createRange();
          range.setStart(node, m.index);
          range.setEnd(node, m.index + m[1].length);
          out.push({ range, item, blockId, cls: !item.level ? 'unk' : item.level === 'C1' ? 'c1' : 'b2' });
        }
      }
    });
  });
  return out;
}
