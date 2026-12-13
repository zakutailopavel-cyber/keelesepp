// Visual briefs of A2 module 16 (lessons a2-076…080); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-08): each picture carries a task and
// stands on the same page as that task (`place`) — the six panels of 077 carry only nouns (the pair tells the Saturday
// story in order with kõigepealt / siis / lõpuks), the idea card of 078 holds the four story topics and the question words
// of the interview (Harno A2 speaking 1), and the weekend idea card of the control (080) is the Harno A2 speaking-2 card.
// Line drawings the content agent made from hand-written SVG (not generated) in the palette of TEXTBOOK_ART_BIBLE.md §2 —
// black line, white, one blue accent each; Codex may redraw them from the same briefs. No cast character is drawn or
// named. The earlier cast scenes (Codex, built-in image generation) are in RETIRED below.
export default [
  {
    id: 'a2-077-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Kuus valget kaarti kahes reas numbritega 1–6, igas üks ikoon ja nimisõna: VIHM (pilv ja vihmapiisad), VIHMAVARI, KOHVIK (aurav tass), SÕBER (kaks lihtsat kuju), KINO (ekraan ja toolid), KODU (maja). Inimeste nägusid ega lauseid pildil ei ole.',
    accent: 'the title band, the number circles, the raindrops, the umbrella, the screen and the door',
    text: ['LAUPÄEV: KUUS PILTI', 'VIHM', 'VIHMAVARI', 'KOHVIK', 'SÕBER', 'KINO', 'KODU'],
    learningJob: 'paaristöö: A jutustab kuue pildi järgi laupäeva loo järjekorras (kõigepealt, siis, pärast seda, lõpuks; üks õnneks, üks kahjuks), B küsib iga pildi juures ja ütleb loo kolme lausega tagasi',
    place: '077_p_pair',
    alt: 'Kuus kaarti: vihm, vihmavari, kohvik, sõber, kino ja kodu — laupäeva lugu järjekorras.',
    caption: 'Laupäev: kuus pilti',
    prompts: ['Mis juhtus kõigepealt?', 'Kellega sa kohtusid?', 'Mida sa lõpuks tegid?'],
  },
  {
    id: 'a2-078-kasuta-1',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Ideekaart: sinine päis „MIS JUHTUS?”, all neli kaarti ikooniga — KADUNUD ASI (telefon küsimärgiga), HILINEMINE (kell), ESIMENE PÄEV EESTIS (kohver), TORE ÜLLATUS (kingitus); nende all kuus küsimusepilli MILLAL? KUS? KES? MIS JUHTUS? MIDA SA SIIS TEGID? KUIDAS SEE LÕPPES?',
    accent: 'the title band, the number circles, the question mark, the ribbon and the pill outlines',
    text: ['MIS JUHTUS?', 'KADUNUD ASI', 'HILINEMINE', 'ESIMENE PÄEV EESTIS', 'TORE ÜLLATUS', 'MILLAL?', 'KUS?', 'KES?', 'MIS JUHTUS?', 'MIDA SA SIIS TEGID?', 'KUIDAS SEE LÕPPES?'],
    learningJob: 'põhiülesanne ja eksaminurk (Harno A2 rääkimise 1. osa): õppija valib ühe teema ja jutustab päris loo, kaaslane küsib küsimusepillide järgi; siis vahetus',
    place: '078_t_story',
    alt: 'Ideekaart „Mis juhtus?”: neli teemat (kadunud asi, hilinemine, esimene päev Eestis, tore üllatus) ja kuus küsimust.',
    caption: 'Ideekaart: mis juhtus?',
    prompts: ['Millise loo sa valid?', 'Millal ja kus see juhtus?', 'Kuidas see lõppes?'],
  },
  {
    id: 'a2-080-avasta-1',
    phase: 'discover',
    format: 'scene',
    cast: [],
    scene: 'Ideekaart: sinine päis „MINU NÄDALAVAHETUS”, all neli kaarti ikooniga — MATK RABAS (laudtee ja kuused), KINO, KODU, POOD (ostukorv); nende all neli küsimusepilli KUS? KELLEGA? MIDA TEGID? MIDA EI TEINUD?',
    accent: 'the title band, the number circles, the boardwalk, the screen, the door, the shopping item and the pill outlines',
    text: ['MINU NÄDALAVAHETUS', 'MATK RABAS', 'KINO', 'KODU', 'POOD', 'KUS?', 'KELLEGA?', 'MIDA TEGID?', 'MIDA EI TEINUD?'],
    learningJob: 'kontroll, Harno A2 rääkimise 2. osa (ideekaart): õpetaja küsib kaardi järgi nädalavahetuse ja kogemuste kohta, siis küsib õppija ise kolm küsimust',
    place: '080_t_say',
    alt: 'Ideekaart „Minu nädalavahetus”: matk rabas, kino, kodu, pood ja küsimused kus, kellega, mida tegid, mida ei teinud.',
    caption: 'Ideekaart: minu nädalavahetus',
    prompts: ['Kus sa nädalavahetusel olid?', 'Kellega sa olid?', 'Mida sa ei teinud?'],
  },
];

// The earlier cast scenes (Codex, built-in image generation, 2026-10): their blocks are hidden in the v6 lessons.
export const RETIRED = [
  {
    id: "a2-076-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Jaan"],
    scene: "Jaan järjestab köögilaual eilse päeva pildikaarte: jalutuskäik Mukiga, kohvik ja suletud spordikott, et rääkida tehtud ja tegemata tegevustest.",
    accent: "the picture cards",
    text: [],
    learningJob: "retell yesterday in the simple past and identify one action not done",
    alt: "Jaan järjestab eilseid tegevusi ja näitab, mida ta ei teinud.",
    caption: "Pilt 1. Eilsed tehtud ja tegemata tegevused.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Jaan laual järjestab?", "Mida Jaan eile tegi ja mida ei teinud?", "Mida sina eile tegid?"],
  },
  {
    id: "a2-077-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia", "Anna"],
    scene: "Sofia näitab Annale telefonist eilse päeva pilte: märg bussipeatus, maha kukkunud kott ja hilinenud kohtumine; Anna kuulab üllatunult.",
    accent: "Anna’s top",
    text: [],
    learningJob: "infer what happened yesterday and retell events in order",
    alt: "Sofia jutustab Annale telefonipiltide järgi, mis eile juhtus.",
    caption: "Pilt 1. Mis eile juhtus?",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Sofia Annale näitab?", "Mis Sofial eile juhtus?", "Mis sinuga eile juhtus?"],
  },
  {
    id: "a2-080-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Markus"],
    scene: "Anna ja Markus panevad laual õigesse järjekorda eilse nädalavahetuse pildid: bussisõit, park ja kohvik; üks tegemata tegevuskaart jääb kõrvale.",
    accent: "Anna’s top",
    text: [],
    learningJob: "review past-tense narration and explain what did not happen",
    alt: "Anna ja Markus järjestavad nädalavahetuse sündmusi.",
    caption: "Pilt 1. Mineviku kontrollülesanne.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Anna ja Markus teevad?", "Mis pildid on laual?", "Mida te eelmisel nädalavahetusel tegite?"],
  },
];
