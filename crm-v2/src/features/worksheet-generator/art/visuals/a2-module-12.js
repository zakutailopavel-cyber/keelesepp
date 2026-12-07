// Visual briefs of A2 module 12 (lessons a2-056…060); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-08): one learning picture per teaching
// lesson (056–059), each carrying a task and standing on the same page as that task (`place`) — the town map of 056 with
// four empty route boxes is what the pair fills in the information gap, the departure board of 057 is what the pair
// describes and asks about, the price board of 058 is the keyword card at the ticket office, the idea card of 059 is the
// S2 exam corner (questions about the learner's own trip). Line drawings the content agent made from hand-written SVG
// (not generated) in the palette of TEXTBOOK_ART_BIBLE.md §2 — black line, white, one blue accent each; Codex may redraw
// them from the same briefs. No cast character is drawn or named. The control (060) has no picture. The earlier cast
// scenes (Codex, built-in image generation) are in RETIRED below and their files stay in public/.
export default [
  {
    id: 'a2-056-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Lihtsustatud linnakaart: hallid tänavad, peatused musta täpiga (Viru, Telliskivi, Balti jaam, Kalda, Turu), sinine punktiirjoon „tramm 1” Virult Telliskivini. Neli kohta kastis (UJULA, KINO, RAAMATUKOGU, TURG), iga koha all tühi punktiirkast „… -ga?”. All: „A teab teed kahte kohta, B teab teed kahte kohta.”',
    accent: 'the tram line and the title band',
    text: ['LAUPÄEV LINNAS: KUIDAS SINNA SAAB?', 'UJULA', 'KINO', 'RAAMATUKOGU', 'TURG', 'Viru', 'Telliskivi', 'Balti jaam', 'Kalda', 'Turu', '… -ga?', 'tramm 1', 'A teab teed kahte kohta, B teab teed kahte kohta.'],
    learningJob: 'infolünk varjatud infoga: paar küsib teineteiselt teed kahte kohta (Millega sa ujulasse sõidad? Kus sa maha tuled?), kirjutab kasti sõiduki ja peatuse ning leiab lahenduse, kui buss ei sõida',
    place: '056_t_gap',
    alt: 'Linnakaart tänavate ja peatustega; ujula, kino, raamatukogu ja turu juures on tühi kast, kuhu kirjutada, millega sinna sõita.',
    caption: 'Laupäev linnas: kuidas sinna saab?',
    prompts: ['Mis peatused kaardil on?', 'Millega sa kinno sõidad?', 'Kuidas sina koolist koju sõidad?'],
  },
  {
    id: 'a2-057-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Jaama must väljumiste tabloo valge kirjaga, veerud KELL, KUHU, PLATVORM, INFO: 9.15 TARTU 2 otse; 9.40 NARVA 3 ümberistumine Tapal; 10.05 PÄRNU 1 hilineb 15 min; 10.30 VILJANDI 4 tühistatud. All: „Balti jaam, laupäev, kell 9.00”.',
    accent: 'the words „hilineb 15 min” and „tühistatud”',
    text: ['VÄLJUMISED', 'KELL', 'KUHU', 'PLATVORM', 'INFO', 'otse', 'ümberistumine Tapal', 'hilineb 15 min', 'tühistatud', 'Balti jaam, laupäev, kell 9.00'],
    learningJob: 'pildi kirjeldus ja küsimused paaris: reisija küsib (Millal rong Tartusse väljub? Mis platvormilt?), infolaud vastab tabloo järgi (Rong väljub kell 9.15 teiselt platvormilt) ja ütleb, mis rongiga on probleem',
    place: '057_p_pair',
    alt: 'Jaama väljumiste tabloo: neli rongi Tartusse, Narva, Pärnusse ja Viljandisse, kellaaeg, platvorm ja info; Pärnu rong hilineb, Viljandi rong on tühistatud.',
    caption: 'Väljumised.',
    prompts: ['Mis kell rong Tartusse väljub?', 'Mis rong hilineb?', 'Millega sina viimati teise linna sõitsid?'],
  },
  {
    id: 'a2-058-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Kassa hinnatahvel: KUHU, MILLEGA, VÄLJUB, PLATVORM, TÄISPILET, SOODUSPILET, TAGASI; Pärnu buss 10.30 platvorm 3, 9 € / 6 €, viimane tagasi 19.00; Tartu rong 9.15 platvorm 2, 11 € / 6 €, viimane tagasi 20.10. All kassaaken, kassapidaja siluett, letil kaks piletit; kiri „Palun kaks piletit!”.',
    accent: 'the two tickets and the title band',
    text: ['KASSAS: MIS KELL? KUST? KUI PALJU?', 'KASSA · HINNAD', 'Pärnu', 'Tartu', 'buss', 'rong', 'TÄISPILET', 'SOODUSPILET', 'Palun kaks piletit!'],
    learningJob: 'ideekaart kassas: üks küsib märksõnade järgi (Mis kell buss Pärnusse väljub? Kui palju maksab kaks piletit?), teine vastab tahvli järgi, siis vahetatakse',
    place: '058_p_pair',
    alt: 'Kassa hinnatahvel: buss Pärnusse ja rong Tartusse, väljumise aeg, platvorm, täispileti ja soodushinna ning viimase tagasisõidu aeg; all kassaaken kahe piletiga.',
    caption: 'Kassas: mis kell? kust? kui palju?',
    prompts: ['Kui palju maksab pilet Tartusse?', 'Mis platvormilt buss Pärnusse väljub?', 'Kas sina ostad pileti kassast või internetist?'],
  },
  {
    id: 'a2-059-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Ideekaart kuue punktiirkastiga, igas üks lihtne ikoon ja märksõna: KUHU? (kaardinõel), MILLAL? (kalender), MILLEGA? (buss), KELLEGA? (kaks inimest), MIDA NÄGID? (silm), MIS OLI KÕIGE PAREM? (täht).',
    accent: 'the six icons',
    text: ['IDEEKAART: MINU REIS', 'KUHU?', 'MILLAL?', 'MILLEGA?', 'KELLEGA?', 'MIDA NÄGID?', 'MIS OLI KÕIGE PAREM?'],
    learningJob: 'eksaminurk S2 (Harno A2 rääkimise 2. osa): üks teeb märksõnast küsimuse minevikus (Kuhu sa sõitsid? Mida sa nägid?), teine vastab oma päris reisi järgi täislausega, siis vahetatakse',
    place: '059_p_card',
    alt: 'Ideekaart „Minu reis” kuue märksõnaga: kuhu, millal, millega, kellega, mida nägid ja mis oli kõige parem.',
    caption: 'Ideekaart: minu reis.',
    prompts: ['Kuhu sa viimati sõitsid?', 'Millega sa sõitsid?', 'Mis oli kõige parem?'],
  },
];

