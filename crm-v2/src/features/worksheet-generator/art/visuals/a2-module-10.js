// Visual briefs of A2 module 10 (lessons a2-046…050); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-05): one learning picture per teaching
// lesson (046–049), each carrying a task and standing on the same page as that task (`place`) — the club poster of 046 is
// what the class surveys (Kas sa käid ujumas? Mis päeval?), the six Saturday ideas of 047 are the pair's ranking with hidden
// information, the three tickets of 048 are what the learner invites a classmate to, the district map of 049 is what the
// learner recommends to a new student. Line drawings the content agent made from hand-written SVG (not generated) in the
// palette of TEXTBOOK_ART_BIBLE.md §2 — black line, white, one blue accent each; Codex may redraw them from the same
// briefs. No cast character is drawn or named. The control (050) has no picture. The earlier cast scenes (Codex, built-in
// image generation) are in RETIRED below and their files stay in public/.
export default [
  {
    id: 'a2-046-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Kultuurimaja plakat: kuus kaarti 3 × 2, numbrid 1–6 sinistes ringides, igal kaardil ikoon, nimi, päev ja kell, hind. 1 ujumine T ja R 19.00, 5 € kord; 2 male K 18.00, tasuta; 3 koor N 18.30, tasuta; 4 tants K 19.00, 30 € kuus; 5 kudumine E 17.00, 10 € kuus; 6 jooksuklubi L 10.00, tasuta.',
    accent: 'the title band and the numbers',
    text: ['KULTUURIMAJA SILD: UUED RINGID', 'UJUMINE', 'MALE', 'KOOR', 'TANTS', 'KUDUMINE', 'JOOKSUKLUBI'],
    learningJob: 'küsitlus: õppija küsib plakati järgi kolmelt inimeselt (Kas sa käid ujumas? Kas sa mängid malet?) ja leiab ringi, kuhu minna koos (päev ja hind sobivad mõlemale)',
    place: '046_t_survey',
    alt: 'Kultuurimaja plakat kuue ringiga: ujumine, male, koor, tants, kudumine ja jooksuklubi, igaühel päev, kell ja hind.',
    caption: 'Kultuurimaja Sild: uued ringid.',
    prompts: ['Mis ring on tasuta?', 'Mis päeval on tants?', 'Kuhu sa tahad minna?'],
  },
  {
    id: 'a2-047-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Laupäeva ideetahvel: pealkiri „Laupäev 12–18 · õues −5 °C”, kuus kaarti 3 × 2 numbritega 1–6: lauamängud kohvikus (tasuta, kohv 3 €), kino kell 14 (9 €), ujula 12–18 (6 €), tantsuõhtu kell 20 (5 €), matk metsas (õues, 2 tundi, tasuta), süüa tegemine kodus (umbes 3 €).',
    accent: 'the title band and the numbers',
    text: ['LAUPÄEV 12–18 · ÕUES −5 °C', 'LAUAMÄNGUD', 'KINO', 'UJULA', 'TANTSUÕHTU', 'MATK METSAS', 'SÜÜA TEGEMINE'],
    learningJob: 'järjestamine varjatud infoga: paar küsib, mis igale sõbrale meeldib ja mis ei meeldi (Kas Liisile meeldib istuda?), ja paneb kuus ideed järjekorda 1–6',
    place: '047_t_plan',
    alt: 'Kuus laupäeva ideed: lauamängud kohvikus, kino, ujula, tantsuõhtu, matk metsas ja süüa tegemine kodus, igaühel aeg ja hind.',
    caption: 'Mida laupäeval teha?',
    prompts: ['Mis maksab kõige rohkem?', 'Mis on õues?', 'Mis sulle kõige rohkem meeldib?'],
  },
  {
    id: 'a2-048-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Kolm piletit kõrvuti, rebimisjoonega, numbrid 1–3: kino „Täht”, uus eesti film, reede 19.00, 8 €; kontsert, koor laulab, laupäev 16.00, 5 €; näitus, vanad fotod, pühapäev 11–15, tasuta. Igal piletil hall silt „2 × pilet”.',
    accent: 'the title band and the numbers',
    text: ['KOLM ÜRITUST: KUHU SA KUTSUD?', 'KINO TÄHT', 'KONTSERT', 'NÄITUS', '2 × PILET'],
    learningJob: 'kutse: õppija valib pileti ja kirjutab kaaslasele 25–40-sõnalise kutse (kuhu, mis päeval, mis kell, hind); kaaslane vastab jah või ei',
    place: '048_t_invite',
    alt: 'Kolm piletit: kino reedel kell 19 maksab 8 eurot, koori kontsert laupäeval kell 16 maksab 5 eurot, fotonäitus pühapäeval kell 11–15 on tasuta.',
    caption: 'Kolm üritust: kuhu sa kutsud?',
    prompts: ['Mis päeval on kontsert?', 'Mis on tasuta?', 'Kuhu sa kutsud sõbra?'],
  },
  {
    id: 'a2-049-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Linnaosa kaart: keskel sinine ruut „KOOL”, hallid tänavad, ümber kuus kaarti numbritega 1–6: raamatukogu L 10–15 tasuta, lastele lugemistund 11; ujula iga päev 7–22, 6 €, lapsed alla 7 a tasuta; kino hommikuseanss, pilet 4 €; kultuurimaja töötuba L 10–14, pilet 8 €; turg P 8–15, sissepääs tasuta; park, suusarada, tasuta.',
    accent: 'the title band, the school square and the numbers',
    text: ['MUSTAMÄE: VABA AEG LINNAS', 'KOOL', 'RAAMATUKOGU', 'UJULA', 'KINO', 'KULTUURIMAJA', 'TURG', 'PARK'],
    learningJob: 'soovitus: õppija soovitab kaardi järgi uuele õpilasele ühe koha ja ütleb aja, hinna ja miks (Ma soovitan minna ujulasse, see on avatud kella seitsmest kümneni.)',
    place: '049_t_tell',
    alt: 'Linnaosa kaart: kooli ümber on raamatukogu, ujula, kino, kultuurimaja, turg ja park, igaühel aeg ja hind.',
    caption: 'Mustamäe: vaba aeg linnas.',
    prompts: ['Mis on laupäeval tasuta?', 'Kui kaua on ujula avatud?', 'Kuhu sa soovitad minna?'],
  },
];

