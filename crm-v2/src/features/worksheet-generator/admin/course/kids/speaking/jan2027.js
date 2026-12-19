// KeeleSepp lastele: räägime! — the first three Sundays of the speaking programme (docs/KIDS_SPEAKING_PROGRAM.md § 5):
// 10.01, 17.01, 24.01.2027 for both Sunday groups. Owner 2026-12-19: „Сделай 3 урока для обеих групп, не забудь про время”.
//
// New programmes next to the old ones (k56 / k67 / k89 / k11 stay untouched — real groups used them):
//   ks58  „Eelkoolikesed 5–8 · Räägime”   lessons ks58-001 … ks58-003
//   ks811 „Pühapäeviti 8–11 · Räägime”    lessons ks811-001 … ks811-003
// Data only: not registered in KIDS_MODULES / KIDS_COURSES yet (no Õppevara, no CRM records). Printed with
// tools/kids-print/speaking-jan.mjs (child page, teacher sheet, screen pages, shared kit). How to publish later:
// docs/KIDS_SPEAKING_PROGRAM.md § 11.
//
// The Sunday slot is 10:00–12:00 = 120 minutes (owner 2026-12-19, „не забудь про время”):
//   saabumine 5 · 1. osa 45 · söögipaus 20 (käed + söök) · 2. osa 45 · head aega 5.
// Every step has minutes; the clock times are computed (clockPlan). Each part adds up to exactly 45 (speaking.test.js).
//
// step = { min, name, bank, group, do, say: [[et, ru]], screen, sheet }
//   bank   — number in the activity bank (§ 3), 0 = own step
//   group  — how the children stand: ring (круг на ковре) · stand (стоя, свободно) · tables (за столами) ·
//            pairs (пары) · walk (ходят по классу)
//   screen — 'E1' … (a page of the screen file) or '' (screen off / not needed)
//   sheet  — 'ül 1' … (task on the child's page) or ''
// Picture sources: /kids-art/<name>.svg only where the picture shows exactly the word; a missing picture is a
// placeholder { ph: '<brief id>' } — all briefs in docs/review/kids-program/picture-briefs-jan.md.

export const SLOT = { start: '10:00', arrival: 5, part: 45, snack: 20, goodbye: 5 };
export const SLOT_TOTAL = SLOT.arrival + SLOT.part + SLOT.snack + SLOT.part + SLOT.goodbye; // 120

export const GROUPS = {
  ring: 'круг на ковре',
  stand: 'стоя, свободно',
  tables: 'за столами',
  pairs: 'пары',
  walk: 'ходят по классу',
};

const ka = (name) => ({ src: `/kids-art/${name}.svg` });

// the placeholders: one brief per missing picture (the same text is in picture-briefs-jan.md)
export const PICTURE_BRIEFS = {
  'ks58-01-tunded': {
    format: '3 кадра 1:1', cast: ['Kriksu'],
    line: 'Kriksu: грустный (уши вниз, слеза) · усталый (зевает, глаза полузакрыты) — к «rõõmus» (уже есть kriksu-happy)',
    job: 'показать и сказать «Ma olen kurb / väsinud», «Halvasti / Nii ja naa»',
  },
  'ks58-02-scene': {
    format: 'панорама ≈ 2:1 (на листе 186×86 мм, на экране 16:9)', cast: ['Kriksu', 'Mia', 'Mark'],
    line: 'Зимний двор: слева Mark дрожит, синий шарф в руках; в центре снеговик без носа, шапки и шарфа, ровно 3 пуговицы; Mia с морковкой; справа Kriksu с шапкой в зубах',
    job: '«Mis on puudu?» — назвать 3 вещи; «Mitu nööpi? — Kolm.»; «Kellel on porgand? — Mial.»',
  },
  'ks811-02-scene': {
    format: 'панорама ≈ 3:1 (на листе 186×56 мм, на экране 16:9)', cast: ['Mia', 'Mark', 'Kriksu', '5 детей в сером'],
    line: 'Зимняя горка у пруда, 6 мест с номерами слева направо: 1 двое на санках (Mark + мальчик) · 2 Mia на коньках · 3 девочка на лыжах · 4 двое строят снежную крепость · 5 мальчик бросает снежок, Kriksu прыгает · 6 девочка пьёт какао из термоса',
    job: '«Kes mida teeb?» — найти 6 действий; «Mitu last kelgutab? — Kaks.»',
  },
};

// ───────────────────────────── Eelkoolikesed 5–8 ─────────────────────────────

