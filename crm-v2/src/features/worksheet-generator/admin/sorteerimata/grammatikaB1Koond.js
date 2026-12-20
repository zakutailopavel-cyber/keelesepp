// Grammatika kordamine B1: all 16 topics of Õppevara → B1 → „Grammatikateemad” on one sheet (owner 2026-12-20, for a
// 10th-grade learner preparing for the 9th-grade e-exam level B1: „одним листом все это сделай”). One short task per
// topic, in the order of the B1 course (lesson numbers in the task titles), the right forms in the tasks' own answer
// fields; the closing task mixes the topics.
import { B } from '../course/blocks.js';
import { note } from './build.js';

const P = 'srt-gk';

const SHEET = [
  B.text(`${P}-nimi`, '', 'Nimi: ______________________   Kuupäev: ______________'),
  B.gaps(`${P}-1`, '1. Genitiiv: kelle? kelle oma?', 'Kirjuta sõna sulgudes genitiivis (kelle?).', [
    'See on [minu] (mina) ema auto.',
    '[Sõbra] (sõber) maja on mere ääres.',
    'Me läksime eile [vanaema] (vanaema) juurde.',
    '[Õpetaja] (õpetaja) laud on akna all.',
  ], '', 'full', 'g_vormid'),
  B.gaps(`${P}-2`, '2. Kus? Kuhu? Kust?', 'Mõtle: koht (kus?), suund (kuhu?) või lähtekoht (kust?).', [
    'Ma elan [Tallinnas] (Tallinn).',
    'Homme sõidan ma [Tartusse] (Tartu).',
    'Ema tuli just [poest] (pood).',
    'Pane raamat [lauale] (laud)!',
    'Lapsed mängivad [õues] (õu).',
  ], '', 'full', 'g_vormid'),
  B.choice(`${P}-3`, '3. Pean, võin või saan?', 'Vali sobiv sõna.', [
    ['Mul on homme eksam, täna ma … õppima.', 'pean', 'võin', 'saan'],
    ['Siin on palav. Kas ma … akna lahti teha?', 'võin', 'pean', 'oskan'],
    ['Kahjuks ma ei … tulla, mul on trenn.', 'saa', 'pea', 'taha'],
  ], 'full', 'g_vormid'),
  B.gaps(`${P}-4`, '4. Lihtminevik: põhivormid (-si-)', 'Kirjuta tegusõna lihtminevikus.', [
    'Eile ma [ostsin] (ostma) uue telefoni.',
    'Möödunud suvel me [elasime] (elama) maal.',
    'Ta [õppis] (õppima) terve õhtu.',
    'Kas sa [vaatasid] (vaatama) eile filmi?',
  ], '', 'full', 'g_vormid'),
  B.gaps(`${P}-5`, '5. Lihtminevik: -i- ja erandid', 'Kirjuta tegusõna lihtminevikus. Need on erandid — õpi need pähe!', [
    'Eile ma [läksin] (minema) kinno.',
    'Me [tulime] (tulema) koju hilja.',
    'Ta [sõi] (sööma) hommikul putru.',
    'Nad [tegid] (tegema) kodutöö ära.',
    'Ma [nägin] (nägema) teda poes.',
  ], '', 'full', 'g_vormid'),
  B.gaps(`${P}-6`, '6. Partitiiv toidu ja koguse juures', 'Kogus + partitiiv: kilo, tass, palju, natuke …', [
    'Ma ostsin kilo [kartuleid] (kartul).',
    'Palun üks tass [kohvi] (kohv).',
    'Laual on palju [õunu] (õun).',
    'Joo rohkem [vett] (vesi)!',
  ], '', 'full', 'g_vormid'),
  B.gaps(`${P}-7`, '7. Käskiv kõneviis ja nõuanded', 'Anna sõbrale nõu: kirjuta käskiv kõneviis.', [
    '[Võta] (võtma) vihmavari kaasa!',
    '[Joo] (jooma) rohkem vett!',
    'Ära [mine] (minema) välja ilma mütsita!',
    'Palun [helista] (helistama) mulle õhtul.',
  ], '', 'full', 'g_vormid'),
  B.gaps(`${P}-8`, '8. ma või da?', 'minema, hakkama, pidama … + ma · tahtma, meeldima, vaja, paluma … + da', [
    'Ma lähen poodi leiba [ostma] (ostma).',
    'Mulle meeldib [lugeda] (lugema).',
    'Ta hakkas eesti keelt [õppima] (õppima).',
    'Mul on vaja arsti juurde [minna] (minema).',
    'Ma tahan uut tööd [leida] (leidma).',
    'Ülemus palus mul aruande [kirjutada] (kirjutama).',
    'Ma pean homme vara [tõusma] (tõusma).',
  ], '', 'full', 'g_vormid'),
  B.choice(`${P}-9`, '9. Sest või kuna?', 'Vali sobiv sõna. Lause alguses on tavaliselt „kuna”, lause keskel „sest”.', [
    ['… sadas vihma, jäime koju.', 'Kuna', 'Sest', 'Et'],
    ['Ma ei tulnud tundi, … olin haige.', 'sest', 'et', 'kui'],
    ['… buss ei tulnud, läksin jala.', 'Kuna', 'Sest', 'Kuigi'],
  ], 'full', 'g_lause'),
  B.gaps(`${P}-10`, '10. Võrdlusaste', 'Kirjuta keskvõrre (-m) või ülivõrre (kõige …).', [
    'Tallinn on [suurem] (suur) kui Tartu.',
    'Täna on ilm [soojem] (soe) kui eile.',
    'Minu vend on minust [vanem] (vana).',
    'See on kõige [ilusam] (ilus) park linnas.',
    'Kõige [parem] (hea) mõte on homme uuesti proovida.',
  ], '', 'full', 'g_vormid'),
  B.choice(`${P}-11`, '11. Põhjus ja tagajärg', 'Vali sõna, mis näitab tagajärge.', [
    ['Buss jäi hiljaks, … jõudsin tööle hilja.', 'seetõttu', 'sest', 'kuigi'],
    ['Ta õppis palju, … sai ta eksamil hea hinde.', 'nii et', 'kuigi', 'sest'],
    ['Tee oli libe, … juhtus õnnetus.', 'mistõttu', 'kuigi', 'kuna'],
  ], 'full', 'g_lause'),
  B.gaps(`${P}-12`, '12. Tingiv kõneviis', 'Kirjuta tingiv kõneviis (-ks-).', [
    'Kui mul oleks raha, [ostaksin] (ostma) ma auto.',
    '[Saaksite] (saama) te mind aidata?',
    'Ma [tahaksin] (tahtma) ühte kohvi, palun.',
    'Sa [võiksid] (võima) rohkem puhata.',
  ], '', 'full', 'g_vormid'),
  B.gaps(`${P}-13`, '13. Täisminevik', 'olen / oled / on … + -nud (kogemus: kas oled kunagi …?)', [
    'Ma [olen käinud] (käima) Pariisis kaks korda.',
    'Kas sa [oled näinud] (nägema) seda filmi?',
    'Me [oleme elanud] (elama) siin viis aastat.',
    'Ta ei ole kunagi lennukiga [sõitnud] (sõitma).',
  ], '', 'full', 'g_vormid'),
  B.choice(`${P}-14`, '14. Tuleviku väljendamine', 'Vali vorm, mis räägib tulevikust.', [
    ['Järgmisel aastal ma … ülikoolis õppima.', 'hakkan', 'hakkasin', 'olen hakanud'],
    ['Homme ma … sõbrale külla.', 'lähen', 'läksin', 'olen läinud'],
    ['Suvel me … Soome sõita.', 'kavatseme', 'kavatsesime', 'kavatsenud'],
  ], 'full', 'g_vormid'),
  B.choice(`${P}-15`, '15. Kui …, siis …', 'Vali sobiv lause lõpp.', [
    ['Kui sul on aega, siis …', 'helista mulle.', 'helistasid mulle eile.', 'helistama mulle.'],
    ['Kui ma oleksin rikas, siis …', 'reisiksin palju.', 'reisisin eile palju.', 'reisima palju.'],
    ['Kui homme sajab, siis …', 'jääme koju.', 'jäime eile koju.', 'jääma koju.'],
  ], 'full', 'g_lause'),
  note(B.errorfix(`${P}-16`, '16. Kordamine: paranda viga.', 'Igas lauses on üks viga. Kirjuta lause õigesti.', [
    ['Ma lähen homme Tartus.', 'Ma lähen homme Tartusse.'],
    ['Eile ma ostan poest piima.', 'Eile ma ostsin poest piima.'],
    ['Mulle meeldib ujuma.', 'Mulle meeldib ujuda.'],
    ['Palun üks klaas vesi.', 'Palun üks klaas vett.'],
    ['Tallinn on suur kui Tartu.', 'Tallinn on suurem kui Tartu.'],
    ['Kas sa oled käis Saaremaal?', 'Kas sa oled käinud Saaremaal?'],
  ], 'full', 'g_vormid'), '1 Tartusse (kuhu?) · 2 ostsin (eile → lihtminevik) · 3 ujuda (meeldima + da) · 4 vett (kogus + partitiiv) · 5 suurem (võrdlus) · 6 käinud (täisminevik).'),
  B.writing(`${P}-17`, '17. Kirjuta endast.', '5–7 lauset teemal „Minu eelmine nädal ja järgmine nädal”. Kasuta: üks lihtminevik, üks täisminevik, üks tingiv kõneviis, üks „kui …, siis …”, üks „sest” või „kuna”.', [5, 7]),
  B.selfcheck(`${P}-self`, [
    'Ma tean genitiivi, kohakäändeid ja partitiivi koguse juures.',
    'Ma oskan lihtminevikku, täisminevikku ja tingivat kõneviisi.',
    'Ma valin õigesti ma või da.',
    'Ma oskan põhjendada (sest, kuna) ja tagajärge näidata (seetõttu, nii et).',
  ], 'Grammatika B1'),
];

