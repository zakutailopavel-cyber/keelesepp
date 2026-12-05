// Visual briefs of A2 module 11 (lessons a2-051…055); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-05): one learning picture per teaching
// lesson (051–054), each carrying a task and standing on the same page as that task (`place`) — the map of 051 with four
// empty weather circles is what the pair fills in the information gap (it shows no answer: each partner knows two cities),
// the two cards of 052 are what the group compares to decide where to go, the three frames of 053 are a model day for the
// learner's own bad-weather story, the bus stop of 054 is the picture of the S1 exam corner (who is dressed wrongly?).
// Line drawings the content agent made from hand-written SVG (not generated) in the palette of TEXTBOOK_ART_BIBLE.md §2 —
// black line, white, one blue accent each; Codex may redraw them from the same briefs. No cast character is drawn or
// named. The control (055) has no picture. The earlier cast scenes (Codex, built-in image generation) are in RETIRED
// below and their files stay in public/.
export default [
  {
    id: 'a2-051-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Lihtsustatud Eesti kaart (valge kujund, mõned saared joonena), neli linna musta täpiga: Tallinn, Narva, Pärnu, Tartu. Iga linna kohal tühi punktiirjoonega ring sinise küsimärgiga ja linna all tühi kast „… °C”. All paremal: „A teab kahte linna, B teab kahte linna.”',
    accent: 'the question marks and the title band',
    text: ['LAUPÄEV: MIS ILM ON?', 'Tallinn', 'Narva', 'Pärnu', 'Tartu', '… °C', 'A teab kahte linna, B teab kahte linna.'],
    learningJob: 'infolünk varjatud infoga: paar küsib teineteiselt kahe linna ilma (Mis ilm on laupäeval Pärnus? Kui soe seal on?), joonistab ringi ilmamärgi, kirjutab kraadid ja valib linna, kus laupäeval jalutada',
    place: '051_t_gap',
    alt: 'Eesti kaart nelja linnaga: Tallinn, Narva, Pärnu ja Tartu; iga linna juures on tühi ring ilmamärgi jaoks ja tühi kast kraadide jaoks.',
    caption: 'Laupäev: mis ilm on?',
    prompts: ['Mis linnad kaardil on?', 'Mis ilm on laupäeval sinu linnas?', 'Kuhu sina laupäeval sõidad?'],
  },
  {
    id: 'a2-052-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Kaks kaarti kõrvuti, nende vahel sinine ring „VÕI”. Vasakul OTEPÄÄ (suusataja, kuusk, lumehelbed): bussiga Tallinnast 3 tundi, bussi pilet 12 €, öösel −10 °C, lumi on, hotell 2 ööd 120 €, tegevus suusad, matk. Paremal PÄRNU (meri, spaa, tuul): 2 tundi, 9 €, päeval +2…+3 °C, rannas tugev tuul, hotell + spaa 2 ööd 160 €, tegevus spaa, kohvikud.',
    accent: 'the title band and the „VÕI” circle',
    text: ['MÄRTSIS: OTEPÄÄ VÕI PÄRNU?', 'OTEPÄÄ', 'PÄRNU', 'VÕI'],
    learningJob: 'otsus paaris: rühm võrdleb kaartide järgi kahte kohta keskvõrdega (Pärnu on lähemal, Otepää on külmem, Pärnu pilet on odavam kui Otepää pilet) ja valib koha kümnele inimesele',
    place: '052_t_decide',
    alt: 'Kaks kaarti: Otepää ja Pärnu märtsis, igaühel sõidu aeg, bussi pilet, ilm, hotelli hind ja tegevused.',
    caption: 'Märtsis: Otepää või Pärnu?',
    prompts: ['Kumb koht on Tallinnale lähemal?', 'Kus on soojem?', 'Kumb sulle rohkem meeldib? Miks?'],
  },
  {
    id: 'a2-053-kasuta-2',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Kolm kaadrit kõrvuti, numbrid 1–3: HOMMIKUL päike ja maja, −5 °C; LÕUNA AJAL hall pilv, lumehelbed ja tuul, −10 °C; ÕHTUL kuu, lumehelbed ja sinine buss, mis on jäänud lumehange viltu seisma, −15 °C.',
    accent: 'the bus in frame 3',
    text: ['ÜKS HALB ILMAPÄEV', 'HOMMIKUL', 'LÕUNA AJAL', 'ÕHTUL', '−5 °C', '−10 °C', '−15 °C'],
    learningJob: 'jutustamine minevikus: õppija ütleb kaadrite järgi, mis ilm oli (hommikul paistis päike, lõuna ajal hakkas sadama lund ja puhus tuul, temperatuur langes, õhtul jäi buss seisma) ja kirjutab siis oma halva ilmaga päeva loo',
    place: '053_t_story',
    alt: 'Kolm pilti ühest päevast: hommikul päike, lõuna ajal lumi ja tuul, õhtul jääb buss lumme seisma; temperatuur langeb −5 kraadist −15 kraadini.',
    caption: 'Üks halb ilmapäev.',
    prompts: ['Mis ilm oli hommikul?', 'Mis juhtus lõuna ajal?', 'Mis juhtus õhtul bussiga?'],
  },
  {
    id: 'a2-054-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Bussipeatus talvel, sajab lund (−8 °C). Varjualuses silt „Buss 5, iga 15 min”, paremal post sildiga BUSS. Kolm inimest numbritega: 1 vanaema pika valge mantli, halli mütsi, salli ja kinnastega; 2 noormees õhukese sinise jopega, ilma mütsi ja kinnasteta, mustade kummikutega, tal on külm (värisemise jooned); 3 väike laps mütsi, suusapükste ja kinnastega.',
    accent: 'the thin jacket of person 2',
    text: ['BUSSIPEATUSES: −8 °C, SAJAB LUND', 'Buss 5', 'iga 15 min', 'BUSS', '1', '2', '3'],
    learningJob: 'eksaminurk S1: õppija kirjeldab pilti (mis ilm on, mis kellelgi seljas, peas ja jalas on), ütleb, kes on valesti riides, ja annab talle nõu (Pane müts pähe! Ära pane kummikuid jalga!)',
    place: '054_p_pic',
    alt: 'Talvine bussipeatus, sajab lund: vanaema on soojalt riides, noormehel on õhuke jope ja kummikud ning tal on külm, lapsel on müts, suusapüksid ja kindad.',
    caption: 'Bussipeatuses: −8 °C, sajab lund.',
    prompts: ['Mis ilm pildil on?', 'Kellel on külm? Miks?', 'Mida sa talle soovitad?'],
  },
];