const KS58_1 = {
  id: 'ks58-001', date: '10.01.2027', iso: '2027-01-10',
  title: 'Kriksu on tagasi!', ru: 'Снова привет! Kriksu вернулся', form: 'J · Jututund (кукла рассказывает)',
  opening: 'стук из чемодана — Kriksu вернулся грустный и забыл слова',
  can: 'Ребёнок здоровается, называет себя и отвечает на «Kuidas läheb?»; показывает и называет 3 чувства.',
  targets: {
    young: '5–6 лет — слово: «Tere!», «Hästi!», «Kurb!»; понимает «Silmad kinni!».',
    old: '7–8 лет — фраза + вопрос другу: «Mina olen … . Kuidas läheb?» — «Ma olen rõõmus.» Старшие = «Kriksu abiline».',
  },
  newWords: ['rõõmus', 'kurb', 'väsinud', 'hästi', 'halvasti', 'nii ja naa'],
  hearOnly: ['tagasi', 'kohver', 'müts', 'pall', 'raamat', 'kindad', 'auto', 'kaisukaru', 'kadunud', 'hiilime'],
  prepare: {
    box: 'кукла Kriksu в закрытом чемодане (или коробке с крышкой), мягкий мяч, музыка для «Kujud»',
    make: '6 вещей в чемодан Kriksu: шапка, мяч, книжка, варежки, машинка, мишка (≤ 5 мин собрать дома)',
    print: '1 лист на ребёнка (лицевая сторона) + карандаши: на каждом столе чёрный и синий',
    screen: 'E1 Kriksu машет · E2 «Kuidas läheb?» (3 лица) · E3 вещи из чемодана',
  },
  arrival: {
    do: 'Дети раздеваются. Чемодан с Kriksu закрыт и стоит на стуле в круге — не открываем. Учитель встречает каждого у двери по-эстонски, пришедшие садятся в круг и смотрят на экран E1.',
    say: [['Tere! Tule sisse!', 'Привет! Заходи!'], ['Võta jope seljast!', 'Снимай куртку!'], ['Tule ringi!', 'Иди в круг!']],
    screen: 'E1',
  },
  part1: [
    { min: 7, name: 'Kohver: kes seal on?', bank: 1, group: 'ring', screen: '', sheet: '',
      do: 'Из чемодана стук. Все вместе: «Kes seal on?» Учитель открывает — Kriksu грустный: забыл слова за каникулы. Дети учат его здороваться: по кругу каждый говорит Kriksu «Tere!», Kriksu отвечает и спрашивает имя. 5–6: «Tere, Kriksu!»; 7–8: «Tere, Kriksu! Mina olen …».',
      say: [['Kes seal on?', 'Кто там?'], ['Kriksu, tule välja!', 'Kriksu, выходи!'], ['Tere, Kriksu! Mina olen …', 'Привет, Kriksu! Я …'], ['Kriksu on tagasi!', 'Kriksu вернулся!']] },
    { min: 4, name: 'Rütmisalm «Tere, tere, Kriksu»', bank: 12, group: 'ring', screen: '', sheet: '',
      do: 'Стишок под хлопки: медленно, быстро, шёпотом, голосом Kriksu. На «Hüppa!» все прыгают на месте.',
      say: [['Tere, tere, Kriksu! Kuidas läheb, Kriksu?', 'Привет, Kriksu! Как дела, Kriksu?'], ['Hästi, hästi, hästi! Hüppa, hüppa, hüppa!', 'Хорошо! Прыгай!']] },
    { min: 8, name: 'Kuidas läheb?', bank: 9, group: 'ring', screen: 'E2', sheet: '',
      do: 'На экране 3 лица. Жесты: палец вверх = «Hästi!», вниз = «Halvasti», ладонь качается = «Nii ja naa» (только жест, без картинки); зевок = «Ma olen väsinud». Хором 2 раза (не больше 2 мин), потом Kriksu спрашивает каждого по кругу. 7–8 после ответа спрашивают соседа сами.',
      say: [['Kuidas läheb?', 'Как дела?'], ['Hästi! / Halvasti. / Nii ja naa.', 'Хорошо / плохо / так себе'], ['Ma olen rõõmus.', 'Я весёлый (-ая).']] },
    { min: 5, name: 'Laul «Kui sul tuju hea»', bank: 11, group: 'stand', screen: '', sheet: '',
      do: 'Встаём. Песня с движениями: хлопаем, топаем, прыгаем. Второй куплет — дети предлагают движение.',
      say: [['Kui sul tuju hea, siis plaksuta käsi!', 'Если весело, хлопай в ладоши!'], ['… siis trambi jalgu! … siis hüppa!', '… топай ногами! … прыгай!']] },
    { min: 6, name: 'Pantomiim: mis tunne?', bank: 33, group: 'ring', screen: 'E2', sheet: '',
      do: 'Садимся. Kriksu шепчет ребёнку чувство, тот показывает лицом и телом, группа угадывает. 5–6: «Kurb!»; 7–8: «Sa oled kurb!». Показавший отвечает «Jah! Ma olen kurb.»',
      say: [['Ma olen rõõmus / kurb / väsinud.', 'Я весёлый / грустный / устал.'], ['Sa oled väsinud!', 'Ты устал!'], ['Jah! / Ei!', 'Да! / Нет!']] },
    { min: 10, name: 'Leht: joonista nägu', bank: 0, group: 'tables', screen: 'E2', sheet: 'ül 1',
      do: 'За столы (листы и карандаши уже лежат). 6 мин рисуют лица в трёх кругах (рот вверх, рот вниз, глаза закрыты). 4 мин: показывают лицо Kriksu и говорят фразу, закрашивают кружок. Учитель обходит и слушает детей недели.',
      say: [['Joonista nägu!', 'Нарисуй лицо!'], ['Ma olen rõõmus.', 'Я весёлый.'], ['Väga ilus!', 'Очень красиво!']] },
    { min: 5, name: 'Kriksu magab', bank: 0, group: 'stand', screen: '', sheet: '',
      do: 'Kriksu зевает: «Ma olen väsinud» — и «засыпает» на стуле. Дети на цыпочках крадутся вокруг. Kriksu просыпается: «Kuidas läheb?» — все замирают и отвечают. 2–3 раза. Потом идём мыть руки.',
      say: [['Kriksu magab. Tss!', 'Kriksu спит. Тсс!'], ['Hiilime!', 'Крадёмся!'], ['Lähme käsi pesema!', 'Идём мыть руки!']] },
  ],
  if1: {
    more: '«Kriksu ütleb»: «Kriksu ütleb: ole rõõmus! ole kurb!» — дети делают лицо.',
    less: 'Убрать песню «Kui sul tuju hea» (5 мин); «Kriksu magab» — 1 раз.',
  },
  snack: {
    do: 'Руки моем двумя волнами (первые 5 детей уходят в 10:47, во время последнего шага; стол с едой накрыт до 10:00), 15 мин едим за столом. Kriksu сидит с детьми и «тоже ест». Учитель говорит только по-эстонски; каждый ребёнок хотя бы раз просит сам. Еда — только по списку аллергий.',
    say: [['Head isu!', 'Приятного аппетита!'], ['Kas sa tahad vett? — Jah, palun. / Ei, aitäh.', 'Хочешь воды? — Да, пожалуйста / Нет, спасибо.'], ['Mulle maitseb!', 'Мне вкусно!'], ['Aitäh!', 'Спасибо!']],
  },
  part2: [
    { min: 9, name: 'Küsimuspall', bank: 13, group: 'ring', screen: '', sheet: '',
      do: 'Мяч по кругу. Бросающий спрашивает, поймавший отвечает и бросает дальше. 5–6 отвечают (вопрос за них задаёт Kriksu); 7–8 спрашивают сами. Если детей больше 8 — два круга, второй ведёт старший ребёнок.',
      say: [['Mis su nimi on? — Minu nimi on …', 'Как тебя зовут? — Меня зовут …'], ['Kuidas läheb? — Hästi!', 'Как дела? — Хорошо!']] },
    { min: 5, name: 'Kujud: tunded', bank: 4, group: 'stand', screen: '', sheet: '',
      do: 'Музыка — двигаемся; стоп — учитель называет чувство, все замирают с таким лицом. Со 2-го раза слово называет ребёнок 7–8.',
      say: [['Kujud! Rõõmus!', 'Фигуры! Весёлый!'], ['Kurb! Väsinud!', 'Грустный! Усталый!']] },
    { min: 10, name: 'Kriksu kohver: mis on kadunud?', bank: 7, group: 'ring', screen: 'E3', sheet: 'ül 2',
      do: 'Достаём из чемодана 6 вещей, называем (учитель → хором 1 раз → каждый одну вещь). «Silmad kinni!» — старший ребёнок прячет одну вещь. «Silmad lahti! Mis on kadunud?» 4–5 раундов. Последние 2 мин — листы на ковёр: Kriksu называет вещь, дети показывают её на листе (ül 2).',
      say: [['Silmad kinni! Silmad lahti!', 'Глаза закрыть! Открыть!'], ['Mis on kadunud? — Pall!', 'Что пропало? — Мяч!'], ['Pall on kadunud.', 'Мяч пропал.'], ['See on müts.', 'Это шапка.']] },
    { min: 7, name: 'Anna Kriksule', bank: 0, group: 'ring', screen: 'E3', sheet: '',
      do: 'Вещи лежат в центре. Каждый берёт одну, отдаёт Kriksu и кладёт в чемодан. 5–6 говорят только «Palun!» (название — по желанию); 7–8: «Kriksu, siin on pall!» Kriksu: «Aitäh!» Второй круг — дети меняются вещами.',
      say: [['Kriksu, siin on pall!', 'Kriksu, вот мяч!'], ['Palun! — Aitäh!', 'Пожалуйста! — Спасибо!']] },
    { min: 9, name: 'Nukuteater: Tere, Kriksu!', bank: 30, group: 'ring', screen: '', sheet: '',
      do: 'Пара (старший + младший) выходит в центр. Старший говорит за Kriksu (кукла на руке): «Tere! Kuidas läheb?» Младший отвечает и говорит чувство. Меняются. ~1 мин на пару, остальные хлопают.',
      say: [['Tere! Kuidas läheb?', 'Привет! Как дела?'], ['Hästi! Ma olen rõõmus.', 'Хорошо! Я весёлый.'], ['Head aega!', 'До свидания!']] },
    { min: 5, name: 'Lõpp: mida me täna ütlesime?', bank: 0, group: 'ring', screen: 'E1', sheet: '',
      do: 'Каждый говорит Kriksu одну фразу дня. Песня «Head aega». Раздаём листы домой и показываем уголок для родителей (там напоминание: 24.01 принести игрушку).',
      say: [['Mida me täna ütlesime?', 'Что мы сегодня говорили?'], ['Head aega, Kriksu! Näeme!', 'До свидания, Kriksu! Увидимся!']] },
  ],
  if2: {
    more: '«Kes seal on?»: ребёнок прячется за стулом и говорит «Tere!» чужим голосом — группа угадывает, кто.',
    less: 'Nukuteater — только 2–3 пары (остальные 17.01); «Anna Kriksule» — один круг.',
  },
  goodbye: {
    do: 'Одеваемся. Учитель отдаёт каждого ребёнка родителю, прощается по-эстонски; родителям по-русски одной фразой: «24.01 — любимая игрушка с собой».',
    say: [['Head aega! Näeme pühapäeval!', 'До свидания! Увидимся в воскресенье!']],
  },
  stuck: '5–6 летним — показать жест и повторить; одно слово «Hästi!» = уровень 2. Молчащему — отвечать вместе с Kriksu (кукла «шепчет» ответ).',
  home: 'Ребёнок показывает дома лица на листе и говорит «Ma olen rõõmus / kurb / väsinud».',
  screens: [
    { id: 'E1', title: 'Kriksu on tagasi!', kind: 'hero', img: ka('kriksu-wave'), bubbles: ['Tere! Kuidas läheb?'] },
    { id: 'E2', title: 'Kuidas läheb?', kind: 'frames', items: [
      { img: ka('kriksu-happy'), say: 'Hästi!', sub: 'Ma olen rõõmus.' },
      { ph: 'ks58-01-tunded', what: 'Kriksu грустный', say: 'Halvasti.', sub: 'Ma olen kurb.' },
      { ph: 'ks58-01-tunded', what: 'Kriksu зевает', say: 'Ma olen väsinud.', sub: '' },
    ] },
    { id: 'E3', title: 'Kriksu kohver', kind: 'frames', items: [
      { img: ka('hat'), say: 'müts' }, { img: ka('beachball'), say: 'pall' }, { img: ka('book'), say: 'raamat' },
      { img: ka('mittens'), say: 'kindad' }, { img: ka('car'), say: 'auto' }, { img: ka('bear'), say: 'kaisukaru' },
    ] },
  ],
  child: {
    sub: 'Jututund',
    sections: [
      { type: 'hero', img: ka('kriksu-wave'), bubbles: [{ text: 'Tere! Kuidas läheb?', who: 'Kriksu' }, { text: 'Hästi!', who: 'lapsed', right: true }] },
      { type: 'faces', n: 1, title: 'Joonista nägu ja ütle!', how: 'Нарисуй лицо, скажи и закрась кружок', items: ['Ma olen rõõmus.', 'Ma olen kurb.', 'Ma olen väsinud.'] },
      { type: 'frames', n: 2, title: 'Kriksu kohver', how: 'Kriksu говорит слово — покажи и повтори', cols: 6, items: [
        { img: ka('hat'), say: 'müts' }, { img: ka('beachball'), say: 'pall' }, { img: ka('book'), say: 'raamat' },
        { img: ka('mittens'), say: 'kindad' }, { img: ka('car'), say: 'auto' }, { img: ka('bear'), say: 'kaisukaru' },
      ] },
    ],
    home: {
      text: 'Сегодня Kriksu вернулся с каникул грустным, и дети научили его здороваться и говорить, как дела.',
      phrases: [['Tere! Kuidas läheb?', 'Привет! Как дела?'], ['Hästi! / Halvasti. / Nii ja naa.', 'Хорошо / плохо / так себе'], ['Ma olen rõõmus / kurb / väsinud.', 'Я весёлый / грустный / устал.']],
      ask: 'Спросите вечером по-эстонски «Kuidas läheb?» и попросите показать лицо на листе.',
      note: '24.01 принесите, пожалуйста, одну любимую игрушку (подпишите её).',
    },
  },
  kit: [],
};

