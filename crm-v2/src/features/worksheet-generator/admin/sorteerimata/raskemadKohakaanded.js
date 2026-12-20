// Raskemad ülesanded B1: kohakäänded ja ma-/da-tegevusnimi, tase 2 (owner 2026-12-20, the harder sequel of the A2–B1 test).
// Paper source: printimiseks/kontrolltoo-kohakaanded-ma-da/raskemad.html (owner's machine, outside the repo) — pages 1–2
// the learner's sheet, page 3 the answers (the tasks' own answer fields, model translations and scoring in the teacher's
// key). Texts as on paper.
import { B } from '../course/blocks.js';
import { note } from './build.js';

const P = 'srt-rk';

const SHEET = [
  B.text(`${P}-nimi`, '', 'Nimi: ______________________   Kuupäev: ______________'),
  note(B.formtext(`${P}-1`, 'Tekst: pane sõnad õigesse vormi.', 'Mõtle: kas on **koht** (kus?), **suund** (kuhu?) või **lähtekoht** (kust?). Ja kas tegusõna järel tuleb **ma** või **da**?', '',
    'Eelmisel reedel otsustasin pärast tööd [minna] (minema) kinno. Kõigepealt läksin [kaubamajja|kaubamajasse] (kaubamaja), sest tahtsin [osta] (ostma) sõbrale kingituse. [Kaubamajast] (kaubamaja) sõitsin bussiga [kesklinna] (kesklinn). Bussis oli nii palju rahvast, et pidin terve tee [seisma] (seisma). [Kino] (kino) ees ootas mind sõber Mari. Ta oli just tulnud [trennist] (trenn) ja tal oli kõht tühi, nii et läksime enne filmi [sööma] (sööma). Söögikohas oli kõik laudadel kinni, aga lõpuks leidsime koha [akna] (aken) all. Pärast filmi oli juba hilja ja ma ei viitsinud enam bussiga [sõita] (sõitma). Kutsusin takso ja jõudsin [koju] (kodu) alles südaöösel.',
    'g_kohakaanded'), '12 p. 2: kaubamajja (kaubamajasse). 6: seisma (pidin = должен был + ma). 10: akna (aken → akna all, postpositsioon).'),
  note(B.errorfix(`${P}-2`, 'Kas lause on õige? Kui ei, paranda.', 'Kui lause on õige, kirjuta see uuesti või „õige”.', [
      ['Ma unustasin poodi piima osta.', 'Ma unustasin poest piima osta.'],
      ['Lapsed jooksid õues tuppa.', 'Lapsed jooksid õuest tuppa.'],
      ['Kas sa oled valmis homme varakult tõusta?', 'Kas sa oled valmis homme varakult tõusma?'],
      ['Ta jäi töölt hiljaks, sest buss oli katki.', 'Ta jäi töölt hiljaks, sest buss oli katki. | õige | ✓'],
      ['Mul on vaja arsti juurde minema.', 'Mul on vaja arsti juurde minna.'],
      ['Me kolisime Tartust Tallinnasse kaks aastat tagasi.', 'Me kolisime Tartust Tallinnasse kaks aastat tagasi. | õige | ✓'],
      ['Võta kapis puhas rätik!', 'Võta kapist puhas rätik!'],
      ['Õpetaja palus meil tekst ette lugeda.', 'Õpetaja palus meil tekst ette lugeda. | õige | ✓'],
    ], 'full', 'g_kohakaanded'), '8 p. 1: osta kust? — poest. 3: valmis + ma. 4, 6 ja 8 on õiged (✓).'),
  B.gaps(`${P}-3`, 'Kolm vormi ühes lauses. Kirjuta lause lõpuni.', 'Näide: (raamatukogu) Ma lähen **raamatukokku**, olen **raamatukogus** kaks tundi ja tulen **raamatukogust** koju.', [
    '(saun) Ma lähen [sauna], olen [saunas] pool tundi ja tulen [saunast] välja.',
    '(koosolek) Ta läks [koosolekule], oli [koosolekul] kaks tundi ja tuli [koosolekult] väsinult.',
    '(Saaremaa) Me sõidame [Saaremaale], oleme [Saaremaal] nädal aega ja tuleme [Saaremaalt] tagasi pühapäeval.',
    '(meri) Laps hüppas [merre|meresse], ujus [meres] ja tuli [merest] välja sinise näoga.',
  ], '', 'full', 'g_kohakaanded'),
  B.gaps(`${P}-4`, 'ma, da või hoopis -mas / -mast / -mata?', '-mas = kus? (olen **poes käimas**) · -mast = kust? (tulen **trenni tegemast**) · -mata = ilma (läks **söömata**)', [
    'Kus sa olid? — Käisin [ujumas] (ujuma).',
    'Ema on praegu köögis süüa [tegemas] (tegema).',
    'Ta tuli just tööd [otsimast] (otsima) ja oli väga väsinud.',
    'Ta lahkus [ütlemata] (ütlema) head aega.',
    'Ma ei jaksa enam [oodata] (ootama) — lähme!',
    'Arst soovitas mul rohkem vett [juua] (jooma).',
    'Kas sa tuled meile külla homme [sööma] (sööma)?',
    'Ära mine välja mütsi [panemata] (panema) pähe!',
  ], '', 'full', 'g_tegevusnimi'),
  note(B.translation(`${P}-5`, 'Tõlgi eesti keelde.', '', [
    'Я пошёл в магазин купить хлеба, но забыл кошелёк дома.',
    'Мы приехали из Нарвы и хотим учиться в Таллинне.',
    'Положи книгу на полку и иди ужинать.',
    'Мне нужно сегодня успеть забрать ребёнка из детского сада.',
    'Он начал работать на заводе, когда ему было восемнадцать.',
  ], 'full', 'g_use'), [
    'Näidisvastused (10 p, 2 p lause):',
    '1. Ma läksin poodi leiba ostma, aga unustasin rahakoti koju.',
    '2. Me tulime Narvast ja tahame Tallinnas õppida.',
    '3. Pane raamat riiulile ja tule õhtust sööma.',
    '4. Mul on täna vaja jõuda laps lasteaiast ära tuua.',
    '5. Ta hakkas tehases töötama, kui ta oli kaheksateist.',
  ]),
  note(B.writing(`${P}-6`, 'Räägi / kirjuta: „Minu kõige toredam reis”.', '6–8 lauset. Kasuta: **kuhu** sõitsid, **kus** elasid, **kust** tulid tagasi; vähemalt **2 ma-vormi** (läksin ujuma…) ja **2 da-vormi** (tahtsin näha…). Bonus: üks -mata (läksin magamata).', [6, 8]), '10 p.'),
];

