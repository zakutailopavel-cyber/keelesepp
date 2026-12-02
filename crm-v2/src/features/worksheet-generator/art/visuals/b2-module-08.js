// Visual briefs of b1b2 module 08; images in crm-v2/public/textbook-art/<level>/<lessonId>/<id>.webp.
// Learner-facing text (alt, caption, prompts) without the course cast since 2026-11-18 (task-based module 8,
// docs/COURSE_CAST.md); the `cast` field still records who the generated picture shows. The same five pictures,
// retargeted to the new lessons (no new image needed). Briefs and pictures made by Codex (built-in image generation) per
// docs/TEXTBOOK_ART_BIBLE.md, imported by KeeleSeppArt/import_art.py.
export default [
  {
    id: "b1b2-036-avasta-1",
    phase: "discover",
    format: "scene",
    cast: ["Anna", "Sofia", "Jaan"],
    // 2026-11-18 (v4): the same picture, retargeted from the family club's trip to the learner's own weekend plan
    scene: "Kolm inimest planeerivad köögilaua ääres reisi. Üks võrdleb eelarvet, teine näitab matkarada ja kolmas majutust; laua keskel on lihtne kaart, mille üks marsruut ühendab linna, ranna ja metsa. Kõrval on hallid bussi, praami ja majutuse sümbolid.",
    accent: "the chosen route connecting city, beach and forest",
    text: [],
    // 2026-11-25 (v5): after the article, before the scheme „kuhu kaob raha” that sums it up (page fill ≥ 70 %)
    place: "036_d_scheme",
    learningJob: "võrrelda sihtkohta, transporti, majutust ja hinda ning leppida kokku ühine plaan",
    alt: "Kolm inimest panevad köögilaua ääres kaardi järgi kokku reisi marsruudi ja eelarve.",
    caption: "Pilt 1. Ühine reisiplaan sünnib kompromissist.",
    prompts: ["Mida need kolm inimest köögilaua ääres planeerivad?", "Kes neist mõtleb rahale, kes majutusele ja kes matkale? Mis on nende kompromiss?", "Kes sinu peres või sõprade seas reisi planeerib ja kes maksab?"],
  },
  {
    id: "b1b2-038-avasta-1",
    phase: "discover",
    format: "scene",
    cast: ["Sofia", "Viktor"],
    // 2026-11-18 (v4): the same picture, now beside the radio on culture shock
    scene: "Kaks kõrvutist igapäevaolukorda samade inimestega: vasakul istuvad nad bussis vaikselt ja jätavad teineteisele ruumi, paremal vestlevad nad kodusel külaskäigul avatult kohvilaua ääres. Keskel on kaart, mis seob vaikuse austuse, mitte ebasõbralikkusega.",
    accent: "the context-switch card between the two situations",
    text: [],
    place: "038_d_text",
    learningJob: "võrrelda sama inimese käitumist eri olukordades ja öelda üldistus ettevaatlikult",
    alt: "Samad kaks inimest istuvad vaikselt bussis ja vestlevad avatult külaskäigul.",
    caption: "Pilt 1. Vaikus bussis, jutt köögis.",
    prompts: ["Kuidas käituvad need kaks inimest bussis ja kuidas külaskäigul?", "Mida võib vaikus bussis tähendada? Ütle ettevaatlikult: sageli, minu kogemuse järgi …", "Kas seal, kus sa üles kasvasid, räägitakse bussis võõrastega? Too näide."],
  },
  {
    id: "b1b2-039-avasta-1",
    // 2026-11-25 (v5): the picture (a travel experience joined into a balanced review) stands after the radio show, before
    // the formula „hea soovitus” that sums up the guide's advice
    phase: "discover",
    format: "scene",
    cast: ["Anna", "Jaan"],
    // 2026-11-18 (v4): the same picture (three travel memories joined into a balanced review), now beside the story
    scene: "Kaks inimest kirjutavad reisiportaalile arvustust. Laual on kolm halli fotokaarti praamisõidust, jalgratastest ja perekodust; iga kaardi juurest viib joon keskse hinnangukaardi juurde, kus pluss ja miinus on tasakaalus.",
    accent: "the balanced travel-review card",
    text: [],
    // 2026-12-01 (v6): the formula „hea soovitus” moved up to page 1 (before the radio, as the listening frame); the
    // picture stands just before the radio, on the same page as its questions (page fill 62/93 → see PROJECT_STATE)
    place: "039_d_radio",
    learningJob: "siduda reisi sündmused põhjendatud hinnanguga ja teha sellest soovitus",
    alt: "Kaks inimest seovad kolm reisimälestust tasakaalustatud hinnanguga.",
    caption: "Pilt 1. Hea soovitus ühendab kogemuse ja hinnangu.",
    prompts: ["Mis on kolmel fotokaardil? Mis võis sellel reisil juhtuda?", "Mis võis olla elamus ja mis pettumus? Kasuta minevikku: sõitsime, olime …", "Millise koha kohta kirjutaksid sina soovituse ja mis hinnangu annaksid?"],
  },
  {
    id: "b1b2-040-avasta-1",
    phase: "discover",
    format: "scene",
    cast: ["Anna", "Liis"],
    // 2026-11-18 (v4): the same picture — the four topics of lessons 21–40 as a revision route
    scene: "Keelekursuse vahehindamise järel koostavad kaks õppijat kordamisplaani. Õpitee tahvlil on neli peatust ilma tekstita: argumenteerimise kõnemull, tööelu portfell, hariduse raamat ja reisimise kohver. Üks märgib ebakindla koha, teine aitab valida järgmise sammu.",
    accent: "the personalized four-stop revision route",
    text: [],
    // 2026-11-25 (v5): the control is one sheet (reading + speaking); the picture opens the speaking part
    place: "040_t_spart",
    learningJob: "seostada kontrolli tulemused mooduli teemadega ja valida, mida korrata",
    alt: "Kaks õppijat koostavad nelja teema põhjal kordamisplaani.",
    caption: "Pilt 1. Mida ma oskan ja mida kordan?",
    prompts: ["Milliseid teemasid näitavad õpitee neli peatust?", "Milline neist teemadest on sinu jaoks kõige kindlam ja milline kõige ebakindlam?", "Mida sa kordad enne järgmist moodulit?"],
  },
];

