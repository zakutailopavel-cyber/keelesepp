// Visual briefs of A2 module 09 (lessons a2-041…045); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-05): one learning picture per teaching
// lesson (041–044), each carrying a task and standing on the same page as that task (`place`) — the four frames of 041 are
// the plan of the picture story (mul valutab pea, mul on palavik), the six patients of 042 are the pair's information gap
// (who is who: Kellel valutab kõrv?), the doctor's office of 043 is the S1 exam corner (kabinet 12, the calendar: the pain
// began two days ago), the dosage card of 044 is what the learner explains to a neighbour who cannot read the leaflet.
// Line drawings the content agent made from hand-written SVG (not generated) in the palette of TEXTBOOK_ART_BIBLE.md §2 —
// black line, white, one blue accent each; Codex may redraw them from the same briefs. No cast character is drawn or named.
// The control (045) has no picture. The earlier cast scenes (Codex, built-in image generation) are in RETIRED below and their
// files stay in public/.
export default [
  {
    id: 'a2-041-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Neli kaadrit 2 × 2, numbrid 1–4 sinistes ringides, peaaegu ilma sõnadeta. 1: park, lumehelbed, kuusk, mees ilma mütsita (sinine jope), silt −10 °C. 2: õhtu (kell), mees diivanil hoiab kätt pea juures, valukriipsud pea ja kurgu juures. 3: öö (kuu), mees voodis teki all, sinine silt 38,7. 4: hommik, mees telefoniga, naine toob tassi sooja teed, silt E 9.00.',
    accent: 'the title, the numbers, the man\'s jacket and the 38,7 sign',
    text: ['MIS JUHTUS?', '−10 °C', 'õhtul', '38,7', 'E 9.00'],
    learningJob: 'plaan enne pildilugu: õppija kirjutab igale kaadrile märksõnad ja jutustab, mis juhtus (Õhtul valutavad tal pea ja kurk. Öösel on tal palavik, 38,7 kraadi.); siis kirjutab loo 25–45 sõnaga',
    place: '041_t_plan',
    alt: 'Neli pilti: mees on külmas pargis ilma mütsita; õhtul valutavad tal pea ja kurk; öösel on tal palavik 38,7; hommikul kell 9 helistab ta ja naine toob teed.',
    caption: 'Mis juhtus? Neli pilti.',
    prompts: ['Mis ilm on pargis?', 'Mis tal õhtul valutab?', 'Mida ta hommikul teeb?'],
  },
  {
    id: 'a2-042-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Ooteruum: kuus inimest istuvad toolidel ühes reas, all numbrid 1–6, üleval uks KABINET 3. 1 (sinine kampsun) hoiab kätt kurgu juures, silt 39. 2 hoiab kätt seljal. 3 hoiab kätt kõrva juures. 4 hoiab kätt silmadel. 5 hoiab kätt põsel. 6 köhib, silt 38,5. Ringides väikesed märgid: selg, kõrv, silm, hammas.',
    accent: 'the title, the numbers and patient 1',
    text: ['OOTERUUM', 'KABINET 3', '39', '38,5', '1', '2', '3', '4', '5', '6'],
    learningJob: 'infolünk paaris: A ja B küsivad teineteiselt kuue patsiendi kohta (Mis Kaiel viga on? Kas Juhanil on palavik?) ja leiavad pildilt iga patsiendi numbri',
    place: '042_t_gap',
    alt: 'Ooteruumis istub kuus patsienti: ühel valutab kurk ja on palavik 39, teisel valutab selg, kolmandal kõrv, neljandal silmad, viiendal hammas, kuues köhib ja tal on palavik 38,5.',
    caption: 'Ooteruum: kuus patsienti.',
    prompts: ['Kellel on palavik?', 'Mis numbril valutab hammas?', 'Kes peab minema arsti juurde esimesena?'],
  },
  {
    id: 'a2-043-harjuta-2',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Arstikabinet: uksel silt KABINET 12. Patsient istub toolil, üks jalg ette sirutatud, põlvel sinine side; kõrval kark. Arst istub laua taga arvuti kõrval. Laual tablettide karp ja paber HAIGUSLEHT. Seinal nädala kalender E T K N R: esmaspäev on ringis, kolmapäev (täna) on sinine.',
    accent: 'the knee bandage and today in the calendar',
    text: ['KABINET 12', 'E', 'T', 'K', 'N', 'R', 'täna', 'HAIGUSLEHT'],
    learningJob: 'eksaminurk S1: õppija kirjeldab pilti umbes minut (Patsiendil valutab põlv. See algas kaks päeva tagasi, esmaspäeval.) ja vastab teemaküsimustele',
    place: '043_p_pic',
    alt: 'Arstikabinet number 12: patsient sidemega põlvega istub kargu kõrval, arst istub laua taga, laual on tabletid ja haigusleht, kalendris on esmaspäev ringis ja täna on kolmapäev.',
    caption: 'Kabinet 12.',
    prompts: ['Mis patsiendil viga on?', 'Millal see algas?', 'Mis on laual?'],
  },
  {
    id: 'a2-044-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Annusekaart pealkirjaga VALUTU: KUIDAS VÕTTA? Kolm kasti: hommikul, lõunal, õhtul — igas üks sinine ja üks punktiirjoonega tablett (1–2 tabletti), taldrik ja klaas (pärast sööki + vesi). All neli kasti: kokku kuni 6 päevas, mitte rohkem; läbikriipsutatud veiniklaas, mitte alkoholiga; lapsed 6–12 aastat: 1 tablett 2 × päevas; 3 päeva ei aita? → helista perearstile.',
    accent: 'the title and one tablet in each box',
    text: ['VALUTU: KUIDAS VÕTTA?', 'hommikul', 'lõunal', 'õhtul', '1–2 tabletti', 'pärast sööki + vesi', 'kokku kuni 6 päevas', 'mitte rohkem!', 'mitte alkoholiga', 'lapsed 6–12 aastat:', '1 tablett 2 × päevas', '3 päeva ei aita?', '→ helista perearstile'],
    learningJob: 'vahendus: õppija seletab naabrile, kes ei loe väikest kirja, pildi järgi lihtsalt, kuidas ravimit võtta (Võtke üks-kaks tabletti kolm korda päevas pärast sööki.), ja kirjutab talle märke',
    place: '044_t_explain',
    alt: 'Valutu annusekaart: hommikul, lõunal ja õhtul 1–2 tabletti pärast sööki koos veega; kokku kuni 6 päevas; mitte alkoholiga; lapsed 6–12 aastat 1 tablett 2 korda päevas; kui 3 päevaga ei aita, helista perearstile.',
    caption: 'Valutu: kuidas võtta?',
    prompts: ['Mitu tabletti korraga?', 'Mitu korda päevas?', 'Mida ei tohi teha?'],
  },
];

