// Visual briefs of A2 module 14 (lessons a2-066…070); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-08): one learning picture per teaching
// lesson (066–069), each carrying a task and standing on the same page as that task (`place`) — the idea card of 066 is
// the Harno A2 speaking-2 card (only keywords: KUS? MILLAL? KUI TIHTI? HIND? KODUTÖÖ?), the board of 067 is what the
// classmate reads to answer the message, the six learning ways of 068 carry only nouns (the learner makes tahan / proovin /
// hakkan sentences), the business card of 069 is the source of the mediation letter (W1). Line drawings the content agent
// made from hand-written SVG (not generated) in the palette of TEXTBOOK_ART_BIBLE.md §2 — black line, white, one blue
// accent each; Codex may redraw them from the same briefs. No cast character is drawn or named. The control (070) has
// no picture. The earlier cast scenes (Codex, built-in image generation) are in RETIRED below and their files stay in public/.
export default [
  {
    id: 'a2-066-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Ideekaart: viis valget kaarti numbritega 1–5, igas üks ikoon ja küsisõna — KUS? (asukohamärk), MILLAL? (kalender), KUI TIHTI? (kaks noolt ringis), HIND? (euro), KODUTÖÖ? (vihik). All kast: sülearvuti, „A: arvutikursus”, „B: vestlusklubi”, kaks mullikest. Andmeid pildil ei ole: need on rollikaartidel.',
    accent: 'the title band and the five number circles',
    text: ['IDEEKAART: KURSUS VÕI KLUBI?', 'KUS?', 'MILLAL?', 'KUI TIHTI?', 'HIND?', 'KODUTÖÖ?', 'A: arvutikursus', 'B: vestlusklubi'],
    learningJob: 'eksaminurk (Harno A2 rääkimine, 2. osa): A küsib kaardi järgi viis küsimust (Kus kursus toimub? Kui tihti on tunnid?), B vastab oma kaardi andmetega ja vastupidi',
    place: '066_p_ask',
    alt: 'Ideekaart viie küsimusega: kus, millal, kui tihti, hind ja kodutöö; all kaks valikut, arvutikursus ja vestlusklubi.',
    caption: 'Ideekaart: kursus või klubi?',
    prompts: ['Kus kursus toimub?', 'Kui tihti on tunnid?', 'Kumb sobib sulle ja miks?'],
  },
  {
    id: 'a2-067-kasuta-1',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Klassi valge tahvel (paks must raam, all sinine kriidirest) ja sellel neli rida: „1. Tekst: „Kui sa tunnis aru ei saa”” (sinise joonega all), „2. Uus sõna: tähtaeg = viimane päev”, „3. Kodutöö: lk 34, ülesanne 5”, „4. Tähtaeg: reede”.',
    accent: 'the title band, the chalk tray and the line under the first row',
    text: ['EILE TUNNIS', '1. Tekst: „Kui sa tunnis aru ei saa”', '2. Uus sõna: tähtaeg = viimane päev', '3. Kodutöö: lk 34, ülesanne 5', '4. Tähtaeg: reede'],
    learningJob: 'kursusekaaslane vastab puudunud õppija sõnumile tahvli järgi: mida eile tehti, mis on kodutöö ja millal on tähtaeg',
    place: '067_t_reply',
    alt: 'Klassi tahvel: eile loeti teksti „Kui sa tunnis aru ei saa”, kodutöö on lehekülg 34, ülesanne 5, tähtaeg on reede.',
    caption: 'Mis oli eile tunnis?',
    prompts: ['Mida eile tunnis loeti?', 'Mis on kodutöö?', 'Mida tähendab „tähtaeg”?'],
  },
  {
    id: 'a2-068-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Kuus valget kaarti kahes reas numbritega 1–6, igas üks ikoon ja nimisõna: RAADIO (raadio), SARI (teler, play-nupp), RAAMAT (avatud raamat), TELEFON (telefon ja helilained), KEELEKOHVIK (tass auruga), SÕNAMÄNG (kolm tähekasti A, B, C). Tegusõnu ei ole: õppija teeb lause ise.',
    accent: 'the title band and the six number circles',
    text: ['KUIDAS SA ÕPID?', 'RAADIO', 'SARI', 'RAAMAT', 'TELEFON', 'KEELEKOHVIK', 'SÕNAMÄNG'],
    learningJob: 'pildi kirjeldus ja plaan: õppija ütleb iga kaardi kohta, mida ta juba teeb, mida tahab ja mida hakkab tegema (Ma kuulan raadiot. Ma tahan vaadata sarja. Ma hakkan käima keelekohvikus.)',
    place: '068_p_say',
    alt: 'Kuus õppimisviisi: raadio, sari, raamat, telefon, keelekohvik ja sõnamäng.',
    caption: 'Kuidas sa õpid?',
    prompts: ['Mida sa juba teed?', 'Mida sa tahad proovida?', 'Mida sa hakkad tegema?'],
  },
  {
    id: 'a2-069-kasuta-1',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Suur visiitkaart: sinine päis „KEELEKOHVIK „RÄÄGIME!””, vasakul tass auruga ja kaks mullikest, paremal read „linnaraamatukogu, 2. korrus”, „laupäeviti kell 12–14”, „kohv 2 €, vesi tasuta”, „Helen Rand”, „tel 5123 4567” (väljamõeldud nimi ja number).',
    accent: 'the card header',
    text: ['KEELEKOHVIK „RÄÄGIME!”', 'linnaraamatukogu, 2. korrus', 'laupäeviti kell 12–14', 'kohv 2 €, vesi tasuta', 'Helen Rand', 'tel 5123 4567'],
    learningJob: 'vahendamine (eksaminurk W1): õppija kirjutab visiitkaardi järgi sõbrale 40–60 sõna — kus ja millal keelekohvik on, mis maksab, kellele helistada ja miks sõber peaks tulema',
    place: '069_t_card',
    alt: 'Keelekohviku visiitkaart: linnaraamatukogu teisel korrusel, laupäeviti kell 12–14, kohv 2 eurot, vesi tasuta, kontakt Helen Rand.',
    caption: 'Keelekohvik „Räägime!”',
    prompts: ['Kus keelekohvik on?', 'Millal see on?', 'Kellele saab helistada?'],
  },
];

