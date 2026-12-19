// Vestlusklubi 10–12 a, moodul 5: Tervis, meedia ja reisid (kids/club11.js composes the five modules; field reference there).

export const MODULE_5 = {
  title: 'Tervis, meedia ja reisid',
  goal: 'Laps räägib spordist ja tervisest, filmidest ja mängudest, reisidest ning esineb vanematele.',
  lessons: [
    // ---------- 9 Keha, sport ja tervis ----------
    {
      title: 'Sport ja tervis', ru: 'Спорт и здоровье',
      can: 'Laps nimetab kehaosi, räägib spordist ja ütleb, mis tal valutab.',
      focus: 'Mul valutab pea / kõht · Mis sul viga on? · Käsud: hüppa! jookse! tõsta käed!',
      words: [
        ['pea', 'голова', 'a2:pea'], ['käsi', 'рука', 'a2:kasi'], ['jalg', 'нога', 'a2:jalg'], ['selg', 'спина', 'a2:selg'],
        ['arst', 'врач', 'a2:arst'], ['palavik', 'температура', 'a2:palavik'], ['apteek', 'аптека', 'a2:apteek'], ['sport', 'спорт', 'a2:sport'],
        ['pall', 'мяч', 'ball'], ['hambahari', 'зубная щётка', 'toothbrush'], ['jooksma', 'бегать'], ['hüppama', 'прыгать'],
      ],
      words2: [
        ['köha', 'кашель'], ['nohu', 'насморк'], ['ravim', 'лекарство'], ['treening', 'тренировка'],
        ['võistlus', 'соревнование'], ['tervislik', 'полезный для здоровья'], ['väsinud', 'усталый'], ['harjutama', 'упражняться, тренироваться'],
      ],
      phrases: [
        ['Mis sul viga on?', 'Mul valutab pea.'],
        ['Kas sul on palavik?', 'Jah, mul on palavik. / Ei ole.'],
        ['Mis spordiala sulle meeldib?', 'Mulle meeldib korvpall.'],
        ['Kui kiiresti sa jooksed?', 'Ma jooksen väga kiiresti!'],
        ['Kuidas sa ennast tunned?', 'Hästi, aitäh! / Halvasti.'],
        ['Mida arst ütleb?', 'Joo palju teed ja puhka.'],
      ],
      frames: ['Mulle meeldib …, sest …', 'Mul on köha, aga mul ei ole …', 'Enne treeningut ma …, pärast treeningut …', 'Minu arvates on tervislik …, sest …'],
      questions: ['Mis spordiala sulle meeldib?', 'Kas sa jooksed kiiresti?', 'Mitu tundi sa öösel magad?', 'Mida sa teed, kui oled haige?', 'Kas sa sööd tervislikult?', 'Kes on sinu lemmiksportlane?', 'Miks on sport tervisele kasulik?', 'Mis spordiala on sinu arvates kõige raskem ja miks?'],
      find: ['oskab 20 sekundit ühel jalal seista', 'jooksis sel nädalal', 'magab öösel üle 9 tunni', 'joob iga päev vett', 'sõidab jalgrattaga', 'mängib korvpalli', 'teeb hommikuti võimlemist', 'oskab hüppenööriga hüpata'],
      roles: ['Arsti juures', 'Laps on haige ja tuleb arsti juurde. Arst ei tea, mis valutab — patsient ei tea, mida teha.', [
        'Sa oled patsient. Sul valutab pea ja natuke kõht. Sul on palavik: 38 kraadi. Sa oled haige eilsest saadik. Ütle seda arstile ainult siis, kui ta küsib. Lõpus korda, mida arst ütles.',
        ['Tere, doktor!', 'Mul valutab …', 'Mul on palavik.', 'Mida ma pean tegema?'],
      ], [
        'Sa oled arst. Küsi: Mis valutab? Kas sul on palavik? Kui kaua sa oled haige olnud? Siis anna nõu: palavik — puhka kaks päeva kodus; pea valutab — maga palju; kõht valutab — joo teed, ära söö komme; mine apteeki.',
        ['Tere! Mis sul viga on?', 'Kas sul on palavik?', 'Puhka kaks päeva kodus.', 'Joo palju teed. Saa terveks!'],
      ]],
      pair: ['Spordilaager', 'Kaks sõpra tahavad minna suvel spordilaagrisse, aga kumbki teab ainult pool infot.', [
        'Sa tead laagri treeninguid: hommikul jooksmine, päeval ujumine, õhtul korvpall. Kaasa tuleb võtta pall. Küsi sõbralt: millal laager on, kui palju see maksab, kas seal on võistlus? Kirjuta vastused.',
        ['Millal laager on?', 'Kui palju see maksab?', 'Kas seal on võistlus?', 'Hommikul on treening: …'],
      ], [
        'Sa tead: laager on juulis, see maksab 150 eurot, reedel on võistlus. Küsi sõbralt: mis treening on hommikul, päeval ja õhtul? Mida peab kaasa võtma? Kirjuta vastused.',
        ['Mis treening on hommikul?', 'Mis treening on õhtul?', 'Mida ma pean kaasa võtma?', 'Laager on juulis.'],
      ]],
      extra: ['Liikumiskaardid', 'Võta kaart, loe käsk ette — kõik teevad! (Õpetaja ütleb …)', [
        ['Hüppa!', ['hüppa viis korda']], ['Jookse!', ['jookse kohapeal']], ['Tõsta käed!', ['käed üles!']], ['Puuduta pead!', ['kahe käega']],
        ['Seisa ühel jalal!', ['loe kümneni']], ['Istu!', ['istu põrandale']],
      ]],
      dialogue: [
        ['A', 'Tere! Mis sul [viga] on?'], ['B', 'Mul valutab [pea].'],
        ['A', 'Kas sul on [palavik]?'], ['B', 'Jah, natuke.'],
        ['A', 'Puhka kodus ja joo palju [teed].'], ['B', 'Aitäh, doktor!'],
      ],
      gaps: ['Mul on [köha], sest ma olin eile kaua õues.', 'Võta seda [ravimit] kolm korda päevas, ütles arst.', 'Pärast pikka treeningut olen ma alati väga [väsinud].', 'Meie meeskond sai eile [võistlusel] esimese koha.', 'Õun on [tervislik] suupiste, sest selles on vitamiine.'],
      bank: ['köha', 'ravimit', 'väsinud', 'võistlusel', 'tervislik', 'nohu'],
      order: ['Mis sul viga on?', 'Kas sul on palavik?', 'Ma ei lähe trenni, sest mul on köha.'],
      // the order of the cards on sheet 3 that fills its pages (measured in the sheet lab)
      cardOrder: ['pair', 'extra', 'more', 'questions', 'hard', 'words', 'roles'],
      cross: [['голова', 'pea'], ['нога', 'jalg'], ['врач', 'arst'], ['кашель', 'köha'], ['лекарство', 'ravim'], ['соревнование', 'võistlus']],
      snack: ['Mis on tervislik suupiste?', 'Õun on tervislik!'],
      plan: ['Minu lemmikspordiala on …', 'Ma käin … trennis / mängin …', 'Hommikul ma …', 'Ma magan … tundi.', 'Kui ma olen haige, siis ma …', 'Tervislik on …'],
      talk: 'Räägi umbes üks minut spordist ja tervisest: mis spordiala sulle meeldib, mida sa teed, et olla terve.',
      game1: '«Õpetaja ütleb» (как «Саймон говорит»): все стоят. Учитель говорит «Õpetaja ütleb: puuduta pead!» — дети делают; команду без слов «Õpetaja ütleb» выполнять нельзя, кто ошибся — садится и дальше подаёт команды вместе с учителем. Через 5 минут ведущими становятся дети: по очереди тянут карточку движений (лист 3) и командуют («Õpetaja ütleb: hüppa viis korda!»). В конце: учитель жестом показывает слово (кашляет, чихает, зевает от усталости), дети хором: «Köha! Nohu! Väsinud!»',
      game2: '«У врача»: пары по ролевым карточкам «Arsti juures», 2–3 пары по очереди перед классом; «пациент» рассказывает о болезни только на вопросы врача и в конце повторяет совет («Ma pean puhkama ja teed jooma»). Потом пары меняются ролями, и новый пациент придумывает болезнь сам: показывает жестом, где болит, класс угадывает: «Sul valutab selg!»',
      home: 'Сделайте вместе утреннюю зарядку по-эстонски: ребёнок подаёт команды («Hüppa! Tõsta käed!»), вы выполняете.',
      self: ['Ma nimetan kehaosi.', 'Ma ütlen: Mul valutab …', 'Ma räägin oma lemmikspordist.'],
    },
    // ---------- 10 Filmid, mängud, internet ----------
    {
      title: 'Filmid, mängud ja telefon', ru: 'Фильмы, игры и телефон',
      can: 'Laps räägib filmidest, mängudest ja telefonist, ütleb oma arvamuse ja räägib, mida ta eile vaatas või mängis.',
      focus: 'Minu arvates on see huvitav / igav / naljakas · Eile ma vaatasin / mängisin',
      words: [
        ['kino', 'кино', 'a2:kino'], ['mäng', 'игра', 'a2:mang'], ['muusika', 'музыка', 'a2:muusika'], ['kontsert', 'концерт', 'a2:kontsert'],
        ['raamat', 'книга', 'book'], ['telefon', 'телефон', 'a2:telefoninumber'], ['film', 'фильм', 'film'],
        ['multifilm', 'мультфильм'], ['arvutimäng', 'компьютерная игра'], ['huvitav', 'интересный'], ['igav', 'скучный'], ['naljakas', 'смешной'],
      ],
      words2: [
        ['hirmus', 'страшный'], ['seiklusfilm', 'приключенческий фильм'], ['näitleja', 'актёр'], ['ekraan', 'экран'],
        ['tase', 'уровень (в игре)'], ['võitma', 'выигрывать'], ['kaotama', 'проигрывать'], ['soovitama', 'советовать, рекомендовать'],
      ],
      phrases: [
        ['Mis on sinu lemmikfilm?', 'Minu lemmikfilm on „…”.'],
        ['Mida sa eile vaatasid?', 'Eile ma vaatasin multifilmi.'],
        ['Mis mänge sa mängid?', 'Ma mängin arvutimänge ja lauamänge.'],
        ['Milline see film on?', 'Minu arvates on see väga naljakas.'],
        ['Kui kaua sa päevas telefonis oled?', 'Umbes üks tund.'],
        ['Kas sa tuled minuga kinno?', 'Jah! Mis kell?'],
      ],
      frames: ['Minu arvates on … hirmus / huvitav, sest …', 'Ma soovitan sulle …, sest …', 'Mõnikord ma võidan, aga mõnikord …', 'Kõigepealt ma …, siis ma …'],
      questions: ['Mis on sinu lemmikfilm?', 'Mis mänge sa mängid?', 'Kui kaua sa päevas telefonis oled?', 'Mida sa eile vaatasid?', 'Kes on sinu lemmiklaulja?', 'Mis on parem: raamat või film?', 'Miks sulle meeldib sinu lemmikmäng?', 'Kas lapsed peaksid telefonis vähem olema? Miks?'],
      find: ['vaatas eile filmi', 'mängib arvutimänge iga päev', 'käis sel kuul kinos', 'kuulab muusikat iga päev', 'loeb koomikseid', 'oskab videot teha', 'mängib lauamänge perega', 'ei mängi arvutimänge'],
      roles: ['Raamatukogus: vali film', 'Laps otsib raamatukogust filmi, mida vaadata õhtul väikese õega. Ainult raamatukoguhoidja teab, mis filmid on.', [
        'Sa oled laps. Sinu õde on 7-aastane. Talle meeldivad loomad ja naljakad filmid. Hirmsad filmid talle ei meeldi. Film võib olla kuni üks tund pikk. Küsi filmide kohta ja vali üks.',
        ['Tere! Ma otsin filmi oma õele.', 'Millest see film räägib?', 'Kas see on naljakas või hirmus?', 'Kui pikk see film on?', 'Ma võtan selle, aitäh!'],
      ], [
        'Sa oled raamatukoguhoidja. Sul on neli filmi: „Kass ja koer” (multifilm, naljakas, 50 min); „Öö metsas” (hirmus film, 90 min); „Kosmosereis” (seiklusfilm, 2 tundi); „Väike hobune” (multifilm, ilus, 40 min, natuke kurb). Küsi, kellele film on ja mis talle meeldib.',
        ['Tere! Kellele sa filmi otsid?', 'Mis talle meeldib?', 'See film on naljakas, seal on kass ja koer.', 'See film on hirmus, see ei sobi väikesele lapsele.', 'Head vaatamist!'],
      ]],
      pair: ['Kinokava', 'Kaks sõpra tahavad laupäeval kinno minna, aga kumbki teab ainult pool kinokavast.', [
        'Sa tead kahte filmi: „Kosmosereis” (seiklusfilm, kell 14, pilet 6 eurot) ja „Öö lossis” (hirmus film, kell 18, pilet 8 eurot). Küsi sõbralt: mis filmid tal on, mis kell need algavad, kui palju pilet maksab?',
        ['Mis filmid sul on?', 'Mis kell see film algab?', 'Kui palju pilet maksab?', 'Ma soovitan …, sest …'],
      ], [
        'Sa tead kahte filmi: „Kass detektiiv” (naljakas multifilm, kell 12, pilet 5 eurot) ja „Jalgpallikuningas” (kell 16, pilet 7 eurot, väga hea näitleja). Küsi sõbralt tema filmide kohta. Lõpus valige koos üks film.',
        ['Mis film see on?', 'Kas see on hirmus?', 'Mis kell see algab?', 'Valime …, sest …'],
      ]],
      extra: ['Arvamuskaardid', 'Võta kaart ja ütle oma arvamus: „Minu arvates on … huvitav, sest …”', [
        ['Multifilm', ['huvitav? igav?', 'naljakas?']], ['Arvutimäng', ['hea? halb?', 'kui kaua mängid?']], ['Raamat', ['huvitav? igav?', 'mis raamat?']],
        ['Lauamäng', ['lõbus? raske?', 'kellega mängid?']], ['Muusika', ['ilus? vali?', 'mis laul?']], ['Video', ['naljakas? kasulik?', 'kus vaatad?']],
      ]],
      dialogue: [
        ['A', 'Mida sa eile [vaatasid]?'], ['B', 'Ma vaatasin uut multifilmi.'],
        ['A', 'Milline see oli?'], ['B', 'Minu [arvates] oli see väga naljakas.'],
        ['A', 'Kas sa [tuled] laupäeval minuga kinno?'], ['B', 'Jah, hea [mõte]!'],
      ],
      gaps: ['Minu arvates oli see film liiga [hirmus] väikestele lastele.', 'Selles filmis mängib minu lemmik [näitleja] peaosa.', 'Eile ma [võitsin] oma venda males kolm korda.', 'Ma [soovitan] sul vaadata seda naljakat multifilmi.', 'Enne magamaminekut ei ole hea kaua [ekraani] vaadata.'],
      bank: ['hirmus', 'näitleja', 'võitsin', 'soovitan', 'ekraani', 'kaotasin'],
      order: ['Mis on sinu lemmikfilm?', 'Millest see film räägib?', 'Minu arvates on see mäng igav, sest see on liiga lihtne.'],
      cross: [['игра', 'mäng'], ['кино', 'kino'], ['фильм', 'film'], ['страшный', 'hirmus'], ['актёр', 'näitleja'], ['уровень', 'tase']],
      snack: ['Kas sa tahad popkorni?', 'Jah, palun! Mulle maitseb popkorn.'],
      plan: ['Minu lemmikfilm / lemmikmäng on …', 'See on … (huvitav, naljakas)', 'Ma vaatan / mängin … (millal?)', 'Eile ma …', 'Ma olen telefonis … päevas.', 'Minu arvates …'],
      talk: 'Räägi umbes üks minut oma lemmikfilmist, -mängust või -raamatust: mis see on, millest see räägib, miks see sulle meeldib.',
      game1: '«Четыре угла» (10 мин): в углах класса листы HUVITAV, IGAV, NALJAKAS, HIRMUS. Учитель называет фильм, мультфильм, игру или книгу, которые знают дети («Leiutajateküla Lotte», «Minecraft», «Harry Potter», male …), — каждый идёт в угол своего мнения и говорит соседу: «Minu arvates on see naljakas.» Учитель спрашивает по одному ребёнку из угла: «Miks?» — ответ с «sest …». После 4–5 раундов названия предлагают дети. Затем цепочка «Eile» (5 мин): в кругу с мячом каждый говорит, что вчера смотрел или во что играл, и своё мнение («Eile ma mängisin malet ja võitsin. See oli huvitav.»), бросает мяч следующему и спрашивает: «Mida sina eile vaatasid?»',
      game2: '«Моё мнение» (5 мин): ребёнок тянет карточку мнений и говорит «Minu arvates on … huvitav / igav, sest …», следующий отвечает «Minu arvates ka» или «Ei, minu arvates …». Потом ролевая игра «В библиотеке» (10 мин): 2–3 пары по очереди; ребёнок выбирает фильм для сестры, остальные слушают и в конце говорят, какой фильм он выбрал и почему.',
      home: 'Посмотрите вместе короткий мультфильм на эстонском (ERR Lasteekraan) и попросите ребёнка рассказать по-эстонски, что было и понравилось ли.',
      self: ['Ma räägin oma lemmikfilmist või mängust.', 'Ma ütlen oma arvamuse: Minu arvates …', 'Ma räägin, mida ma eile tegin: vaatasin, mängisin.'],
    },
    // ---------- 11 Reisimine ja Eesti ----------
    {
      title: 'Reisime Eestis', ru: 'Путешествуем по Эстонии',
      can: 'Laps räägib, kus ta on käinud ja kuhu ta tahab sõita, ostab pileti ja küsib, mis kell rong või buss läheb.',
      focus: 'Kus? Tartus, Pärnus · Kuhu? Tartusse, Pärnusse · Ma käisin … · Üks pilet …, palun!',
      words: [
        ['rong', 'поезд', 'train'], ['auto', 'машина', 'car'], ['pilet', 'билет', 'a2:pilet'], ['jaam', 'вокзал, станция', 'a2:jaam'],
        ['kaart', 'карта', 'a2:kaart'], ['mets', 'лес', 'tree'], ['päike', 'солнце', 'sun'], ['puhkama', 'отдыхать', 'a2:puhkama'],
        ['kohver', 'чемодан'], ['meri', 'море'], ['saar', 'остров'], ['vaheaeg', 'каникулы'],
      ],
      words2: [
        ['praam', 'паром'], ['sõiduplaan', 'расписание'], ['vaatamisväärsus', 'достопримечательность'], ['rand', 'пляж'],
        ['ööbima', 'ночевать'], ['pakkima', 'собирать вещи, паковать'], ['hilinema', 'опаздывать'], ['tasuta', 'бесплатный'],
      ],
      phrases: [
        ['Kus sa suvel käisid?', 'Ma käisin Pärnus mere ääres.'],
        ['Kuhu sa tahaksid sõita?', 'Ma tahaksin sõita Saaremaale.'],
        ['Millega sa sõitsid?', 'Me sõitsime rongiga.'],
        ['Üks pilet Tartusse, palun!', 'Palun! See maksab 10 eurot.'],
        ['Mis kell rong läheb?', 'Rong läheb kell kümme.'],
        ['Mida sa võtad kaasa?', 'Ma võtan kaasa kohvri ja telefoni.'],
      ],
      frames: ['Ma tahaksin sõita …, sest seal on …', 'Kõigepealt me sõitsime …, siis …', 'Me ööbisime … ja hommikul läksime …', 'Eesti kõige ilusam vaatamisväärsus on …, sest …'],
      questions: ['Kus sa suvel käisid?', 'Mis on Eesti kõige ilusam koht?', 'Kas sa oled saarel käinud?', 'Millega sulle meeldib sõita?', 'Kuhu sa tahaksid sõita?', 'Mida sa võtad reisile kaasa?', 'Kas sulle meeldib rohkem sõita rongiga või autoga? Miks?', 'Mis Eesti linna sa soovitaksid külalisele ja miks?'],
      find: ['on käinud Tartus', 'ujus suvel meres', 'on sõitnud lennukiga', 'on käinud Saaremaal', 'käis suvel maal', 'on käinud teises riigis', 'sõitis sel aastal rongiga', 'oskab nimetada viit Eesti linna'],
      roles: ['Jaamas', 'Reisija on jaamas ja tahab sõita Tartusse. Ainult kassapidaja teab rongiaegu ja hindu.', [
        'Sa oled reisija. Sul on 12 eurot. Sa tahad olla Tartus enne kella 13, sest kell 13 ootab sind sõber AHHAA keskuse ees. Osta pilet. Küsi, mis kell rong läheb, kui palju pilet maksab ja millal rong Tartus on.',
        ['Tere! Üks pilet Tartusse, palun.', 'Mis kell rong läheb?', 'Kui palju see maksab?', 'Millal rong Tartus on?'],
      ], [
        'Sa töötad jaamas kassas. Rongid Tartusse: kell 10.15 (Tartus 12.20, pilet 10 eurot) ja kell 12.30 (Tartus 14.35, pilet 8 eurot). Küsi, kuhu reisija sõidab ja mis kell ta tahab sõita.',
        ['Tere! Kuhu te sõidate?', 'Rong läheb kell …', 'Pilet maksab … eurot.', 'Head reisi!'],
      ]],
      pair: ['Reis Saaremaale', 'Kaks sõpra planeerivad nädalavahetuse reisi Saaremaale, aga kumbki teab ainult pool infot.', [
        'Sa tead praami: see läheb Virtsust kell 9, 11 ja 13, lapse pilet maksab 3 eurot. Küsi sõbralt: kus me ööbime, mis vaatamisväärsused seal on, kas rand on kaugel? Kirjuta vastused.',
        ['Kus me ööbime?', 'Mida seal vaadata saab?', 'Kas rand on kaugel?', 'Praam läheb kell …'],
      ], [
        'Sa tead: te ööbite Kuressaares hotellis, hommikusöök on tasuta, rand on hotelli lähedal, vaatamisväärsus on Kuressaare linnus. Küsi sõbralt: kust ja mis kell praam läheb, kui palju pilet maksab?',
        ['Kust praam läheb?', 'Mis kell praam läheb?', 'Kui palju pilet maksab?', 'Me ööbime …'],
      ]],
      extra: ['Eesti kohad', 'Võta kaart ja räägi: „Ma tahaksin sõita …, sest seal on …”', [
        ['Tallinn', ['pealinn', 'vanalinn', 'meri']], ['Tartu', ['ülikool', 'AHHAA teaduskeskus', 'Emajõgi']], ['Pärnu', ['suvepealinn', 'rand', 'meri']],
        ['Saaremaa', ['suurim saar', 'Kuressaare linnus', 'tuuleveskid']], ['Narva', ['Narva linnus', 'jõgi', 'piir']], ['Otepää', ['talvepealinn', 'suusatamine', 'mäed']],
      ]],
      dialogue: [
        ['A', 'Kus sa [suvel] käisid?'], ['B', 'Ma käisin Saaremaal.'],
        ['A', 'Millega te [sõitsite]?'], ['B', 'Autoga ja siis praamiga.'],
        ['A', 'Kuhu sa [tahaksid] veel sõita?'], ['B', 'Ma tahaksin sõita Tartusse, AHHAA keskusesse.'],
      ],
      gaps: ['Suvel me sõitsime autoga ja siis [praamiga] Saaremaale.', 'Vaata [sõiduplaanist], mis kell viimane buss Tartusse läheb.', 'Me peame kiirustama, muidu me [hilineme] rongile.', 'Pärnus me mängisime terve päeva liivases [rannas].', 'Me [ööbisime] kaks ööd vanaema juures maal.'],
      bank: ['praamiga', 'sõiduplaanist', 'hilineme', 'rannas', 'ööbisime', 'pakkisin'],
      order: ['Kuhu sa tahaksid sõita?', 'Mis kell rong läheb?', 'Ma ei saa tulla, sest rong hilineb.'],
      cross: [['поезд', 'rong'], ['билет', 'pilet'], ['море', 'meri'], ['паром', 'praam'], ['пляж', 'rand'], ['расписание', 'sõiduplaan']],
      snack: ['Mida sa reisile kaasa võtad?', 'Võileiva ja õuna!'],
      plan: ['Suvel ma käisin …', 'Me sõitsime … (millega?)', 'Seal oli …', 'Mulle meeldis …', 'Järgmisel suvel ma tahaksin sõita …', 'Ma võtan kaasa …'],
      talk: 'Räägi umbes üks minut oma reisist: kus sa käisid, millega te sõitsite, mida te tegite, mis sulle meeldis. Või räägi, kuhu sa tahaksid sõita.',
      game1: '«Путешествие по Эстонии» — настольная игра: учитель заранее рисует на листе А3 контур Эстонии и маршрут из 20–25 клеток Tallinn → Narva → Otepää → Tartu → Pärnu → Saaremaa → Tallinn, города — большие клетки; фишки и кубик. Команды по 2–3 ребёнка бросают кубик и двигаются; дойдя до города или проходя через него, ребёнок говорит две фразы: «Ma sõidan Tartusse rongiga. Nüüd ma olen Tartus.» (куда? → -sse, где? → -s; но Otepääle — Otepääl, Saaremaale — Saaremaal). В Пярну и на Сааремаа ребёнок добавляет фразу с новым словом (rand, praam, ööbima). Ошибка — ход назад на одну клетку. Кто первым вернулся в Таллинн — выиграл.',
      game2: '«На вокзале» (8 мин): 2–3 пары по ролевым карточкам «Jaamas» (кассир — пассажир); пассажир в конце говорит классу, какой поезд выбрал и почему. Затем «Реклама города» (7 мин): пары берут карточку места «Eesti kohad» и за минуту «продают» поездку: «Sõitke Pärnusse! Seal on rand ja meri.» Класс голосует, куда поехать.',
      home: 'Посмотрите вместе карту Эстонии; ребёнок показывает 5 городов и рассказывает по-эстонски, где он был и куда хочет поехать.',
      self: ['Ma räägin, kus ma käisin.', 'Ma ostan pileti: Üks pilet …, palun!', 'Ma ütlen, kuhu ma tahaksin sõita.'],
    },
    // ---------- 12 Klubi pidu ----------
    {
      title: 'Klubi pidu ja viktoriin', ru: 'Праздник клуба: викторина и выступление',
      can: 'Laps esitleb ennast ja oma teemat vanematele, vastab küsimustele ja mängib viktoriini kõigil klubi teemadel.',
      focus: 'Klubis ma õppisin … · Mulle meeldis kõige rohkem … · Kordame kõiki teemasid',
      words: [
        ['ema', 'мама', 'mother'], ['sõber', 'друг', 'a2:sober'], ['koer', 'собака', 'dog'], ['jope', 'куртка', 'jacket'],
        ['lumememm', 'снеговик', 'snowman'], ['kingitus', 'подарок', 'gift'], ['kell', 'часы', 'clock'], ['hobi', 'хобби', 'a2:hobi'],
        ['leib', 'хлеб', 'bread'], ['apteek', 'аптека', 'a2:apteek'], ['kino', 'кино', 'a2:kino'], ['rong', 'поезд', 'train'],
      ],
      words2: [
        ['esinema', 'выступать'], ['pealtvaataja', 'зритель'], ['tunnistus', 'грамота'], ['võistkond', 'команда'],
        ['õnnitlema', 'поздравлять'], ['tänama', 'благодарить'], ['uhke', 'гордый'], ['närviline', 'нервный, волнуется'],
      ],
      phrases: [
        ['Mida sa klubis õppisid?', 'Ma õppisin eesti keeles rääkima!'],
        ['Mis sulle kõige rohkem meeldis?', 'Mulle meeldisid mängud!'],
        ['Mis su nimi on ja kui vana sa oled?', 'Minu nimi on … Ma olen … aastat vana.'],
        ['Mida sa vabal ajal teed?', 'Mulle meeldib …'],
        ['Mis sulle maitseb?', 'Mulle maitseb …'],
        ['Kas teil on küsimusi?', 'Jah, mul on üks küsimus.'],
      ],
      frames: ['Klubis ma õppisin …, aga ma tahan veel õppida …', 'Mulle meeldis kõige rohkem …, sest …', 'Enne esinemist olin ma närviline, aga …', 'Ma tänan …, sest …'],
      questions: ['Kas sul on vend või õde?', 'Millal on sinu sünnipäev?', 'Mis ilm täna on?', 'Mis kell sa hommikul ärkad?', 'Mida sa vabal ajal teed?', 'Mis sulle kohvikus maitseb?', 'Mis teema oli klubis kõige huvitavam ja miks?', 'Miks on hea eesti keelt rääkida?'],
      find: ['on sündinud talvel', 'on pere kõige noorem laps', 'ärkab enne kella seitset', 'oskab nimetada kümme toitu', 'oskab teed juhatada', 'käis sel aastal kinos', 'oskab ühe minuti endast rääkida', 'tahab järgmisel aastal klubis jätkata'],
      roles: ['Klubi näitus: giid ja külaline', 'Klassis on näitus: plakatid „See olen mina”, talvepeo kutse ja menüü, klubi ajaleht ja linna kaart. Giid teab, mis need on, külaline ei tea.', [
        'Sa oled giid. Näita külalisele kahte asja näitusel. Ütle, mis see on, millal te selle tegite ja mis seal on. Küsi lõpus: „Mis teile kõige rohkem meeldib?”',
        ['Tere tulemast! See on meie …', 'Me tegime selle sügisel / talvel.', 'Siin on …', 'Mis teile kõige rohkem meeldib?'],
      ], [
        'Sa oled külaline (ema, isa või vanaema). Sa ei tea midagi klubist. Küsi giidilt kolm küsimust ja ütle lõpus, mis sulle meeldis.',
        ['Mis see on?', 'Kes selle tegi?', 'Mida te klubis tegite?', 'Mulle meeldib see plakat!'],
      ]],
      pair: ['Peo korraldajad', 'Kaks last korraldavad klubi pidu, aga kumbki teab ainult pool peo plaanist.', [
        'Sa tead peo kava: kõigepealt mälumäng, siis esinemised, lõpus tunnistused ja foto. Küsi sõbralt: mitu pealtvaatajat tuleb, mis on laual, kes esineb esimesena? Kirjuta vastused.',
        ['Mitu pealtvaatajat tuleb?', 'Mis on laual?', 'Kes esineb esimesena?', 'Kõigepealt on …'],
      ], [
        'Sa tead: peole tuleb 15 pealtvaatajat, laual on kook, õunad ja tee, esimesena esineb Sofia. Küsi sõbralt: mis on kõigepealt, mis on siis, mis on lõpus? Kirjuta vastused.',
        ['Mis on kõigepealt?', 'Mis siis tuleb?', 'Mis on lõpus?', 'Laual on …'],
      ]],
      extra: ['Klubi mälumäng', 'Võistkonnad valivad kordamööda teema. Õige vastus = 1 punkt!', [
        ['Pere', ['Mis on „бабушка” eesti keeles?', '(vanaema)']], ['Kool', ['Nimeta kolm asja seljakotis.', '(vihik, pliiats, raamat …)']],
        ['Toit', ['Kuidas tellida kohvikus teed?', '(Üks tee, palun!)']], ['Talv', ['Mida sa ütled 24. detsembril?', '(Häid jõule!)']],
        ['Ilm', ['Mida sa võtad kaasa, kui sajab vihma?', '(vihmavarju)']], ['Linn', ['Kuidas küsida teed?', '(Vabandust, kus on …?)']],
        ['Tervis', ['Mida sa ütled arstile?', '(Mul valutab …)']], ['Reis', ['Nimeta kolm Eesti linna.', '(Tallinn, Tartu, Pärnu …)']],
        ['Kell', ['Ütle eesti keeles: kell 7.30.', '(Kell on pool kaheksa.)']],
      ]],
      dialogue: [
        ['A', 'Tere! Mis su [nimi] on?'], ['B', 'Minu nimi on Sofia.'],
        ['A', 'Mida sa klubis [õppisid]?'], ['B', 'Ma õppisin rääkima oma perest ja hobidest.'],
        ['A', 'Mis sulle kõige rohkem [meeldis]?'], ['B', 'Mulle meeldisid mängud ja kohvik!'],
      ],
      gaps: ['Täna me [esineme] oma vanematele eesti keeles.', 'Meie [võistkond] sai mälumängus kõige rohkem punkte.', 'Iga laps saab peo lõpus ilusa [tunnistuse].', 'Ema on minu üle väga [uhke].', 'Me [täname] kõiki pealtvaatajaid, et nad tulid peole.'],
      bank: ['esineme', 'võistkond', 'tunnistuse', 'uhke', 'täname', 'närviline'],
      order: ['Tere tulemast meie klubisse!', 'Ma olen uhke, sest ma räägin eesti keelt.', 'Aitäh, et kuulasite!'],
      cross: [['друг', 'sõber'], ['собака', 'koer'], ['поезд', 'rong'], ['команда', 'võistkond'], ['грамота', 'tunnistus'], ['выступать', 'esinema']],
      snack: ['Paku vanematele: „Palun, võtke!”', 'Kas te soovite teed või kohvi?'],
      plan: ['Tere! Minu nimi on …', 'Ma olen … aastat vana ja käin … klassis.', 'Mulle meeldib …', 'Minu teema on … (pere, hobi, reis …)', 'Klubis ma õppisin …', 'Aitäh, et kuulasite!'],
      talk: 'Esine vanematele umbes ühe minuti: tutvusta ennast ja räägi oma lemmikteemast klubis. Vasta ühele küsimusele.',
      game1: '«Mälumäng» по всему курсу (ещё без родителей): 9 карточек «Klubi mälumäng» (лист 3) лежат на столе темой вверх, сеткой 3×3. Две команды по очереди выбирают тему («Me valime: Talv!»), вопрос вслух читает ребёнок другой команды. Правильный ответ полным предложением — 1 очко, +1 очко, если ответивший добавит предложение о себе со словом из нового списка («Ma olen natuke närviline»). Счёт на доске. Последние 3 минуты — каждый один раз шёпотом репетирует с соседом начало своей минуты для родителей.',
      game2: 'Карточки «Klubi mälumäng» уже сыграны в 1-й части, здесь — выставка. Родители пришли к перекусу и остаются на 2-ю часть: в «Leia keegi, kes …» и с карточками вопросов дети спрашивают и родителей. «Klubi näitus»: заранее разложить на столах проекты модулей 1–4 — плакаты «See olen mina», приглашение и меню зимнего праздника, газету клуба, карту города. Каждый ребёнок — гид (карточка A): ведёт своего родителя к двум проектам и рассказывает («See on meie ajaleht. Me tegime selle talvel.»); родитель — гость, задаёт вопросы с карточки B (если родитель не говорит по-эстонски, ребёнок читает вопрос сам и отвечает). Ребёнок, к которому никто не пришёл, ведёт учителя или другого гостя. Грамоты (лист 2, «TUNNISTUS») и общее фото — после «Минуты рассказа».',
      home: 'Похвалите ребёнка и повесьте грамоту. Спросите по-эстонски: «Mida sa klubis õppisid? Mis sulle kõige rohkem meeldis?»',
      self: ['Ma räägin ühe minuti endast.', 'Ma küsin ja vastan kõigil klubi teemadel.', 'Ma esinen vanematele.'],
      celebration: true,
    },
  ],
};