const KS58_2 = {
  id: 'ks58-002', date: '17.01.2027', iso: '2027-01-17',
  title: 'Lumememm', ru: 'Снеговик', form: 'T · Teeme ise (делаем руками и говорим)',
  opening: 'миска настоящего снега: каждый трогает — «Külm!»',
  can: 'Ребёнок называет части снеговика и одежду, просит «Anna palun …!» и говорит «Mul on külm!».',
  targets: {
    young: '5–6 лет — слово: «Müts!», «Porgand!»; понимает «Pane müts pähe!».',
    old: '7–8 лет — фраза + вопрос другу: «Mul on müts. Mis sul on?», «Anna palun porgand!». Старшие командуют в «Kriksu ütleb» и раздают детали.',
  },
  newWords: ['lumememm', 'müts', 'sall', 'kindad', 'porgand', 'nina', 'külm', 'valmis'],
  hearOnly: ['lumi', 'nööp', 'lumepall', 'puudu', 'kadunud', 'soe', 'sulab', 'päike'],
  prepare: {
    box: 'кукла Kriksu, мешок, бумажные «снежки», корзина одежды (2–3 шапки, шарф, варежки), мяч',
    make: 'миска снега под полотенцем (нет снега — вата); из бумаги: 3 белых круга, шапка, синий шарф, нос-морковка, 2 глаза, 3 пуговицы, 5 камешков-рот, 2 ветки-руки, метла — 16 деталей, каждый ребёнок просит 2 раза; настоящая морковка (≤ 10 мин)',
    print: '1 лист на ребёнка + синие карандаши на столах',
    screen: 'E1 сцена «Lumememm» · E2 4 кадра «Räägi!»',
  },
  arrival: {
    do: 'Дети раздеваются. На столе у двери — миска, накрытая полотенцем (не открываем). Пришедшие садятся в круг; на экране E1 сцена.',
    say: [['Tere! Tule sisse!', 'Привет! Заходи!'], ['Väljas on külm!', 'На улице холодно!'], ['Tule ringi!', 'Иди в круг!']],
    screen: 'E1',
  },
  part1: [
    { min: 3, name: 'Tere-ring', bank: 0, group: 'ring', screen: '', sheet: '',
      do: 'Стишок с прошлого раза «Tere, tere, Kriksu» + Kriksu спрашивает 3–4 детей «Kuidas läheb?».',
      say: [['Tere, tere, Kriksu! Kuidas läheb, Kriksu?', 'Привет, Kriksu! Как дела?'], ['Hästi! Ma olen rõõmus.', 'Хорошо! Я весёлый.']] },
    { min: 5, name: 'Kauss lund', bank: 0, group: 'ring', screen: '', sheet: '',
      do: 'Снимаем полотенце: «Mis see on? — Lumi!» Миска идёт по кругу, каждый трогает снег. 5–6: «Külm!»; 7–8: «Mul on külm!»',
      say: [['Mis see on? — See on lumi.', 'Что это? — Это снег.'], ['Külm! / Mul on külm!', 'Холодно! / Мне холодно!']] },
    { min: 8, name: 'Pildijutt: teeme lumememme', bank: 9, group: 'ring', screen: 'E1', sheet: '',
      do: 'Kriksu хочет снеговика, но не знает слов. По сцене: кто, что, чего не хватает. Хором → по одному; 7–8 спрашивают сами. Пока сцены нет («Pilt tuleb») — рассказ с вещами из корзины и картинками E2.',
      say: [['Kes see on? — Mia.', 'Кто это? — Миа.'], ['Mis see on? — See on lumememm.', 'Что это? — Это снеговик.'], ['Mis on puudu? — Nina! Müts!', 'Чего не хватает? — Носа! Шапки!']] },
    { min: 6, name: 'Kriksu ütleb: riided', bank: 2, group: 'stand', screen: '', sheet: '',
      do: 'Корзина одежды в центре. Команда с «Kriksu ütleb» — делаем, без этих слов — стоим. Со 2-го круга командует ребёнок 7–8.',
      say: [['Kriksu ütleb: pane müts pähe!', 'Kriksu говорит: надень шапку!'], ['Pane sall kaela! Pane kindad kätte!', 'Надень шарф! Надень варежки!'], ['Võta müts ära!', 'Сними шапку!']] },
    { min: 7, name: 'Imekott', bank: 6, group: 'ring', screen: '', sheet: '',
      do: 'В мешке: шапка, шарф, варежки, морковка, пуговица, мяч (лишний). Рука в мешок, на ощупь, достаёт и говорит. 7–8 + второй вопрос — цвет (только настоящего предмета). Мяч — «лишний», все смеются.',
      say: [['Mis see on? — See on sall.', 'Что это? — Это шарф.'], ['Mis värvi? — Sinine.', 'Какого цвета? — Синий.'], ['Ei! See on pall!', 'Нет! Это мяч!']] },
    { min: 4, name: 'Salm liigutustega', bank: 12, group: 'stand', screen: '', sheet: '',
      do: 'Стишок с движениями (лепим 3 кома руками): хором, тихо, громко, голосом Kriksu.',
      say: [['Üks, kaks, kolm — lumememm on valmis!', 'Раз, два, три — снеговик готов!'], ['Müts on peas ja sall on kaelas, porgandnina — vaata, ta naerab!', 'Шапка на голове, шарф на шее, нос-морковка — смотри, он смеётся!']] },
    { min: 7, name: 'Leht: Räägi!', bank: 0, group: 'tables', screen: 'E2', sheet: 'ül 1',
      do: 'За столы. Ребёнок говорит фразу к каждому кадру и закрашивает кружок. Учитель обходит и слушает детей недели; 7–8 спрашивают соседа «Mis sul on?».',
      say: [['Mul on müts. Mul on kindad.', 'У меня шапка. У меня варежки.'], ['Porgand!', 'Морковка!'], ['Lumememm on valmis!', 'Снеговик готов!']] },
    { min: 5, name: 'Lumi! Päike!', bank: 0, group: 'stand', screen: '', sheet: '',
      do: '«Lumi!» — все дрожат: «Mul on külm!»; «Päike!» — потягиваются: «Mul on soe!». 4–5 раз, потом моем руки.',
      say: [['Lumi! Mul on külm!', 'Снег! Мне холодно!'], ['Päike! Mul on soe!', 'Солнце! Мне тепло!'], ['Lähme käsi pesema!', 'Идём мыть руки!']] },
  ],
  if1: {
    more: '«Külm – kuum»: прячем морковку, ищущему подсказывают «külm / soe / kuum».',
    less: 'Imekott — 4 вещи (4 мин); «Lumi! Päike!» убрать — сразу мыть руки.',
  },
  snack: {
    do: 'Руки моем двумя волнами (первые 5 детей уходят в 10:47, во время последнего шага; стол с едой накрыт до 10:00), 15 мин едим. Только по-эстонски, Kriksu «тоже пьёт чай». Еда — по списку аллергий.',
    say: [['Head isu!', 'Приятного аппетита!'], ['Kas sa tahad teed? — Jah, palun. / Ei, aitäh.', 'Хочешь чаю? — Да, пожалуйста / Нет, спасибо.'], ['Tee on soe.', 'Чай тёплый.'], ['Mulle maitseb!', 'Мне вкусно!']],
  },
  part2: [
    { min: 8, name: 'Teeme ise I: lumememm', bank: 0, group: 'ring', screen: 'E1', sheet: '',
      do: 'На ковре 3 белых круга, 16 деталей у учителя. Каждый просит деталь, кладёт её и говорит, куда. 5–6: «Porgand! Palun!»; 7–8: «Anna palun porgand!» — «Nina on siin!»',
      say: [['Anna palun porgand! — Palun!', 'Дай, пожалуйста, морковку! — Пожалуйста!'], ['Nina on siin!', 'Нос здесь!']] },
    { min: 4, name: 'Lumememm sulab!', bank: 0, group: 'stand', screen: '', sheet: '',
      do: 'Все — снеговики. «Päike paistab!» — медленно «тают» на пол; «Külm!» — снова встаём.',
      say: [['Päike paistab — lumememm sulab!', 'Солнце светит — снеговик тает!'], ['Külm! Lumememm on jälle valmis!', 'Холодно! Снеговик снова готов!']] },
    { min: 8, name: 'Teeme ise II: müts, sall, nööbid', bank: 0, group: 'ring', screen: '', sheet: '',
      do: 'Украшаем: шарф, шапка, пуговицы, рот, руки, метла. Раздаёт ребёнок 7–8 («Kriksu abiline»), каждый просит второй раз. Вместе считаем пуговицы.',
      say: [['Anna palun sall!', 'Дай, пожалуйста, шарф!'], ['Mitu nööpi? — Kolm.', 'Сколько пуговиц? — Три.'], ['Pane lumememmele müts pähe!', 'Надень снеговику шапку!']] },
    { min: 6, name: 'Mis on kadunud?', bank: 7, group: 'ring', screen: '', sheet: '',
      do: 'Дети закрывают глаза, учитель (потом старший ребёнок) убирает одну часть снеговика. 4–5 раундов.',
      say: [['Silmad kinni! … Silmad lahti!', 'Глаза закрыть! … Открыть!'], ['Mis on kadunud? — Müts!', 'Что пропало? — Шапка!']] },
    { min: 8, name: 'Lumepallid', bank: 13, group: 'stand', screen: '', sheet: '',
      do: 'Встаём. Бумажные снежки: бросаем с вопросом, поймавший отвечает и бросает со своим вопросом. 5–6 отвечают одним словом. Ведёт старший ребёнок.',
      say: [['Mis see on?', 'Что это?'], ['Kuidas läheb?', 'Как дела?'], ['Mitu …?', 'Сколько …?']] },
    { min: 6, name: 'Leht: leia ja näita', bank: 9, group: 'ring', screen: 'E1', sheet: 'ül 2',
      do: 'Листы на ковёр рядом с бумажным снеговиком. Учитель задаёт вопрос с листа, дети показывают на снеговике (когда будет сцена — и на картинке) и отвечают; 7–8 спрашивают соседа сами.',
      say: [['Kus on müts? — Siin!', 'Где шапка? — Здесь!'], ['Kus on nina?', 'Где нос?'], ['Mitu nööpi? — Kolm.', 'Сколько пуговиц? — Три.'], ['Kus on Kriksu? — Siin!', 'Где Kriksu? — Здесь!']] },
    { min: 5, name: 'Lõpp: mida me täna ütlesime?', bank: 0, group: 'ring', screen: 'E1', sheet: '',
      do: 'Каждый говорит снеговику одну фразу. Песня «Head aega». Листы домой; напоминание: 24.01 — своя игрушка.',
      say: [['Mida me täna ütlesime?', 'Что мы сегодня говорили?'], ['Head aega, lumememm!', 'До свидания, снеговик!']] },
  ],
  if2: {
    more: 'Стишок голосом снеговика и Kriksu; «Kujud»: lumememm / lumehelves / Kriksu.',
    less: 'Lumepallid — 4 мин; «Mis on kadunud?» — 2 раунда.',
  },
  goodbye: {
    do: 'Одеваемся — по-эстонски, с шапками! Учитель отдаёт детей родителям; напоминание родителям: 24.01 принести игрушку.',
    say: [['Pane müts pähe! Väljas on külm!', 'Надень шапку! На улице холодно!'], ['Head aega! Näeme!', 'До свидания! Увидимся!']],
  },
  stuck: 'Младшим — показать и повторить; «Müts!» = уровень 2. Молчащему — дать деталь в руки: он только кладёт её и говорит «Siin!».',
  home: 'Ребёнок показывает дома картинку и говорит «Mis see on? — See on …», и стишок.',
  screens: [
    { id: 'E1', title: 'Lumememm', kind: 'scene', ph: 'ks58-02-scene', bubbles: ['Mul on külm!', 'Anna palun porgand!'] },
    { id: 'E2', title: 'Räägi!', kind: 'frames', items: [
      { img: ka('hat'), say: 'Mul on müts.' }, { img: ka('mittens'), say: 'Mul on kindad.' },
      { img: ka('carrot'), say: 'Porgand!' }, { img: ka('snowman'), say: 'Lumememm on valmis!' },
    ] },
  ],
  child: {
    sub: 'Teeme ise ja räägime',
    sections: [
      { type: 'scene', ph: 'ks58-02-scene', bubbles: [{ text: 'Mul on külm!', who: 'Mark' }, { text: 'Anna palun porgand!', who: 'Kriksu', right: true }] },
      { type: 'frames', n: 1, title: 'Räägi!', how: 'Скажи и закрась кружок', cols: 4, dots: true, items: [
        { img: ka('hat'), say: 'Mul on müts.' }, { img: ka('mittens'), say: 'Mul on kindad.' },
        { img: ka('carrot'), say: 'Porgand!' }, { img: ka('snowman'), say: 'Lumememm on valmis!' },
      ] },
      { type: 'chips', n: 2, title: 'Leia ja näita', how: 'Покажи на нашем снеговике и скажи', items: ['Kus on müts?', 'Kus on nina?', 'Mitu nööpi?', 'Kus on Kriksu?'] },
    ],
    home: {
      text: 'Сегодня мы лепили снеговика из бумаги и учились говорить, что на нём надето.',
      phrases: [['Mis see on? — See on müts / sall / porgand.', 'Что это? — Это шапка / шарф / морковка.'], ['Mul on külm!', 'Мне холодно!'], ['Anna palun …!', 'Дай, пожалуйста …!']],
      ask: 'Когда одеваетесь гулять, спросите «Kus on müts?» — пусть покажет и ответит. Стишок: «Üks, kaks, kolm — lumememm on valmis!»',
      note: '24.01 принесите, пожалуйста, одну любимую игрушку (подпишите её).',
    },
  },
  kit: [],
};

