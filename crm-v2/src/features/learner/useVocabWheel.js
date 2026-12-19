import { useEffect, useState } from 'react';
import { learnerVocabWheelService } from '../../services/firebase/learnerVocabWheel.js';

// the stored vocabulary wheel of a learner (docs/VOCAB_WHEEL.md): undefined while loading, null when there is none or
// no access. The result is kept per student id, so a new learner starts as „loading” without a reset in the effect.
export function useVocabWheel(studentId, service = learnerVocabWheelService) {
  const [state, setState] = useState({ id: null, doc: undefined });
  useEffect(() => {
    let live = true;
    Promise.resolve(service?.get ? service.get(studentId) : null)
      .then((d) => { if (live) setState({ id: studentId, doc: d || null }); }, () => { if (live) setState({ id: studentId, doc: null }); });
    return () => { live = false; };
  }, [service, studentId]);
  return state.id === studentId ? state.doc : undefined;
}
