// V7 pair tasks (blocks/v7.jsx infogap): each learner gets her own role card only (docs/V7_BLOCKS.md „Rollikaardid”).
//
// A sheet with a pair task is given out as the learner's copy (learnerSheet.js): the assignment holds the copy with her
// own card, the full sheet, the seed of the copy and the roles stay in a staff-only key doc
// (worksheetAssignmentKeys/{assignmentId}); the hand-in is checked on the server (functions/worksheet-assignment.js).
// The teacher sets the role of each pair task (A, B, or both cards); a role change is a fresh copy from the full sheet,
// the answer fields and the answers stay.
import { INFOGAP_ROLES, learnerAnswers, learnerSheet } from './learnerSheet.js';

export const ROLE_BLOCK_TYPES = ['infogap'];
export const ROLE_LABELS = { A: 'Kaart A', B: 'Kaart B', both: 'Mõlemad kaardid' };

export const roleBlockIds = (doc) => (Array.isArray(doc?.blocks) ? doc.blocks : [])
  .filter((block) => ROLE_BLOCK_TYPES.includes(block?.type)).map((block) => block.id);

// a sheet that is given out as the learner's copy: it has a pair task with two cards
export const hasRoleCards = (doc) => roleBlockIds(doc).length > 0;

// only the sheet's own pair tasks, only known roles; a task without a role is A
export function normalRoles(doc, roles = {}) {
  return Object.fromEntries(roleBlockIds(doc).map((id) => [id, INFOGAP_ROLES.includes(roles?.[id]) ? roles[id] : 'A']));
}

// a seed the learner does not know (it orders the copy's options and word tiles); kept in the key doc only
export function newCopySeed() {
  const bytes = new Uint8Array(12);
  globalThis.crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// → { copy, key }: what the assignment holds and what the staff-only key doc holds
export function assignmentCopy(fullDoc, { seed = newCopySeed(), roles = {} } = {}) {
  const normal = normalRoles(fullDoc, roles);
  const copy = learnerSheet(fullDoc, { seed, roles: normal });
  return { copy, key: { worksheetDoc: fullDoc, seed, roles: normal } };
}

// the teacher changes one task's role: a fresh copy from the full sheet
export function withRole(key, blockId, role) {
  if (!roleBlockIds(key?.worksheetDoc).includes(blockId)) throw new Error('Paaristööd ei leitud.');
  if (!INFOGAP_ROLES.includes(role)) throw new Error('Tundmatu roll.');
  const roles = normalRoles(key.worksheetDoc, { ...(key.roles || {}), [blockId]: role });
  return { roles, copy: learnerSheet(key.worksheetDoc, { seed: key.seed, roles }) };
}

// What staff look at: the full sheet, and the learner's answers in its own form. While the work is open her answers are
// in the copy's form (an option task's numbers follow the copy's order); a handed-in work that came back with the full
// sheet (`reviewDoc`) already holds them in the full sheet's form.
export function staffView(assignment, key) {
  if (!key?.worksheetDoc?.blocks) return null;
  const answers = assignment?.answers || {};
  const own = assignment?.reviewDoc ? answers : learnerAnswers(key.worksheetDoc, { seed: key.seed }).fromLearner(answers);
  return { doc: key.worksheetDoc, answers: own, roles: key.roles || {} };
}

// „Õpi ise” (self-study, no teacher, no partner): card A first; both cards once the learner's own answer to the task
// is there (she tried first, then checks against the other card). On the full published sheet.
export function selfStudyDoc(doc, answers = {}) {
  if (!hasRoleCards(doc)) return doc;
  const roles = Object.fromEntries(roleBlockIds(doc).map((id) => [id, String(answers?.[`${id}:found`] || '').trim() ? 'both' : 'A']));
  return {
    ...doc,
    blocks: doc.blocks.map((block) => {
      if (!ROLE_BLOCK_TYPES.includes(block?.type)) return block;
      const data = block.data || {};
      if (roles[block.id] === 'both') return { ...block, data: { ...data, myRole: 'both' } };
      const { roleB: _hidden, ...rest } = data;
      return { ...block, data: { ...rest, myRole: 'A', selfStudy: true } };
    }),
  };
}
