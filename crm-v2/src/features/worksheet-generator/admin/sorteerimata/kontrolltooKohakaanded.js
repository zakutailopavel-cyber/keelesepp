// Kontrolltöö A2–B1: kohakäänded (kus? kuhu? kust?) ja ma-/da-tegevusnimi (owner 2026-12-20, printed for a group).
// Paper source: printimiseks/kontrolltoo-kohakaanded-ma-da/kontrolltoo.html (owner's machine, outside the repo) — pages
// 1–2 the learner's test (sheet 1), 3–4 the teacher's theory (sheet 2 „Õpetajale”), 5 the answers (the tasks' own answer
// fields + the teacher's notes in the key). Texts as on paper.
import { B } from '../course/blocks.js';
import { box, finish, heading, keepOrder, newPage, note, points, readTable } from './build.js';

const P = 'srt-kk';
// an option task as on paper: the forms in their written order, the right one marked
const pick = (id, title, instruction, items) => ({
  id, type: 'choice', width: 'full', span: 12, tone: 'sky', goal: 'g_kohakaanded',
  data: { title, instruction, questions: items.map(([q, options, right]) => ({ q, options: options.map((o, i) => (i === right ? `*${o}` : o)).join('\n') })) },
});

const TEST = [
  B.text(`${P}-nimi`, '', 'Nimi: ______________________   Kuupäev: ______________'),
  points(note(B.gaps(`${P}-1`, 'Kus? Kuhu? Kust? Kirjuta sõna õiges vormis.', 'Näide: Ma elan **Tallinnas** (Tallinn).', [
    'Homme ma lähen [poodi|poesse] (pood).',
    'Isa tuli just [töölt] (töö) koju.',
    'Raamat on [laual] (laud).',
    'Pane piim [külmkappi|külmkapisse] (külmkapp)!',
    'Me sõidame suvel [maale] (maa).',
    'Võta võtmed [kotist] (kott) välja.',
    'Lapsed mängivad [õues] (õu).',
    'Kass hüppas [diivanilt] (diivan) põrandale.',
    'Ta helistas mulle [Tartust] (Tartu).',
    'Kirjuta oma nimi [paberile] (paber)!',
  ], '', 'full', 'g_kohakaanded'), '1 p iga. 1: poodi (poesse — ka õige). 4: külmkappi (külmkapisse).'), 10),
  points(note(keepOrder(pick(`${P}-2`, 'Vali õige vorm (joonista alla).', '', [
    ['Ma ootan sind ___.', ['bussipeatusel', 'bussipeatusele', 'bussipeatuselt'], 0],
    ['Ta kolis ___ Tallinna.', ['Pärnus', 'Pärnusse', 'Pärnust'], 2],
    ['Kas sa tuled ___ kaasa?', ['kinos', 'kinno', 'kinost'], 1],
    ['Mul on külm, ma lähen ___.', ['tuppa', 'toas', 'toast'], 0],
    ['Ta võttis raha ___ välja.', ['pangas', 'panka', 'pangast'], 2],
    ['Me kohtusime ___.', ['turul', 'turule', 'turult'], 0],
    ['Pane mantel ___.', ['nagis', 'nagisse', 'nagist'], 1],
    ['Laev saabus ___ kell kaheksa.', ['Helsingis', 'Helsingisse', 'Helsingist'], 2],
  ]), 2), '7: nagisse (nagi otsa — kõnekeel).'), 8),
  points(B.gaps(`${P}-3`, 'Kirjuta küsimus: kus, kuhu või kust?', '', [
    '[Kus] sa töötad? — Haiglas.',
    '[Kuhu] te puhkusele sõidate? — Hispaaniasse.',
    '[Kust] see pakk tuli? — Saksamaalt.',
    '[Kus] on minu prillid? — Laual.',
    '[Kust] sa selle kleidi ostsid? — Kaubamajast.',
    '[Kuhu] ma võin auto panna? — Maja ette.',
  ], '', 'full', 'g_kohakaanded'), 6),
  points(note(B.gaps(`${P}-4`, 'ma või da? Kirjuta tegevusnimi õiges vormis.', 'Näide: Ma tahan **puhata** (puhkama). · Ma lähen **puhkama** (puhkama).', [
    'Ma pean homme vara [tõusma] (tõusma).',
    'Laps hakkas [nutma] (nutma).',
    'Kas sa oskad [ujuda] (ujuma)?',
    'Me läheme õhtul [sööma] (sööma).',
    'Mulle meeldib [lugeda] (lugema).',
    'Ta õpib autot [juhtima] (juhtima).',
    'Ma ei taha täna [koristada] (koristama).',
    'Arst käskis mul rohkem [magada|magama] (magama).',
    'Tule mulle [aitama] (aitama)!',
    'On aeg koju [minna] (minema).',
    'Ma unustasin sulle [helistada] (helistama).',
    'Ta jäi diivanile [magama] (magama).',
  ], '', 'full', 'g_tegevusnimi'), '8: magada (käskis **mul** + da; kui õpilane kirjutas „magama”, loe õigeks — käskis *mind* magama).'), 12),
  points(note(finish(`${P}-5`, 'Lõpeta lause. Kasuta ma- või da-tegevusnime.', '', [
    'Nädalavahetusel ma armastan',
    'Pärast tööd ma lähen',
    'Eesti keeles on raske',
    'Järgmisel aastal ma hakkan',
  ], 'g_tegevusnimi'), '8 p, 2 p iga. 2 p: õige tegevusnime vorm (armastan + da, lähen + ma, on raske + da, hakkan + ma) ja mõttekas lõpp; 1 p: õige vorm, aga lause vigane.'), 8),
  points(note(B.writing(`${P}-6`, 'Kirjuta 5–6 lauset: „Minu tavaline laupäev”.', 'Kasuta vähemalt **3 kohakäänet** (kus? kuhu? kust?) ja **2 tegevusnime** (ma/da). Joonista need alla.', [5, 6]), '6 p. 3 p: 3 õiget kohakäänet · 2 p: 2 õiget tegevusnime · 1 p: tekst on sidus (5–6 lauset).'), 6),
  B.text(`${P}-hinne`, '', 'Hinne: ____\n\nHindamine: 45–50 p „5” · 38–44 p „4” · 28–37 p „3” · 20–27 p „2” · 0–19 p „1”'),
];

