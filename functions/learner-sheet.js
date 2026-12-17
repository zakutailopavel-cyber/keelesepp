"use strict";

// The shared sheet links (sheet-link.js /l/<token>, worksheet-link.js /leht/<token>) give the learner a copy of the
// sheet without answers (crm-v2 engine/learnerSheet.js, bundled in generated/sheet-kit.cjs) and check her answers here,
// on the server, against the full sheet. The full sheet goes back only after the hand-in, and never for a check lesson
// or an exam sheet: those get their marks and score only.

const crypto = require("crypto");

let kitCache = null;
const kit = () => (kitCache ||= require("./generated/sheet-kit.cjs"));

// the seed that orders a word-order task's tiles: from values the learner never receives
const learnerSeed = (...parts) => crypto.createHash("sha256").update(["learner", ...parts.map((p) => String(p ?? ""))].join(":")).digest("hex").slice(0, 24);

function learnerCopy(doc, seed) {
  if (!doc || !Array.isArray(doc.blocks)) return null;
  return kit().learnerSheet(doc, { seed });
}

// The copy lists the options of an option task in its own order, so the page's answers are numbers in that order:
// fromLearner turns them into the sheet's own (they are stored and checked so), toLearner back for the page.
function answerMap(doc, seed) {
  if (!doc || !Array.isArray(doc.blocks)) return { toLearner: (a) => a || {}, fromLearner: (a) => a || {} };
  return kit().learnerAnswers(doc, { seed });
}
const fromLearner = (doc, seed, answers) => answerMap(doc, seed).fromLearner(answers || {});
const toLearner = (doc, seed, answers) => answerMap(doc, seed).toLearner(answers || {});

// a check lesson or an exam sheet shows marks only, not the right answers
const reviewAllowed = (doc) => Boolean(doc) && !doc.meta?.assessment && !doc.meta?.exam;

// { results, perGoal, speak, score, part, errorLog } for the full sheet
function gradeAnswers(doc, answers) {
  return kit().gradeSheet(doc, answers || {});
}

// what a handed-in work shows: the server's marks, and the full sheet when the sheet allows it. `answers` are the
// stored ones (the sheet's own form); they go back in the form of the sheet the page will show.
function checkedView(doc, seed, answers, grade = gradeAnswers(doc, answers)) {
  const { results, perGoal, speak, score, part } = grade;
  const check = { results, perGoal, speak, score, part };
  return reviewAllowed(doc) ? { check, reviewDoc: doc, answers: answers || {} } : { check, answers: toLearner(doc, seed, answers) };
}

module.exports = { checkedView, fromLearner, gradeAnswers, learnerCopy, learnerSeed, reviewAllowed, toLearner };
