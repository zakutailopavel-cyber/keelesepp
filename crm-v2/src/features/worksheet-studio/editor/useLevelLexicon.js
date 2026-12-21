import { useEffect, useState } from 'react';
import { loadLevelLexicon } from '../didactics/levelVocabulary.js';

// the five EKI levels + bases + multi-word verbs, loaded once when the checker is first used (≈ 750 kB gz)
export function useLevelLexicon(need) {
  const [lex, setLex] = useState(null);
  useEffect(() => {
    if (!need || lex !== null) return undefined;
    let alive = true;
    loadLevelLexicon().then((data) => { if (alive) setLex(data || false); });
    return () => { alive = false; };
  }, [need, lex]);
  return lex;
}
