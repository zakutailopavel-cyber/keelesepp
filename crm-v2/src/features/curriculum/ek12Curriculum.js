// Eesti keel emakeelena, 12. klass emakeel (docs/NATIVE_ESTONIAN_9_12_PLAN.md, docs/CURRICULUM_EMAKEEL_1_12.md
// „## 12. klass”): 30 lessons in 6 modules that prepare the gümnaasiumi eesti keele riigieksam of 12 April 2027 (Harno
// eristuskiri 2026/2027: 100 p, 360 min, ÕS allowed; reading 40 p — a base text or a set of texts up to 1000 words,
// three open answers of 50–100 words; writing 60 p — an argumentative essay of about 400 words, under 250 words = 0 p).
// Module 1 is the way into the exam: base text, the author's position, arguments, the short answer and the first essay.
// Lesson 5 of each module is a check in exam form. Records go to curriculumLessons/{id} (Õppevara: Eesti keel →
// 12. klass emakeel → module). data/keelesepp-ek12-curriculum.json is the same plan as data (ek12Curriculum.test.js).

export const EK12_CURRICULUM_ID = 'est-ek12-emakeel-v1';
export const EK12_CURRICULUM_TITLE = 'KeeleSepp 12. klass emakeel (riigieksam)';
export const EK12_LEVEL = '12. klass emakeel';
export const EK12_VERSION = '2026-12-08.1';

