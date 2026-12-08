// Visual briefs of A2 module 15 (lessons a2-071…075); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-08): each picture carries a task and
// stands on the same page as that task (`place`) — the four steps of a visit in 071 carry only nouns (the pair makes the
// tulge sisse / võtke istet / aitäh sentences), the invitation card of 074 is the source of the mediation letter (W1), and
// the door scene of the control (075) is the Harno A2 speaking-1 picture. Line drawings the content agent made from
// hand-written SVG (not generated) in the palette of TEXTBOOK_ART_BIBLE.md §2 — black line, white, one blue accent each;
// Codex may redraw them from the same briefs. No cast character is drawn or named. The earlier cast scene (Codex, built-in
// image generation) is in RETIRED below.
export default [
  {
    id: 'a2-071-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Neli valget kaarti reas numbritega 1–4, igas üks ikoon ja nimisõna: UKS (uks käepideme ja aknaga), KINGITUS (pakk lindiga), LAUD (laud, aurav tass ja koogitükk), KELL (seinakell). Inimesi ega lauseid pildil ei ole.',
    accent: 'the title band, the four number circles, the ribbon and the cake',
    text: ['KÜLASKÄIK: NELI SAMMU', 'UKS', 'KINGITUS', 'LAUD', 'KELL'],
    learningJob: 'paaristöö: iga sammu juures teeb paar ise lause — uksel Tulge sisse! / Võtke istet!, kingitus Need on teile!, laua ääres Kas soovite teed või kohvi?, kell Mul on aeg minna. Aitäh!',
    place: '071_p_pair',
    alt: 'Neli kaarti: uks, kingitus, laud tassi ja koogiga ning kell — külaskäigu neli sammu.',
    caption: 'Külaskäik: neli sammu',
    prompts: ['Mida sa ütled uksel?', 'Mida sa pakud laua ääres?', 'Mida sa ütled, kui on aeg minna?'],
  },
  {
    id: 'a2-074-kasuta-1',
    phase: 'transfer',
    format: 'scene',
    cast: [],
    scene: 'Suur kutsekaart: sinine päis „HOOVIPIDU”, vasakul vanik, õhupall ja salatikauss, paremal read „laupäev, 21. juuni, kell 16–21”, „Lille tänav 7, hoovis”, „iga pere toob ühe toidu”, „toolid too ise”, „info: Tiina, tel 5345 6789”, „palun anna teada reedeks” (väljamõeldud nimi ja number).',
    accent: 'the card header, one flag and the balloon',
    text: ['HOOVIPIDU', 'laupäev, 21. juuni, kell 16–21', 'Lille tänav 7, hoovis', 'iga pere toob ühe toidu', 'toolid too ise', 'info: Tiina, tel 5345 6789', 'palun anna teada reedeks'],
    learningJob: 'vahendamine (eksaminurk W1): õppija kirjutab kaardi järgi sõbrale 45–60 sõna — mis pidu, millal ja kus, mida kaasa võtta, kellele teada anda ja millal',
    place: '074_t_card',
    alt: 'Hoovipeo kutse: laupäeval, 21. juunil kell 16–21 Lille tänav 7 hoovis; iga pere toob ühe toidu, toolid too ise, info Tiinalt, teada anda reedeks.',
    caption: 'Kutse: hoovipidu',
    prompts: ['Millal ja kus pidu on?', 'Mida peab kaasa võtma?', 'Millal tuleb teada anda?'],
  },
  {
    id: 'a2-075-avasta-1',
    phase: 'discover',
    format: 'scene',
    cast: [],
    scene: 'Lihtne joonis: avatud uks, uksel võõrustaja (lihtne kujund, ilma näoilmeta), ukse ees külaline sinise lillekimbuga, maas sinine uksematt; kummagi kohal tühi jutumull sinise küsimärgiga. Nimesid ega sõnu pildil ei ole.',
    accent: 'the flowers, the doormat and the question marks',
    text: [],
    learningJob: 'kontroll, Harno A2 rääkimise 1. osa: õppija kirjeldab pilti umbes minut (kes, kus, mida teevad, mida ütlevad) ja vastab siis kahele küsimusele külaskäigu kohta',
    place: '075_t_say',
    alt: 'Võõrustaja avab ukse, külaline seisab ukse ees lilledega; kummagi kohal tühi jutumull.',
    caption: 'Külaline on ukse taga',
    prompts: ['Kes on pildil?', 'Mida külaline toob?', 'Mida võõrustaja ütleb?'],
  },
];

// The earlier cast scene (Codex, built-in image generation, 2026-10): its block is hidden in the v6 lessons.
export const RETIRED = [
  {
    id: "a2-072-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Viktor"],
    scene: "Kortermaja koridoris palub Anna Viktoril viisakalt lillede eest hoolitseda; ta ulatab kastekannu ja Viktor kuulab juhiseid.",
    accent: "Anna’s top",
    text: [],
    learningJob: "form a polite request and explain household instructions",
    alt: "Anna palub Viktoril viisakalt tema lillede eest hoolitseda.",
    caption: "Pilt 1. Viisakas palve naabrile.",
    prompts: ["Mida Anna Viktorilt palub?", "Mida Anna Viktorile ulatab?", "Kuidas sa palud naabrilt viisakalt abi?"],
  },
];
