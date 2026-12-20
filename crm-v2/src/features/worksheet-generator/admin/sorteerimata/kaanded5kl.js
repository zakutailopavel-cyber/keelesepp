// Käänded · 5. klass, eesti keel emakeelena (owner 2026-12-20, printed for one learner).
// Paper source: printimiseks/…/kaanded.html (owner's machine, outside the repo) — page 1 the teacher's lesson plan
// (sheet 2 „Õpetajale”), pages 2–3 the learner's sheet (sheet 1), page 4 the answers (the tasks' own answer fields + the
// teacher's notes in the key). Texts as on paper; underlined words on paper are bold here.
import { B } from '../course/blocks.js';
import { box, heading, newPage, note, readTable } from './build.js';

const P = 'srt-k5';
// a writing task with as many lines as on paper
const withLines = (block, n) => ({ ...block, data: { ...block.data, lines: n } });

const SHEET = [
  B.text(`${P}-nimi`, '', 'Nimi: ______________________ Kuupäev: ____________'),
  B.table(`${P}-1`, 'Täida tabel.', 'Sõna: jõulupuu', '#, Kääne, Küsimus, Tunnus, Ainsus, Mitmus', [
    '1 | nimetav | kes? mis? | – | jõulupuu | [jõulupuud]',
    '2 | omastav | [kelle? mille?] | – | [jõulupuu] | [jõulupuude]',
    '3 | osastav | keda? mida? | -d, -t, – | [jõulupuud] | [jõulupuid/jõulupuusid]',
    '4 | sisseütlev | [kellesse? millesse?] | -sse | [jõulupuusse] | [jõulupuudesse/jõulupuisse]',
    '5 | seesütlev | kelles? milles? | [-s] | [jõulupuus] | [jõulupuudes/jõulupuis]',
    '6 | seestütlev | [kellest? millest?] | -st | [jõulupuust] | [jõulupuudest/jõulupuist]',
    '7 | alaleütlev | kellele? millele? | [-le] | [jõulupuule] | [jõulupuudele/jõulupuile]',
    '8 | alalütlev | [kellel? millel?] | -l | [jõulupuul] | [jõulupuudel/jõulupuil]',
    '9 | alaltütlev | [kellelt? millelt?] | [-lt] | [jõulupuult] | [jõulupuudelt/jõulupuilt]',
    '10 | saav | kelleks? milleks? | [-ks] | [jõulupuuks] | [jõulupuudeks]',
    '11 | rajav | [kelleni? milleni?] | -ni | [jõulupuuni] | [jõulupuudeni]',
    '12 | olev | kellena? millena? | [-na] | [jõulupuuna] | [jõulupuudena]',
    '13 | ilmaütlev | [kelleta? milleta?] | -ta | [jõulupuuta] | [jõulupuudeta]',
    '14 | kaasaütlev | [kellega? millega?] | [-ga] | [jõulupuuga] | [jõulupuudega]',
  ], 'g_kaanded'),
  note(B.gaps(`${P}-2`, 'Mida kääne siin näitab?', 'Vali: **koht · suund · piir · seisund/amet · vahend · ilma millegita · millekski muutumine**', [
    'Vesi muutus öösel **jääks**. [millekski muutumine]',
    'Lumi ulatus mulle **põlvini**. [piir]',
    'Isa esines peol **jõuluvanana**. [seisund/amet|seisund|amet]',
    'Vend lükkas lund **labidaga**. [vahend]',
    'Ma läksin õue **mütsita** ja külmetasin kõrvad ära. [ilma millegita]',
  ], '', 'full', 'g_tahendus'), '1. millekski muutumine (saav) · 2. piir (rajav) · 3. seisund/amet (olev) · 4. vahend (kaasaütlev) · 5. ilma millegita (ilmaütlev)'),
  newPage(note(B.formtext(`${P}-3`, 'Pane sõnad õigesse käändesse.', '', '',
    'Jõululaupäeva hommikul ärkasin juba enne [päikesetõusu] (päikesetõus). Väljas oli nii palju [lund] (lumi), et isa pidi tee [labidaga] (labidas) lahti kaevama. Õde ronis kohe [lumehange|lumehangesse] (lumehang) ja sai hetkega [lumememmega] (lumememm) sarnaseks. Ema läks [kööki] (köök) piparkooke küpsetama ja mind saadeti [poodi] (pood) [vahukoore] (vahukoor) järele. [Poest] (pood) tulles kohtasin naabrit, kes töötab [bussijuhina] (bussijuht). Õhtul istusime kõik [jõulupuu] (jõulupuu) ümber ja kedagi ei jäänud [kingituseta] (kingitus).',
    'g_valik'), [
    '1. päikesetõusu (tagasõna *enne* + omastav).',
    'Arutelu ül 3 juures: „lumehange” (sisseütlev lühivorm) ↔ „lumehangesse” — mõlemad õiged. „Vahukoore järele” — tagasõna *järele* nõuab omastavat. „Poest tulles” — kust? Kontrolli **ÕS**-ist (sonaveeb.ee), kui tekib vaidlus.',
  ])),
  B.text(`${P}-3-kaanded`, '', 'Vali 4 lünka ja kirjuta, mis käändes sõna on: ____________________________________________________'),
  B.gaps(`${P}-4`, 'Ainsus → mitmus. Kirjuta samas käändes mitmuse vorm.', '', [
    'kingitusega → [kingitustega]',
    'lumehelbest → [lumehelvestest]',
    'päkapikuks → [päkapikkudeks]',
    'küünalt → [küünlaid]',
    'suusaga → [suuskadega]',
    'jalga → [jalgu|jalgasid] (kaks võimalust)',
    'puule → [puudele|puile]',
    'tähe → [tähtede]',
  ], '', 'full', 'g_mitmus'),
  withLines(B.writing(`${P}-5`, '„Minu jõuluvaheaeg” — 5 lauset.', 'Kasuta **5 eri käänet** (mitte nimetavat). Joonista käändes sõna alla ja kirjuta sulgudesse käände nimi.', [5, 5]), 6),
];