const TOYS = [['beachball', 'pall'], ['doll', 'nukk'], ['bear', 'kaisukaru'], ['car', 'auto'], ['train', 'rong'], ['blocks', 'klotsid']];

const KS58_3 = {
  id: 'ks58-003', date: '24.01.2027', iso: '2027-01-24',
  title: 'Mänguasjad', ru: 'Игрушки', form: 'M · Mängutund (игры)',
  opening: 'дети тайком кладут свои игрушки в волшебный мешок — «Kelle oma?»',
  can: 'Ребёнок называет 6 игрушек, говорит «Mul on …», «Mulle meeldib …» и просит в магазине «Palun üks …!».',
  targets: {
    young: '5–6 лет — слово: «Pall!», «Minu oma!»; покупает игрушку словом + «palun».',
    old: '7–8 лет — фраза + вопрос другу: «Mulle meeldib nukk. Mis sulle meeldib?»; продавец в магазине.',
  },
  newWords: ['mänguasi', 'pall', 'nukk', 'kaisukaru', 'auto', 'rong', 'klotsid', 'meeldib'],
  hearOnly: ['pood', 'maksab', 'kelle oma', 'jaam', 'paar', 'mängime', 'tantsib', 'hüppab', 'soe', 'kuum'],
  prepare: {
    box: 'мешок, фишки (по 3 на ребёнка), музыка; 6 игрушек учителя: мяч, кукла, мишка, машинка, поезд, кубики (запас для тех, кто забыл свою)',
    make: 'стол-«магазин» у окна; 4 стула-«станции» для поезда',
    print: '1 лист на ребёнка; комплект memo (1 A4, плотная бумага, 1 раз на группу — хранить в коробке темы)',
    screen: 'E1 игрушки · E2 магазин: цены',
  },
  arrival: {
    do: 'Дети приходят со своей игрушкой и тайком кладут её в мешок у двери (учитель запоминает, чья). Кто забыл — берёт игрушку учителя. На экране E1.',
    say: [['Tere! Kas sul on mänguasi?', 'Привет! У тебя есть игрушка?'], ['Pane see kotti! Tss!', 'Положи в мешок! Тсс!'], ['Tule ringi!', 'Иди в круг!']],
    screen: 'E1',
  },
  part1: [
    { min: 3, name: 'Tere-ring', bank: 0, group: 'ring', screen: '', sheet: '',
      do: '«Tere, tere, Kriksu» + Kriksu спрашивает 3–4 детей «Kuidas läheb?» и «Kas sul on külm?» (повтор 17.01).',
      say: [['Kuidas läheb? — Hästi!', 'Как дела? — Хорошо!'], ['Kas sul on külm? — Ei!', 'Тебе холодно? — Нет!']] },
    { min: 9, name: 'Imekott: kelle oma?', bank: 6, group: 'ring', screen: '', sheet: '',
      do: 'По очереди каждый достаёт из мешка игрушку (не свою) и говорит, что это. Хозяин: «Minu oma!» — забирает. 7–8 добавляют «Mul on kaisukaru.» Мешок идёт по кругу — без пауз.',
      say: [['Mis see on? — See on nukk.', 'Что это? — Это кукла.'], ['Kelle oma? — Minu oma!', 'Чья? — Моя!'], ['Mul on kaisukaru.', 'У меня мишка.']] },
    { min: 4, name: 'Salm: pall hüppab', bank: 12, group: 'stand', screen: '', sheet: '',
      do: 'Стишок с движениями: прыгаем, танцуем, едем паровозом, «спим». Хором, тихо, быстро.',
      say: [['Pall hüppab, nukk tantsib, rong sõidab tšuh-tšuh-tšuh!', 'Мяч прыгает, кукла танцует, поезд едет чух-чух!'], ['Kaisukaru magab — tss!', 'Мишка спит — тсс!']] },
    { min: 6, name: 'Külm – kuum', bank: 8, group: 'ring', screen: 'E1', sheet: '',
      do: 'Один ребёнок выходит за дверь, группа прячет игрушку (мишку). Ищущему подсказывают хором: «Külm! Soe! Kuum!» Нашёл — говорит «See on kaisukaru!». 3 раунда, прячем разные игрушки.',
      say: [['Külm! Soe! Kuum!', 'Холодно! Тепло! Горячо!'], ['See on kaisukaru!', 'Это мишка!']] },
    { min: 8, name: 'Rong', bank: 31, group: 'walk', screen: '', sheet: '',
      do: 'Дети — вагоны, паровоз — учитель с Kriksu. На 4 стульях-станциях лежат игрушки. «Jaam!» — поезд стоит, вагон у станции говорит про игрушку: 5–6 «Pall!»; 7–8 «Mulle meeldib pall.» Едем дальше, пока каждый не скажет 2 раза.',
      say: [['Tšuh-tšuh! Jaam!', 'Чух-чух! Станция!'], ['Mulle meeldib pall.', 'Мне нравится мяч.']] },
    { min: 10, name: 'Leht: minu mänguasi', bank: 0, group: 'tables', screen: '', sheet: 'ül 1',
      do: 'За столы. 6 мин рисуют свою игрушку в рамке (игрушка стоит перед ними). 4 мин показывают соседу: 5–6 «Mul on …!»; 7–8 «Mul on … . Mulle meeldib … . Mis sul on?». Учитель слушает детей недели.',
      say: [['Joonista oma mänguasi!', 'Нарисуй свою игрушку!'], ['Mul on auto. Mis sul on?', 'У меня машинка. А у тебя что?']] },
    { min: 5, name: 'Mänguasjad ärkavad', bank: 4, group: 'stand', screen: '', sheet: '',
      do: 'Музыка — двигаемся; стоп — «Nukk!» все — куклы, «Rong!» — поезд, «Kaisukaru!» — мишка. Слово называет ребёнок 7–8. Потом моем руки.',
      say: [['Kujud! Nukk!', 'Фигуры! Кукла!'], ['Lähme käsi pesema!', 'Идём мыть руки!']] },
  ],
  if1: {
    more: '«Mis on kadunud?» с 6 игрушками учителя.',
    less: '«Rong» — 1 круг (4 мин); рисунок 5 мин + 3 мин говорим.',
  },
  snack: {
    do: 'Руки моем двумя волнами (первые 5 детей уходят в 10:47, во время последнего шага; стол с едой накрыт до 10:00), 15 мин едим. Игрушки «сидят» рядом и тоже «едят». Еда — по списку аллергий.',
    say: [['Head isu!', 'Приятного аппетита!'], ['Kas sa tahad õuna? — Jah, palun!', 'Хочешь яблоко? — Да, пожалуйста!'], ['Mulle maitseb!', 'Мне вкусно!'], ['Kas mängime pärast? — Jah, mängime!', 'Поиграем потом? — Да, поиграем!']],
  },
  part2: [
    { min: 10, name: 'Memo', bank: 16, group: 'ring', screen: '', sheet: '',
      do: '12 больших карточек (комплект) лицом вниз в центре круга. Одна игра на всех: по очереди открывает 2 и обязательно говорит. 5–6: «Pall! Nukk!»; 7–8: «See on pall ja see on nukk.» Пара — «Paar!», забирает.',
      say: [['See on pall ja see on nukk.', 'Это мяч, а это кукла.'], ['Paar!', 'Пара!'], ['Minu kord!', 'Моя очередь!']] },
    { min: 4, name: 'Kriksu ütleb: mänguasjad', bank: 2, group: 'stand', screen: '', sheet: '',
      do: 'Команды-движения игрушек: «Kriksu ütleb: hüppa nagu pall!», «sõida nagu auto!», «tantsi nagu nukk!». Командует ребёнок 7–8.',
      say: [['Kriksu ütleb: hüppa nagu pall!', 'Kriksu говорит: прыгай как мяч!'], ['Tantsi nagu nukk!', 'Танцуй как кукла!']] },
    { min: 13, name: 'Mänguasjapood', bank: 17, group: 'walk', screen: 'E2', sheet: '',
      do: 'Стол = магазин, на нём игрушки учителя, цены на экране (1–3 фишки). У каждого 3 фишки. 2 мин — учитель продавец (образец). Потом 2 продавца 7–8 лет, остальные покупают по одной игрушке и сразу «возвращают» (tagasi) — магазин не кончается. Через 5 мин новые продавцы.',
      say: [['Tere! Palun üks pall!', 'Здравствуйте! Мяч, пожалуйста!'], ['Palun! See maksab kaks.', 'Пожалуйста! Это стоит две.'], ['Aitäh! Head aega!', 'Спасибо! До свидания!']] },
    { min: 6, name: 'Leht: mulle meeldib', bank: 0, group: 'ring', screen: 'E1', sheet: 'ül 2',
      do: 'Листы на ковёр. Закрась кружок у игрушки, которая нравится, и скажи. 7–8 спрашивают соседа «Mis sulle meeldib?».',
      say: [['Mulle meeldib nukk.', 'Мне нравится кукла.'], ['Mis sulle meeldib?', 'Что тебе нравится?']] },
    { min: 7, name: 'Näita ja räägi: minu mänguasi', bank: 25, group: 'stand', screen: '', sheet: '',
      do: 'Все стоят в кругу; ребёнок со СВОЕЙ игрушкой выходит в центр («станция», как в поезде): 2 фразы. 5–6: «Mul on auto!»; 7–8: «Mul on auto. Mulle meeldib auto.» Kriksu хлопает. ~40 сек на ребёнка.',
      say: [['Mul on auto. Mulle meeldib auto.', 'У меня машинка. Мне нравится машинка.'], ['Tubli!', 'Молодец!']] },
    { min: 5, name: 'Lõpp: mida me täna ütlesime?', bank: 0, group: 'ring', screen: '', sheet: '',
      do: 'Каждый говорит одну фразу дня. Песня «Head aega». Проверяем, что каждый забрал СВОЮ игрушку: «Kelle oma?» — «Minu oma!».',
      say: [['Kelle oma? — Minu oma!', 'Чья? — Моя!'], ['Head aega! Näeme!', 'До свидания! Увидимся!']] },
  ],
  if2: {
    more: '«Kes aias?» с игрушками: водящий спрашивает, дети отвечают названием игрушки.',
    less: 'Магазин — один круг продавцов (8 мин); «Näita ja räägi» — только дети недели.',
  },
  goodbye: {
    do: 'Одеваемся, игрушка в руках. Учитель отдаёт детей родителям.',
    say: [['Head aega! Näeme pühapäeval!', 'До свидания! Увидимся в воскресенье!']],
  },
  stuck: 'Младшему — показать игрушку и назвать её вместе; «Pall!» = уровень 2. В магазине робкий ребёнок покупает вместе с Kriksu.',
  home: 'Ребёнок называет дома свои игрушки: «See on … . Mulle meeldib …».',
  screens: [
    { id: 'E1', title: 'Mänguasjad', kind: 'frames', items: TOYS.map(([img, say]) => ({ img: ka(img), say })) },
    { id: 'E2', title: 'Mänguasjapood', kind: 'shop', items: TOYS.map(([img, say], i) => ({ img: ka(img), say, price: [2, 3, 3, 2, 3, 1][i] })) },
  ],
  child: {
    sub: 'Mängutund',
    sections: [
      { type: 'drawbox', n: 1, title: 'Minu mänguasi', how: 'Нарисуй свою игрушку. Покажи и скажи', bubble: 'Mul on …!', img: ka('kriksu-happy') },
      { type: 'frames', n: 2, title: 'Mulle meeldib …', how: 'Закрась кружок у игрушки, которая нравится, и скажи', cols: 3, dots: true, items: TOYS.map(([img, say]) => ({ img: ka(img), say })) },
    ],
    home: {
      text: 'Сегодня дети принесли свои игрушки, играли в memo и в магазин игрушек.',
      phrases: [['Mul on kaisukaru.', 'У меня мишка.'], ['Mulle meeldib pall.', 'Мне нравится мяч.'], ['Palun üks auto! — Palun! — Aitäh!', 'Машинку, пожалуйста! — Пожалуйста! — Спасибо!']],
      ask: 'Поиграйте дома в магазин: вы продавец, ребёнок покупает «Palun üks …!». Стишок: «Pall hüppab, nukk tantsib, rong sõidab tšuh-tšuh-tšuh!»',
      note: '',
    },
  },
  kit: [
    { title: 'Memo · 12 kaarti', how: 'Плотная бумага, 1 раз на группу; разрезать по линиям, хранить в коробке «Mänguasjad».', cards: [...TOYS, ...TOYS].map(([img, say]) => ({ img: ka(img), say })), cols: 3 },
  ],
};