// The earlier cast scenes (Sofia, Aune) of 068 and 070: replaced by the learning pictures above (v6, no single storyline).
export const RETIRED = [
  {
    id: "a2-068-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia", "Aune"],
    scene: "Sofia koostab keelekoolis õppimisplaani; avatud vihiku kõrval on kõrvaklapid, raamat ja kalender, õpetaja Aune aitab valida esimese sammu.",
    accent: "the open study notebook",
    text: [],
    learningJob: "state what Sofia wants to learn and what she will start doing",
    alt: "Sofia ja Aune koostavad keeleõppe plaani.",
    caption: "Pilt 1. Mida Sofia tahab ja hakkab õppima?",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Sofia koostab?", "Mis asjad on vihiku kõrval?", "Mida sina tahad järgmisel nädalal õppida?"],
  },
  {
    id: "a2-070-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia", "Aune"],
    scene: "Keelekoolis näitab Aune Sofiale pildikaarte õppimise reeglite ja võimalustega; Sofia valib, mida peab tegema ja mida võib teha.",
    accent: "the learning-rule cards",
    text: [],
    learningJob: "review obligations, permissions and learning actions",
    alt: "Aune ja Sofia arutavad keelekursuse õppimisreegleid.",
    caption: "Pilt 1. Õppimise ja keele kontrollülesanne.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Aune Sofiale näitab?", "Mida Sofia peab tegema ja mida võib teha?", "Mis aitab sul eesti keelt õppida?"],
  },
];