// Retired from the sheets in the methodology v5 rewrite (2026-11-25): the rented-flat role-play (037_t_more) it stood
// beside left the sheet, and on Harjuta it left a page half empty (page fill ≥ 70 %); the file stays in
// public/textbook-art/ and can return when a lesson needs it.
export const RETIRED = [
  {
    id: "b1b2-037-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Liis"],
    // 2026-11-18 (v4): the same picture (a rented flat that is not as described), now beside the extension role-play
    scene: "Üürikorteris helistab naine broneerimisplatvormi klienditeenindusse. Tema kõrval on näha kolm probleemi: räpane laud, katkise ühenduse sümbol ruuteril ja kaks ühesugust kaardimakse märget. Telefoni kõrval on klienditeenindaja ekraanil lahenduskaart.",
    accent: "the customer-guarantee solution card",
    text: [],
    place: "037_t_more",
    learningJob: "kirjeldada majutuse probleeme täpselt, nimetada tõendid ja nõuda konkreetset lahendust",
    alt: "Naine teatab telefonis räpasest korterist, mittetöötavast internetist ja topeltmaksest.",
    caption: "Pilt 1. Kolm probleemi ja üks selge nõue.",
    prompts: ["Millised kolm probleemi on sellel üürikorteril?", "Mida peaks naine enne kõnet tegema, et tal oleks tõend?", "Mida ütleksid sina omanikule, kui majutus ei vasta kirjeldusele?"],
  },
];
