import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { clipsQuestion } from '../learner/blindRating.js';

// clips go after the pilot (owner 2026-12-18); the ratings and the summary stay
/** asks „Kustutan N klippi jäädavalt” and deletes the set's clips; → the number deleted (0 = nothing or cancelled) */
export async function removeClips(service, setId, confirm = askConfirm) {
  const codes = await service.clipCodes(setId);
  if (!codes.length || !(await confirm(clipsQuestion(codes.length), { danger: true, confirmLabel: 'Kustuta', title: 'Klipid' }))) return 0;
  await service.removeClips(setId, codes);
  return codes.length;
}

