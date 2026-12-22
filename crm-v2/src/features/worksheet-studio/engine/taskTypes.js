// The block types that are numbered tasks (`task: true` in registry.js), in plain JS: the course builder
// (admin/course/courseSheet.js, MODULE.continueNumbers) counts the tasks of a sheet without importing the JSX blocks,
// so node tools (tools/listening-audio, tools/v7-audio) run on plain node. taskTypes.test.js keeps it equal to the registry.
export const TASK_TYPES = new Set([
  'adsmatch', 'ankeet', 'calc', 'categorize', 'choice', 'clock', 'cloze', 'coloring', 'comic', 'counting', 'criteria',
  'crossword', 'decision', 'diagram', 'dialogue', 'dictation', 'email', 'errorfix', 'examlisten', 'examrubric',
  'examwriting', 'formtext', 'gaps', 'guidedletter', 'infogap', 'insertion', 'letterhunt', 'letterparts', 'listening',
  'manymatch', 'match', 'mathtask', 'picmatch', 'picrows', 'pictures', 'planning', 'profiles', 'reading', 'rolecards',
  'rubric', 'scenelabel', 'selfcheck', 'speakcard', 'speaking', 'summary', 'table', 'thoughts', 'tracing', 'transformation',
  'translation', 'truefalse', 'video', 'wordforms', 'wordorder', 'wordsearch', 'writing',
]);