const PLAN = [
  heading(`${P}-p1`, '', '**Eesmärk:** õpilane teab 14 käände küsimusi ja tunnuseid, moodustab ainsuse ja mitmuse vorme, valib lauses õige käände ja põhjendab valikut. (5. klassi ainekava: „Käänded: küsimused, tähendus, käändetunnus, mitmuse lõpp, käände valik”.)'),
  readTable(`${P}-p2`, 'Tunni käik', 'Aeg, Mis toimub, Materjal', [
    '0–5 | **Soojendus.** „Lumememm” — õpetaja ütleb sõna (lumi), õpilane vastab kiiresti küsimusega järgmise käändega: *kelle? mille?* — lume, *keda? mida?* — lund … Kes eksib, alustab uuesti nimetavast. | suuline',
    '5–15 | **Meelde tuletamine.** Ülesanne 1: tabel sõnaga *jõulupuu* — esimesed 3 rida koos, ülejäänud õpilane ise. Rõhuta: tunnus lisatakse omastava tüvele (puu → puu-sse), osastav ja nimetav on erandid. | Leht 1, ül 1',
    '15–25 | **Mis tähendab kääne?** Ülesanne 2: viis lauset, igas üks kääne — õpilane ütleb, mida kääne lauses näitab (koht, suund, vahend, seisund, ilma, piir …). | Leht 1, ül 2',
    '25–40 | **Käände valik tekstis.** Ülesanne 3: talvine tekst 12 lüngaga. Pärast täitmist õpilane nimetab 4 lünga käände ja põhjendab („miks mitte -le, vaid -l?”). | Leht 2, ül 3',
    '40–50 | **Mitmus.** Ülesanne 4: ainsus → mitmus (t-mitmus ja i-mitmus/de-mitmus: *kingitustega, kingitusi*). Lõks: *jalgu/jalgasid, puid/puusid* — mõlemad õiged, aga üks on lühem. | Leht 2, ül 4',
    '50–58 | **Loov ülesanne.** Ülesanne 5: 5 lauset „Minu jõuluvaheaeg” — kasuta 5 eri käänet ja joonista need alla. | Leht 2, ül 5',
    '58–60 | **Kokkuvõte:** 3 käänet, mida on kõige raskem meelde jätta (tavaliselt rajav, olev, ilmaütlev) → kodune: Ülesanne 4 lõpuni. | —',
  ]),
  box(`${P}-p3`, '14 käänet — „mälukonks”:', [
    '1–3 **käänded põhjaks** (nimetav, omastav, osastav) · 4–9 **koht**: sise (-sse/-s/-st) ja välis (-le/-l/-lt) · 10–14 **lõpust**: **saav** -ks (kelleks saab), **rajav** -ni (piir), **olev** -na (kellena), **ilmaütlev** -ta (ilma), **kaasaütlev** -ga (koos). Järjekord: nim, om, os, sisse, sees, seest, alale, alal, alalt, saav, rajav, olev, ilma, kaasa.',
  ]),
];

export const KAANDED_5KL = {
  id: 'srt-kaanded-5kl-emakeel',
  title: 'Käänded · 5. klass emakeel',
  level: '5. klass',
  added: '2026-12-20',
  lessonTypeLabel: 'Tund',
  minutes: 60,
  description: [
    'Käänded, 5. klass, eesti keel emakeelena (60 min): 14 käände küsimused ja tunnused, tähendus, ainsus ja mitmus, käände valik tekstis.',
    'Leht 1 „Käänded” — õpilasele (5 ülesannet; vastused õpetaja võtmes).',
    'Leht 2 „Õpetajale · tunni plaan” — tunni käik minutite kaupa ja 14 käände „mälukonks”.',
  ].join('\n'),
  goal: 'Õpilane teab 14 käände küsimusi ja tunnuseid, moodustab ainsuse ja mitmuse vorme, valib lauses õige käände ja põhjendab valikut.',
  goals: {
    g_kaanded: 'Teab 14 käände küsimusi ja tunnuseid ning moodustab vormid.',
    g_tahendus: 'Ütleb, mida kääne lauses näitab.',
    g_valik: 'Valib tekstis õige käände ja põhjendab valikut.',
    g_mitmus: 'Moodustab mitmuse vorme samas käändes.',
    g_use: 'Kasutab eri käändeid oma lausetes.',
  },
  sheets: {
    discover: {
      label: '1 Käänded',
      title: 'Käänded',
      subtitle: '5. klass · eesti keel emakeelena',
      blocks: SHEET,
      teacherPage: {
        goal: 'Käänded: küsimus, tunnus, tähendus (60 min). Tunni plaan: leht „Õpetajale · tunni plaan”.',
        notes: ['Vastused ja arutelu ül 3 juures on õpetaja võtmes.'],
      },
    },
    practice: {
      label: '2 Õpetajale · tunni plaan',
      title: 'Käänded: küsimus, tunnus, tähendus',
      subtitle: 'Õpetajale · 5. klass · eesti keel emakeelena · 60 min',
      blocks: PLAN,
    },
  },
};