// ───────────────────────────── Pühapäeviti 8–11 ─────────────────────────────

const KS811_1 = {
  id: 'ks811-001', date: '10.01.2027', iso: '2027-01-10',
  title: 'Minu vaheaeg', ru: 'Мои каникулы', form: 'N · Näita ja räägi',
  opening: 'учитель сам показывает вещь с каникул и рассказывает 30 сек — дети задают вопросы',
  can: 'Ребёнок говорит 2–3 предложения о каникулах (2 готовые формы прошлого: käisin, meeldis) и рассказывает по рисунку 20 секунд.',
  newWords: ['vaheaeg', 'vaheajal', 'käisin', 'olin', 'meeldis', 'pidu', 'kodus', 'film', 'kõige parem', 'kellega'],
  hearOnly: ['reportaaž', 'tema', 'talle', 'riie', 'õues'],
  prepare: {
    box: 'игрушечный микрофон, мягкий мяч, таймер (телефон) на 20 сек',
    make: 'одна своя вещь с каникул (билет, шишка, ёлочная игрушка или фото); 4 угла комнаты — листки A4 со словами lumi / pidu / film / kodus olla',
    print: '1 лист на ребёнка + карандаши; комплект «20 küsimust» (1 A4, разрезать, 1 раз на группу)',
    screen: 'E1 вопросы · E2 план рассказа · E3 четыре угла',
  },
  arrival: {
    do: 'Дети раздеваются, садятся в круг. На экране E1 — вопросы дня. Учитель поздравляет с Новым годом по-эстонски.',
    say: [['Tere! Head uut aastat!', 'Привет! С Новым годом!'], ['Kuidas läheb?', 'Как дела?']],
    screen: 'E1',
  },
  part1: [
    { min: 5, name: 'Tere-ring: detsembri küsimused', bank: 13, group: 'ring', screen: '', sheet: '',
      do: 'Мяч: учитель бросает каждому один вопрос декабря (о себе, одежда, погода). Ответ — полным предложением.',
      say: [['Mis su nimi on? Kui vana sa oled?', 'Как тебя зовут? Сколько тебе лет?'], ['Mis sul täna seljas on? — Mul on seljas kampsun.', 'Что на тебе надето? — На мне свитер.'], ['Mis ilm täna on?', 'Какая сегодня погода?']] },
    { min: 5, name: 'Õpetaja näitab ja räägib', bank: 25, group: 'ring', screen: 'E2', sheet: '',
      do: 'Учитель показывает свою вещь с каникул и говорит 30 сек по плану E2 (3 значка). Дети задают 1–2 вопроса; учитель подсказывает начало вопроса.',
      say: [['Vaheajal käisin Tartus.', 'На каникулах я ездила в Тарту.'], ['Mulle meeldis lumi.', 'Мне понравился снег.'], ['Kas teil on küsimus?', 'Есть вопрос?']] },
    { min: 10, name: 'Reporter paaris', bank: 32, group: 'pairs', screen: 'E1', sheet: 'ül 1',
      do: 'Пары (учитель называет пары заранее: сильный + слабый). Репортёр задаёт 3 вопроса с листа, пишет ответ одним словом. Через 4 мин меняются. Микрофон — игрушечный или фломастер. Учитель слушает детей недели.',
      say: [['Kus sa käisid? — Ma käisin …', 'Где ты был? — Я был(а) …'], ['Mis sulle meeldis? — Mulle meeldis …', 'Что тебе понравилось? — Мне понравилось …'], ['Kas sa olid kodus? — Jah, olin. / Ei olnud.', 'Ты был(а) дома? — Да / Нет.']] },
    { min: 6, name: 'Reportaaž', bank: 32, group: 'ring', screen: '', sheet: '',
      do: '4–5 репортёров рассказывают группе о партнёре по листу (остальные — во 2-й части в «Näita ja räägi»).',
      say: [['Tema nimi on … .', 'Его/её зовут …'], ['Vaheajal ta käis … . Talle meeldis …', 'На каникулах он/она был(а) … . Ему/ей понравилось …']] },
    { min: 8, name: 'Neli nurka', bank: 34, group: 'stand', screen: 'E3', sheet: '',
      do: '«Mis oli vaheajal kõige parem?» — каждый идёт в свой угол (lumi / pidu / film / kodus olla). В углу говорит соседу фразу, потом по одному от угла — группе.',
      say: [['Mis oli vaheajal kõige parem?', 'Что на каникулах было лучше всего?'], ['Kõige parem oli lumi / pidu / film / kodus olla.', 'Лучше всего был снег / праздник / фильм / быть дома.'], ['Mulle meeldis pidu, sest see oli lõbus.', 'Мне понравился праздник, потому что было весело.']] },
    { min: 11, name: 'Leht: joonista ja valmista ette', bank: 0, group: 'tables', screen: 'E2', sheet: 'ül 2',
      do: 'За столы. 7 мин рисуют одну картинку каникул (это опора для «Näita ja räägi»). 4 мин — шёпотом репетируют рассказ по плану (3 строки на листе). Учитель пишет на доске слова, которые спрашивают дети. Потом моем руки.',
      say: [['Joonista oma vaheaeg!', 'Нарисуй свои каникулы!'], ['Kuidas on eesti keeles …?', 'Как по-эстонски …?']] },
  ],
  if1: {
    more: '«Lauseahel»: «Vaheajal käisin …» — следующий повторяет и добавляет своё.',
    less: 'Reportaaž — только 2 пары; рисунок 5 мин (дорисуют дома).',
  },
  snack: {
    do: 'Руки моем двумя волнами (первые 5 детей уходят в 10:47, во время последнего шага; стол с едой накрыт до 10:00), 15 мин едим. Только по-эстонски; учитель за столом задаёт вопросы о каникулах тем, кто ещё не говорил. Еда — по списку аллергий.',
    say: [['Head isu!', 'Приятного аппетита!'], ['Mida sa tahad? — Ma tahan võileiba.', 'Что ты хочешь? — Бутерброд.'], ['Kas ma tohin veel võtta? — Jah, palun!', 'Можно ещё взять? — Да, пожалуйста!'], ['Aitäh, see oli väga hea!', 'Спасибо, было очень вкусно!']],
  },
  part2: [
    { min: 4, name: 'Proov paaris', bank: 0, group: 'pairs', screen: 'E2', sheet: 'ül 2',
      do: 'Рассказывают партнёру по своему рисунку 20 сек, партнёр задаёт 1 вопрос. Меняются.',
      say: [['Minu pildil on …', 'На моей картинке …'], ['Kellega sa käisid? — Emaga.', 'С кем ты ездил? — С мамой.']] },
    { min: 14, name: 'Näita ja räägi · 20 sek', bank: 25, group: 'ring', screen: 'E2', sheet: 'ül 2',
      do: 'Каждый выходит с рисунком и говорит 20 сек по плану (таймер). Вопрос задаёт тот, кто выступает следующим, — все слушают. Учитель отмечает детей недели (п. 4 листа наблюдения). Больше 10 детей — остальные 17.01 в начале.',
      say: [['Vaheajal käisin … . Mulle meeldis … .', 'На каникулах я был(а) … . Мне понравилось …'], ['Kas sulle meeldis? — Jah, väga!', 'Тебе понравилось? — Да, очень!'], ['Aitäh! Tubli!', 'Спасибо! Молодец!']] },
    { min: 4, name: 'Kujud: mida ma teen?', bank: 4, group: 'stand', screen: '', sheet: '',
      do: 'Музыка — двигаемся; стоп — учитель (потом ребёнок) называет действие, все показывают. Слова следующего воскресенья — на слух.',
      say: [['Kelgutan! Magan! Söön! Tantsin!', 'Катаюсь на санках! Сплю! Ем! Танцую!']] },
    { min: 10, name: '20 küsimust', bank: 23, group: 'ring', screen: '', sheet: '',
      do: 'Ребёнок тянет карточку (комплект: зимние вещи) и не показывает. Группа угадывает вопросами только «jah / ei». Угадавший тянет следующую.',
      say: [['Kas see on suur? — Jah. / Ei.', 'Это большое? — Да / Нет.'], ['Kas see on valge? Kas see on õues?', 'Это белое? Это на улице?'], ['Kas see on lumememm? — Jah!', 'Это снеговик? — Да!']] },
    { min: 9, name: 'Kuum tool: vaheaeg', bank: 24, group: 'ring', screen: 'E1', sheet: '',
      do: 'Стул в центре. Кто ещё мало говорил — садится на «горячий стул» (~1 мин), группа спрашивает о каникулах: каждый вопрос — другой ребёнок. 5–6 человек.',
      say: [['Kus sa vaheajal käisid?', 'Где ты был на каникулах?'], ['Kellega sa käisid?', 'С кем ты ездил?'], ['Mis oli kõige parem?', 'Что было лучше всего?']] },
    { min: 4, name: 'Lõpp: täna oskan …', bank: 0, group: 'ring', screen: '', sheet: '',
      do: 'Каждый одно предложение «Täna oskan …». Листы домой — показываем уголок родителям.',
      say: [['Täna oskan rääkida oma vaheajast.', 'Сегодня я умею рассказать о каникулах.'], ['Head aega! Näeme!', 'До свидания! Увидимся!']] },
  ],
  if2: {
    more: '«Küsimuspall» с вопросами дня (E1).',
    less: '20 küsimust — 6 мин; Kuum tool — 3 ребёнка.',
  },
  goodbye: {
    do: 'Одеваемся, учитель прощается с каждым у двери по-эстонски.',
    say: [['Head aega! Näeme pühapäeval!', 'До свидания! Увидимся в воскресенье!']],
  },
  stuck: 'Не говорит о каникулах (не было поездок, грустные праздники) — можно о любом дне: «Ma olin kodus. Mulle meeldis film.» Подарки и Новый год не сравниваем.',
  home: 'Ребёнок рассказывает дома по рисунку 20 сек по-эстонски.',
  screens: [
    { id: 'E1', title: 'Minu vaheaeg', kind: 'questions', items: ['Kus sa käisid?', 'Mis sulle meeldis?', 'Kas sa olid kodus?', 'Kellega sa käisid?'] },
    { id: 'E2', title: 'Näita ja räägi · 20 sek', kind: 'plan', items: [
      { n: 1, text: 'Vaheajal käisin … / olin kodus.' },
      { n: 2, text: 'Mulle meeldis …' },
      { n: 3, text: 'Minu pildil on …' },
    ] },
    { id: 'E3', title: 'Mis oli vaheajal kõige parem?', kind: 'frames', items: [
      { img: ka('snowflake'), say: 'lumi' }, { img: ka('balloons'), say: 'pidu' }, { img: ka('film'), say: 'film' }, { img: ka('house'), say: 'kodus olla' },
    ] },
  ],
  child: {
    sub: 'Näita ja räägi',
    sections: [
      { type: 'interview', n: 1, title: 'Reporter', how: 'Спроси партнёра и запиши ответ одним словом', partner: true, rows: ['Kus sa käisid?', 'Mis sulle meeldis?', 'Kas sa olid kodus?'] },
      { type: 'drawplan', n: 2, title: 'Minu vaheaeg · 20 sek', how: 'Нарисуй одну картинку каникул. Расскажи по плану', plan: [
        { n: 1, text: 'Vaheajal käisin … / olin kodus.' },
        { n: 2, text: 'Mulle meeldis …' },
        { n: 3, text: 'Minu pildil on …' },
      ], bank: [['Kus?', 'Tallinnas · Tartus · Narvas · kinos · poes · õues · vanaema juures'], ['Mis?', 'lumi · pidu · film · kuusk · kelk · mäng · sõbrad']] },
    ],
    home: {
      text: 'Сегодня дети брали интервью друг у друга о каникулах и рассказывали 20 секунд по своему рисунку.',
      phrases: [['Kus sa vaheajal käisid?', 'Где ты был на каникулах?'], ['Vaheajal käisin … / olin kodus.', 'На каникулах я был(а) … / был(а) дома.'], ['Mulle meeldis …', 'Мне понравилось …']],
      ask: 'Попросите рассказать по рисунку по-эстонски и задайте один вопрос: «Kas sulle meeldis?»',
      note: '',
    },
  },
  kit: [
    { title: '20 küsimust · 8 kaarti', how: '1 A4, разрезать, 1 раз на группу; хранить в коробке «Talv».', cards: [['snowman', 'lumememm'], ['mittens', 'kindad'], ['hat', 'müts'], ['snowflake', 'lumehelves'], ['christmastree', 'kuusk'], ['boots', 'saapad'], ['jacket', 'jope'], ['sun', 'päike']].map(([img, say]) => ({ img: ka(img), say })), cols: 4 },
  ],
};

