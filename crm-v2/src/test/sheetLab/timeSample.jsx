/* eslint-disable react-refresh/only-export-components -- a lab page: the sample sheet and log helpers live with the review lab */
// Ajaarvestus in the sheet lab (docs/AJAARVESTUS.md): a C1 writing sheet with suggested times, and the teacher's review
// of it with a made-up log. /sheet-lab.html?set=kirjand (the learner) · /sheet-lab.html?set=kirjand&review=1 (the teacher)
// Made-up learner and text only (the repository is public).
import { useMemo } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import SubmissionReviewModal from '../../features/homework/SubmissionReviewModal.jsx';
import { sampleDocument } from '../../features/worksheet-studio/engine/sample.js';
import { TIME_KEY, blocked, input, snapshot, startLog, startTracker, tick, visibility } from '../../features/worksheet-studio/engine/timeLog.js';

export function kirjandDoc() {
  return {
    ...sampleDocument(),
    id: 'lab-kirjand',
    meta: { ...sampleDocument().meta, title: 'C1 diagnostika · kirjutamine', level: 'C1', canDo: 'Kirjutan ametliku kirja ja arutleva kirjandi.' },
    blocks: [
      { id: 'k1', type: 'guidedletter', width: 'full', tone: 'cream', data: { title: 'Ametlik kiri', instruction: 'Kirjuta linnavalitsusele kiri kergliiklustee kohta.', opening: 'Lugupeetud linnavalitsuse esindaja', closing: 'Lugupidamisega', minWords: 150, maxWords: 200, lines: 10, minutes: 40 } },
      { id: 'k2', type: 'writing', width: 'full', tone: 'cream', data: { title: 'Arutlev kirjand', instruction: '„Kas kaugtöö teeb ühiskonna tugevamaks või nõrgemaks?” Kirjuta 250–300 sõna.', lines: 10, minSent: 12, maxSent: 30, keywords: '', minKeywords: 0, minutes: 50 } },
    ],
  };
}

const LETTER = 'Kirjutan teile seoses kergliiklusteega, mis viib kooli juurde. Õhtuti on tee pime ja lapsed ei näe hästi. Palun kaaluge uute valgustite paigaldamist. '.repeat(6).trim();
const ESSAY = 'Viimastel aastatel on kaugtöö muutunud paljude inimeste igapäevaeluks. Ühelt poolt võimaldab see säästa aega, mis muidu kuluks tööle sõitmisele. Teiselt poolt jääb inimestel puudu otsesest suhtlusest. '.repeat(8).trim();

// a learner who writes the letter for 36 min, leaves twice, then writes the essay for 47 min
export function labLog(t0 = Date.UTC(2026, 11, 10, 9)) {
  let s = startTracker(startLog(t0), t0);
  let t = 0;
  const write = (blockId, seconds, chars) => {
    for (let n = 0; n < seconds; n += 1, t += 1) { s = input(s, t0 + t * 1000, { inserted: chars, keyed: true, blockId }); s = tick(s, t0 + (t + 1) * 1000); }
  };
  const away = (seconds) => { s = visibility(s, t0 + t * 1000, false); t += seconds; s = visibility(s, t0 + t * 1000, true); };
  write('k1', 36 * 60, 1);
  away(7 * 60);
  write('k2', 25 * 60, 1);
  away(5 * 60);
  write('k2', 22 * 60, 1);
  if (globalThis.location?.search.includes('check=1')) { s = blocked(s, t0 + t * 1000); s = input(s, t0 + t * 1000 + 500, { inserted: 300, keyed: false, blockId: 'k2' }); }
  return snapshot(s);
}

export function ReviewLab() {
  const doc = useMemo(() => kirjandDoc(), []);
  const submission = useMemo(() => ({
    id: 'lab-sub', studentId: 'lab-student', studentName: 'Mari Tamm', title: doc.meta.title, submissionKind: 'worksheet',
    source: { worksheetDoc: doc }, answers: { 'k1:text': LETTER, 'k2:text': ESSAY, [TIME_KEY]: labLog() },
    completedAt: '2026-12-10T10:42:00.000Z', reviewStatus: 'pending', percentage: null,
  }), [doc]);
  const repository = { saveSubmissionAnnotations: async ({ annotations }) => annotations, reviewSubmission: async () => ({}) };
  const user = { uid: 'lab-teacher', displayName: 'Õpetaja Lab', roles: ['teacher'] };
  return <AuthContext.Provider value={{ user }}><SubmissionReviewModal submission={submission} staff repository={repository} user={user} onClose={() => {}} onSaved={() => {}} /></AuthContext.Provider>;
}
