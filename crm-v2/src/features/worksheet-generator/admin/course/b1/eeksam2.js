// B1 course (A2 → B1), supplement „B1 proovieksam (e-eksami vormis) 2”: a second writing part of the 9th-grade e-exam
// (owner 2026-11-29: „еще один вариант … письмо и диаграмма”). Same format as mock 1 (eeksam.js, docs/EXAM_9KL_E_EKSAM.md):
// a reply to a friend's letter with four notes (80–120 words) and a summary of a pie chart (130–190 words), 70 min, teacher
// marks 2 × (sisu 0–5 + keel 0–5). Texts are written for KeeleSepp; the chart data are invented and say so.
import { B } from '../blocks.js';
import { rubric9 } from './eeksam.js';

export const MODULE = { id: 'a2b1-eeksam2-18', course: 'b1', title: 'B1 proovieksam (e-eksami vormis) 2', level: 'B1', supplement: true };
const withData = (block, data) => ({ ...block, data: { ...block.data, ...data } });
const header = (id, skill, partName, note) => B.examPart(id, skill, { exam: 'E9', part: partName, target: 60, lock: true, note });

const WRITING = [
  header('ee2_w_part', 'W', 'I osa · Kirjutamine', 'Selles osas on kaks ülesannet. Kirjuta vastus kasti; sõnaloendur näitab, mitu sõna oled kirjutanud. Kui aeg saab läbi, salvestatakse sinu vastused ja osa suletakse. Teksti hindab õpetaja: kummagi ülesande eest sisu 0–5 ja keel 0–5 punkti.'),
  withData(B.examWriting('ee2_w_1', '1. ülesanne. Vasta sõbra kirjale.', 'Loe ülesannet ja kirjuta selle järgi kõrvale kasti oma vastus. Kasuta kõiki märkmeid.', 'vastus', {
    situation: 'Kujuta ette, et sinu koolis toimus eelmisel reedel **heategevuslaat**: õpilased müüsid oma küpsetisi ja käsitööd ning raha läks loomade varjupaigale. Sinu sõber Mia õpib teises koolis ja tahab teada, kuidas laat läks. Loe tema kirja ja vasta sellele noolega näidatud märkmete järgi.',
    words: [80, 120], opening: 'Tere, Mia!',
  }), {
    about: 'u 100 sõna',
    letterSubject: 'Heategevuslaat',
    letter: [
      { text: 'Tere!' },
      { text: 'Kuulsin, et teie koolis oli laat. Mida sina seal tegid või müüsid?', note: 'Vastan' },
      { text: 'Minu arust on sellised laadad mõttetud. Vanemad annavad lihtsalt raha ja ostavad kooke, mida keegi ei söö.', note: 'Pole sellega nõus!', side: 'left' },
      { text: 'Mis oli laadal kõige toredam?', note: 'Vastan, mis oli kõige toredam' },
      { text: 'Meie klass tahab kevadel ka laada teha. Mida sa meile soovitad?', note: 'Annan kaks nõuannet', side: 'left' },
      { text: 'Kirjuta varsti! Mia' },
    ],
    points: '',
  }),
  B.chart('ee2_w_chart', 'Mida teevad 9. klassi õpilased vabal ajal kõige rohkem?', { kind: 'pie', unit: '%', rows: ['Telefonis ja sotsiaalmeedias | 38', 'Trennis või spordiga | 24', 'Sõpradega kohtudes | 18', 'Arvutimänge mängides | 14', 'Lugedes | 6'], source: 'kooli õpilasesinduse küsitlus, 300 vastajat (väljamõeldud andmed)' }),
  withData(B.examWriting('ee2_w_2', '2. ülesanne. Kirjuta kokkuvõte.', 'Loe ülesannet ja kirjuta kõrvale lahtrisse kokkuvõte.', 'kokkuvote', {
    situation: 'Kooli õpilasesindus korraldas küsitluse, milles osales 300 õpilast. Näed küsitluse tulemusi diagrammil. Kirjuta nende tulemuste põhjal tekst, milles',
    points: ['teed vastustest kokkuvõtte;', 'analüüsid, miks veedavad nii paljud noored vaba aega telefonis;', 'kirjutad, mida sina vabal ajal eelistad teha ja miks;', 'arutled, kuidas võiks kool aidata noortel rohkem liikuda ja sõpradega kohtuda.'],
    words: [130, 190],
  }), { about: 'u 160 sõna' }),
  rubric9('ee2_w_r1', 'Hindamine: 1. ülesanne (10 punkti).', 'vastus kõigile neljale märkmele, kirja vorm'),
  rubric9('ee2_w_r2', 'Hindamine: 2. ülesanne (10 punkti).', 'kokkuvõte, analüüs, oma eelistus ja ettepanek'),
];

export const LESSONS = {
  'a2b1-ee2-w': {
    title: 'B1 proovieksam (e-eksami vormis) 2 · I Kirjutamine',
    canDo: 'Ma vastan sõbra kirjale kõigi märkmete järgi ja kirjutan diagrammi põhjal kokkuvõtte koos analüüsi, oma eelistuse ja ettepanekuga.',
    level: 'B1', assessment: true, exam: 'E9',
    phases: { discover: { label: 'I osa · Kirjutamine (70 min)', slot: 1, subtitle: 'Kaks kirjutamisülesannet arvutis, sõnaloenduriga. Hindab õpetaja: 20 punkti.' } },
    goals: { g_use: 'Õpilane kirjutab vastuse kirjale, mis vastab igale märkmele, ja diagrammi põhjal kokkuvõtte koos analüüsi, oma eelistuse ja ettepanekuga.', g_notice: 'Õpilane kasutab kirjutades õigesti sidesõnu, sõnajärge ja arvude kirjeldamise väljendeid.' },
    discover: WRITING,
  },
};
