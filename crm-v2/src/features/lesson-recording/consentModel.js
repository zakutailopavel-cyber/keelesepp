// Recording is on by the service contract (owner 2026-12-20: „в договоре всё прописано”): a card without an answer
// (`recordingConsent` unset) is recorded; only an explicit `recordingConsent === false` set by staff on the card
// („Ei salvesta”) is a refusal — not recorded, nothing kept. There is no consent question any more.
// NOTE: firestore.rules still creates lessonRecordings only for `recordingConsent == true` (docs/LESSON_RECORDING.md).
export const recordingAllowed = (student) => Boolean(student) && student.recordingConsent !== false;

/** what staff see on the card: the contract's default, staff's explicit yes, or staff's „Ei salvesta” */
export function recordingState(student) {
  if (student?.recordingConsent === false) return 'off';
  return student?.recordingConsent === true ? 'on' : 'contract';
}

export const RETENTION_ET = 'Tunni heli kustutatakse 60 päeva pärast. Lühikesed kõnelõigud ilma nimeta säilitatakse kuni 5 aastat ja neid kasutatakse eesti keele õppija kõne tuvastamise parandamiseks.';
export const RETENTION_RU = 'Звук урока удаляется через 60 дней. Короткие отрывки речи без имени хранятся до 5 лет и используются для улучшения распознавания речи изучающих эстонский.';