export const EK12_MODULES = Object.freeze([
  {
    number: 1, title: 'Riigieksami alused: alustekst, seisukoht ja kirjand', goal: 'Riigieksami vormi ja hindamise tundmine; alusteksti autori seisukoha ja argumentide leidmine, lühivastus 50–100 sõnaga ja esimene arutlev kirjand.',
    lessons: [
      ['Riigieksam: mis ootab ees? Alustekst ja autori seisukoht', 'Eksami vorm ja hindamine (100 p, 360 min, lugemine 40 p, kirjutamine 60 p); lähtetaseme diagnostika; publitsistliku alusteksti teema, probleem ja autori seisukoht.'],
      ['Argumentatsioon: väide, põhjendus ja näide', 'Argumendi osad ja liigid, vastuargument ja selle ümberlükkamine, argumendi tugevuse hindamine; põhjust ja vastandust väljendavad sidesõnad.'],
      ['Lühivastus 50–100 sõnaga', 'Küsimuse märksõnad ja ülesande verb, vastuse ülesehitus, tsiteerimine ja refereerimine, keeleline korrektsus; hindamine sisu ja keele järgi.'],
      ['Arutlev kirjand: teemast seisukohani', 'Pealkiri ja probleem, seisukoht ehk tees, kava, sissejuhatus ja lõpetus; alusteksti ja oma näidete kasutamine kirjandis.'],
      ['Mooduli 1 kontroll: esimene proovikirjand', 'Alusteksti avatud ülesanne ja arutlev kirjand (umbes 400 sõna) Harno kriteeriumide järgi: sisu, õigsus, stiil ja vorm.'],
    ],
  },
  {
    number: 2, title: 'Tekstikogum ja funktsionaalne lugemine', goal: 'Mitme alusteksti, tabeli ja joonise võrdlemine, järelduste tegemine ning kokkuvõte oma sõnadega.',
    lessons: [
      ['Tekstikogum: kaks seisukohta ühel teemal', 'Kahe autori seisukohtade ja argumentide võrdlemine; ühisosa ja erinevus; võrdlevad sidesõnad.'],
      ['Teabetekst, tabel ja joonis: andmetest järelduseni', 'Andmete lugemine, osakaal ja muutus, põhjendatud ja põhjendamata järeldus; arvude ja lühendite kirjutamine.'],
      ['Populaarteaduslik tekst: mõiste, põhjus ja tagajärg', 'Mõiste defineerimine, põhjus-tagajärg seosed, termin ja selle seletus; oskuskeel.'],
      ['Kokkuvõte mitme alusteksti põhjal', 'Olulise eristamine, üldistamine, refereerimine kaudse kõneviisiga, kokkuvõtte pikkus ja keel.'],
      ['Mooduli 2 kontroll: lugemisosa eksami vormis', 'Tekstikogum ja kolm avatud ülesannet ajaga, hindamine sisu ja keele järgi.'],
    ],
  },
  {
    number: 3, title: 'Keel, mõjutamine ja ühiskond', goal: 'Mõjutamisvõtete äratundmine, keele ja identiteedi, keelenormi ning keele muutumise arutelu alustekstide põhjal.',
    lessons: [
      ['Retoorika ja mõjutamisvõtted meediatekstis', 'Eetos, paatos ja logos, hinnangulised sõnad, üldistus ja manipulatsioon; kriitiline lugemine.'],
      ['Keel ja identiteet: eesti keel teiste keelte keskel', 'Keele ülesanded, mitmekeelsus, keelekontaktid ja keelepoliitika; arutlev lühivastus.'],
      ['Keelenorm, register ja keele muutumine', 'Normikirjakeel ja ÕS, keele variandid, uued sõnad ja laenud; registri valik.'],
      ['Ilukirjanduslik alustekst: tegelase valik ja ühiskond', 'Tegelase valik, võim ja vaim, sümbol ja peamõte; ilukirjandusliku teksti tõlgendus lühivastuses.'],
      ['Mooduli 3 kontroll: alustekst ja kolm avatud ülesannet', 'Riigieksami lugemisosa ühe alusteksti põhjal ajaga.'],
    ],
  },
  {
    number: 4, title: 'Arutlev kirjand I: probleem ja argumendid', goal: 'Probleemi sõnastamine, seisukoha põhjendamine mitmekesiste näidetega ja alusteksti kasutamine kirjandis.',
    lessons: [
      ['Probleemi sõnastamine ja seisukoha täpsustamine', 'Teema, probleem ja tees; laia teema kitsendamine; pealkirja tõlgendamine.'],
      ['Näited kirjandusest, ajaloost ja ühiskonnast', 'Näite valik ja analüüs, üldistuse ja näite seos, isikliku kogemuse koht kirjandis.'],
      ['Vastuargument ja selle ümberlükkamine', 'Vastuväite esitamine, järeleandmine ja ümberlükkamine; mitmekülgne arutlus.'],
      ['Alusteksti kasutamine kirjandis: viitamine ja tsiteerimine', 'Alusteksti seisukohaga nõustumine ja vaidlemine, viitamine, tsitaat ja refereering.'],
      ['Mooduli 4 kontroll: kirjand alusteksti põhjal', 'Arutlev kirjand alusteksti põhjal Harno kriteeriumide järgi.'],
    ],
  },
  {
    number: 5, title: 'Arutlev kirjand II: ülesehitus, stiil ja õigsus', goal: 'Sidus lõik, sobiv stiil, korrektne lausestus ja õigekiri; oma teksti toimetamine.',
    lessons: [
      ['Lõik ja sidusus: teemalause, arendus ja üleminek', 'Lõigu ülesehitus, sidusvahendid, lõikude järjestus ja üleminekud.'],
      ['Stiil: sõnavalik, register ja kantseliit', 'Täpne sõnavalik, kõnekeel ja kantseliit, kordused ja liiasused.'],
      ['Lausestus ja kirjavahemärgid keerukas lauses', 'Lauselühend, kiil, lisand, mitmekordne liitlause; sõnajärg ja rektsioon.'],
      ['Õigekiri ja ÕS: tüüpvead kirjandites', 'Kokku- ja lahkukirjutus, algustäht, võõrsõnad, arvud; õigekeelsussõnaraamatu kasutamine.'],
      ['Mooduli 5 kontroll: toimetamine ja kirjand', 'Teksti toimetamine ja arutlev kirjand Harno kriteeriumide järgi.'],
    ],
  },
  {
    number: 6, title: 'Proovieksamid', goal: 'Kogu riigieksam ajaga, analüüs hindamisjuhendi järgi ja isiklik kordamisplaan.',
    lessons: [
      ['Proovieksam 1: lugemisosa ajaga', 'Neljast alustekstist ühe valik ja kolm avatud ülesannet 120 minutiga.'],
      ['Proovieksam 1: kirjand ajaga', 'Arutlev kirjand umbes 400 sõna 240 minutiga, pealkiri ja kava.'],
      ['Proovieksami analüüs hindamisjuhendi järgi', 'Oma töö hindamine sisu, õigsuse, stiili ja vormi järgi; vigade liigid ja kordamisplaan.'],
      ['Eksamistrateegia ja ajakava', 'Aja jaotus, alusteksti valik, mustand ja puhtand, ÕS-i kasutamine eksamil.'],
      ['Mooduli 6 kontroll: proovieksam 2', 'Kogu riigieksam: lugemisosa ja arutlev kirjand.'],
    ],
  },
]);

