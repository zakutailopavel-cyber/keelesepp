// The sheet and answer changes behind the teacher's block menu (liveBlockMenu.js). No imports: homework.js uses them
// without loading the worksheet engine.

// the answer keys of one block („blockId:item”, also its ':error' marks and meta keys)
export const blockAnswerKeys = (answers, blockId) => Object.keys(answers || {}).filter((key) => key.startsWith(`${blockId}:`));

// the answers without one block's (a new object; the others stay exactly as they were)
export function withoutBlockAnswers(answers, blockIds) {
  const ids = new Set((blockIds || []).map(String));
  return Object.fromEntries(Object.entries(answers || {}).filter(([key]) => {
    const at = key.indexOf(':');
    return !(at > 0 && ids.has(key.slice(0, at)));
  }));
}

// a sheet with only this block, for a copy given alone (the same shape as the library's „one task”, LibraryPage singleTaskItem)
export function singleBlockDoc(doc, blockId) {
  const block = (doc?.blocks || []).find((entry) => entry.id === blockId);
  return block ? { ...doc, blocks: [block] } : null;
}

// „↕ Liiguta üles / alla”: the block changes place with its neighbour (a new doc; null at the sheet's edge)
export function movedBlockDoc(doc, blockId, dir) {
  const blocks = doc?.blocks || [];
  const at = blocks.findIndex((entry) => entry.id === blockId);
  const to = at + (dir === 'up' ? -1 : 1);
  if (at < 0 || to < 0 || to >= blocks.length) return null;
  const next = [...blocks];
  [next[at], next[to]] = [next[to], next[at]];
  return { ...doc, blocks: next };
}

// „⧉ Dubleeri plokk”: a copy right under the block, with a new id (answers are keyed by the block id, so the copy starts
// empty). `stamp` makes the id unique; a clash gets a number.
export function duplicatedBlockDoc(doc, blockId, stamp = Date.now().toString(36)) {
  const blocks = doc?.blocks || [];
  const at = blocks.findIndex((entry) => entry.id === blockId);
  if (at < 0) return null;
  const ids = new Set(blocks.map((entry) => entry.id));
  let id = `${blockId}-k${stamp}`;
  for (let n = 2; ids.has(id); n += 1) id = `${blockId}-k${stamp}${n}`;
  const copy = { ...JSON.parse(JSON.stringify(blocks[at])), id };
  delete copy.joined;
  return { doc: { ...doc, blocks: [...blocks.slice(0, at + 1), copy, ...blocks.slice(at + 1)] }, id };
}

// a list of block ids with one added or taken out (the order kept, at most 200)
export function toggledIds(list, blockId, on) {
  const set = new Set((Array.isArray(list) ? list : []).map(String));
  if (on) set.add(String(blockId)); else set.delete(String(blockId));
  return [...set].slice(0, 200);
}

// an answer key („blockId:item”) of a task the teacher locked
export const isLockedKey = (key, locked) => {
  const at = String(key || '').indexOf(':');
  return at > 0 && (locked || []).includes(String(key).slice(0, at));
};