// Retired from the sheets in the methodology v5 + v6 rewrite (2026-12-05): cast scenes that did not carry the lesson's
// task; module 10 uses no continuing-story cast. The files stay in public/textbook-art/a2/ and can return when a lesson
// needs them.
export const RETIRED = [
  {
    id: "a2-046-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Sofia"],
    scene: "Anna ja Sofia valivad vaba aja tegevust; nende ees on jalgratas, avatud raamat ja spordikott ning nad osutavad eri võimalustele.",
    accent: "Anna’s top",
    text: [],
    learningJob: "compare leisure activities and choose one with a reason",
    alt: "Anna ja Sofia valivad jalgrattasõidu, lugemise ja spordi vahel.",
    caption: "Pilt 1. Vaba aja tegevuse valimine.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mis asjad on Anna ja Sofia ees?", "Mida nad valivad?", "Mida sina vabal ajal teed?"],
  },
  {
    id: "a2-047-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Jaan", "Viktor"],
    scene: "Jaan näitab Viktorile oma hobi: ta hooldab kohviku kõrval väikest taimekasti, Viktor hoiab malelauda ja kirjeldab enda lemmiktegevust.",
    accent: "the plant box",
    text: [],
    learningJob: "say which hobbies each person likes or dislikes and compare preferences",
    alt: "Jaan ja Viktor räägivad oma erinevatest hobidest.",
    caption: "Pilt 1. Mis mulle vabal ajal meeldib?",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mis on Jaani hobi?", "Mida Viktor käes hoiab?", "Mis sulle meeldib ja mis ei meeldi?"],
  },
  {
    id: "a2-048-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia", "Anna"],
    scene: "Sofia kutsub Annat kontserdile ja näitab talle telefonis piletisümbolit; Anna vaatab kalendrit ning otsustab, kas kutse vastu võtta.",
    accent: "Anna’s top",
    text: [],
    learningJob: "respond politely to an invitation and explain acceptance or refusal",
    alt: "Sofia kutsub Annat kontserdile ja Anna kontrollib oma kalendrit.",
    caption: "Pilt 1. Kutse kontserdile.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Kuhu Sofia Annat kutsub?", "Mida Anna vaatab?", "Kuidas sa ütled kutsele jah või ei?"],
  },
  {
    id: "a2-049-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Jaan"],
    scene: "Jaan näitab Annale laupäevase töötoa piletit ja töövahendeid; Anna võrdleb telefoni kalendrit ning rahakotti.",
    accent: "Anna’s top",
    text: [],
    learningJob: "extract event time, place and price clues and recommend the event",
    alt: "Jaan tutvustab Annale laupäevase töötoa piletit.",
    caption: "Pilt 1. Laupäevase töötoa valimine.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Jaan Annale näitab?", "Mida Anna võrdleb?", "Mis üritusele sa tahad minna?"],
  },
  {
    id: "a2-050-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia", "Viktor"],
    scene: "Sofia ja Viktor istuvad pargis; Sofia hoiab kõrvaklappe ja Viktor malelauda, mõlemad räägivad, mida neile vabal ajal teha meeldib.",
    accent: "Sofia’s headphones",
    text: [],
    learningJob: "compare leisure preferences and state likes and dislikes",
    alt: "Sofia ja Viktor võrdlevad pargis oma vaba aja eelistusi.",
    caption: "Pilt 1. Vaba aja kontrollülesanne.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Kus Sofia ja Viktor istuvad?", "Mida neile meeldib teha?", "Räägi paarilisele oma lemmikhobist."],
  },
];