const THEORY = [
  heading(`${P}-t1`, 'Kus? Kuhu? Kust? — kohakäänded', '*Местные падежи отвечают на три вопроса: где? (kus) — куда? (kuhu) — откуда? (kust). Два ряда: «внутри» (sise-) и «на поверхности / около» (välis-).*'),
  readTable(`${P}-t1-tabel`, 'Kohakäänded', 'Rida, KUS? (где), KUHU? (куда), KUST? (откуда)', [
    '**Sisekohakäänded** · *внутри* | **-s** seesütlev · majas, Tallinnas | **-sse** sisseütlev · majasse, Tallinnasse · *lühike vorm:* majja, kooli, tuppa | **-st** seestütlev · majast, Tallinnast',
    '**Väliskohakäänded** · *на, у, около* | **-l** alalütlev · laual, turul | **-le** alaleütlev · lauale, turule | **-lt** alaltütlev · laualt, turult',
  ]),
  box(`${P}-t1-moodustamine`, 'Kuidas moodustada:', [
    'lõpp lisatakse **omastava** (kelle? mille?) tüvele: maja → maja**s**; pood → poe → poe**s**, poe**sse**, poe**st**; laud → laua → laua**l**; tuba → toa → toa**s** (aga kuhu? **tuppa**).',
    '*Окончание присоединяется к основе родительного падежа — поэтому чередование: pood → poes, tuba → toas.*',
  ]),
  box(`${P}-t1-millal`, 'Millal -s, millal -l?', [
    '• **-s / -sse / -st**: hoone ja ruum (kool, pood, maja, tuba, kino, haigla), linn ja riik (Tallinnas, Eestis, Saksamaa**l**! — vt erandid), suletud ruum (kott, kapp, auto).',
    '• **-l / -le / -lt**: pind (laud, sein, põrand, diivan), avatud koht (turg, väljak, õu, tänav, rand, peatus), üritus (koosolek, kontsert, loeng, pidu), tegevus (töö**l**, puhkuse**l**), saar (Saaremaal, Hiiumaal).',
    '• **Erandid / püsiväljendid:** maa**l** (на даче/в деревне), Saksamaa**l**, Venemaa**l**, Inglismaa**l**, Soome**s**, Rootsi**s**; õue — õues — õuest; kodus — koju — kodust.',
  ]),
  box(`${P}-t1-vead`, 'Tüüpilised vead vene keele kõnelejatel (интерференция)', [
    '∗Ma lähen *poes* → Ma lähen **poodi** (kuhu?). *По-русски «в магазин» и «в магазине» — один предлог, отсюда путаница -s/-sse.*',
    '∗Ma olen *tööle* → **tööl** (kus?). · ∗Ma tulin *koolis* → **koolist** (kust?).',
    '∗Ma elan *Saksamaas* → **Saksamaal** (püsiväljend).',
    '∗kontserdis → **kontserdil** (üritus = -l). · ∗Ta helistas *Tartus* (= откуда звонил) → **Tartust**.',
  ]),
  box(`${P}-t1-opetamine`, 'Kuidas õpetada (10 min)', [
    '1. Kolm küsimust tahvlil noolega: ● KUS · → KUHU · ← KUST. Iga uue sõna juures õpilane näitab käega suunda.',
    '2. Paarismäng „Kus on kass?”: üks peidab mänguasja (laual / kapis / koti sees), teine küsib ja vastab kolme vormiga.',
    '3. Oma päev: „Hommikul lähen **tööle**, olen **tööl** 8 tundi, tulen **töölt** kell 6.”',
  ]),
  newPage(heading(`${P}-t2`, 'ma või da?', '*В эстонском два инфинитива. Словарная форма — ma-infinitiv (lugema). Выбор между ma и da определяет **управляющее слово**, а не смысл — поэтому их учат парами «глагол + форма».*')),
  box(`${P}-t2-ma`, 'ma-tegevusnimi (lugema, minema)', [
    '**Liikumine / eesmärk:** minema, tulema, sõitma, jooksma + **ma**: Lähen **sööma**. Tule **aitama**!',
    '**Algus, kestus:** hakkama, jääma: Hakkan **õppima**. Jäi **magama**.',
    '**Õppimine, õpetamine:** õppima, õpetama: Õpin **ujuma**.',
    '**Kohustus:** pidama (= должен): Ma pean **minema**.',
    '**Sundimine (keda?):** sundima, panema, käskima *kedagi*: Arst käskis mind **puhkama**. *Но: käskis mul puhata (kellel? + da).*',
    '**Valmisolek:** valmis, nõus: Olen valmis **aitama**.',
  ], 'half'),
  box(`${P}-t2-da`, 'da-tegevusnimi (lugeda, minna)', [
    '**Soov, oskus, võimalus:** tahtma, soovima, oskama, võima, saama (мочь), suutma, julgema: Tahan **lugeda**. Oskan **ujuda**.',
    '**Meeldimine:** meeldima, armastama, eelistama: Mulle meeldib **süüa**.',
    '**Unustamine, proovimine:** unustama, proovima, otsustama, lubama: Unustasin **helistada**.',
    '**Umbisikulised väljendid:** on vaja, on raske, on lihtne, on aeg, on hea: On aeg **minna**. Eesti keeles on raske **rääkida**.',
    '**Alusena:** **Suitsetada** on keelatud.',
  ], 'half'),
  readTable(`${P}-t2-tabel`, 'Kuidas moodustada da-vormi?', 'Tüüp, ma, da, Märkus', [
    'Lihtne: -ma → -da | elama, lugema, õppima, kirjutama | elada, lugeda, õppida, kirjutada | enamik verbe',
    '-ma → -ta (sageli pärast s, h, k, p, t ja paljudel 2-silbilistel) | puhkama, aitama, maksma, tõusma | puhata, aidata, maksta, tõusta | tüve muutus: puhka → puha',
    'Pikk täishäälik tüves (söö-, joo-, loo-, saa-) | sööma, jooma, looma, saama | süüa, juua, luua, saada | pähe õppida',
    'Ebareeglipärased | minema, tegema, nägema, olema | minna, teha, näha, olla | pähe õppida!',
    'Tüves l, n, r: kaashäälik kahekordistub | tulema, panema, surema | tulla, panna, surra | kontrolli sõnastikust (ÕS)',
  ]),
  box(`${P}-t2-vead`, 'Tüüpilised vead:', [
    '∗Ma tahan *minema* → **minna** (tahtma + da). · ∗Ma lähen *süüa* → **sööma** (minema + ma). · ∗Mulle meeldib *lugema* → **lugeda**. · ∗Ma pean *minna* → **minema** (pidama + ma).',
    '*Русский «я хочу пойти / я иду есть» — одна форма инфинитива, поэтому ученики переносят одну и ту же.*',
  ]),
  box(`${P}-t2-vote`, 'Õpetamise võte:', [
    'kaks värvi kaarti — sinine „ma” (liikumine, hakkama, pidama, õppima) ja must „da” (tahtma, oskama, meeldima, on vaja). Õpilane tõmbab verbi ja ütleb lause. Allikas: Eesti keele käsiraamat (EKI, eki.ee/books/ekkr), ÕS.',
  ]),
];

