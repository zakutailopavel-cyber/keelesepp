import { useEffect, useState } from 'react';
import { hasTranslatableContent, sheetForLanguage } from '../curriculum/translationLanguage.js';
import { translationLanguageService } from '../../services/firebase/translationLanguage.js';

// „Õpi ise” (source 'self_study'): the rules keep the stored sheet exactly as published in the course, so the learner's
// translation language (docs/TRANSLATION_LANGUAGE.md) is applied when the sheet is shown, not when it is stored. Every
// other assignment already carries the sheet in its student's language (library.assign); it is shown as stored.
export const needsShownLanguage = (assignment, doc) => assignment?.source === 'self_study' && !assignment?.translationLanguage && hasTranslatableContent(doc);

export function useLearnerSheetLanguage(doc, assignment, service = translationLanguageService) {
  const wanted = needsShownLanguage(assignment, doc);
  const [shown, setShown] = useState({ from: null, doc: null });
  useEffect(() => {
    if (!wanted) return undefined;
    let alive = true;
    Promise.resolve(service.get(assignment.studentId))
      .then((language) => sheetForLanguage(doc, language))
      .then((next) => { if (alive) setShown({ from: doc, doc: next }); })
      .catch(() => {});
    return () => { alive = false; };
  }, [wanted, doc, assignment?.studentId, service]);
  return wanted && shown.from === doc && shown.doc ? shown.doc : doc;
}
