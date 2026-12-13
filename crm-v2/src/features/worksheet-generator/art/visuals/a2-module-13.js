// Visual briefs of A2 module 13 (lessons a2-061…065); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-08): one learning picture per teaching
// lesson (061–064), each carrying a task and standing on the same page as that task (`place`) — the job fair plan of 061
// is where the employer of the interview chooses a stand, the skills card of 062 is what the pair asks about (Kas sa
// oskad …?), the shop door sign of 063 is what one partner reads out (kella …-st …-ni) to the other, the kitchen poster
// of 064 carries only nouns and icons, so the learner makes the instructions himself (Pese käed! Ära võta telefoni
// kööki!). Line drawings the content agent made from hand-written SVG (not generated) in the palette of
// TEXTBOOK_ART_BIBLE.md §2 — black line, white, one blue accent each; Codex may redraw them from the same briefs. No cast
// character is drawn or named. The control (065) has no picture. The earlier cast scenes (Codex, built-in image
// generation) are in RETIRED below and their files stay in public/.
export default [
  {
    id: 'a2-061-kasuta-1',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Töömessi plaan ülalt: viis lauda kastides (KOHVIK MESI, HAIGLA, POOD KODU, BUSSIFIRMA, EHITUSFIRMA), igas kastis „otsib:” ja sinine silt, keda otsitakse (kokka, ettekandjat; õdesid, koristajaid; müüjat; bussijuhte; ehitajaid). All nool ja kiri „SISSE · KULTUURIMAJA, LAUPÄEV 10–15”.',
    accent: 'the title band and the five „otsib” labels',
    text: ['TÖÖMESS: KES KEDA OTSIB?', 'KOHVIK MESI', 'HAIGLA', 'POOD KODU', 'BUSSIFIRMA', 'EHITUSFIRMA', 'otsib:', 'kokka, ettekandjat', 'õdesid, koristajaid', 'müüjat', 'bussijuhte', 'ehitajaid', 'SISSE · KULTUURIMAJA, LAUPÄEV 10–15'],
    learningJob: 'töövestlus messil: tööandja valib plaanilt oma laua ja küsib (Kellena te töötasite? Mille eest te vastutasite?), tööotsija räägib 6–8 lausega oma tööst ja küsib kaks küsimust',
    place: '061_t_fair',
    alt: 'Töömessi plaan viie lauaga: kohvik, haigla, pood, bussifirma ja ehitusfirma; iga laua juures on kirjas, keda otsitakse.',
    caption: 'Töömess: kes keda otsib?',
    prompts: ['Keda otsib kohvik?', 'Kelle laua juurde sina läheksid?', 'Kellena sa töötad või tahad töötada?'],
  },
  {
    id: 'a2-062-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Oskuste kaart kuue punktiirkastiga, igas üks lihtne ikoon ja nimisõna: ARVUTI (sülearvuti), AUTO, KÖÖK (pott auruga), KEELED (kaks mullikest EST ja ENG), LAPSED (kaks väikest kuju), KASSA (kassaaparaat ekraaniga 12,50 €). Tegusõnu ei ole: õppija teeb küsimuse ise.',
    accent: 'the six icons and the title band',
    text: ['MIDA SA OSKAD?', 'ARVUTI', 'AUTO', 'KÖÖK', 'KEELED', 'LAPSED', 'KASSA', 'EST', 'ENG', '12,50 €'],
    learningJob: 'paaristöö: küsija näitab ikooni ja küsib (Kas sa oskad autot juhtida? Kas sa oskad süüa teha?), vastaja vastab täislausega (Ma oskan …-da / Ma ei oska …-da, aga ma pean …-ma)',
    place: '062_p_pair',
    alt: 'Oskuste kaart kuue ikooniga: arvuti, auto, köök, keeled, lapsed ja kassa.',
    caption: 'Mida sa oskad?',
    prompts: ['Kas sa oskad arvutiga töötada?', 'Mis keeli sa oskad?', 'Mida sa tahad veel õppida?'],
  },
  {
    id: 'a2-063-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Poe uks (hall) ja uksel valge silt: sinine pealkiri LAHTIOLEKUAJAD, read E–R 8–20, L 10–18, P kinni ning eraldi kast „KOHVIK: iga päev 9–15”. Kellaajad on numbritega — õppija ütleb need sõnadega.',
    accent: 'the sign header',
    text: ['POOD KODU: MILLAL ON LAHTI?', 'LAHTIOLEKUAJAD', 'E–R', '8–20', 'L', '10–18', 'P', 'kinni', 'KOHVIK: iga päev 9–15'],
    learningJob: 'infovahetus paaris: küsija ei näe silti ja küsib (Mis kellast mis kellani on pood laupäeval lahti?), vastaja loeb numbrid sõnadega (kella kümnest kuueni, esmaspäevast reedeni)',
    place: '063_p_pair',
    alt: 'Poe uks lahtiolekuaegade sildiga: esmaspäevast reedeni 8–20, laupäeval 10–18, pühapäeval kinni; kohvik iga päev 9–15.',
    caption: 'Pood Kodu: millal on lahti?',
    prompts: ['Mis kellast mis kellani on pood esmaspäeval lahti?', 'Kas pühapäeval saab poodi minna?', 'Mis kellast mis kellani on sinu lemmikpood lahti?'],
  },
  {
    id: 'a2-064-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Kohviku köögi plakat kuue punktiirkastiga, igas ikoon ja nimisõna: KÄED (kaks avatud kätt ja veetilgad), MÜTS (kokamüts), TELEFON, TASSID (kaks tassi), PRÜGI (prügikast), KELL 7.30 (kell). Käske plakatil ei ole: õppija annab juhised ise.',
    accent: 'the water drops, the hat band, the phone screen, one cup, the bin lid, the clock face',
    text: ['KÖÖK: ENNE TÖÖD', 'KÄED', 'MÜTS', 'TELEFON', 'TASSID', 'PRÜGI', 'KELL 7.30'],
    learningJob: 'paaristöö ilma valmis lauseteta: juhataja annab plakati järgi uuele töötajale viis juhist (Pese käed! Pane müts pähe! Ära võta telefoni kööki! Tule kell pool kaheksa!), töötaja kordab ja küsib ühe küsimuse',
    place: '064_p_pair',
    alt: 'Köögi plakat kuue ikooniga: käed, müts, telefon, tassid, prügikast ja kell pool kaheksa.',
    caption: 'Köök: enne tööd.',
    prompts: ['Mida pead enne tööd tegema?', 'Mida ei tohi köögis teha?', 'Mis juhise annad sina uuele kolleegile?'],
  },
];