// Retired from the sheets in the methodology v5 + v6 rewrite (2026-12-05): cast scenes that did not carry the lesson's
// task; module 9 uses no continuing-story cast. The files stay in public/textbook-art/a2/ and can return when a lesson
// needs them.
export const RETIRED = [
  {
    id: "a2-041-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Markus", "Anna"],
    scene: "Markus istub pargipingil väsinuna ja hoiab kätt kõhul; Anna ulatab talle veeklaasi ning uurib tema enesetunnet.",
    accent: "Anna’s top",
    text: [],
    learningJob: "describe body sensations and ask how a person feels",
    alt: "Markus tunneb end pargis halvasti ja Anna pakub talle vett.",
    caption: "Pilt 1. Keha ja enesetunde kirjeldamine.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Kus Markus istub?", "Mida Anna talle ulatab?", "Mida sa ütled, kui sõber tunneb end halvasti?"],
  },
  {
    id: "a2-042-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia", "Epp"],
    scene: "Sofia istub tervisekeskuse vastuvõtus ja hoiab kätt kurgu juures; Epp küsib kaardiga tema sümptomite kohta.",
    accent: "the symptom card",
    text: [],
    learningJob: "say what hurts and explain how the feeling has changed",
    alt: "Sofia räägib Epule tervisekeskuses oma kurguvalust.",
    caption: "Pilt 1. Mis valutab ja kuidas enesetunne muutub?",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Kus Sofia on?", "Mis Sofial valutab?", "Mida Epp võib küsida?"],
  },
  {
    id: "a2-043-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Epp"],
    scene: "Arstikabinetis istub Anna Epu vastas; Epp kuulab stetoskoobiga ja Anna selgitab käega, kus tal valutab.",
    accent: "Anna’s top",
    text: [],
    learningJob: "role-play a doctor visit by describing symptoms and answering questions",
    alt: "Anna kirjeldab arstikabinetis Epule oma vaevusi.",
    caption: "Pilt 1. Vestlus arsti juures.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida arst teeb?", "Mida Anna näitab?", "Mida sa arstile ütled, kui sul valutab selg?"],
  },
  {
    id: "a2-044-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Viktor", "Epp"],
    scene: "Epp näitab Viktorile vastuvõtukaarti, ravimikarpi ilma kirjata ja seinakella; Viktor võrdleb infot oma telefonikalendriga.",
    accent: "the appointment card",
    text: [],
    learningJob: "infer when the appointment is and explain how to use the medicine safely",
    alt: "Viktor kontrollib Epuga ravimiinfot ja vastuvõtuaega.",
    caption: "Pilt 1. Ravimiinfo ja vastuvõtu meeldetuletus.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Epp Viktorile näitab?", "Mida Viktor võrdleb?", "Mitu korda päevas ja millal tuleb ravimit võtta?"],
  },
  {
    id: "a2-045-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Markus", "Epp"],
    scene: "Epp küsib arstikabinetis Markuse enesetunde kohta; laual on termomeeter, veeklaas ja sümptomikaart, Markus vastab.",
    accent: "the symptom card",
    text: [],
    learningJob: "answer a doctor’s questions and decide what health information matters",
    alt: "Markus vastab arstikabinetis Epu küsimustele.",
    caption: "Pilt 1. Tervise kontrollülesanne arsti juures.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Epp Markuselt küsib?", "Mis asjad on laual?", "Kuidas sa ennast täna tunned?"],
  },
];