const KS811_2 = {
  id: 'ks811-002', date: '17.01.2027', iso: '2027-01-17',
  title: 'Talverõõmud', ru: 'Зимние радости', form: 'S · Stseen (большая картинка)',
  opening: 'пантомима учителя: молча катается на санках и коньках — дети угадывают',
  can: 'Ребёнок называет 6 зимних занятий, спрашивает «Kas sa oskad …?», приглашает друга и отказывается с «sest».',
  newWords: ['kelgutama', 'uisutama', 'suusatama', 'lumelinn', 'lumepall', 'kakao', 'oskan', 'trenn', 'sest', 'mäel'],
  hearOnly: ['tihti', 'kahju', 'ettevaatust', 'mitu last', 'lõbus'],
  prepare: {
    box: 'мягкий мяч, 2 игрушечных телефона, музыка',
    make: 'какао или тёплый чай на перекус (по списку аллергий)',
    print: '1 лист на ребёнка + карандаши (ül 1 — с собой по классу)',
    screen: 'E1 сцена «Talvepäev mäel» · E2 «Telefonis» · E3 «Minu talv»',
  },
  arrival: {
    do: 'Дети раздеваются, садятся в круг. На экране E1 сцена; учитель спрашивает пришедших про погоду. Кто не выступил 10.01 — готовит свой рисунок (2 мин в начале 1. osa).',
    say: [['Tere! Kas väljas on külm?', 'Привет! На улице холодно?'], ['Vaata pilti!', 'Посмотри на картинку!']],
    screen: 'E1',
  },
  part1: [
    { min: 4, name: 'Tere-ring: mis sa vaheajal tegid?', bank: 13, group: 'ring', screen: '', sheet: '',
      do: 'Мяч: вопросы прошлого раза. Кто не успел 10.01 — его 20 сек «Näita ja räägi» здесь (если таких больше двух — в «kui aega jääb»).',
      say: [['Kus sa vaheajal käisid?', 'Где ты был на каникулах?'], ['Mis sulle meeldis?', 'Что тебе понравилось?']] },
    { min: 6, name: 'Pantomiim: mida ma teen?', bank: 33, group: 'ring', screen: '', sheet: '',
      do: 'Учитель молча показывает 6 действий. Дети угадывают (можно по-русски) — учитель даёт фразу, все повторяют с жестом. Потом 3–4 ребёнка показывают сами, группа: «Sa uisutad!»',
      say: [['Mida ma teen? — Sa kelgutad!', 'Что я делаю? — Ты катаешься на санках!'], ['Ma uisutan / suusatan.', 'Я катаюсь на коньках / на лыжах.'], ['Ma ehitan lumelinna. Ma viskan lumepalle. Ma joon kakaod.', 'Строю снежную крепость. Бросаю снежки. Пью какао.']] },
    { min: 9, name: 'Pildijutt: talvepäev mäel', bank: 9, group: 'ring', screen: 'E1', sheet: '',
      do: 'Сцена на экране и на листе. «Kes mida teeb?» — находим 6 мест по номерам. Потом дети задают вопросы друг другу по картинке. Пока сцены нет («Pilt tuleb») — «живая картина»: 6 детей замирают на местах 1–6 с действием из пантомимы, остальные отвечают «Kes mida teeb?».',
      say: [['Mida Mia teeb? — Mia uisutab.', 'Что делает Миа? — Миа катается на коньках.'], ['Mitu last kelgutab? — Kaks.', 'Сколько детей катается на санках? — Двое.'], ['Kus on Kriksu?', 'Где Kriksu?']] },
    { min: 7, name: 'Kas sa oskad?', bank: 13, group: 'stand', screen: '', sheet: '',
      do: 'Мяч стоя: «Kas sa oskad …?» — ответ «Jah, oskan. / Ei, ma ei oska.» и свой вопрос следующему.',
      say: [['Kas sa oskad uisutada?', 'Ты умеешь кататься на коньках?'], ['Jah, oskan. / Ei, ma ei oska.', 'Да, умею / Нет, не умею.']] },
    { min: 12, name: 'Leia keegi, kes …', bank: 20, group: 'walk', screen: 'E1', sheet: 'ül 1',
      do: 'С листом и карандашом ходят по классу. Одному другу — один вопрос; «Jah!» — пишет имя. Цель: 6 имён. Учитель тоже ходит и слушает детей недели (п. 2).',
      say: [['Kas sa kelgutad tihti?', 'Ты часто катаешься на санках?'], ['Kas sa oskad suusatada?', 'Ты умеешь кататься на лыжах?'], ['Kas sa jood talvel kakaod?', 'Ты пьёшь зимой какао?']] },
    { min: 7, name: 'Tõuse püsti, kui …', bank: 0, group: 'stand', screen: '', sheet: '',
      do: 'Итоги опроса движением: «Tõuse püsti, kui sa oskad uisutada!» — встают; считаем; один говорит по листу «Ka … oskab uisutada». Потом моем руки.',
      say: [['Tõuse püsti, kui sa oskad uisutada!', 'Встань, если умеешь кататься на коньках!'], ['Mitu last oskab uisutada? — Viis.', 'Сколько детей умеет? — Пятеро.'], ['Ka … oskab uisutada.', '… тоже умеет кататься на коньках.']] },
  ],
  if1: {
    more: '«Kujud»: стоп — «Uisutame! Suusatame!».',
    less: 'Pildijutt — 6 мин; «Kas sa oskad?» — один круг (4 мин).',
  },
  snack: {
    do: 'Руки моем двумя волнами (первые 5 детей уходят в 10:47, во время последнего шага; стол с едой накрыт до 10:00), 15 мин — какао (или чай) и перекус. Только по-эстонски. Какао — по списку аллергий, запасной вариант — чай.',
    say: [['Head isu!', 'Приятного аппетита!'], ['Kas sa tahad kakaod? — Jah, palun!', 'Хочешь какао? — Да, пожалуйста!'], ['Kakao on kuum! Ettevaatust!', 'Какао горячее! Осторожно!'], ['Mulle maitseb kakao.', 'Мне нравится (на вкус) какао.']] },
  part2: [
    { min: 13, name: 'Telefonis', bank: 0, group: 'pairs', screen: 'E2', sheet: 'ül 2',
      do: '2 мин — учитель и сильный ребёнок показывают звонок на 2 телефонах. 8 мин пары: A приглашает, B соглашается (и спрашивает время) или отказывается с «sest»; меняются ролями, потом меняют партнёра (2 раза). 3 мин — 2 пары показывают классу.',
      say: [['Tere, siin Mia! Kas sa tuled kelgutama?', 'Привет, это Миа! Пойдёшь кататься на санках?'], ['Jah, tulen! Mis kell? — Kell kolm. Näeme mäel!', 'Да, приду! Во сколько? — В три. Увидимся на горке!'], ['Ei saa, sest mul on trenn. — Kahju!', 'Не могу, потому что у меня тренировка. — Жаль!']] },
    { min: 4, name: 'Kujud', bank: 4, group: 'stand', screen: '', sheet: '',
      do: 'Музыка — двигаемся; стоп — ребёнок называет действие, все показывают.',
      say: [['Uisutame! Suusatame! Kelgutame!', 'Катаемся на коньках / лыжах / санках!']] },
    { min: 15, name: 'Minu talv · kiirkohtingud', bank: 25, group: 'pairs', screen: 'E3', sheet: 'ül 3',
      do: '4 мин — каждый дописывает план (ül 3) одним-двумя словами. 8 мин — два круга (внутренний и внешний) лицом друг к другу: 20 сек рассказ, партнёр задаёт 1 вопрос, внешний круг шаг вправо — 4 смены. Говорят все одновременно. 3 мин — 2–3 добровольца группе.',
      say: [['Talvel meeldib mulle kelgutada, sest see on lõbus.', 'Зимой мне нравится кататься на санках, потому что это весело.'], ['Aga mulle ei meeldi külm.', 'А холод мне не нравится.'], ['Vaheta!', 'Меняемся!']] },
    { min: 8, name: 'Lauseahel', bank: 26, group: 'ring', screen: '', sheet: '',
      do: 'Первый: «Talvel kelgutan.» Следующий повторяет и добавляет. Забыл — группа подсказывает жестом. Больше 8 детей — два круга.',
      say: [['Talvel kelgutan.', 'Зимой я катаюсь на санках.'], ['Talvel kelgutan ja uisutan.', 'Зимой я катаюсь на санках и на коньках.']] },
    { min: 5, name: 'Lõpp: täna oskan …', bank: 0, group: 'ring', screen: '', sheet: '',
      do: 'Каждый одно предложение «Täna oskan …». Листы домой, уголок для родителей.',
      say: [['Täna oskan sõpra kutsuda.', 'Сегодня я умею пригласить друга.'], ['Head aega! Näeme!', 'До свидания! Увидимся!']] },
  ],
  if2: {
    more: '«Mida ma teen?» — пантомима парами: один показывает, другой говорит «Sa …!».',
    less: 'Kiirkohtingud — 2 смены; Lauseahel убрать.',
  },
  goodbye: {
    do: 'Одеваемся; учитель прощается и «приглашает» каждого: «Kas sa tuled järgmisel pühapäeval?» — «Jah, tulen!».',
    say: [['Kas sa tuled järgmisel pühapäeval? — Jah, tulen!', 'Придёшь в следующее воскресенье? — Да, приду!']],
  },
  stuck: 'Слабому — карточка-опора (ül 2 на листе); в «Leia keegi» можно читать вопрос с листа. Форму на -ma не объясняем: «tuled kelgutama» — готовая фраза.',
  home: 'Ребёнок «звонит» родителю и приглашает кататься: «Kas sa tuled uisutama?».',
  screens: [
    { id: 'E1', title: 'Talvepäev mäel', kind: 'scene', ph: 'ks811-02-scene', bubbles: ['Mida Mia teeb?', 'Mia uisutab!'] },
    { id: 'E2', title: 'Telefonis', kind: 'dialog', lines: [['A', 'Tere, siin …! Kas sa tuled kelgutama?'], ['B', 'Jah, tulen! Mis kell?'], ['A', 'Kell kolm. Näeme mäel!'], ['B', 'Ei saa, sest mul on trenn.'], ['A', 'Kahju! Head aega!']] },
    { id: 'E3', title: 'Minu talv · 20 sek', kind: 'plan', items: [
      { n: 1, img: ka('heart'), text: 'Talvel meeldib mulle …,' },
      { n: 2, text: 'sest see on …' },
      { n: 3, img: ka('heart'), cross: true, text: 'Aga mulle ei meeldi …' },
    ] },
  ],
  child: {
    sub: 'Stseen',
    sections: [
      { type: 'scene', ph: 'ks811-02-scene', numbers: 6, bubbles: [{ text: 'Mida Mia teeb?', who: '' }, { text: 'Mia uisutab!', who: '', right: true }] },
      { type: 'find', n: 1, title: 'Leia keegi, kes …', how: 'Спроси «Kas sa …?». Ответ «Jah!» — запиши имя', rows: [
        ['1', 'kelgutab tihti'], ['2', 'oskab uisutada'], ['3', 'oskab suusatada'], ['4', 'oskab lumelinna ehitada'], ['5', 'viskab lumepalle'], ['6', 'joob talvel kakaod'],
      ] },
      { type: 'row', items: [
        { type: 'dialog', n: 2, title: 'Telefonis', lines: [['A', 'Tere, siin …! Kas sa tuled kelgutama?'], ['B', 'Jah, tulen! Mis kell?', true], ['A', 'Kell kolm. Näeme mäel!'], ['B', 'Ei saa, sest mul on …', true], ['A', 'Kahju! Head aega!']] },
        { type: 'plan', n: 3, title: 'Minu talv · 20 sek', items: [
          { img: ka('heart'), text: 'Talvel meeldib mulle' },
          { text: 'sest see on' },
          { img: ka('heart'), cross: true, text: 'Aga mulle ei meeldi' },
        ], bank: 'kelgutada · uisutada · suusatada · lumepalle visata · lõbus · ilus · külm' },
      ] },
    ],
    home: {
      text: 'Сегодня говорили о зимних занятиях и учились приглашать друга по телефону.',
      phrases: [['Mis sulle talvel meeldib? — Mulle meeldib kelgutada, sest …', 'Что тебе нравится зимой? — Кататься на санках, потому что …'], ['Kas sa tuled uisutama?', 'Пойдёшь кататься на коньках?'], ['Ei saa, sest …', 'Не могу, потому что …']],
      ask: 'Пусть ребёнок «позвонит» и пригласит вас кататься; ответьте «Ei saa, sest …».',
      note: '',
    },
  },
  kit: [],
};

