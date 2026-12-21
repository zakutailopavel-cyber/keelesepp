// The „Sorteerimata” register (docs/SORTEERIMATA.md): every material made outside the courses, in the order it was
// added. A new material = one file in this folder + one line here; the publish script
// (~/.keelesepp-helpers/sorteerimata-publish.sh) reads SORTEERIMATA_RECORDS and SORTEERIMATA_SHEETS.
// Never remove or rename an entry that is published: the owner moves the records in Õppevara himself.
import { sorteerimataRecords, sorteerimataSheets } from './build.js';
import { KONTROLLTOO_KOHAKAANDED } from './kontrolltooKohakaanded.js';
import { RASKEMAD_KOHAKAANDED } from './raskemadKohakaanded.js';
import { MAFFIA_B2 } from './maffiaB2.js';
import { MOTTEKAARDID } from './mottekaardid.js';
import { KAANDED_5KL } from './kaanded5kl.js';
import { SILBID_ALGUSTAHT_5KL } from './silbidAlgustaht5kl.js';
import { GRAMMATIKA_B1_KOOND } from './grammatikaB1Koond.js';
import { KIRJAND_PLAAN_AJAGA_9KL } from './kirjandPlaanAjaga9kl.js';

export const SORTEERIMATA = [
  KONTROLLTOO_KOHAKAANDED,
  RASKEMAD_KOHAKAANDED,
  MAFFIA_B2,
  // 30 mind maps × 2 sheets (owner 2026-12-20, docs/MOTTEKAARDID.md)
  ...MOTTEKAARDID,
  // 5. klass, eesti keel emakeelena (owner 2026-12-20)
  KAANDED_5KL,
  SILBID_ALGUSTAHT_5KL,
  // all 16 B1 grammar topics on one sheet (owner 2026-12-20)
  GRAMMATIKA_B1_KOOND,
  // 9. klass emakeel: lõpueksami kirjand plaani järgi ja ajaga (owner 2026-12-21)
  KIRJAND_PLAAN_AJAGA_9KL,
];

export const SORTEERIMATA_RECORDS = sorteerimataRecords(SORTEERIMATA);
export const SORTEERIMATA_SHEETS = sorteerimataSheets(SORTEERIMATA);
export const sorteerimataLesson = (id) => SORTEERIMATA.find((lesson) => lesson.id === id) || null;