// The earlier cast scenes of this module (before methodology v6); their files stay in public/.
export const RETIRED = [
  {
    id: "a2-059-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna"],
    scene: "Anna vaatab kodus eilse teekonna kolme pilti: buss, linnatänav ja raamatukogu; ta järjestab pilte laual.",
    accent: "Anna’s top",
    text: [],
    learningJob: "sequence an earlier journey and retell it in the simple past",
    alt: "Anna järjestab pilte oma eilsest teekonnast.",
    caption: "Pilt 1. Eilse teekonna jutustamine.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mis pilte Anna vaatab?", "Kuhu Anna eile läks ja millega?", "Kuhu sina eile läksid?"],
  },
  {
    id: "a2-060-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Markus", "Anna"],
    scene: "Markus kirjeldab linnakaardi juures oma tavalist päeva ja eilset käiku; Anna osutab kaardil kohale, kuhu ta läks ja kust tuli.",
    accent: "Anna’s top",
    text: [],
    learningJob: "review routes and past actions using where, to where and from where",
    alt: "Markus ja Anna kirjeldavad kaardil linnas liikumist.",
    caption: "Pilt 1. Reisimise ja liikumise kontrollülesanne.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Markus kirjeldab?", "Kuhu Anna osutab?", "Kuidas sa eile koju sõitsid?"],
  },
];