const SCHOOL_THINGS = [['pencil', 'pliiats'], ['notebook', 'vihik'], ['scissors', 'käärid'], ['backpack', 'koolikott']];
const SUBJECTS = ['matemaatika', 'eesti keel', 'vene keel', 'kehaline kasvatus', 'kunst', 'muusika'];
const MIA = [['matemaatika', 'eesti keel', 'kunst'], ['vene keel', 'kehaline kasvatus', 'kunst'], ['eesti keel', 'matemaatika', 'muusika']];
const MARK = [['eesti keel', 'matemaatika', 'kehaline kasvatus'], ['matemaatika', 'vene keel', 'kunst'], ['muusika', 'eesti keel', 'kunst']];

const KS811_3 = {
  id: 'ks811-003', date: '24.01.2027', iso: '2027-01-24',
  title: 'Minu koolipäev', ru: 'Мой школьный день', form: 'R · Rollimäng (класс)',
  opening: 'загадочный рюкзак учителя: «Mis on minu koolikotis?» — дети угадывают вопросами',
  can: 'Ребёнок называет школьные вещи и предметы, отвечает «Jah, on. / Ei ole.», просит разрешения «Kas ma tohin …?» и рассказывает о любимом предмете с «sest».',
  newWords: ['koolikott', 'pliiats', 'vihik', 'käärid', 'tund', 'tunniplaan', 'lemmikaine', 'kehaline kasvatus', 'kunst', 'tohin'],
  hearOnly: ['esmaspäeval', 'teisipäeval', 'kolmapäeval', 'mõlemal', 'vaikselt', 'lihtne', 'huvitav', 'Mul ei ole pliiatsit (готовая фраза)'],
  prepare: {
    box: 'мягкий мяч, музыка, бейдж «ÕPETAJA» (или шляпа)',
    make: 'рюкзак: пенал, тетрадь, книга, ножницы, ластик, линейка + 1 «лишняя» вещь (банан); стул «Kuum tool»; E4 — 6 предметов с номерами',
    print: '1 лист на ребёнка; комплект A/B «Tunniplaan» (1 A4 = 1 пара, напечатать по числу пар, хранить в коробке «Kool»)',
    screen: 'E1 школьные вещи · E2 «Kas sul on …?» · E3 «Kas ma tohin …?» · E4 предметы с номерами · E5 вопросы «Kuum tool»',
  },
  arrival: {
    do: 'Дети раздеваются, садятся в круг; рюкзак учителя стоит закрытым в центре. На экране E1.',
    say: [['Tere! Kuidas koolis läheb?', 'Привет! Как дела в школе?'], ['Tule ringi!', 'Иди в круг!']],
    screen: 'E1',
  },
  part1: [
    { min: 4, name: 'Tere-ring: talv', bank: 13, group: 'ring', screen: '', sheet: '',
      do: 'Мяч: вопросы 17.01 — каждый отвечает и задаёт вопрос следующему.',
      say: [['Kas sa oskad uisutada?', 'Ты умеешь кататься на коньках?'], ['Mis sulle talvel meeldib?', 'Что тебе нравится зимой?']] },
    { min: 6, name: 'Õpetaja koolikott', bank: 0, group: 'ring', screen: '', sheet: '',
      do: '«Mis on minu koolikotis?» — дети угадывают вопросами «Kas seal on …?». Угадали — учитель достаёт вещь, все называют. Последним — банан: «Ei! See on banaan!»',
      say: [['Kas seal on pliiats? — Jah, on! / Ei ole.', 'Там есть карандаш? — Да! / Нет.'], ['See on vihik.', 'Это тетрадь.']] },
    { min: 5, name: 'Puuduta!', bank: 3, group: 'stand', screen: 'E1', sheet: '',
      do: 'Вещи из рюкзака разложены по классу. «Puuduta pliiatsit!» — бегут, касаются, говорят «See on pliiats!». Со 2-го круга командует ребёнок.',
      say: [['Puuduta pliiatsit / vihikut / raamatut!', 'Дотронься до карандаша / тетради / книги!'], ['Puuduta kääre / lauda!', 'Дотронься до ножниц / стола!']] },
    { min: 8, name: 'Leht: koolikott', bank: 0, group: 'pairs', screen: 'E2', sheet: 'ül 1',
      do: 'Пары за столами. Думаем о своём школьном рюкзаке. A спрашивает «Kas sul on …?», B отвечает коротко, A ставит галочку «on / ei ole». Меняются. Только короткие ответы — форму «ei ole + …t» не разбираем.',
      say: [['Kas sul on käärid? — Jah, on.', 'У тебя есть ножницы? — Да, есть.'], ['Kas sul on vihik? — Ei ole.', 'У тебя есть тетрадь? — Нет.']] },
    { min: 14, name: 'Kool tagurpidi', bank: 0, group: 'ring', screen: 'E3', sheet: 'ül 2',
      do: '6 мин: «школа наоборот» — учитель играет шумного ученика, дети по очереди (бейдж, 1 мин) — учителя: разрешают или нет, делают замечания по E3. 8 мин пары: A — ученик (просьбы с листа ül 2), B — учитель, отвечает; меняются.',
      say: [['Kas ma tohin tualetti minna? — Jah, mine.', 'Можно выйти в туалет? — Да, иди.'], ['Kas ma tohin pliiatsi võtta? — Jah, võta.', 'Можно взять карандаш? — Да, бери.'], ['Ei, oota natuke! Palun ole vaikselt!', 'Нет, подожди! Пожалуйста, тише!']] },
    { min: 8, name: 'Kriksu ütleb: tunnis', bank: 2, group: 'stand', screen: '', sheet: '',
      do: 'Команды урока с «Kriksu ütleb …». Командуют дети по очереди. Потом моем руки.',
      say: [['Kriksu ütleb: tõuse püsti! Istu maha!', 'Kriksu говорит: встань! Сядь!'], ['Tõsta käsi üles! Võta vihik välja!', 'Подними руку! Достань тетрадь!']] },
  ],
  if1: {
    more: '«Mis on kadunud?» со школьными вещами.',
    less: 'Puuduta — 3 мин; «Kool tagurpidi» в парах — 5 мин.',
  },
  snack: {
    do: 'Руки моем двумя волнами (первые 5 детей уходят в 10:47, во время последнего шага; стол с едой накрыт до 10:00), 15 мин едим. «Школа наоборот» продолжается: каждый просит разрешения «Kas ma tohin …?». Еда — по списку аллергий.',
    say: [['Head isu!', 'Приятного аппетита!'], ['Kas ma tohin veel teed võtta? — Jah, palun!', 'Можно ещё чаю? — Да, пожалуйста!'], ['Kas ma tohin siia istuda?', 'Можно сюда сесть?'], ['Aitäh!', 'Спасибо!']],
  },
  part2: [
    { min: 14, name: 'Infolünk: Mia ja Mark', bank: 21, group: 'pairs', screen: 'E4', sheet: 'ül 3',
      do: 'Карточки A/B (комплект). A — Mia, B — Mark; свой план не показывать! 2 мин образец с учителем. 9 мин: по очереди спрашивают про каждый день и пишут в таблицу на листе НОМЕР предмета с экрана E4 (не слово). 3 мин проверка: «Mis tunnid on teil mõlemal esmaspäeval?» — «Matemaatika ja eesti keel!»',
      say: [['Mis tunnid sul esmaspäeval on?', 'Какие у тебя уроки в понедельник?'], ['Esmaspäeval on mul matemaatika, eesti keel ja kunst.', 'В понедельник у меня математика, эстонский и рисование.'], ['Mis tunnid on teil mõlemal? — Matemaatika ja eesti keel!', 'Какие уроки у вас обоих? — Математика и эстонский!']] },
    { min: 4, name: 'Tunnid liikudes', bank: 0, group: 'stand', screen: 'E4', sheet: '',
      do: 'Учитель (потом ребёнок) называет предмет — все показывают: matemaatika — считаем на пальцах, kehaline kasvatus — прыгаем, muusika — поём, kunst — рисуем в воздухе, eesti keel — «читаем», vene keel — «пишем».',
      say: [['Matemaatika! Kehaline kasvatus! Muusika!', 'Математика! Физкультура! Музыка!']] },
    { min: 3, name: 'Leht: minu lemmikaine', bank: 0, group: 'ring', screen: 'E4', sheet: 'ül 4',
      do: 'Обвести свой любимый предмет и выбрать конец фразы «sest see on …».',
      say: [['Minu lemmikaine on kunst, sest see on huvitav.', 'Мой любимый предмет — рисование, потому что это интересно.']] },
    { min: 12, name: 'Kuum tool', bank: 24, group: 'ring', screen: 'E5', sheet: 'ül 4',
      do: 'Один на «горячем стуле» ~1 мин, группа задаёт вопросы с E5, он отвечает с «sest». Спрашивают по кругу, чтобы спросил каждый. Больше 9 детей — дети недели + добровольцы, остальные 31.01.',
      say: [['Mis on sinu lemmikaine? Miks?', 'Какой твой любимый предмет? Почему?'], ['Mis tund sulle ei meeldi?', 'Какой урок тебе не нравится?'], ['Mitu tundi sul esmaspäeval on?', 'Сколько уроков у тебя в понедельник?']] },
    { min: 8, name: 'Lauseahel: minu koolikotis', bank: 26, group: 'stand', screen: 'E1', sheet: '',
      do: 'Стоя в кругу с мячом: «Minu koolikotis on pliiats.» — бросает мяч, поймавший повторяет и добавляет вещь. Забыл — группа показывает вещь жестом.',
      say: [['Minu koolikotis on pliiats, vihik ja …', 'В моём рюкзаке карандаш, тетрадь и …']] },
    { min: 4, name: 'Lõpp: täna oskan …', bank: 0, group: 'ring', screen: '', sheet: '',
      do: 'Каждый одно предложение «Täna oskan …». Листы домой. Комплект A/B — обратно в коробку.',
      say: [['Täna oskan luba küsida.', 'Сегодня я умею спросить разрешения.'], ['Head aega! Näeme!', 'До свидания! Увидимся!']] },
  ],
  if2: {
    more: '«Puuduta!» на скорость — ведёт ребёнок.',
    less: 'Kuum tool — только дети недели и 2 добровольца; Lauseahel — 4 мин.',
  },
  goodbye: {
    do: 'Одеваемся; на выходе каждый просит разрешения: «Kas ma tohin minna?» — «Jah, mine! Head aega!».',
    say: [['Kas ma tohin minna? — Jah, mine! Head aega!', 'Можно идти? — Да, иди! До свидания!']],
  },
  stuck: 'Слабому — читать просьбу с листа (ül 2); в инфолюнке — пишет только номер предмета с E4. Партитив не объясняем: «Mul ei ole pliiatsit» — одна готовая фраза в ролевой игре.',
  home: 'Ребёнок рассказывает дома, какой его любимый предмет и почему, и просит разрешения по-эстонски.',
  screens: [
    { id: 'E1', title: 'Minu koolikott', kind: 'frames', items: SCHOOL_THINGS.map(([img, say]) => ({ img: ka(img), say })) },
    { id: 'E2', title: 'Kas sul on …?', kind: 'questions', items: SCHOOL_THINGS.map(([, a]) => `Kas sul on ${a}?`), answers: ['Jah, on.', 'Ei ole.'] },
    { id: 'E3', title: 'Kas ma tohin …?', kind: 'questions', items: ['Kas ma tohin tualetti minna?', 'Kas ma tohin pliiatsi võtta?', 'Kas ma tohin juua?', 'Kas ma tohin akna lahti teha?'], answers: ['Jah, mine. / Jah, võta. / Jah, joo.', 'Ei, oota natuke!', 'Palun ole vaikselt! · Istu maha!'] },
    { id: 'E4', title: 'Tunnid', kind: 'words', numbered: true, items: SUBJECTS },
    { id: 'E5', title: 'Kuum tool', kind: 'questions', items: ['Mis on sinu lemmikaine? Miks?', 'Mis tund sulle ei meeldi?', 'Mitu tundi sul esmaspäeval on?', 'Kes on sinu parim sõber klassis?'] },
  ],
  child: {
    sub: 'Rollimäng: klass',
    sections: [
      { type: 'bag', n: 1, title: 'Koolikott', how: 'Спроси «Kas sul on …?» — отметь ответ партнёра', items: SCHOOL_THINGS.map(([img, a]) => ({ img: ka(img), a })) },
      { type: 'asks', n: 2, title: 'Kas ma tohin …?', how: 'Ученик просит — «учитель» отвечает', items: [['Kas ma tohin tualetti minna?', 'Jah, mine.'], ['Kas ma tohin pliiatsi võtta?', 'Jah, võta.'], ['Kas ma tohin juua?', 'Jah, joo.'], ['Kas ma tohin akna lahti teha?', 'Ei, oota natuke!']] },
      { type: 'gap', n: 3, title: 'Paarilise tunniplaan', how: 'Спроси и запиши номер предмета (экран E4)', days: ['esmaspäev', 'teisipäev', 'kolmapäev'], ask: 'Mis tunnid on teil mõlemal esmaspäeval?' },
      { type: 'favourite', n: 4, title: 'Minu lemmikaine', how: 'Обведи свой любимый предмет и закончи фразу', items: SUBJECTS, numbered: true, frame: 'Minu lemmikaine on …, sest see on', ends: ['lõbus', 'huvitav', 'lihtne'] },
    ],
    home: {
      text: 'Сегодня играли в «школу наоборот»: дети были учителями и учились просить разрешения.',
      phrases: [['Mis on sinu lemmikaine? — Kunst, sest see on huvitav.', 'Любимый предмет? — Рисование, это интересно.'], ['Kas ma tohin …?', 'Можно мне …?'], ['Kas sul on vihik? — Jah, on. / Ei ole.', 'У тебя есть тетрадь? — Да / Нет.']],
      ask: 'Спросите «Mis tunnid sul homme on?» — пусть ответит по-эстонски по своему расписанию.',
      note: '',
    },
  },
  kit: [
    { title: 'Tunniplaan A / B', how: '1 A4 = 1 пара: разрезать пополам (A — Mia, B — Mark). Напечатать по числу пар, хранить в коробке «Kool».', ab: { days: ['esmaspäev', 'teisipäev', 'kolmapäev'], A: ['Mia', MIA], B: ['Mark', MARK] } },
  ],
};

