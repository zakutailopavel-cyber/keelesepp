// Recording is on by the service contract (owner 2026-12-20: „в договоре всё прописано”): a card without an answer
// (`recordingConsent` unset) is recorded; only an explicit `recordingConsent === false` set by staff on the card
// („Ei salvesta”) is a refusal — not recorded, nothing kept. No consent question and no notices on the site (owner
// 2026-12-21: „лишних надписей на сайте не надо, всё и так в договоре”); retention: docs/LESSON_RECORDING.md.
// NOTE: firestore.rules still creates lessonRecordings only for `recordingConsent == true` (docs/LESSON_RECORDING.md).
export const recordingAllowed = (student) => Boolean(student) && student.recordingConsent !== false;

/** what staff see on the card: the contract's default, staff's explicit yes, or staff's „Ei salvesta” */
export function recordingState(student) {
  if (student?.recordingConsent === false) return 'off';
  return student?.recordingConsent === true ? 'on' : 'contract';
}
