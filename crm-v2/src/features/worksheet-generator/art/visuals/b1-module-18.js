// Visual briefs of a2b1 module 18; images in crm-v2/public/textbook-art/<level>/<lessonId>/<id>.webp.
// Methodology v6 rewrite (2026-11-29): one learning visual where the sheet needs it, on the same page as the task that
// uses it (`place`) — 086 Harjuta: the sports centre's holiday notice above „Minu küsimused kõneks” (the call's
// preparation; no hidden information of the administrator's card), 088 Harjuta: the six ideas with prices and the four
// wishes of the group above „Minu sõnum ühisesse vestlusse” (the agreement on Kasuta uses the same ideas). 087 has no
// picture: its sheets are full and the story's parts are on the sheet as a table. The mocks 089 / 090 have no picture
// (exam sheets). Diagrams the content agent made from hand-written SVG (not generated) in the palette of
// TEXTBOOK_ART_BIBLE.md §2 (black line, white, one blue accent #5B93EE, pale-blue blob #E4EEFF, grey); Codex may redraw
// them from the same briefs. No people of a continuing story.
export default [
  {
    id: 'a2b1-086-harjuta-1',
    phase: 'practice',
    format: 'diagram',
    cast: [],
    scene: 'Sinise päisega „SPORDIKESKUS „LIIKU” · PÜHADE AJAL” helesinine laigu peal. Vasakul valge teade: „E 23. juuni — võidupüha”, „T 24. juuni — jaanipäev”, „Spordikeskus on mõlemal päeval suletud.”, paksult „Teisipäeva joogatrenn jääb ära.”, „Uue aja saab broneerida hiljemalt neljapäevaks.”, all paremal „Administraator · 600 1234”. Paremal sinine telefon tekstiga „Helistan spordikeskusse” ja helilained. Keskel kaks kaarti: valge „Minu piirang — K: tööl kella kuueni, N: laps on kodus” ja hall „Ma tahan teada — Millal on vaba aeg? Kas trenn on sama pikk?”. All valge riba „Kas te saaksite …? · Kas oleks võimalik …?” ja „Ma tahaksin teada, kas / millal … · Kas ma saan õigesti aru, et …?”.',
    accent: 'the header and the phone',
    text: ['SPORDIKESKUS „LIIKU” · PÜHADE AJAL', 'E 23. juuni — võidupüha', 'T 24. juuni — jaanipäev', 'Spordikeskus on mõlemal päeval suletud.', 'Teisipäeva joogatrenn jääb ära.', 'Uue aja saab broneerida', 'hiljemalt neljapäevaks.', 'Administraator · 600 1234', 'Helistan spordikeskusse', 'Minu piirang', 'K: tööl kella kuueni', 'N: laps on kodus', 'Ma tahan teada', 'Millal on vaba aeg?', 'Kas trenn on sama pikk?', 'Kas te saaksite …? · Kas oleks võimalik …?', 'Ma tahaksin teada, kas / millal … · Kas ma saan õigesti aru, et …?'],
    learningJob: 'valmistada ette kõne spordikeskusesse: lugeda teatest, mis pühade ajal muutub, ja kirjutada viis viisakat küsimust (kas te saaksite, kas oleks võimalik, ma tahaksin teada, kas / millal), mis arvestavad oma piirangut; administraatori varjatud info on ainult õpetaja kaardil',
    place: '086_p_qs',
    alt: 'Spordikeskuse teade pühade ajaks: esmaspäeval, 23. juunil on võidupüha ja teisipäeval, 24. juunil jaanipäev, spordikeskus on mõlemal päeval suletud; teisipäeva joogatrenn jääb ära; uue aja saab broneerida hiljemalt neljapäevaks; administraatori telefon 600 1234. Telefon: helistan spordikeskusse. Minu piirang: kolmapäeval olen tööl kella kuueni, neljapäeval on laps kodus. Ma tahan teada: millal on vaba aeg ja kas trenn on sama pikk. All viisakate küsimuste algused.',
    caption: 'Trenn jääb ära: helista spordikeskusse.',
    prompts: ['Mis pühade ajal muutub?', 'Mis on sinu piirang?', 'Mida sa küsid kõigepealt?'],
  },
  {
    id: 'a2b1-088-harjuta-1',
    phase: 'practice',
    format: 'diagram',
    cast: [],
    scene: 'Sinise päisega „MEIE JAANIÕHTU · EELARVE 150 €” helesinine laigu peal. Kuus kaarti kahes reas: sinine „suvemaja järve ääres 100 €”, valged „küla jaanituli tasuta”, „paat järvel, 2 tundi 60 €”, „buss maale ja tagasi 80 €”, „piknik pargis 30 €”, „mängud lastele 20 €”. Rida „Kellel on mis soov?” ja neli väikest kaarti: „lapsed — pole kaugel”, hall „saun — suvemajas”, „vihm — katus pea kohal”, hall „kell 18 — tuleb hiljem”. All valge riba „Mis oleks, kui me …? · Ma eelistaksin … · Me võiksime …” ja „Olen osaliselt nõus, aga … · Lepime kokku, et …”.',
    accent: 'the header and the first idea',
    text: ['MEIE JAANIÕHTU · EELARVE 150 €', 'suvemaja järve ääres', '100 €', 'küla jaanituli', 'tasuta', 'paat järvel, 2 tundi', '60 €', 'buss maale ja tagasi', '80 €', 'piknik pargis', '30 €', 'mängud lastele', '20 €', 'Kellel on mis soov?', 'lapsed', 'pole kaugel', 'saun', 'suvemajas', 'vihm', 'katus pea kohal', 'kell 18', 'tuleb hiljem', 'Mis oleks, kui me …? · Ma eelistaksin … · Me võiksime …', 'Olen osaliselt nõus, aga … · Lepime kokku, et …'],
    learningJob: 'kirjutada ühisesse vestlusse kolm ettepanekut jaaniõhtuks tingiva kõneviisiga (mis oleks, kui teeksime …, me võiksime …, ma eelistaksin …), arvestades eelarvet ja häälsõnumitest kuuldud soove; samad ideed on Kasuta lehe kokkuleppes',
    place: '088_p_ideas',
    alt: 'Meie jaaniõhtu, eelarve 150 eurot. Kuus ideed: suvemaja järve ääres 100 eurot, küla jaanituli tasuta, paat järvel kaheks tunniks 60 eurot, buss maale ja tagasi 80 eurot, piknik pargis 30 eurot, mängud lastele 20 eurot. Kellel on mis soov: lastega pere tahab, et koht poleks kaugel; üks tahab sauna suvemajas; vihma korral on vaja katust; üks tuleb hiljem, kell 18. All ettepaneku ja kokkuleppe lausealgused.',
    caption: 'Jaaniõhtu 150 euroga: mida valida?',
    prompts: ['Mis on kõige kallim?', 'Kelle soovi arvestad kõigepealt?', 'Mida sina eelistaksid?'],
  },
];