export const GRAMMATIKA_B1_KOOND = {
  id: 'srt-grammatika-b1-koond',
  title: 'Grammatika kordamine · B1 · kõik 16 teemat ühel lehel',
  level: 'B1',
  added: '2026-12-20',
  lessonTypeLabel: 'Kordamine',
  minutes: 60,
  description: [
    'Kõik B1 grammatikateemad (Õppevara → B1 → Grammatikateemad) ühel lehel: üks lühike ülesanne iga teema kohta.',
    'Genitiiv, kus/kuhu/kust, pean/võin/saan, lihtminevik (-si-, -i- ja erandid), partitiiv koguse juures, käskiv kõneviis, ma/da, sest/kuna, võrdlusaste, põhjus ja tagajärg, tingiv kõneviis, täisminevik, tulevik, kui …, siis …',
    'Lõpus vigade parandus ja lühike kirjutamine. Sobib 9. klassi e-eksami (B1) kordamiseks.',
  ].join('\n'),
  goal: 'Õpilane kasutab B1 põhigrammatikat: käändevorme, tegusõna aegu ja kõneviise ning põhjuse ja tingimuse lauseid.',
  goals: {
    g_vormid: 'Moodustab ja valib õige käände- või tegusõnavormi.',
    g_lause: 'Seob lauseid: põhjus, tagajärg, tingimus.',
    g_use: 'Kasutab grammatikat oma tekstis.',
  },
  sheets: {
    practice: {
      label: '2 Grammatika kordamine',
      title: 'Grammatika kordamine: kõik B1 teemad',
      subtitle: 'B1 · 16 teemat ühel lehel · 9. klassi e-eksami kordamine',
      blocks: SHEET,
    },
  },
};
