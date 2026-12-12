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