export const RASKEMAD_KOHAKAANDED = {
  id: 'srt-raskemad-kohakaanded-ma-da',
  title: 'Raskemad ülesanded · B1 · kus/kuhu/kust ja ma/da',
  level: 'B1',
  added: '2026-12-20',
  lessonTypeLabel: 'Harjutused',
  minutes: 60,
  description: [
    'Raskemad ülesanded B1 (tase 2): kohakäänded ja ma-/da-tegevusnimi, ka -mas / -mast / -mata. Kontrolltöö A2–B1 järg.',
    '6 ülesannet: vormid tekstis, vigade parandus, kolm vormi ühes lauses, -mas/-mast/-mata, tõlge vene keelest, jutt „Minu kõige toredam reis”.',
    'Vastused, näidistõlked ja hindamine (kokku 60 p) on õpetaja võtmes.',
  ].join('\n'),
  goal: 'Õpilane kasutab kohakäändeid ja tegevusnime vorme (ma, da, -mas, -mast, -mata) tekstis ja oma lausetes.',
  goals: {
    g_kohakaanded: 'Kasutab kohakäändeid küsimuste kus? kuhu? kust? järgi.',
    g_tegevusnimi: 'Valib ma-, da-, -mas-, -mast- või -mata-vormi.',
    g_use: 'Kasutab vorme tõlkes ja oma jutus.',
  },
  sheets: {
    discover: {
      label: '1 Raskemad ülesanded',
      title: 'Kus, kuhu, kust — ma või da? Tase 2',
      subtitle: 'Raskemad ülesanded · B1 · kohakäänded ja ma-/da-tegevusnimi',
      blocks: SHEET,
      teacherPage: {
        goal: 'Raskemad ülesanded B1: kohakäänded ja tegevusnimi (tase 2), kokku 60 punkti.',
        notes: [
          'Hindamine: 1 — 12 p · 2 — 8 p · 3 — 12 p (1 p iga vorm) · 4 — 8 p · 5 — 10 p (2 p lause) · 6 — 10 p. Kokku 60 p.',
        ],
      },
    },
  },
};
