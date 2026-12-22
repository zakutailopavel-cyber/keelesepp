// Word forms the „Räägi” topics need (A2, checked): nominative / partitive / genitive singular and the plural forms a
// Russian or Ukrainian speaker tends to put after a number („kaks õed” → „kaks õde”). Used by engine/judges/*.js.
//   [nom sg, part sg, gen sg, nom pl, part pl]
const table = (rows) => Object.freeze(rows.map(([nom, part, gen, pl, ppl]) => Object.freeze({ nom, part, gen, pl, ppl })));

export const PEOPLE = table([
  ['vend', 'venda', 'venna', 'vennad', 'vendi'],
  ['õde', 'õde', 'õe', 'õed', 'õdesid'],
  ['poeg', 'poega', 'poja', 'pojad', 'poegi'],
  ['tütar', 'tütart', 'tütre', 'tütred', 'tütreid'],
  ['laps', 'last', 'lapse', 'lapsed', 'lapsi'],
  ['lapselaps', 'lapselast', 'lapselapse', 'lapselapsed', 'lapselapsi'],
]);

export const HOME_THINGS = table([
  ['tuba', 'tuba', 'toa', 'toad', 'tube'],
  ['tool', 'tooli', 'tooli', 'toolid', 'toole'],
  ['aken', 'akent', 'akna', 'aknad', 'aknaid'],
  ['kapp', 'kappi', 'kapi', 'kapid', 'kappe'],
  ['voodi', 'voodit', 'voodi', 'voodid', 'voodeid'],
  ['laud', 'lauda', 'laua', 'lauad', 'laudu'],
  ['lamp', 'lampi', 'lambi', 'lambid', 'lampe'],
  ['riiul', 'riiulit', 'riiuli', 'riiulid', 'riiuleid'],
  ['diivan', 'diivanit', 'diivani', 'diivanid', 'diivaneid'],
  ['magamistuba', 'magamistuba', 'magamistoa', 'magamistoad', 'magamistube'],
]);

export const FOOD = table([
  ['kohv', 'kohvi', 'kohvi', 'kohvid', 'kohve'],
  ['tee', 'teed', 'tee', 'teed', 'teesid'],
  ['mahl', 'mahla', 'mahla', 'mahlad', 'mahlu'],
  ['vesi', 'vett', 'vee', 'veed', 'vesi'],
  ['piim', 'piima', 'piima', 'piimad', 'piimu'],
  ['vein', 'veini', 'veini', 'veinid', 'veine'],
  ['õlu', 'õlut', 'õlle', 'õlled', 'õllesid'],
  ['supp', 'suppi', 'supi', 'supid', 'suppe'],
  ['salat', 'salatit', 'salati', 'salatid', 'salateid'],
  ['võileib', 'võileiba', 'võileiva', 'võileivad', 'võileibu'],
  ['kook', 'kooki', 'koogi', 'koogid', 'kooke'],
  ['pirukas', 'pirukat', 'piruka', 'pirukad', 'pirukaid'],
  ['pannkook', 'pannkooki', 'pannkoogi', 'pannkoogid', 'pannkooke'],
  ['jäätis', 'jäätist', 'jäätise', 'jäätised', 'jäätiseid'],
  ['saiake', 'saiakest', 'saiakese', 'saiakesed', 'saiakesi'],
  ['puder', 'putru', 'pudru', 'pudrud', 'pudrusid'],
  ['leib', 'leiba', 'leiva', 'leivad', 'leibu'],
  ['muna', 'muna', 'muna', 'munad', 'mune'],
  ['omlett', 'omletti', 'omleti', 'omletid', 'omlette'],
  ['jogurt', 'jogurtit', 'jogurti', 'jogurtid', 'jogurteid'],
  ['kakao', 'kakaod', 'kakao', 'kakaod', 'kakaosid'],
]);

// what one does in the evening (partitive objects)
export const THINGS = table([
  ['teler', 'telerit', 'teleri', 'telerid', 'telereid'],
  ['televiisor', 'televiisorit', 'televiisori', 'televiisorid', 'televiisoreid'],
  ['raamat', 'raamatut', 'raamatu', 'raamatud', 'raamatuid'],
  ['film', 'filmi', 'filmi', 'filmid', 'filme'],
  ['ajaleht', 'ajalehte', 'ajalehe', 'ajalehed', 'ajalehti'],
  ['seriaal', 'seriaali', 'seriaali', 'seriaalid', 'seriaale'],
  ['sport', 'sporti', 'spordi', 'spordid', 'sporte'],
  ['muusika', 'muusikat', 'muusika', 'muusikad', 'muusikaid'],
  ['uudised', 'uudiseid', 'uudiste', 'uudised', 'uudiseid'],
]);

// ordinal numbers: nominative → adessive (kolmas → kolmandal korrusel)
export const ORDINALS = Object.freeze([
  ['esimene', 'esimesel'], ['teine', 'teisel'], ['kolmas', 'kolmandal'], ['neljas', 'neljandal'], ['viies', 'viiendal'],
  ['kuues', 'kuuendal'], ['seitsmes', 'seitsmendal'], ['kaheksas', 'kaheksandal'], ['üheksas', 'üheksandal'], ['kümnes', 'kümnendal'],
]);
