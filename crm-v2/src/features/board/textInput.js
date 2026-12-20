// Typing on the board (tahvel audit 2026-12-20, T1/T3): the board's own keys must never take letters that belong to a
// text being written, and a click into a shown text puts the caret where the click was.

// a field one types in (an answer on the sheet, a board text being edited); `node` may be a text node inside one
export const TEXT_FIELD = 'input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]';
export function isTextField(node) {
  const el = node?.nodeType === 3 ? node.parentElement : node;
  return Boolean(el?.nodeType === 1 && (el.isContentEditable || el.closest?.(TEXT_FIELD)));
}

// a key that belongs to typing, not to the board: it goes to a field (its target or the focused element), or it is part
// of a composition (IME, a dead key such as ~ + o → õ)
export function isTypingKey(event, doc = globalThis.document) {
  if (!event) return false;
  if (event.isComposing || event.keyCode === 229) return true;
  return isTextField(event.target) || isTextField(doc?.activeElement);
}

// the character offset in a shown text element (`.sb-text`, `.sb-note`, a callout's label) under a screen point, or
// null when the point is not on that element's text. The offset counts the element's plain text (richText.js), so the
// editor can put its caret there.
export function caretOffsetAt(host, x, y) {
  const doc = host?.ownerDocument;
  if (!doc || !Number.isFinite(x) || !Number.isFinite(y)) return null;
  let node = null;
  let offset = 0;
  if (typeof doc.caretPositionFromPoint === 'function') {
    const position = doc.caretPositionFromPoint(x, y);
    node = position?.offsetNode || null;
    offset = position?.offset || 0;
  } else if (typeof doc.caretRangeFromPoint === 'function') {
    const range = doc.caretRangeFromPoint(x, y);
    node = range?.startContainer || null;
    offset = range?.startOffset || 0;
  }
  if (!node || !host.contains(node)) return null;
  return textOffset(host, node, offset);
}

// the plain-text offset of a DOM position (node + offset) inside `host`
export function textOffset(host, node, offset) {
  if (!host || !node || !host.contains(node)) return null;
  const doc = host.ownerDocument;
  let count = 0;
  if (node.nodeType !== 3) {
    // a position between children: the text of the children before it
    const before = [...node.childNodes].slice(0, offset).reduce((sum, child) => sum + (child.textContent || '').length, 0);
    const walker = doc.createTreeWalker(host, 4);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      if (node.contains(text) || !(text.compareDocumentPosition(node) & 4)) break; // 4: `node` follows this text
      count += text.nodeValue.length;
    }
    return count + before;
  }
  const walker = doc.createTreeWalker(host, 4);
  for (let text = walker.nextNode(); text; text = walker.nextNode()) {
    if (text === node) return count + Math.min(offset, text.nodeValue.length);
    count += text.nodeValue.length;
  }
  return null;
}
