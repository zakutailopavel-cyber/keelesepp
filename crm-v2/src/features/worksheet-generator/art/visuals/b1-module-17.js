// Visual briefs of a2b1 module 17; images in crm-v2/public/textbook-art/<level>/<lessonId>/<id>.webp.
// Methodology v6 rewrite (2026-11-29): one learning visual per teaching lesson, on the same page as the task that uses it
// (`place`) and where the sheet had room (sheet lab 1400 px: with the picture above the main task the task moved to the
// next page) — 081 Harjuta: the house notice above „Seleta naabrile lihtsalt” (the call's preparation; no hidden
// information of card B), 082 Harjuta: four residents' problems and the six parts of the official letter above „Minu
// mure” (the letter on Kasuta picks one of them), 083 Harjuta: the EMPTY table of the information gap (the numbers stay on
// cards A and B) above „Minu elu numbrites”, 084 Avasta: Zoja's four questions and the travel times above the pair's
// three tips. Diagrams the content agent made from hand-written
// SVG (not generated) in the palette of TEXTBOOK_ART_BIBLE.md §2 (black line, white, one blue accent #5B93EE, pale-blue
// blob #E4EEFF, grey); Codex may redraw them from the same briefs. No people of a continuing story.
export default [
  {
    id: 'a2b1-081-harjuta-1',
    phase: 'practice',
    format: 'diagram',
    cast: [],
    scene: 'Sinise päisega „TEADE · LILLE 12 ELANIKELE” helesinine laigu peal. Vasakul valge teade: „Teisipäeval, 14. aprillil kell 9–15 vahetatakse keldris veetorud. Sel ajal suletakse kogu majas vesi. Korterid 3 ja 7: olge kodus või jätke võti haldurile hiljemalt esmaspäevaks.”, all paremal „Haldur Toivo Sepp”. Paremal sinine telefon tekstiga „Helistan haldurile” ja helilained. Keskel kaks kaarti: valge „A · elanik, korter 7 — Lepi kokku: kuidas töömees sinu korterisse pääseb?” ja hall „B · haldur — Vastad oma kaardi järgi. Küsid nime ja telefoni.” All valge riba „Küsi: Millal …? Kui kaua …? Kas pärast koristatakse?” ja „Lõpus: Kas ma saan õigesti aru, et …?”.',
    accent: 'the header and the phone',
    text: ['TEADE · LILLE 12 ELANIKELE', 'Teisipäeval, 14. aprillil kell 9–15', 'vahetatakse keldris veetorud.', 'Sel ajal suletakse kogu majas vesi.', 'Korterid 3 ja 7: olge kodus', 'või jätke võti haldurile', 'hiljemalt esmaspäevaks.', 'Haldur Toivo Sepp', 'Helistan haldurile', 'A · elanik, korter 7', 'Lepi kokku: kuidas töömees', 'sinu korterisse pääseb?', 'B · haldur', 'Vastad oma kaardi järgi.', 'Küsid nime ja telefoni.', 'Küsi: Millal …? Kui kaua …? Kas pärast koristatakse?', 'Lõpus: Kas ma saan õigesti aru, et …?'],
    learningJob: 'helistada maja haldurile teate pärast: küsida umbisikulise vormiga (Millal torud vahetatakse? Kas pärast koristatakse?), öelda oma piirang, leppida kokku ja kokkulepe üle korrata; B varjatud info on ainult B kaardil',
    place: '081_p_plain',
    alt: 'Teade Lille 12 elanikele: teisipäeval, 14. aprillil kell 9–15 vahetatakse keldris veetorud, sel ajal suletakse kogu majas vesi; korterite 3 ja 7 elanikud olgu kodus või jätku võti haldurile hiljemalt esmaspäevaks. Telefon: helistan haldurile. Rollid: A on elanik korterist 7 ja lepib kokku, kuidas töömees korterisse pääseb; B on haldur ja vastab oma kaardi järgi. All küsimuste algused ja kokkuleppe kordamine.',
    caption: 'Teade majas: helista haldurile.',
    prompts: ['Mida teisipäeval tehakse?', 'Mis on sinu probleem?', 'Kuidas sa kokkuleppe üle kordad?'],
  },
  {
    id: 'a2b1-082-harjuta-1',
    phase: 'practice',
    format: 'diagram',
    cast: [],
    scene: 'Sinise päisega „LINNAOSA VALITSUS · ELANIKE MURED” helesinine laigu peal. Neli nummerdatud kaarti kahes reas: sinine „1 Tänavalamp ei põle — Kase tn 4, juba kuu aega”, „2 Prügikastid on alati täis — Lille park, nädalavahetusel”, „3 Kõnniteel on suured augud — Turu tn, kooli lähedal”, „4 Bussipeatuses pole pinki — peatus „Kase”, vanemad inimesed”. All rida „Ametlik kiri, 60–80 sõna:” ja kuus väikest kaarti kahes reas: hall „1 Lugupeetud …!”, „2 kes ja miks”, „3 probleem ja koht”, „4 palve ja tähtaeg”, „5 kontakt”, hall „6 Lugupidamisega”. Kõige all valge riba „Pöördun teie poole … · Palun teil …”, „Ootan teie vastust …-ks.”, „Vastus tuleb kahe nädala jooksul.”.',
    accent: 'the header and problem 1',
    text: ['LINNAOSA VALITSUS · ELANIKE MURED', 'Tänavalamp ei põle', 'Kase tn 4, juba kuu aega', 'Prügikastid on alati täis', 'Lille park, nädalavahetusel', 'Kõnniteel on suured augud', 'Turu tn, kooli lähedal', 'Bussipeatuses pole pinki', 'peatus „Kase”, vanemad inimesed', 'Ametlik kiri, 60–80 sõna:', '1 Lugupeetud …!', '2 kes ja miks', '3 probleem ja koht', '4 palve ja tähtaeg', '5 kontakt', '6 Lugupidamisega', 'Pöördun teie poole … · Palun teil …', 'Ootan teie vastust …-ks.', 'Vastus tuleb kahe nädala jooksul.'],
    learningJob: 'valida üks mure ja kirjutada linnaosale 60–80-sõnaline ametlik kiri nelja sisupunktiga (Harno W1b), ametliku raami ja vähemalt kahe õige rektsiooniga tegusõnaga (pöörduma kelle poole, tänama mille eest, sõltuma millest)',
    place: '082_p_sent',
    alt: 'Linnaosa valitsus, elanike mured: 1 tänavalamp ei põle Kase tänav 4 juures juba kuu aega; 2 prügikastid on Lille pargis nädalavahetusel alati täis; 3 kõnniteel on Turu tänaval kooli lähedal suured augud; 4 bussipeatuses Kase pole pinki, see on raske vanematele inimestele. Ametliku kirja kuus osa: Lugupeetud, kes ja miks, probleem ja koht, palve ja tähtaeg, kontakt, Lugupidamisega. All lausealgused: pöördun teie poole, palun teil, ootan teie vastust; vastus tuleb kahe nädala jooksul.',
    caption: 'Elanike mured: kirjuta linnaosale.',
    prompts: ['Millise mure sa valid?', 'Mida sa palud ja mis ajaks?', 'Kuidas su kiri algab ja lõpeb?'],
  },
  {
    id: 'a2b1-083-harjuta-1',
    phase: 'practice',
    format: 'diagram',
    cast: [],
    scene: 'Sinise päisega „LINNA KULTUUR NUMBRITES: 2016 → 2026” helesinine laigu peal. Tabel neli veergu: hall „Mis?”, sinine „2016 · kaart A”, valge „2026 · kaart B”, valge „Muutus”. Kuus rida: raamatukogu lugejad, laenutused, e-raamatute laenutused, kinopiletid, muuseumi külastajad, keelekursuslased; arvude lahtrid on tühjad katkendjoonega kastid (numbrid on ainult rollikaartidel). All valge riba: sinine kolmnurk üles „kasvas … võrra”, hall kolmnurk alla „vähenes … võrra”, nool „jäi samaks” ja rida „… korda rohkem · veerandi / kolmandiku võrra · Kõige rohkem muutus …”.',
    accent: 'the header and the 2016 column (card A)',
    text: ['LINNA KULTUUR NUMBRITES: 2016 → 2026', 'Mis?', '2016', 'kaart A', '2026', 'kaart B', 'Muutus', 'raamatukogu lugejad', 'laenutused', 'e-raamatute laenutused', 'kinopiletid', 'muuseumi külastajad', 'keelekursuslased', 'kasvas … võrra', 'vähenes … võrra', 'jäi samaks', '… korda rohkem · veerandi / kolmandiku võrra · Kõige rohkem muutus …'],
    learningJob: 'infolüngas küsida paariliselt puuduvad numbrid, kirjutada need tabelisse, nimetada iga muutus õige vormiga (kasvas … võrra, vähenes, jäi samaks, … korda rohkem) ja leppida kokku kaks suurimat muutust ning üks põhjus',
    place: '083_p_sent',
    alt: 'Linna kultuur numbrites 2016 ja 2026. Tühi tabel: read raamatukogu lugejad, laenutused, e-raamatute laenutused, kinopiletid, muuseumi külastajad ja keelekursuslased; veerud 2016 (kaart A), 2026 (kaart B) ja muutus. All väljendid: kasvas … võrra, vähenes … võrra, jäi samaks, … korda rohkem, veerandi või kolmandiku võrra, kõige rohkem muutus.',
    caption: 'Kultuur numbrites: mis muutus?',
    prompts: ['Mitu lugejat oli 2026. aastal?', 'Mis kasvas kõige rohkem?', 'Mis jäi samaks?'],
  },
  {
    id: 'a2b1-084-avasta-1',
    phase: 'discover',
    format: 'diagram',
    cast: [],
    scene: 'Sinise päisega „ZOJA HÄÄLSÕNUM: NELI KÜSIMUST” helesinine laigu peal. Vasakul sinine telefon helilainega ekraanil. Paremal neli kaarti: „1 Kus ööbida? — hotell Tallinnas või maal”, „2 Vihmane päev: — mida lastega teha?”, „3 Auto rentida — või sõita bussiga?”, „4 Mis päeval külla? — neile sobib nädala keskel”. Rida „Teel (umbes):” ja kolm kaarti: hall „Riia → Pärnu 2 h 30 min”, „Pärnu → Tallinn 2 h”, „Tallinn → Tartu 2 h 30 min”. All valge riba „Kiri sõbrale, 90–110 sõna:” ja read „Kallis Zoja! · Kõigepealt tänan sind …”, „Seejärel … · Peale selle … · Lõpuks küsin …”, „Kuigi …, on … (ilma „aga”-ta)”, „Kirjuta varsti! Kallistustega, …”.',
    accent: 'the header and the phone',
    text: ['ZOJA HÄÄLSÕNUM: NELI KÜSIMUST', '1 Kus ööbida?', 'hotell Tallinnas või maal', '2 Vihmane päev:', 'mida lastega teha?', '3 Auto rentida', 'või sõita bussiga?', '4 Mis päeval külla?', 'neile sobib nädala keskel', 'Teel (umbes):', 'Riia → Pärnu', '2 h 30 min', 'Pärnu → Tallinn', '2 h', 'Tallinn → Tartu', 'Kiri sõbrale, 90–110 sõna:', 'Kallis Zoja! · Kõigepealt tänan sind …', 'Seejärel … · Peale selle … · Lõpuks küsin …', 'Kuigi …, on … (ilma „aga”-ta)', 'Kirjuta varsti! Kallistustega, …'],
    learningJob: 'kirjutada Zojale 90–110-sõnaline vastuskiri, mis vastab kõigile neljale küsimusele, annab nõu (ka sõiduaja järgi) ja seob mõtted sõnadega kõigepealt, seejärel, peale selle, lõpuks + tegusõna kohe ning ühe kuigi-lausega ilma „aga”-ta',
    place: '084_d_agree',
    alt: 'Zoja häälsõnum ja tema neli küsimust: kus ööbida, kas hotellis Tallinnas või maal; mida teha lastega vihmasel päeval; kas rentida auto või sõita bussiga; mis päeval külla tulla, neile sobib nädala keskel. Sõiduajad umbes: Riiast Pärnusse 2 tundi 30 minutit, Pärnust Tallinnasse 2 tundi, Tallinnast Tartusse 2 tundi 30 minutit. All sõbrakirja raam: Kallis Zoja, kõigepealt tänan sind, seejärel, peale selle, lõpuks küsin, kuigi-lause ilma agata, kirjuta varsti, kallistustega.',
    caption: 'Zoja küsib: vasta kirjaga.',
    prompts: ['Mida sa soovitad ööbimiseks?', 'Mida teha vihmase ilmaga?', 'Mis päeval Zoja võib tulla?'],
  },
];
