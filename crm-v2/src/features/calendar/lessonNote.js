// The teacher's note on a held lesson (owner 2026-12-13: „да, делай”). The January news to the parents promises that
// after every lesson the teacher writes the topic and a short comment, seen in the cabinet under „Tunnid”. So every NEW
// „Toimunud” mark made in the client asks for one: at least one sentence (MIN_LESSON_NOTE characters, not only blanks).
// Absences, cancelled lessons, old lessons and the admin's corrections („Paranda märge”, „Muuda teemat või märkust”)
// never ask. The rule is client-side only (firestore.rules and functions are unchanged).
export const MIN_LESSON_NOTE = 15;
export const LESSON_NOTE_LABEL = 'Märkus (näeb ka õpilane ja lapsevanem)';
export const LESSON_NOTE_HINT = 'Kirjuta 1–2 lauset: mida tegime ja mida harjutada. Näeb ka õpilane ja lapsevanem.';
// helpers, not a template: each adds the start of a sentence, the teacher writes the end
export const LESSON_NOTE_STARTERS = ['Tegime: ', 'Kodus harjuta: ', 'Hästi läks: ', 'Järgmine kord: '];

// what the teacher typed: the starters' bare words removed (chips tapped and left empty are not a sentence)
const typedPart = (text) => LESSON_NOTE_STARTERS.reduce((rest, starter) => rest.split(starter.trim()).join(' '), String(text || '')).replace(/\s+/g, ' ').trim();
// at least MIN_LESSON_NOTE characters in all, and at least 10 of them typed by the teacher
const MIN_TYPED = 10;

export function isLessonNoteReady(text) {
  return String(text || '').trim().length >= MIN_LESSON_NOTE && typedPart(text).length >= MIN_TYPED;
}

// '' when the note is enough, else the line shown under the field
export function lessonNoteProblem(text) {
  return isLessonNoteReady(text) ? '' : `Märkus on kohustuslik: ${LESSON_NOTE_HINT}`;
}

// a starter goes on a new line after what is written (or replaces an empty field)
export function addNoteStarter(text, starter) {
  const current = String(text || '').replace(/\s+$/, '');
  return current ? `${current}\n${starter}` : starter;
}

// a mark that must carry a note: only a new „Toimunud”
export const noteRequiredFor = (status) => status === 'Toimunud';

export class LessonNoteMissing extends Error {
  constructor() { super(lessonNoteProblem('')); this.code = 'lesson-note-missing'; }
}