// The earlier cast scenes of this module (before methodology v6); their files stay in public/.
export const RETIRED = [
  {
    id: "a2-062-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Markus", "Liis"],
    scene: "Laos näitab Liis Markusele tööülesandeid: kastide tõstmine, arvuti kasutamine ja kaitsevest; Markus näitab, mida ta oskab teha.",
    accent: "the safety vest",
    text: [],
    learningJob: "distinguish what a worker must do, may do and knows how to do",
    alt: "Liis selgitab Markusele laotöö ülesandeid ja reegleid.",
    caption: "Pilt 1. Mida töötaja peab ja oskab teha?",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Liis Markusele näitab?", "Mida Markus oskab teha?", "Mida sa pead oma tööl iga päev tegema?"],
  },
  {
    id: "a2-065-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Markus"],
    scene: "Anna ja Markus võrdlevad töö- ja koolipäeva pilte; laual on sülearvuti, töökindad ja märkmik ning kumbki osutab oma kohustusele.",
    accent: "Anna’s top",
    text: [],
    learningJob: "explain what each person must, may and can do during the day",
    alt: "Anna ja Markus võrdlevad oma töö- ja koolipäeva kohustusi.",
    caption: "Pilt 1. Tööpäeva kontrollülesanne.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Anna ja Markus võrdlevad?", "Mis asjad on laual?", "Mida sina pead tööl või koolis tegema?"],
  },
];