// Retired from the sheets in the methodology v5 + v6 rewrite (2026-12-05): cast scenes that did not carry the lesson's
// task; module 11 uses no continuing-story cast. The files stay in public/textbook-art/a2/ and can return when a lesson
// needs them.
export const RETIRED = [
  {
    id: "a2-051-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Jaan", "Sofia"],
    scene: "Jaan ja Sofia kavandavad akna juures nädalavahetust; väljas on korraga nähtavad vihmapilv ja päikeselaik ning laual on vihmavari ja pall.",
    accent: "the umbrella",
    text: [],
    learningJob: "infer the season and weather and choose a suitable weekend activity",
    alt: "Jaan ja Sofia vaatavad ilma ning valivad nädalavahetuse tegevust.",
    caption: "Pilt 1. Ilm, aastaaeg ja nädalavahetuse plaan.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mis ilm on akna taga?", "Mis asjad on laual?", "Mida sina teed vihmase ilmaga?"],
  },
  {
    id: "a2-052-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Viktor"],
    scene: "Anna ja Viktor võrdlevad kahte aknast nähtavat ilmaolukorda: ühel pool päike, teisel pool tuul ja vihm; nad valivad sobiva tegevuse.",
    accent: "Anna’s top",
    text: [],
    learningJob: "compare which weather is warmer or colder and justify a plan",
    alt: "Anna ja Viktor võrdlevad soojemat ning külmemat ilma.",
    caption: "Pilt 1. Kahe ilmaolukorra võrdlemine.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mis ilm on ühel ja teisel pool?", "Mida Anna ja Viktor valivad?", "Kas sulle meeldib rohkem päike või vihm? Miks?"],
  },
  {
    id: "a2-053-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia", "Eeva"],
    scene: "Sofia esitab lihtsat ilmateadet kaardi ees; Eeva kuulab ning võrdleb päikese, pilve, vihma ja tuule pildimärke.",
    accent: "the weather map",
    text: [],
    learningJob: "give a short weather report from visible weather symbols",
    alt: "Sofia esitab Eevale pildimärkidega ilmateadet.",
    caption: "Pilt 1. Ilmateate esitamine.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Sofia esitab?", "Mis märke on kaardil?", "Mis ilm on homme sinu linnas?"],
  },
  {
    id: "a2-054-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia", "Anna"],
    scene: "Enne kooli seisab Sofia avatud riidekapi ees ja vaatab aknast vihmast ilma; Anna ulatab talle jope ning põrandal on vihmavari.",
    accent: "Anna’s top",
    text: [],
    learningJob: "choose suitable clothes for the visible weather and explain why",
    alt: "Anna aitab Sofial vihmase ilma jaoks riideid valida.",
    caption: "Pilt 1. Mida vihmase ilmaga selga panna?",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Sofia vaatab?", "Mida Anna talle ulatab?", "Mida sa paned selga, kui sajab vihma?"],
  },
  {
    id: "a2-055-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Jaan", "Sofia"],
    scene: "Jaan esitab hommikust raadio ilmateadet mikrofoni ees, Sofia kuulab kodus ja valib laualt vihmavarju või päikeseprillid.",
    accent: "the radio microphone",
    text: [],
    learningJob: "compare weather in two places and choose what to take outside",
    alt: "Jaan annab raadios ilmateate ja Sofia valib sobiva asja kaasa.",
    caption: "Pilt 1. Hommikune raadio ilmateade.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Kus Jaan on?", "Mida Sofia valib?", "Mida sa võtad kaasa, kui paistab päike?"],
  },
];
