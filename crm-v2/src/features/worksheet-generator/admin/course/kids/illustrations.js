// Real children's-book illustrations for the Sunday lessons (owner 2026-12-20: „Картинки хочу нормальные и чтобы уроки
// были не шаблонные”). The line icons of kidsPictures.js stay for colouring; these are the pictures the children look at
// and talk about: friendly characters with faces and emotions, scenes, black-white-blue (docs/TEXTBOOK_ART_BIBLE.md §2,
// kids style in docs/KIDS_GROUPS_PROGRAM.md). Same cast in every picture: Mia (dark pigtails with blue ties, freckles,
// blue dress with a white collar), Kriksu (white puppy, one black ear, blue scarf) and Mia's family.
// Files: crm-v2/public/kids-art/ill/<id>.webp (≤ 150 KB, no text in the picture). A lesson uses a picture as 'ill:<id>'
// (words, comic panels, picture stories); kids.test.js checks that every brief has its file and every 'ill:' id a brief.
// Generated with Codex image generation (no paid API), checked one by one (exact word, same cast, no text, hands/faces).

export const ILL_DIR = '/kids-art/ill';
export const illSrc = (id) => `${ILL_DIR}/${id}.webp`;

// brief: { lesson, format: 'square' | 'scene', word (the Estonian word it must show, or ''), scene, learningJob, alt }
export const KIDS_ILLUSTRATIONS = {
  // ---- Kriksu alone (cut from the cast sheet): the surprise squares of the board game
  kriksu: { lesson: 'k56-004', format: 'square', word: '', scene: 'Kriksu alone, standing, smiling (from the cast sheet).', learningJob: 'marks the board game\'s surprise squares', alt: 'Kriksu.' },
  // ---- k56-004 „Minu pere”: Mia's family (the same seven people on every card and in the family portrait)
  'pere-mia': { lesson: 'k56-004', format: 'scene', word: 'pere', scene: 'Family portrait in the living room: vanaisa, vanaema, isa, ema with the baby; in front vend, Mia and little õde; Kriksu at Mia\'s feet.', learningJob: 'show and name every family member („Kes see on?”), then „Kes puudub?”', alt: 'Mia pere: vanaisa, vanaema, isa, ema beebiga, vend, Mia, õde ja koer Kriksu.' },
  ema: { lesson: 'k56-004', format: 'square', word: 'ema', scene: 'Mia\'s mother alone, opening her arms for a hug.', learningJob: 'name the person; gesture: hug yourself', alt: 'Ema avab käed kallistuseks.' },
  isa: { lesson: 'k56-004', format: 'square', word: 'isa', scene: 'Mia\'s father alone, tall, thumbs up.', learningJob: 'name the person; gesture: big and strong', alt: 'Isa naeratab ja näitab pöialt.' },
  vanaema: { lesson: 'k56-004', format: 'square', word: 'vanaema', scene: 'Mia\'s grandmother alone, knitting a blue scarf.', learningJob: 'name the person; gesture: knitting', alt: 'Vanaema koob salli.' },
  vanaisa: { lesson: 'k56-004', format: 'square', word: 'vanaisa', scene: 'Mia\'s grandfather alone, with his walking stick, waving.', learningJob: 'name the person; gesture: walking with a stick', alt: 'Vanaisa kepiga lehvitab.' },
  vend: { lesson: 'k56-004', format: 'square', word: 'vend', scene: 'Mia\'s older brother (9) alone, a football under his arm.', learningJob: 'name the person; gesture: kicking a ball', alt: 'Vend palliga.' },
  ode: { lesson: 'k56-004', format: 'square', word: 'õde', scene: 'Mia\'s little sister (3) alone, hugging a teddy bear.', learningJob: 'name the person; gesture: small, hugging a teddy', alt: 'Väike õde kaisukaruga.' },
  beebi: { lesson: 'k56-004', format: 'square', word: 'beebi', scene: 'The baby alone on a blanket, laughing with a rattle.', learningJob: 'name the person; gesture: rocking a baby', alt: 'Beebi kõristiga.' },
  'k56-004-koomiks-1': { lesson: 'k56-004', format: 'square', word: 'ema', scene: 'Mia on the sofa shows Kriksu a photo album: a big photo of her mother.', learningJob: 'comic 1: „See on minu ema.”', alt: 'Mia näitab Kriksule albumis ema pilti.' },
  'k56-004-koomiks-2': { lesson: 'k56-004', format: 'square', word: 'isa', scene: 'Same sofa, next page: a big photo of her father.', learningJob: 'comic 2: „See on minu isa.”', alt: 'Mia näitab Kriksule albumis isa pilti.' },
  'k56-004-koomiks-3': { lesson: 'k56-004', format: 'square', word: '', scene: 'Kriksu happy, a heart above him, asks the reader.', learningJob: 'comic 3: „Tore pere! Kes on sinu peres?”', alt: 'Kriksu on rõõmus ja küsib.' },
  'k56-004-koomiks-4': { lesson: 'k56-004', format: 'square', word: '', scene: 'An empty picture frame on an easel; Kriksu points at it: now your family.', learningJob: 'comic 4: the child tells about his or her own family', alt: 'Tühi pildiraam, Kriksu näitab: nüüd sinu pere.' },
  // ---- k11-006 „Talv ja jõulud”: the winter story in pictures and the Kriksu comic
  talv: { lesson: 'k11-006', format: 'scene', word: 'talv', scene: 'A snowy village street; Mia catches snowflakes, Kriksu jumps in the snow.', learningJob: 'story picture 1: „Talv on käes.” — describe what you see', alt: 'Talv külas: Mia ja Kriksu lumes.' },
  lumememm: { lesson: 'k11-006', format: 'square', word: 'lumememm', scene: 'Mia and Kriksu next to the big snowman they built.', learningJob: 'story picture 2: „Nad teevad lumememme.”', alt: 'Mia ja Kriksu lumememme kõrval.' },
  kelgutama: { lesson: 'k11-006', format: 'scene', word: 'kelgutama', scene: 'Mia and Kriksu slide down a hill on a sledge.', learningJob: 'story picture 3: „Nad kelgutavad.”', alt: 'Mia ja Kriksu kelgutavad mäest alla.' },
  uisutama: { lesson: 'k11-006', format: 'scene', word: 'uisutama', scene: 'Mia ice-skates on a frozen pond; Kriksu slides next to her.', learningJob: 'story picture 4: „Mia uisutab.”', alt: 'Mia uisutab, Kriksu libiseb jääl.' },
  kuusk: { lesson: 'k11-006', format: 'square', word: 'kuusk', scene: 'Mia hangs a bauble on the Christmas tree; Kriksu holds a garland.', learningJob: 'story picture 5: „Nad ehivad kuuske.”', alt: 'Mia ja Kriksu ehivad kuuske.' },
  piparkook: { lesson: 'k11-006', format: 'square', word: 'piparkook', scene: 'Mia cuts gingerbread cookies; Kriksu sniffs a gingerbread man.', learningJob: 'story picture 6: „Nad küpsetavad piparkooke.”', alt: 'Mia küpsetab piparkooke, Kriksu nuusutab.' },
  pakapikk: { lesson: 'k11-006', format: 'square', word: 'päkapikk', scene: 'At night a päkapikk puts a candy into the slipper on the windowsill; Kriksu peeks.', learningJob: 'story picture 7: „Öösel tuleb päkapikk.”', alt: 'Päkapikk paneb sussi sisse kommi.' },
  jouluvana: { lesson: 'k11-006', format: 'square', word: 'jõuluvana', scene: 'Jõuluvana with a sack of presents; Mia and Kriksu look up, excited.', learningJob: 'story picture 8: „Jõuluvana tuleb!”', alt: 'Jõuluvana kingikotiga, Mia ja Kriksu.' },
  kingitus: { lesson: 'k11-006', format: 'square', word: 'kingitus', scene: 'Mia gives Kriksu a big wrapped present with a blue bow.', learningJob: 'story picture 9: „Mia annab Kriksule kingituse.”', alt: 'Mia annab Kriksule kingituse.' },
  'k11-006-koomiks-1': { lesson: 'k11-006', format: 'square', word: '', scene: 'Kriksu puts a slipper on the windowsill; snow outside.', learningJob: 'comic 1: „Ma panin sussi aknale!”', alt: 'Kriksu paneb sussi aknale.' },
  'k11-006-koomiks-2': { lesson: 'k11-006', format: 'square', word: '', scene: 'Mia by the Christmas tree points at the slipper and asks.', learningJob: 'comic 2: Mia asks what Kriksu wishes', alt: 'Mia küsib Kriksult kuuse juures.' },
  'k11-006-koomiks-3': { lesson: 'k11-006', format: 'square', word: '', scene: 'Kriksu dreams of a new ball; his old ball is torn.', learningJob: 'comic 3: „Ma soovin uut palli, sest minu vana pall on katki.”', alt: 'Kriksu unistab uuest pallist, vana pall on katki.' },
  'k11-006-koomiks-4': { lesson: 'k11-006', format: 'square', word: '', scene: 'Kriksu with a present looks at the reader: and you?', learningJob: 'comic 4: the child says what he or she wishes and why', alt: 'Kriksu kingitusega küsib: aga sina?' },
};
