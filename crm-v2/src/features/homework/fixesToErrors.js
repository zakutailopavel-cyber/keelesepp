// The text analysis' corrections (LearnerTextAnalysis.jsx) on their way out of the review, owner 2026-12-07:
// a feedback line with the rule's name, and a „Sinu lause” card in the learner's „Minu vead” per corrected sentence.
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { ruleById } from '../grammar-rules/rules.js';
import { ERROR_PREFIX } from '../self-study/reviewModel.js';

// a feedback line of one correction, with its rule when there is one
export function fixLine(fix, ruleId = '') {
  const rule = ruleById(ruleId);
  return `„${fix.said}” → „${fix.corrected}”${rule ? ` (reegel: ${rule.title})` : ''}`;
}

// corrections of the text analysis → the learner's „Minu vead” (a „Sinu lause” card each, as in the live lesson);
// a sentence already there is skipped. Returns how many were added.
export async function addFixesToErrors({ studentId, fixes = [], user, words = studentWordsService }) {
  if (!studentId || !user?.uid) return 0;
  const existing = typeof words.listForStudent === 'function' ? await words.listForStudent(studentId) : [];
  const have = new Set(existing.map((word) => String(word.word || '').trim()));
  let added = 0;
  for (const fix of fixes) {
    const corrected = String(fix.corrected || '').trim();
    const said = String(fix.said || '').trim();
    if (!corrected || !said || corrected === said || have.has(corrected)) continue;
    await words.add({ studentId, invitationId: '', user, word: corrected, translation: `${ERROR_PREFIX} ${said}` });
    have.add(corrected); added += 1;
  }
  return added;
}