export const KONTROLLTOO_KOHAKAANDED = {
  id: 'srt-kontrolltoo-kohakaanded-ma-da',
  title: 'Kontrolltöö · A2–B1 · kus/kuhu/kust ja ma/da',
  level: 'A2–B1',
  added: '2026-12-20',
  lessonTypeLabel: 'Kontrolltöö',
  minutes: 45,
  description: [
    'Kontrolltöö A2–B1: kohakäänded (kus? kuhu? kust?) ja ma-/da-tegevusnimi, 50 punkti.',
    'Leht 1 „Kontrolltöö” — õpilasele (6 ülesannet, punktid ja hindamisskaala lehel; vastused õpetaja võtmes).',
    'Leht 2 „Õpetajale · teooria” — kohakäänded ja ma/da: tabelid, tüüpilised vead vene keele kõnelejatel, kuidas õpetada.',
  ].join('\n'),
  goal: 'Õpilane kasutab kohakäändeid (kus? kuhu? kust?) ning ma- ja da-tegevusnime.',
  goals: {
    g_kohakaanded: 'Kasutab kohakäändeid küsimuste kus? kuhu? kust? järgi.',
    g_tegevusnimi: 'Valib ma- või da-tegevusnime juhtiva sõna järgi.',
    g_use: 'Kasutab mõlemat oma lausetes ja tekstis.',
  },
  sheets: {
    discover: {
      label: '1 Kontrolltöö',
      title: 'Kus? Kuhu? Kust? · ma või da?',
      subtitle: 'Kontrolltöö · A2–B1 · kohakäänded ja ma-/da-tegevusnimi',
      blocks: TEST,
      teacherPage: {
        goal: 'Kontrolltöö: kohakäänded ja ma-/da-tegevusnimi, 50 punkti. Teooria: leht „Õpetajale · teooria”.',
        notes: [
          'Hindamine: 45–50 „5” · 38–44 „4” · 28–37 „3” · 20–27 „2” · 0–19 „1”.',
          'Õigekirjaviga õiges käändes (nt „poodi” → „podi”) — −½ p, mitte terve punkt.',
          'Ülesanded 5 ja 6 hindab õpetaja (kriteeriumid õpetaja võtmes).',
        ],
      },
    },
    practice: {
      label: '2 Õpetajale · teooria',
      title: 'Õpetajale · teooria',
      subtitle: 'Kohakäänded ja ma-/da-tegevusnimi',
      blocks: THEORY,
    },
  },
};
