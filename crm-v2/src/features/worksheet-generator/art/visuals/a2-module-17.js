// Visual briefs of A2 module 17 (lessons a2-081…085); images in crm-v2/public/textbook-art/a2/<lessonId>/<id>.webp.
// Methodology v5 + v6 (docs/METHODOLOGY_A2_V5.md, docs/METHODOLOGY_V6.md, 2026-12-08): each picture carries a task and
// stands on the same page as that task (`place`) — the six cards of 083 carry only nouns and short situations (the pair
// starts a sentence with „Kui …” from a card, the other ends it with „siis + verb”). The control (085) has no
// picture: an idea card would push its speaking part to a half-empty page; its questions are in the task text.
// Line drawings the content agent made from hand-written SVG (not generated) in the palette of TEXTBOOK_ART_BIBLE.md §2 —
// black line, white, one blue accent each; Codex may redraw them from the same briefs. No cast character is drawn or
// named. The earlier cast scenes (Codex, built-in image generation) are in RETIRED below.
export default [
  {
    id: 'a2-083-harjuta-1',
    phase: 'practice',
    format: 'scene',
    cast: [],
    scene: 'Kuus valget kaarti kahes reas numbritega 1–6, igas üks ikoon ja märksõna: VIHM (pilv ja vihmapiisad), PÄIKE, KÜLM (kraadiklaas), TUUL (kolm tuulejoont), BUSS EI TULE (buss, üle selle rist), POOD ON KINNI (poe uks ja silt KINNI). Inimesi ega lauseid pildil ei ole.',
    accent: 'the title band, the number circles, the raindrops, the sun, the thermometer, one wind line, the cross and the sign',
    text: ['MIS SIIS, KUI …?', 'VIHM', 'PÄIKE', 'KÜLM', 'TUUL', 'BUSS EI TULE', 'POOD ON KINNI', 'KINNI'],
    learningJob: 'paaristöö: A valib kaardi ja ütleb lause alguse (Kui homme sajab, …), B lõpetab selle „siis + tegusõna” (… siis jään ma koju); siis vahetus',
    place: '083_p_pair',
    alt: 'Kuus kaarti: vihm, päike, külm, tuul, buss ei tule ja pood on kinni — olukorrad lause „Kui …, siis …” jaoks.',
    caption: 'Mis siis, kui …?',
    prompts: ['Kui homme sajab, mida sa teed?', 'Kui buss ei tule, mida sa teed?', 'Kui pood on kinni, kuhu sa lähed?'],
  },
];

// The earlier cast scenes (Codex, built-in image generation, 2026-10): their blocks are hidden in the v6 lessons.
export const RETIRED = [
  {
    id: "a2-081-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Sofia"],
    scene: "Sofia koostab õhtul homse päeva plaani; laual on kalender, koolikott, spordikott ja telefon ning ta valib tegevuste järjekorda.",
    accent: "the calendar",
    text: [],
    learningJob: "describe at least five plans for tomorrow in a clear sequence",
    alt: "Sofia kavandab õhtul oma homseid tegevusi.",
    caption: "Pilt 1. Homme teen need asjad.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Sofia laual planeerib?", "Mis asjad on laual ja milleks need homme on?", "Mida sina homme teed?"],
  },
  {
    id: "a2-085-kasuta-1",
    phase: "transfer",
    format: "scene",
    cast: ["Anna", "Sofia"],
    scene: "Anna ja Sofia võrdlevad järgmise nädala plaane suure kalendri ees; Anna osutab tööpäevale ja Sofia nädalavahetuse tegevusele.",
    accent: "Anna’s top",
    text: [],
    learningJob: "compare future plans and agree on a suitable meeting time",
    alt: "Anna ja Sofia võrdlevad suure kalendri ees järgmise nädala plaane.",
    caption: "Pilt 1. Plaanide kontrollülesanne.",
    // the questions beside the picture (owner 2026-10-18)
    prompts: ["Mida Anna ja Sofia kalendris vaatavad?", "Millal on Annal tööpäev ja millal on Sofia vaba?", "Millal sina järgmisel nädalal vaba oled?"],
  },
];