const pad = (n) => String(n).padStart(3, '0');

// the teacher's lesson description in the CRM (Russian, like the other courses' lesson plans; the sheets are Estonian only)
function lessonPlan(module, title, focus, check) {
  return [
    'Курс: эстонский как родной, 12 класс (подготовка к государственному экзамену Harno, 12.04.2027).',
    `Модуль ${module.number}: ${module.title}.`,
    `Тема урока: ${title}.`,
    `Что учить: ${focus}`,
    check
      ? 'Как проходит урок: контроль в формате экзамена — задание по исходному тексту (ответ 50–100 слов) и arutlev kirjand ~400 слов, оценка по критериям Harno (sisu, õigsus, stiil, vorm).'
      : 'Как проходит урок: Avasta (исходный текст и позиция автора) → Harjuta (задания, язык, «Raskem») → Kasuta (экзаменационное задание: ответ 50–100 слов, план или текст сочинения).',
  ].join('\n');
}

export function ek12CurriculumRecords() {
  return EK12_MODULES.flatMap((module) => module.lessons.map(([title, focus], index) => {
    const number = (module.number - 1) * 5 + index + 1;
    const check = index === 4;
    return {
      id: `ek12-${pad(number)}`,
      type: 'lesson',
      title,
      description: lessonPlan(module, title, focus, check),
      descriptionSource: 'lesson-plan-v1',
      subject: 'Eesti keel',
      level: EK12_LEVEL,
      levelStage: EK12_LEVEL,
      topic: `${String(module.number).padStart(2, '0')}. ${module.title}`,
      order: number,
      curriculumId: EK12_CURRICULUM_ID,
      curriculumTitle: EK12_CURRICULUM_TITLE,
      roadmapLessonId: `ek12-${pad(number)}`,
      roadmapLessonNumber: number,
      roadmapModuleId: `ek12-module-${String(module.number).padStart(2, '0')}`,
      roadmapModuleNumber: module.number,
      roadmapModuleTitle: module.title,
      roadmapModuleGoal: module.goal,
      roadmapKind: check ? 'check' : 'theme',
      roadmapTag: check ? 'Kontroll' : 'Teema',
      lessonTypeLabel: check ? 'Kontroll' : 'Teema',
      goal: focus,
      languageFocus: focus,
      contactMinutes: 60,
      roadmapVersion: EK12_VERSION,
      roadmapManaged: true,
    };
  }));
}

// the plan as data (data/keelesepp-ek12-curriculum.json): module → lessons with id, title, focus and kind
export function ek12CurriculumManifest() {
  const records = ek12CurriculumRecords();
  return {
    id: EK12_CURRICULUM_ID,
    version: EK12_VERSION,
    title: EK12_CURRICULUM_TITLE,
    subject: 'Eesti keel',
    level: EK12_LEVEL,
    exam: { name: 'Eesti keele riigieksam', date: '2027-04-12', points: 100, minutes: 360, reading: 40, writing: 60, essayWords: 400, essayZeroBelow: 250 },
    lessonCount: records.length,
    moduleCount: EK12_MODULES.length,
    modules: EK12_MODULES.map((module) => ({
      id: `ek12-module-${String(module.number).padStart(2, '0')}`,
      number: module.number,
      title: module.title,
      goal: module.goal,
      lessons: records.filter((r) => r.roadmapModuleNumber === module.number)
        .map((r) => ({ id: r.id, number: r.order, title: r.title, focus: r.goal, kind: r.roadmapKind, minutes: r.contactMinutes })),
    })),
  };
}