export const KS58 = { id: 'ks58', title: 'Eelkoolikesed 5–8 · Räägime', short: 'Eelkool', group: 'Eelkoolikesed 5–8', level: 'A0–pre-A1', young: true, lessons: [KS58_1, KS58_2, KS58_3] };
export const KS811 = { id: 'ks811', title: 'Pühapäeviti 8–11 · Räägime', short: 'Puhapaev-8-11', group: 'Pühapäeviti 8–11', level: 'A0–A1', young: false, lessons: [KS811_1, KS811_2, KS811_3] };
export const SPEAKING_PROGRAMS = [KS58, KS811];

// ── time ──
const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };
export const clock = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
export const partMinutes = (steps) => steps.reduce((n, s) => n + s.min, 0);

// the whole Sunday with clock times: [{ kind, from, to, min, step? }]
export function clockPlan(lesson) {
  let t = toMin(SLOT.start);
  const out = [];
  const add = (kind, min, step = null) => { out.push({ kind, from: clock(t), to: clock(t + min), min, step }); t += min; };
  add('arrival', SLOT.arrival, lesson.arrival);
  lesson.part1.forEach((s) => add('part1', s.min, s));
  add('snack', SLOT.snack, lesson.snack);
  lesson.part2.forEach((s) => add('part2', s.min, s));
  add('goodbye', SLOT.goodbye, lesson.goodbye);
  return out;
}

// the run in the format of teacherSheet.js (lesson.run), for publishing through the kids sheet engine later
export function toRun(lesson) {
  const step = (s) => ({ min: s.min, name: s.name, where: [s.sheet && `leht · ${s.sheet}`, s.screen && `ekraan ${s.screen}`].filter(Boolean).join(' · '), do: s.do, say: s.say });
  return {
    hook: lesson.opening,
    prepare: Object.values(lesson.prepare),
    part1: lesson.part1.map(step), snack: lesson.snack.say, part2: lesson.part2.map(step),
    after: [`Kui aega jääb: ${lesson.if1.more} / ${lesson.if2.more}`],
    home: lesson.home,
  };
}
