import { useState } from 'react';
import { hasTranslatableContent, sheetForLanguage } from '../curriculum/translationLanguage.js';

// the printing state of the studio: which sheet the print view shows (the language's copy of `doc`) and the dialog
export function usePrintLanguage(doc) {
  const [asking, setAsking] = useState(false);
  const [printed, setPrinted] = useState({ from: null, doc: null });
  const start = (print) => (hasTranslatableContent(doc) ? setAsking(true) : print());
  const choose = async (language, print) => {
    setAsking(false);
    const next = await sheetForLanguage(doc, language);
    setPrinted({ from: doc, doc: next });
    print();
  };
  // the copy belongs to this version of the sheet only: an edit, or printing without the dialog, shows the sheet itself
  const shown = (mode) => (mode === 'print' && printed.from === doc && printed.doc ? printed.doc : doc);
  const reset = () => setPrinted({ from: null, doc: null });
  return { asking, start, choose, shown, reset, close: () => setAsking(false) };
}
