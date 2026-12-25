// „Kontrolltöö / eksam — avaneb kohe” in the „Määra” window (owner 2026-12-25): a test or mock exam must not wait in the
// learner's queue („Järgmisena”, features/homework/sheetQueue.js). The box is ticked by default when the material looks
// like a test; the teacher can always tick or untick it. Pure: reads only the library item.
const TEST_WORDS = /proovieksam|eksam|kontrolltöö|kontroll\s*\d|tasemetöö|\btest\b/i;

const docsOf = (item = {}) => [item.source?.publishedWorksheetDoc, item.source?.worksheetDoc].filter((doc) => doc?.blocks?.length);

export function looksLikeTest(item = {}) {
  const source = item.source || {};
  if (source.roadmapKind === 'assessment') return true;
  if (TEST_WORDS.test(String(source.lessonTypeLabel || '')) || TEST_WORDS.test(String(item.title || source.title || ''))) return true;
  // an exam sheet: its part header with a clock (exampart, engine/examMode.js)
  return docsOf(item).some((doc) => doc.blocks.some((block) => block.type === 'exampart'));
}
