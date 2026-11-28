// Vestlusklubi 10–12 a, moodul 4: Söök ja linn (kids/club11.js composes the five modules; field reference there).

export const MODULE_4 = {
  title: 'Söök ja linn',
  goal: 'Laps tellib kohvikus, ostab poes, küsib hinda ja teed ning juhatab teed.',
  lessons: [
    // ---------- 13 Toit ja kohvik ----------
    {
      title: 'Toit ja kohvik', ru: 'Еда и кафе',
      can: 'Laps räägib, mis talle maitseb, tellib kohvikus süüa ja küsib hinda.',
      focus: 'Mulle maitseb … / Mulle ei maitse … · Üks …, palun!',
      words: [
        ['õun', 'яблоко', 'apple'], ['banaan', 'банан', 'banana'], ['porgand', 'морковь', 'carrot'], ['leib', 'хлеб', 'bread'],
        ['juust', 'сыр', 'cheese'], ['muna', 'яйцо', 'egg'], ['piim', 'молоко', 'milk'], ['küpsis', 'печенье', 'cookie'],
        ['supp', 'суп', 'a2:supp'], ['kook', 'торт', 'cake'], ['tee', 'чай', 'a2:tee'], ['kala', 'рыба', 'fish'],
      ],
      words2: [
        ['köögivili', 'овощ'], ['puuvili', 'фрукт'], ['magustoit', 'десерт'], ['hommikusöök', 'завтрак'],
        ['jook', 'напиток'], ['maitsev', 'вкусный'], ['tervislik', 'полезный (для здоровья)'], ['tellima', 'заказывать'],
      ],
      frames: ['Mulle maitseb …, sest see on …', 'Mulle maitseb …, aga mulle ei maitse …', 'Hommikusöögiks ma söön …, siis ma joon …', 'Minu arvates on … tervislik, sest …'],
      pair: ['Kaks kohvikut', 'Sina ja sõber valite kohvikut, aga kumbki teab ainult ühe kohviku menüüd.', [
        'Sa tead kohvikut „Päike”: supp 3 €, pannkook 2 €, jäätis 1 €, mahl 2 €, puuviljasalat 2 €. Sõber teab teist kohvikut. Küsi sõbralt kolm küsimust ja kirjuta vastused. Kus on odavam?',
        ['Mis magustoit seal on?', 'Kui palju maksab supp?', 'Kas seal on tervislikku toitu?', 'Mis jooke seal on?'],
      ], [
        'Sa tead kohvikut „Mõmmi”: kalasupp 2 €, pitsa 3 €, magustoiduks kook 2 €, kakao 1,50 €. Puuvilju täna ei ole. Sõber teab teist kohvikut. Küsi sõbralt kolm küsimust ja kirjuta vastused. Kus on maitsvam?',
        ['Kas seal on pannkooke?', 'Kui palju maksab jäätis?', 'Mis jooki seal saab tellida?', 'Kas seal on puuvilju?'],
      ]],
      phrases: [
        ['Mis sulle maitseb?', 'Mulle maitseb pitsa!'],
        ['Mida sa tahad?', 'Ma tahan õuna ja teed.'],
        ['Mida te soovite?', 'Üks kook ja tee, palun!'],
        ['Kui palju see maksab?', 'See maksab kaks eurot.'],
        ['Kas teil on pannkooke?', 'Kahjuks täna ei ole.'],
        ['Mis sulle ei maitse?', 'Kala mulle ei maitse.'],
      ],
      questions: ['Mida sa hommikul sööd?', 'Mis on sinu lemmiktoit?', 'Mis sulle ei maitse?', 'Kas sulle meeldib kala?', 'Mida sa koolis jood?', 'Kas sa oskad süüa teha?', 'Miks on puuviljad tervislikud?', 'Kas kohvikus on parem süüa kui kodus? Miks?'],
      find: ['sööb hommikul putru', 'ei joo piima', 'armastab kala', 'oskab pannkooke teha', 'sööb iga päev õuna', 'joob hommikul teed', 'armastab pitsat', 'ei armasta porgandit'],
      roles: ['Kohvikus', 'Klient tuleb kohvikusse. Ainult müüja teab, mida täna ei ole.', [
        'Sa oled klient. Sul on 5 eurot. Sa tahad pannkooke ja kakaod. Kala sulle ei maitse. Küsi, mis täna on, telli süüa ja juua, küsi hinda ja maksa.',
        ['Tere! Kas teil on …?', 'Mis supp täna on?', 'Üks …, palun.', 'Kui palju see maksab?'],
      ], [
        'Sa oled müüja. Täna ei ole pannkooke ega kakaod. Täna on kalasupp (2 €). Pitsa on täna odav: 2 €. Muud hinnad on menüüs. Tervita, vasta, ütle hind ja „Head isu!”.',
        ['Tere! Mida te soovite?', 'Kahjuks täna ei ole.', 'Kokku on … eurot.', 'Palun! Head isu!'],
      ]],
      extra: ['Kohviku menüü', 'Pane menüü lauale. Klient tellib, müüja arvutab kokku.', [
        ['Söök', ['supp — 2 €', 'pannkook — 1,50 €', 'võileib — 1 €', 'pitsa — 3 €']],
        ['Magus', ['kook — 2 €', 'küpsis — 0,50 €', 'jäätis — 1,50 €', 'õun — 0,50 €']],
        ['Külm jook', ['mahl — 1,50 €', 'piim — 1 €', 'vesi — 0,50 €', 'limonaad — 1,50 €']],
        ['Soe jook', ['tee — 1 €', 'kakao — 1,50 €', 'kuum šokolaad — 2 €', 'kohv — ainult suurtele!']],
      ]],
      dialogue: [
        ['A', 'Tere! Mida te [soovite]?'], ['B', 'Tere! Üks pannkook ja tee, palun.'],
        ['A', 'Kas veel [midagi]?'], ['B', 'Ei, aitäh. Kui palju see kokku [maksab]?'],
        ['A', 'Kaks eurot viiskümmend senti.'], ['B', 'Palun. [Aitäh]!'],
      ],
      gaps: ['Pärast lõunat ma söön alati natuke [magustoitu].', 'Porgand ja kurk on tervislikud [köögiviljad].', 'See šokolaadikook on väga [maitsev], ma tahan veel.', 'Kohvikus ma [tellin] alati pannkooke ja kakaod.', 'Kui palju see kook ja tee kokku [maksab]?'],
      bank: ['magustoitu', 'köögiviljad', 'maitsev', 'tellin', 'maksab'],
      order: ['Mida te soovite?', 'Üks tee ja kook, palun!', 'Mulle maitseb pitsa, sest see on soe.'],
      // the order of the cards on sheet 3 that fills its pages (measured in the sheet lab)
      cardOrder: ['questions', 'pair', 'hard', 'more', 'extra', 'words', 'roles'],
      cross: [['яблоко', 'õun'], ['хлеб', 'leib'], ['сыр', 'juust'], ['десерт', 'magustoit'], ['вкусный', 'maitsev'], ['заказывать', 'tellima']],
      snack: ['Täna on söögipausil kohvik! Telli oma suupiste eesti keeles.', 'Üks …, palun!'],
      plan: ['Hommikul ma söön …', 'Lõunaks ma söön …', 'Õhtul ma söön …', 'Ma joon …', 'Mulle maitseb …', 'Mulle ei maitse …'],
      talk: 'Räägi umbes üks minut oma toidust: mida sa sööd hommikul, lõunal ja õhtul, mis sulle maitseb ja mis mitte.',
      game1: '«Нравится — не нравится» с мячом. Круг 1 (5 мин): учитель поднимает карточку еды (лист 3) и спрашивает «Kas sulle maitseb õun?», бросает мяч; ребёнок отвечает «Jah, mulle maitseb õun» или «Ei, mulle ei maitse õun», берёт следующую карточку, спрашивает другого и бросает мяч. Круг 2 (10 мин) — цепочка памяти с причиной: «Miale maitseb õun, sest see on tervislik; Markile ei maitse kala; mulle maitseb kook, sest see on maitsev» — каждый повторяет сказанное раньше и добавляет своё со «sest»; кто сбился, начинает цепочку заново.',
      game2: '«Кафе»: стол с меню (4 карточки листа 3) — прилавок. Пара читает ролевые карточки «Kohvikus» (покупатель не видит карточку продавца): клиент спрашивает «Kas teil on …?», узнаёт, чего сегодня нет, выбирает другое и укладывается в 5 евро; продавец считает «Kokku on … eurot». Остальные слушают и в конце говорят, что клиент купил («Ta ostis pitsa ja mahla»). 3–4 пары по 3 минуты, потом смена ролей.',
      home: 'За ужином пусть ребёнок «закажет» еду по-эстонски («Üks supp, palun!») и скажет, что ему нравится и что нет («Mulle maitseb …, mulle ei maitse …»).',
      self: ['Ma ütlen, mis mulle maitseb ja mis mitte.', 'Ma tellin kohvikus: Üks …, palun!', 'Ma küsin hinda: Kui palju see maksab?'],
    },
    // ---------- 14 Poes: hinnad ja raha ----------
    {
      title: 'Poes: hinnad ja raha', ru: 'В магазине: цены и деньги',
      can: 'Laps ostab poes või turul, küsib hinda, ütleb, kui palju ta tahab (kilo, karp), ja ütleb hindu eurodes.',
      focus: 'Kui palju maksab …? — … maksab … eurot · Üks kilo …, palun!',
      words: [
        ['hind', 'цена', 'a2:hind'], ['kallis', 'дорогой', 'a2:kallis'], ['odav', 'дешёвый', 'a2:odav'], ['maksma', 'стоить, платить', 'a2:maksma'],
        ['kilo', 'килограмм', 'a2:kilo'], ['turg', 'рынок', 'a2:turg'], ['müüja', 'продавец', 'a2:teenindaja'], ['õun', 'яблоко', 'apple'],
        ['leib', 'хлеб', 'bread'], ['piim', 'молоко', 'milk'], ['juust', 'сыр', 'cheese'], ['raha', 'деньги', 'money'],
      ],
      words2: [
        ['sularaha', 'наличные'], ['pangakaart', 'банковская карта'], ['kassa', 'касса'], ['allahindlus', 'скидка'],
        ['ostukorv', 'корзина для покупок'], ['vahetusraha', 'сдача'], ['säästma', 'копить, экономить'], ['tasuta', 'бесплатно'],
      ],
      frames: ['Kõigepealt ma panen … ostukorvi, siis …', 'Ma maksan …, sest mul ei ole …', 'Ma säästan raha, sest ma tahan osta …', 'Minu arvates on … kallis, aga … on odav.'],
      pair: ['Kaks poodi', 'Teil on sama ostunimekiri, aga kumbki teab ainult ühe poe hindu.', [
        'Sa tead poe „Mari” hindu: leib 1,50 €, piim 1 €, juust 4 €, jäätis 2 € (täna allahindlus: 1 €). Kassas saab maksta ainult sularahaga. Küsi sõbralt kolm küsimust teise poe kohta ja kirjuta vastused.',
        ['Kui palju maksab leib?', 'Kas seal on allahindlus?', 'Kas ma saan maksta pangakaardiga?', 'Kus on juust odavam?'],
      ], [
        'Sa tead poe „Jüri” hindu: leib 1 €, piim 1,20 €, juust 3 €, jäätis 2 €. Kott on tasuta. Kassas saab maksta pangakaardiga. Küsi sõbralt kolm küsimust teise poe kohta ja kirjuta vastused. Kus on odavam?',
        ['Kui palju maksab piim?', 'Kas jäätis on kallis?', 'Kas kott on tasuta?', 'Kas seal saab kaardiga maksta?'],
      ]],
      phrases: [
        ['Kui palju see maksab?', 'See maksab kolm eurot.'],
        ['Üks kilo õunu, palun!', 'Palun! Kaks eurot.'],
        ['Kas see on kallis?', 'Ei, see on odav.'],
        ['Kas teil on piima?', 'Jah, on. / Kahjuks ei ole.'],
        ['Kas ma saan kaardiga maksta?', 'Jah, muidugi.'],
        ['Kokku on viis eurot.', 'Palun, siin on kümme eurot.'],
      ],
      questions: ['Kus sa käid poes?', 'Mida sa poest ostad?', 'Kas sa käid üksi poes?', 'Kui palju maksab leib?', 'Mis on kallis, mis on odav?', 'Kas sa maksad kaardiga või sularahaga?', 'Miks on hea raha säästa?', 'Kas parem on maksta kaardiga või sularahaga? Miks?'],
      find: ['käis eile poes', 'ostab ise leiba', 'kogub raha', 'käib turul', 'maksab kaardiga', 'teab, kui palju piim maksab', 'saab taskuraha', 'tahab osta uue mängu'],
      roles: ['Turul', 'Ostja teab oma nimekirja ja raha, müüja teab hindu. Ära näita oma kaarti!', [
        'Sa oled ostja. Võta ostunimekiri (lisakaart). Küsi iga asja hinda, ütle, kui palju sa tahad, ja maksa. Kui raha ei jätku, küsi: „Mis on odavam?”',
        ['Tere! Kas teil on …?', 'Kui palju maksavad õunad?', 'Üks kilo, palun.', 'Kui palju kokku?'],
      ], [
        'Sa oled müüja. Hinnad: õunad 2 € kilo, banaanid 2,50 € kilo, maasikad 5 € kilo, leib 1,50 €, juust 3 €, karp mune 2 €. Piima täna ei ole! Arvuta kokku ja anna raha tagasi.',
        ['Tere! Mida te soovite?', 'Õunad maksavad kaks eurot kilo.', 'Kahjuks piima ei ole.', 'Kokku on … eurot.'],
      ]],
      extra: ['Ostunimekirjad', 'Ostja võtab ühe nimekirja ja ostab kõik, mis seal on. Raha on all kirjas.', [
        ['Nimekiri 1', ['1 kilo õunu', '1 leib', '1 piim', 'Sul on 5 €']], ['Nimekiri 2', ['2 kilo õunu', '1 juust', 'Sul on 10 €']],
        ['Nimekiri 3', ['1 kilo maasikaid', '1 karp mune', 'Sul on 10 €']], ['Nimekiri 4', ['2 leiba', '1 piim', '1 juust', 'Sul on 10 €']],
        ['Nimekiri 5', ['1 kilo banaane', '1 leib', '1 karp mune', 'Sul on 5 €']], ['Nimekiri 6', ['1 kilo maasikaid', '1 kilo õunu', '1 juust', 'Sul on 10 €']],
      ]],
      dialogue: [
        ['A', 'Tere! Kui palju see [maksab]?'], ['B', 'Leib maksab poolteist eurot.'],
        ['A', 'See on [odav]! Ja juust?'], ['B', 'Juust maksab kolm eurot.'],
        ['A', 'Üks leib ja üks juust, [palun].'], ['B', 'Kokku on neli ja pool eurot.'],
      ],
      gaps: ['Mul ei ole kaarti, ma maksan [sularahaga].', 'Täna on poes suur [allahindlus], kõik on odav.', 'Ma panen piima ja leiva [ostukorvi].', 'Ma maksan [kassas] ja panen ostud kotti.', 'Kui palju maksab üks [kilo] õunu turul?'],
      order: ['Kas see on kallis?', 'Ma ei osta seda, sest see on liiga kallis.', 'Kas teil on piima?'],
      cross: [['цена', 'hind'], ['дорогой', 'kallis'], ['дешёвый', 'odav'], ['наличные', 'sularaha'], ['касса', 'kassa'], ['скидка', 'allahindlus']],
      snack: ['Kui palju maksab meie suupiste poes? Arva ära!'],
      plan: ['Ma käin poes … (kus? kellega?)', 'Ma ostan …', '… maksab … eurot.', 'Kallis on …', 'Odav on …', 'Kümne euroga ma ostaksin …'],
      talk: 'Räägi umbes üks minut poes käimisest: kus sa käid, mida ostad, mis on kallis ja mis odav, mida sa ostaksid kümne euroga.',
      game1: '«Числа-бинго» (7 мин): каждый рисует сетку 3×3 и пишет 9 чисел от 1 до 100; числа называет учитель, потом по очереди дети — по-эстонски; кто закрыл ряд, кричит «Bingo!» и читает свои числа вслух. «Угадай цену» (8 мин): учитель показывает карточку продукта (лист 3) и спрашивает «Kui palju maksab üks kilo õunu?»; каждый отвечает «Ma arvan, et see maksab … eurot» и добавляет «See on kallis / odav, sest …», учитель называет настоящую цену магазина — кто ближе, тот показывает следующую карточку и спрашивает сам.',
      game2: '«Рынок»: стол — прилавок. У продавца ролевая карточка с ценами (покупателю не показывать), у покупателя — один список покупок (лист 3) и бумажные деньги (заранее нарезать купюры 5 € и 1 €). Покупатель узнаёт цены вопросами («Kui palju maksavad õunad?»), продавец считает «Kokku on … eurot» и даёт сдачу. Молока сегодня нет; по списку 5 не хватает денег — покупатель спрашивает «Mis on odavam?», продавец: «Õunad on odavamad». 2 минуты на покупку, потом новый покупатель с новым списком; продавца меняем каждые 2 покупки.',
      home: 'В магазине дайте ребёнку спросить цену или заплатить по-эстонски хотя бы одним предложением («Üks leib, palun»). Дома: сколько стоят хлеб, молоко, сыр — назвать по-эстонски.',
      self: ['Ma küsin hinda: Kui palju see maksab?', 'Ma ostan: Üks kilo …, palun.', 'Ma ütlen hindu eurodes.'],
    },
    // ---------- 15 Minu linn ja tee ----------
    {
      title: 'Minu linn ja tee', ru: 'Мой город и дорога',
      can: 'Laps räägib oma linnast ja kodu ümbrusest, küsib ja juhatab teed.',
      focus: 'Kus on …? — … on … kõrval · Mine otse, siis paremale / vasakule',
      words: [
        ['maja', 'дом', 'house'], ['bussipeatus', 'остановка', 'a2:bussipeatus'], ['raamatukogu', 'библиотека', 'a2:raamatukogu'], ['apteek', 'аптека', 'a2:apteek'],
        ['kino', 'кино', 'a2:kino'], ['ristmik', 'перекрёсток', 'a2:ristmik'], ['pood', 'магазин', 'a2:kaup'], ['rong', 'поезд', 'train'],
        ['park', 'парк', 'tree'], ['otse', 'прямо'], ['paremale', 'направо'], ['vasakule', 'налево'],
      ],
      words2: [
        ['tänav', 'улица'], ['valgusfoor', 'светофор'], ['ülekäigurada', 'пешеходный переход'], ['keerama', 'поворачивать'],
        ['ületama', 'переходить (улицу)'], ['vastas', 'напротив'], ['haigla', 'больница'], ['väljak', 'площадь'],
      ],
      frames: ['Kõigepealt mine otse, siis keera …', 'Minu kodu lähedal on …, aga ei ole …', 'Ületa tänavat valgusfoori juures, siis …', 'Minu linnas on kõige ilusam …, sest …'],
      pair: ['Pool kaarti', 'Teil on sama linnakaart, aga kumbki teab ainult kolme koha asukohta.', [
        'Sa tead: haigla on valgusfoori juures, muuseum on väljakul, apteek on kooli vastas. Küsi sõbralt, kus on kino, kohvik ja raamatukogu, ja kirjuta vastused tabelisse.',
        ['Kus on kino?', 'Mis on kohviku kõrval?', 'Kas raamatukogu on kaugel?', 'Kas ma pean tänava ületama?'],
      ], [
        'Sa tead: kino on pargi vastas, kohvik on ülekäiguraja juures, raamatukogu on pikal tänaval poe kõrval. Küsi sõbralt, kus on haigla, muuseum ja apteek, ja kirjuta vastused tabelisse.',
        ['Kus on haigla?', 'Mis on apteegi vastas?', 'Kas muuseum on väljakul?', 'Kuhu ma pean keerama?'],
      ]],
      phrases: [
        ['Vabandust, kus on raamatukogu?', 'Raamatukogu on kino kõrval.'],
        ['Kuidas ma saan parki?', 'Mine otse, siis vasakule.'],
        ['Kas see on kaugel?', 'Ei, see on väga lähedal.'],
        ['Kuidas sa kooli lähed?', 'Ma sõidan bussiga. / Ma lähen jala.'],
        ['Mis on sinu kodu lähedal?', 'Minu kodu lähedal on pood ja park.'],
        ['Aitäh!', 'Pole tänu väärt!'],
      ],
      questions: ['Kus sa elad: majas või korteris?', 'Mis on sinu kodu lähedal?', 'Kuidas sa kooli lähed?', 'Kas sa sõidad tihti bussiga?', 'Mis on sinu linnas kõige ilusam koht?', 'Mis kell sa hommikul kooli lähed?', 'Miks peab tänavat ületama ülekäigurajal?', 'Kas sa tahaksid elada linnas või maal? Miks?'],
      find: ['elab majas', 'sõidab kooli bussiga', 'käib koolis jala', 'elab kooli lähedal', 'käib tihti kohvikus', 'käib raamatukogus', 'on sõitnud rongiga Tallinna', 'elab kõrgel korrusel'],
      roles: ['Turist küsib teed', 'Linna tuli turist. Ta ei tea, kus on muuseum.', [
        'Sa oled turist. Sa otsid muuseumi ja apteeki. Küsi viisakalt teed, küsi, kas see on kaugel, ja joonista tee paberile. Ütle aitäh.',
        ['Vabandust! Kus on muuseum?', 'Kas see on kaugel?', 'Kas ma lähen otse?', 'Suur aitäh!'],
      ], [
        'Sa elad selles linnas. Muuseum: mine otse, ristmikul keera paremale, muuseum on pargi kõrval (5 minutit). Apteek: keera kohe vasakule, apteek on poe vastas (väga lähedal).',
        ['Mine otse …', 'Ristmikul keera paremale.', 'Muuseum on pargi kõrval.', 'Pole tänu väärt!'],
      ]],
      extra: ['Linna kohad', 'Pane kaardid lauale nagu linn. Küsi: „Kus on …?” ja vasta: „… on … kõrval.”', [
        ['Kool', ['pargi kõrval']], ['Pood', ['apteegi vastas']], ['Kino', ['raamatukogu kõrval']], ['Bussipeatus', ['kooli ees']],
        ['Park', ['kooli kõrval']], ['Apteek', ['poe vastas']],
      ]],
      dialogue: [
        ['A', 'Vabandust, kus on [raamatukogu]?'], ['B', 'Mine [otse] ja siis vasakule.'],
        ['A', 'Kas see on [kaugel]?'], ['B', 'Ei, see on väga lähedal, kino kõrval.'],
        ['A', 'Suur [aitäh]!'], ['B', 'Pole tänu väärt!'],
      ],
      gaps: ['Me ootame, kuni [valgusfoor] läheb roheliseks.', 'Ületa tänavat ainult [ülekäigurajal], see on ohutu.', 'Ristmikul [keera] vasakule ja mine otse edasi.', 'Apteek on poe [vastas], tänava teisel pool.', 'Raamatukogu ei ole kaugel, see on kino [kõrval].'],
      bank: ['valgusfoor', 'ülekäigurajal', 'keera', 'vastas', 'kõrval'],
      order: ['Raamatukogu on kino kõrval.', 'Kas see on kaugel?', 'Ma ei sõida bussiga, sest kool on lähedal.'],
      // the order of the cards on sheet 3 that fills its pages (measured in the sheet lab)
      cardOrder: ['pair', 'extra', 'more', 'questions', 'hard', 'words', 'roles'],
      cross: [['улица', 'tänav'], ['больница', 'haigla'], ['налево', 'vasakule'], ['аптека', 'apteek'], ['площадь', 'väljak'], ['прямо', 'otse']],
      snack: ['Kust sa selle ostsid? — Poest kooli kõrval.'],
      plan: ['Ma elan … (linn)', 'Ma elan majas / korteris.', 'Minu kodu lähedal on …', 'Kooli ma lähen …', 'Minu linnas on ilus …', 'Nädalavahetusel ma käin …'],
      talk: 'Joonista oma tee kodust kooli ja räägi selle järgi umbes üks minut: mis on teel, kuhu sa keerad, mis on kooli lähedal.',
      game1: '«Робот»: на стулья в классе кладём карточки мест (лист 3: kino, apteek, pood, raamatukogu …). Учитель тайно показывает «водителю» цель; «робот» (с закрытыми глазами или повязкой) идёт только по командам «Mine otse! Keera paremale! Keera vasakule! Oota valgusfoori juures! Ületa tänavat! Stopp!». Дойдя, робот открывает глаза и говорит «Ma olen apteegis!». Пары меняются; во втором раунде водитель ведёт робота словами без жестов и через две точки («Kõigepealt poodi, siis kinno»).',
      game2: '«Город на столе» (5 мин): группа сама раскладывает 6 карточек «Linna kohad» (лист 3) на столе как карту — каждый кладёт свою карточку и читает подсказку вслух («Kool on pargi kõrval»); добавляем кафе и рынок прошлых встреч. Потом «Турист» (10 мин) в парах: турист спрашивает дорогу и рисует путь на бумаге, затем сверяем с карточкой жителя — правильно ли нарисовано.',
      home: 'По дороге в школу или в магазин ребёнок «ведёт» вас по-эстонски: «Otse! Nüüd paremale!» и называет 3 места по пути.',
      self: ['Ma räägin, mis on minu kodu lähedal.', 'Ma küsin teed: Kus on …?', 'Ma juhatan teed: otse, paremale, vasakule.'],
    },
    {
      title: 'Projekt: Linnamäng', ru: 'Проект «Игра-квест по городу» и повторение',
      can: 'Laps mängib klassis linnamängu: küsib ja juhatab teed, ostab ja tellib eesti keeles ning räägib, mida meeskond tegi.',
      focus: 'Kordamine: Kus on …? · Mine otse … · Üks …, palun! · Kui palju see maksab?',
      words: [
        ['kaart', 'карта', 'a2:kaart'], ['kohvik', 'кафе', 'a2:kohv'], ['pood', 'магазин', 'a2:kaup'], ['kino', 'кино', 'a2:kino'],
        ['raamatukogu', 'библиотека', 'a2:raamatukogu'], ['apteek', 'аптека', 'a2:apteek'], ['bussipeatus', 'остановка', 'a2:bussipeatus'], ['pilet', 'билет', 'a2:pilet'],
        ['otse', 'прямо'], ['vasakule', 'налево'], ['ülesanne', 'задание'], ['tempel', 'штамп'],
      ],
      words2: [
        ['meeskond', 'команда'], ['jaam', 'станция'], ['järgmine', 'следующий'], ['sõiduplaan', 'расписание'],
        ['otsima', 'искать'], ['võitma', 'выигрывать'], ['aitama', 'помогать'], ['kiiresti', 'быстро'],
      ],
      frames: ['Kõigepealt me läksime …, siis me …', 'Meie meeskond otsis …, aga leidis …', 'Me ei leidnud …, sest …', 'Minu arvates võitis …, sest …'],
      pair: ['Kinno!', 'Teie meeskond tahab minna kinno: üks teab bussi sõiduplaani, teine kino kava.', [
        'Sa tead bussi sõiduplaani: buss nr 5 läheb kinno kell 14.10 ja 15.40, sõit kestab 20 minutit, pilet maksab 1 €. Küsi sõbralt, mis filmid kinos on, mis kell need algavad ja kui palju pilet maksab.',
        ['Mis filmid kinos on?', 'Mis kell film algab?', 'Kui palju maksab kinopilet?', 'Mis on kino kõrval?'],
      ], [
        'Sa tead kino kava: „Koerte linn” kell 15.00 (5 €), „Kosmosekass” kell 16.15 (6 €). Kohvik on kino kõrval. Küsi sõbralt, mis kell buss läheb, kaua sõit kestab ja kui palju bussipilet maksab.',
        ['Mis kell buss läheb?', 'Kaua sõit kestab?', 'Kui palju maksab bussipilet?', 'Mis buss läheb kinno?'],
      ]],
      phrases: [
        ['Vabandust, kus on kohvik?', 'Kohvik on kino kõrval.'],
        ['Kuidas ma saan apteeki?', 'Mine otse ja siis paremale.'],
        ['Kui palju see maksab?', 'See maksab kaks eurot.'],
        ['Üks tee, palun!', 'Palun!'],
        ['Mis on meie ülesanne?', 'Minge raamatukokku ja küsige raamatut.'],
        ['Me oleme valmis!', 'Tubli! Te olete esimesed!'],
      ],
      questions: ['Kus on sinu lemmikkohvik?', 'Mis on sinu kodu lähedal?', 'Kuidas sa kooli lähed?', 'Mida sa poest ostad?', 'Mis on sinu lemmiktoit kohvikus?', 'Kui palju maksab jäätis?', 'Miks on meeskonnas parem mängida kui üksi?', 'Mis oli linnamängus kõige toredam ja miks?'],
      find: ['oskab juhatada teed kodust kooli', 'on kohvikus eesti keeles tellinud', 'teab kolme poe nime', 'ostab ise poest leiba', 'sõidab bussiga üksi', 'oskab hästi arvutada', 'käis sel kuul kinos', 'teab, kus on kõige lähem apteek'],
      roles: ['Linnamängu jaam', 'Linnamängus on jaamad. Igas jaamas on ülesanne.', [
        'Sa oled mängija. Küsi teed järgmisse jaama, täida ülesanne (osta, telli või küsi) ja palu templit.',
        ['Vabandust, kus on …?', 'Üks …, palun.', 'Kui palju see maksab?', 'Kas me saame templi?'],
      ], [
        'Sa oled jaama juht. Anna ülesanne, kontrolli, kas mängija räägib eesti keeles, ja juhata teed järgmisse jaama.',
        ['Tere! Teie ülesanne on …', 'Väga hea!', 'Järgmine jaam on … kõrval.', 'Siin on tempel!'],
      ]],
      extra: ['Linnamängu jaamad', 'Pane jaamakaardid klassi eri kohtadesse. Meeskonnad liiguvad jaamast jaama.', [
        ['1 KOHVIK', ['Telli üks jook ja üks kook.']], ['2 POOD', ['Osta kolm asja ja küsi, kui palju see kokku maksab.']],
        ['3 APTEEK', ['Küsi, kui palju maksavad vitamiinid.']], ['4 RAAMATUKOGU', ['Küsi raamatut loomadest.']],
        ['5 BUSSIPEATUS', ['Küsi, mis kell buss tuleb.']], ['6 KINO', ['Osta kaks piletit.']],
      ]],
      dialogue: [
        ['A', 'Vabandust, kus on [kohvik]?'], ['B', 'Mine [otse] ja siis vasakule.'],
        ['A', 'Tere! Üks tee ja üks kook, [palun].'], ['B', 'Kokku on kolm eurot.'],
        ['A', 'Kas me saame [templi]?'], ['B', 'Jah! Järgmine jaam on apteek.'],
      ],
      gaps: ['Meie [meeskond] leidis kõik kuus jaama esimesena.', 'Vaata [sõiduplaani]: buss tuleb kell kolm.', 'Me [otsime] kohvikut, aga me ei leia seda.', 'Kino on [järgmine] jaam, see on apteegi vastas.', 'Mine otse ja siis keera [vasakule] raamatukogu juures.'],
      order: ['Järgmine jaam on apteegi vastas.', 'Kas me saame templi?', 'Me otsisime kaua, aga me ei leidnud kohvikut.'],
      cross: [['кафе', 'kohvik'], ['магазин', 'pood'], ['аптека', 'apteek'], ['команда', 'meeskond'], ['станция', 'jaam'], ['расписание', 'sõiduplaan']],
      snack: ['Söögipaus on linnamängu kohvik: telli oma suupiste eesti keeles!'],
      plan: ['Meie meeskond …', 'Kõigepealt me läksime …', 'Seal me …', 'Siis me …', 'Kõige raskem oli …', 'Kõige toredam oli …'],
      talk: 'Räägi umbes üks minut, kuidas teie meeskond linnamängu mängis: kus te käisite, mida tegite, mis oli raske ja mis oli tore (me läksime, me ostsime, me tellisime).',
      game1: '«Карта нашего города» (продукт проекта): команды по 3–4 ребёнка за 7 минут рисуют на листе А3 карту города — kohvik, pood, kino, raamatukogu, apteek, bussipeatus — и подписывают по-эстонски. Потом каждая команда за 2 минуты показывает карту: «Kohvik on kino kõrval. Apteek on poe vastas.»; другие спрашивают «Kus on …?», команда ведёт пальцем («Mine otse …»). Карты остаются у команд: во 2-м уроке на них ставим отметки квеста, потом вешаем на стену.',
      game2: '«Linnamäng» (квест; ролевые карточки «Linnamängu jaam» — это роли квеста): 6 карточек станций (лист 3) — на 6 столах или стульях; на «Kohvik» лежит меню встречи 13, на «Pood» — списки покупок и карточка продавца «Turul» встречи 14. Команды стартуют с разных станций. На каждой станции один ребёнок команды по очереди становится ведущим: читает задание («Teie ülesanne on …»), играет продавца, библиотекаря или кассира, а в конце ставит отметку на карту команды («Siin on tempel!») и говорит, где следующая станция («Järgmine jaam on kino kõrval»). Учитель обходит станции и следит, чтобы говорили по-эстонски. 2 минуты на станцию, сигнал таймера — переход. Кто собрал 6 отметок, говорит «Me oleme valmis!».',
      home: 'Спросите, какую карту города нарисовала команда и какие задания квеста были. Попросите ребёнка нарисовать карту вашего района и по-эстонски объяснить дорогу от дома до магазина или школы, а в кафе или магазине самому заказать или спросить цену по-эстонски.',
      self: ['Ma küsin ja juhatan teed.', 'Ma ostan ja tellin eesti keeles.', 'Ma räägin, mida meie meeskond tegi.'],
    },
  ],
};
