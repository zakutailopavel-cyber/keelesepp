// A2 course (A1 → A2 roadmap), module 13 „Töö ja amet” (a2-061…065), stage A2 (lessons 051–100).
// Methodology v5 for A2 (docs/METHODOLOGY_A2_V5.md) AND methodology v6 (docs/METHODOLOGY_V6.md, gates G14–G26), in the
// pattern of A2 modules 5–12:
//   - every teaching lesson: ≤ 14 blocks (≤ 5 / 4 / 5) in a 60-minute lesson; one input; one learning picture on the page of
//     its task (art/visuals/a2-module-13.js); a 4–5-minute pronunciation corner (data.pronunciation: 061 välted — palga /
//     palka, sada / saada, lina / linna, tule / tulle; 062 varjutamine — pean / oskan sentences; 063 vokaalid — töö / too,
//     üks / uks, kööki / kooki, õhtune; 064 intonatsioon — an instruction goes down, a question with Kas …? too); the rule
//     box („Märka”, bold forms, one „Vene keeles … — eesti keeles …” line) is produced by the Harjuta form task, whose hints
//     are the dictionary form or a meaning, never the answer;
//   - Harjuta = situation + the module's construction (G26, METHODOLOGY_V6.md §2 m): every form item is one line of an
//     everyday situation (sina / mina in at least half of them) and the learner writes the target form; no questions about
//     a text on the Harjuta sheet (the fair page, the job ads, the shift talk and the voice message are in Avasta); every
//     Harjuta form task ends with a „Sinu kord” line;
//   - Kasuta in the standard order: main task (data.taskType, data.support = „Abikaart”, data.stretch = „Lisaväljakutse”)
//     → home task (homeTask, always „Harjuta → moodul 13”) → exit check (exitCheck: 30 s of speech after a speaking main
//     task, one rewritten line after a writing one) beside the self-check (three success criteria 0–1–2 + one own sentence);
//   - main-task types rotate: 061 interview (at the job fair stand), 062 message (a short application to a real employer of
//     the lesson's ads), 063 infogap with HIDDEN INFORMATION (two colleagues swap shifts; G9), 064 narrative (my first
//     working day; a classmate reads it and asks one question: data.peerReply);
//   - spaced retrieval: every vocab block carries data.review (3 words from 3–15 lessons back, used again in the lesson);
//   - real network: 062's home task is the media log („Minu eesti keele võrgustik”: a real job ad on https://www.cv.ee or
//     https://www.tootukassa.ee), 064's story goes to a classmate who answers (peerReply);
//   - Harno A2 exam corners (COURSE_FINAL_SHAPE_A2.md, finalShape.js profile a2): 061 R3 (signs at work), 062 R2 (three
//     job ads — it is the lesson's input), 063 L2 (two colleagues talk about the schedule, true / false — the input), 064 L3
//     (a manager's voice message, notes — the input); the control tags R1, R2, L2, L4, W2a, S2;
//   - a teacher page per lesson (lesson.teacherPage); until the A2 sheet renders it, the same plan stands in the teacher
//     note of the lesson's first block.
//   061 RÄÄK R→S  „Kellena sa töötad?” — the job fair page (reading): töötan müüjana / kokana / õena, töötan poes /
//                 haiglas, vastutan kassa eest; the module's COLD TASK („Proovi kohe: räägi oma tööst” without help, its
//                 parallel is the control's speaking 1); the R3 corner; main: an interview at the employer's stand.
//   062 LUGE R→W  „Pean tegema, oskan teha” — three job ads (reading = the R2 corner): pean / pead / peab + ma-vorm, ei
//                 pea, oskan / oskab + da-vorm; main: a short application (30–50 words) to the employer of one ad; home:
//                 the media log with a real job ad.
//   063 PROB L→S  „Kella kaheksast viieni” — two shop assistants talk about next week's shifts (listening = the L2
//                 corner): kella kaheksast viieni, esmaspäevast reedeni, hommikune / õhtune vahetus; main: two colleagues
//                 swap shifts — an information gap with hidden information (a sale on Saturday).
//   064 LUGU L→W  „Esimene tööpäev” — a manager's voice message to a new worker (listening = the L3 corner): too, mine,
//                 helista, kontrolli, ära hiline; tooge, minge, helistage, ärge unustage (the imperative grows from 043:
//                 the teie form and the negative); the dictation (5 sentences); the module's last teaching lesson: one
//                 speech and one text without ready phrases or a given opening (G9); main: my first working (or school)
//                 day in 30–50 words that a classmate answers.
//   065 EKS       Control 13 (one sheet, 10 blocks, 45 min): reading, listening, writing, speaking 10 points each; raw points,
//                 the Harno scale (× 2), the thresholds named one way, „ükski osa ei tohi olla 0 punkti”; 4 of the 20 closed
//                 items recycle modules 9–12 (teacher note „Varasemast”); speaking 1 parallel to 061's cold task. Two new
//                 recordings (065_t_l2b, 065_t_l4b); the old 065_t_l1 … l4 files stay. The old 065 was a full 141-minute
//                 mock in a 60-minute lesson; METHODOLOGY_A2_V5.md §5 keeps the full mocks for 097, 099 and 100.
// No lesson uses the continuing story's cast (G7). Dictation: one, in 064 (5 sentences). Texts are learning texts; the
// people, the fair, the café, the shop and the firms are invented; real pages are named only by title and URL. The
// final-shape module (2026-10-29, one storyline: Sofia looks for her first job at Tuul Logistika) is kept below as OLD:
// every old block keeps its id and comes back hidden (retire), so learners' saved answers keep their key and Harjuta still
// draws on the old form tasks. The audit points of module 13 (audit-a2/lang-D.md 1–9, 22–24, 26–44: „Mis on palk?”,
// „kell … kuni …”, „Mis ma pidin tegema?”, „Mis teile valutab?”, „saite aega”, „garderoob maksab üks euro” …) are gone from
// the sheets with the old blocks, and the new texts use „Kui suur on palk?”, „kella kaheksast viieni”, „Mida …?” and „Mis
// teil valutab?”; the old recordings are not changed. New recordings (TartuNLP Neurokõne): 063_d_shifts, 064_d_voice,
// 065_t_l2b, 065_t_l4b. Pictures: art/visuals/a2-module-13.js (hand-drawn SVG line art).

import { B, hide, tag, teach, withShapes } from '../blocks.js';
import { exitCheck, homeTask } from '../stationBlocks.js';

export const MODULE = { id: 'a2-module-13', course: 'a2', title: 'Töö ja amet', level: 'A2', design: 'v2', template: 'v4' };

// the part header of an exam lesson belongs to the goal of its part (B.examPart has none of its own)
const PART = (id, skill, o) => ({ ...B.examPart(id, skill, o), goal: ['R', 'L'].includes(skill) ? 'g_read' : 'g_use' });
// one line for every block taken off the sheets by the v5 / v6 rewrite
const V6_CUT = 'v5+v6 (2026-12-08): lehelt maha — tunni eelarve (60 min), üks sisend, loo tegelased mitte, Harjuta = olukord + konstruktsioon, uus tunni ülesanne';
// a recording is heard twice (methodV5.js G6); in the control the player is locked
const twice = (block, lock = false) => ({ ...block, data: { ...block.data, plays: 2, ...(lock ? { lockPlays: true } : {}) } });
// a block beside another one on the page (two columns)
const half = (block) => ({ ...block, width: 'half', span: 6 });
// more fields on a block (v6 markers: taskType, support, stretch, review, pronunciation, peerReply, mediaLog, hiddenInfo)
const v6 = (block, data) => ({ ...block, data: { ...block.data, ...data } });
// the self-check of v6 (G24): the main task's three success criteria rated 0–1–2 and one own sentence as evidence
const selfcheck = (id, criteria, stamp) => {
  const b = B.selfcheck(id, criteria, stamp, 'Kuidas mul läks?');
  return { ...b, data: { ...b.data, instruction: 'Hinda iga rida: 0, 1 või 2. Kirjuta üks oma lause.', criteria, scale: [0, 1, 2], evidence: true } };
};
// a check is one sheet with its own label (no „Avasta” subtitle)
const checkSheet = (label, subtitle) => ({ discover: { label, slot: 1, subtitle } });
// the thresholds, named one way everywhere (METHODOLOGY_A2_V5.md §2.9)
const THRESHOLDS = 'Harno: eksam on sooritatud alates 60 %-st ja ükski osa ei tohi olla 0 punkti. KeeleSepp: eksamiks valmis alates 70 %-st, meie sertifikaat alates 80 %-st (sisemine lävi, et eksamil oleks varu).';
// the teacher's plan of a lesson, shown today in the teacher note of its first block (A2 sheets do not render
// lesson.teacherPage yet; METHODOLOGY_V6.md §2 i)
const planNote = (p) => [
  `Õpetaja leht. Eesmärk: ${p.goal}`,
  `Põhitee (60 min): ${p.core}`,
  `Lühike tee (45 min): ${p.short}`,
  `Alternatiiv: ${p.alt}`,
  `Kui aega jääb: ${p.extra}`,
  `Tüüpvead: ${p.errors.join(' · ')}`,
].join('\n');
// the old blocks the new lesson does not reuse come back hidden, in their old phase
const PHASES = ['discover', 'practice', 'transfer'];
function retire(old, lesson) {
  const used = new Set(PHASES.flatMap((p) => (lesson[p] || []).map((b) => b.id)));
  const out = { ...lesson };
  PHASES.forEach((p) => { out[p] = [...(lesson[p] || []), ...(old[p] || []).filter((b) => !used.has(b.id)).map((b) => hide(b, V6_CUT))]; });
  return out;
}

// ---------------------------------------------------------------- the final-shape module (2026-10-29, one storyline): every
// block stays here with its id; the v6 lessons below take what they reuse and hide the rest (retire).
const OLD = {
  'a2-061': {
    title: 'Ametid ja töökoht',
    canDo: 'Ma loen, kes kus ja kellena töötab, ja räägin 6–8 lausega oma või väljamõeldud tööst: amet, töökoht, tööaeg ja ülesanded.',
    discover: [
      B.review('061_d_review', [['Kuhu Anna eelmisel nädalavahetusel sõitis ja kes seal elab?', 'a2-059'], ['Mis sulle pühapäeval kõige rohkem meeldib?', 'a2-047'], 'Kas sa praegu töötad või õpid?']),
      B.text('061_d_goal', 'Moodul 13: töö ja amet', 'Mai algus. Sofia elab Malle juures ja õpib keelekoolis, aga tal ei ole tööd ja raha hakkab otsa saama. Ta tahab leida oma esimese töökoha Eestis. Selles moodulis räägid sina ametitest, kohustustest ja töögraafikust, loed töökuulutusi ja saad aru tööjuhistest. Mooduli lõpus on kontroll Harno A2 vormis.'),
      B.match('061_d_try', 'Proovi kõigepealt: kellena?', 'Proovi ilma abita. Kes töötab selles kohas? Ühenda lause algus ja lõpp.', [
        ['Haiglas töötab Kadri', 'arstina.'], ['Koolis töötab Maret', 'õpetajana.'], ['Kaubahallis töötab Anna', 'müüjana.'], ['Kohviku köögis töötab Jaan', 'kokana.'],
        ['Raamatukogus töötab Malle', 'raamatukoguhoidjana.'], ['Tuul Logistika laos töötab Markus', 'laotöötajana.'], ['Liinibussis töötab Toivo', 'bussijuhina.'], ['Hotelli vastuvõtus töötab Lucía', 'administraatorina.'],
      ], 'full', 'g_vocab'),
      tag(B.reading('061_d_chat', 'Sofia küsib sõpradelt.', 'Loe sõprade sõnumeid ja vasta lühidalt: kes kus töötab ja mis on selles töös raske?', 'Kus te töötate?',
        'Sofia, 19.02: Head sõbrad, mul on küsimus. Ma otsin tööd. Kus teie töötate? Kas teile meeldib teie töö?\n\nDmitri, 19.05: Mina töötan sadamas töölisena. Minu tööpäev algab kell kuus hommikul. Ma vastutan laeva kauba eest. Töö on raske, aga palk on hea.\n\nLucía, 19.09: Ma töötan hotellis administraatorina. Ma teenindan kliente hispaania ja inglise keeles. Mulle meeldib, et iga päev tulevad uued inimesed. Õhtune vahetus on aga väga pikk.\n\nTom, 19.12: Mina olen inglise keele õpetaja. Ma töötan kesklinnas ühes väikeses koolis. Õpilased on toredad, aga kodus pean veel palju töid parandama.\n\nAnna, 19.15: Mina töötan müüjana Kaubahallis, kodukaupade osakonnas. Kolleegid ja kliendid on toredad. Aga ma seisan terve päeva ja õhtul on jalad väsinud.\n\nMarkus, 19.20: Sofia, see on sulle! Ma töötan Tuul Logistika laos laotöötajana. Meie firma otsib nüüd kontorisse uut inimest. Laupäeval on kultuurimajas Sild töömess. Meie juhataja Liis on ka seal. Tule kindlasti!\n\nSofia, 19.24: Aitäh! Aga mida ma seal ütlen? Ma olen ju ainult õpilane.\n\nAnna, 19.26: Ütle, mida sa varem Tartus tegid. Me aitame sind!',
        [['Kes alustab tööd väga vara?', 'Dmitri'], ['Mis on Dmitri töös hea?', 'palk|hea palk'], ['Mis on Lucía töös raske?', 'õhtune vahetus|pikk vahetus|vahetus on pikk'], ['Mida peab Tom kodus tegema?', 'töid parandama|parandama töid|õpilaste töid parandama'], ['Miks on Anna jalad õhtul väsinud?', 'ta seisab terve päeva|sest ta seisab terve päeva|ta seisab'], ['Keda otsib Markuse firma?', 'uut inimest kontorisse|kontorisse uut inimest|uut inimest'], ['Kes on Liis?', 'firma juhataja|juhataja|Markuse firma juhataja'], ['Miks on Sofia mures?', 'ta on ainult õpilane|ta ei tea, mida öelda|ei tea, mida messil öelda']]), { task: 'R12' }),
      B.notice('061_d_notice', 'Märka: kes? kellena? kus? mille eest?', [
        'Kes ta on? Ta **on** õpetaja. · Kellena ta töötab? Ta **töötab õpetajana**.',
        '-na: müüja → **müüjana**, arst → **arstina**, kokk → **kokana**, bussijuht → **bussijuhina**, tööline → **töölisena**',
        'Kus? Ma töötan **poes**, **haiglas**, **sadamas**, **kontoris**. (mitte: poesse)',
        'Mille eest? Ma **vastutan** kauba **eest**. Ta vastutab **laste eest**.',
        'Keda? Ma **teenindan kliente**. Ma **aitan kolleege**.',
      ], 'full'),
      B.table('061_d_rule', 'Leia reegel.', 'Mida Sofia oma märkmikku kirjutab? Täida teine tulp sõnumite järgi.', 'Kes ta on?, Kellena ja kus ta töötab?', [
        'Dmitri on tööline. | Ta töötab [töölisena] sadamas.', 'Lucía on administraator. | Ta töötab administraatorina [hotellis].', 'Tom on õpetaja. | Ta töötab [õpetajana] kesklinnas.', 'Anna on müüja. | Ta töötab müüjana [Kaubahallis].', 'Markus on laotöötaja. | Ta töötab [laotöötajana] laos.',
        'Kadri on arst. | Ta töötab arstina [haiglas].', 'Grete on ettekandja. | Ta töötab [ettekandjana] kohvikus.', 'Jaan on kokk. | Ta töötab [kokana] köögis.',
      ], 'g_notice'),
      tag(B.examListen('061_d_radio', 'Raadio: töömess laupäeval.', 'Ülle räägib raadios karjäärinõustaja Piretiga. Kuula kaks korda ja vali igale küsimusele õige vastus.', 'choice', [
        'Ülle: Tere, kuulajad! Täna on saates karjäärinõustaja Piret Vaher. Piret, laupäeval on Tallinnas töömess. Mis see on?',
        'Piret: Tere! Töömessil on ühes majas palju tööandjaid. Sel aastal tuleb kultuurimajja Sild kakskümmend viis firmat. Mess on lahti kella kümnest kolmeni ja see on tasuta.',
        'Ülle: Keda firmad otsivad?',
        'Piret: Väga erinevaid inimesi. Poed otsivad müüjaid, restoranid kokkasid ja ettekandjaid. Haiglad otsivad õdesid. Logistikafirmad otsivad laotöötajaid ja autojuhte.',
        'Ülle: Paljud inimesed kardavad, et nende eesti keel ei ole hea. Mida te neile ütlete?',
        'Piret: Tulge ikka! Paljudes töökohtades piisab lihtsast eesti keelest. Öelge selgelt, kes te olete, mis tööd te olete teinud ja mille eest te vastutasite.',
        'Ülle: Mida peab kaasa võtma?',
        'Piret: Võtke kaasa lühike kirjeldus oma töödest ja kindlasti telefon. Ka ülikond ei ole vajalik, aga riided peavad olema puhtad.',
        'Ülle: Kui inimene on praegu õpilane ega ole Eestis kunagi töötanud?',
        'Piret: See ei ole probleem. Rääkige, mida te kodumaal tegite. Ja küsige julgelt: mis on tööaeg, mis on palk, kes on kolleegid. Kes küsib, seda tööandja mäletab!',
      ], [
        ['Kus töömess on?', 'kultuurimajas Sild', 'sadamas', 'haiglas'], ['Mitu firmat tuleb messile?', '25', '15', '52'], ['Kui palju maksab messile tulek?', 'see on tasuta', 'kolm eurot', 'kümme eurot'], ['Keda otsivad logistikafirmad?', 'laotöötajaid ja autojuhte', 'õdesid ja arste', 'kokkasid ja ettekandjaid'],
        ['Mida ütleb Piret inimesele, kelle eesti keel ei ole hea?', 'Tulge ikka messile.', 'Tulge järgmisel aastal.', 'Rääkige ainult inglise keeles.'], ['Mida Piret soovitab kaasa võtta?', 'lühikest kirjeldust ja telefoni', 'ülikonda ja lipsu', 'kodumaa diplomit'], ['Mida õpilane võib rääkida?', 'mida ta kodumaal tegi', 'kui palju tal raha on', 'kus ta elab'], ['Miks tasub küsimusi esitada?', 'Tööandja mäletab küsijat.', 'Palk on siis suurem.', 'Mess on siis lühem.'],
      ], 'g_read'), { task: 'L02' }),
      tag(B.examWriting('061_d_form', 'Sofia ankeet messiks.', 'Maret annab Sofiale ankeedi. Täida see enda kohta, igale küsimusele üks terve lause.', 'kusimustik', {
        situation: 'Keelekool Sõna aitab õpilastel töömessiks valmistuda. Vasta nagu sina ise või nagu mõtlesid välja.',
        questions: ['Mis on sinu amet?', 'Kellena sa töötad või töötasid?', 'Kus sinu töökoht on?', 'Mis kell sinu tööpäev algab?', 'Kui kaua see kestab?', 'Mille eest sa vastutad?', 'Keda sa tööl aitad?', 'Mis sulle selles töös meeldib?', 'Mis on selles töös raske?', 'Mis tööd sa tahad edasi teha?'],
      }), { task: 'W01' }),
      tag(B.vocab('061_d_vocab', 'Tunni sõnad.', ['amet — профессия', 'töökoht — место работы', 'kolleeg — коллега', 'klient — клиент', 'ülesanne — задание', 'vastutama — отвечать за', 'tööpäev — рабочий день', 'palk — зарплата', 'juhataja — заведующий', 'firma — фирма']), { topic: ['vastutama'] }),
      teach(tag(B.speaking('061_d_round', 'Kiire ring: kes kus töötab?', 'Õpetaja ütleb ameti. Sina ütled kohe kolm lauset: kus, kellena, mille eest.', ['arst', 'bussijuht', 'õpetaja', 'kokk', 'müüja', 'raamatukoguhoidja'], [60, 120], ['Ta töötab …-na.', 'Tema töökoht on …-s.', 'Ta vastutab … eest.']), { task: 'S02', fluency: true }),
        'Üks-ühele: õpetaja ütleb ameti, õpilane ütleb kohe kolm lauset. Esimene ring on aeglane, teine ring kiire. Õpetaja ei paranda, ainult märgib üles.'),
    ],
    practice: [
      tag(B.listening('061_p_ene', 'Ene teade keelekoolis.', 'Kuidas messile minna? Kuula Ene teadet kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Ene: Head õpilased, tähelepanu! Mul on teile sõnum laupäevase töömessi kohta. Kes tahab tulla, kirjutab oma nime minu kabineti ukse peale. Nime saab kirjutada reedeni.',
        'Ene: Me kohtume laupäeval kell üksteist Sõpruse peatuses. Kultuurimaja Sild on sealt ainult viis minutit jalgsi. Maret tuleb teiega kaasa ja aitab esimese vestluse juures.',
        'Ene: Sissepääs on tasuta, aga garderoob maksab üks euro. Võtke münt kaasa.',
        'Ene: Reedel kell neli on Mareti harjutustund, ainult kakskümmend minutit. Te harjutate, kuidas ennast tutvustada. Tund on kolmandal korrusel, ruumis kaheksa.',
        'Ene: Kirjutage kodus üks lühike tekst: kes te olete, kellena te töötasite ja mida te otsite. Tooge see tekst ka tundi kaasa, Maret parandab vead.',
        'Ene: Ja veel: kes töötab laupäeval hommikul, võib tulla ka pärast lõunat. Mess on lahti kella kolmeni. Kas on küsimusi? Ei? Väga hea, siis kohtumiseni!',
      ], ['Oma nimi tuleb kirjutada [Ene kabineti|kabineti] ukse peale.', 'Laupäeval tuleb kohale tulla [Sõpruse] peatusesse.', 'Peatusest minnakse messile [jalgsi|jala].', 'Garderoobi jaoks on vaja üks [euro|eurot].', 'Harjutustund on reedel kell [neli|4].', 'Harjutustund on [kolmandal] korrusel.', 'Kodus tuleb kirjutada lühike [tekst].', 'Hiljem saab tulla, sest mess on lahti kella [kolmeni|15-ni].']), { task: 'L06' }),
      B.cloze('061_p_malle', 'Malle tööst.', 'Malle räägib oma tööst raamatukogus. Vali igasse lünka üks sõna kolmest.', 'Malle raamatukogus', [
        'Malle on pensionär, aga kaks päeva nädalas töötab ta {*raamatukoguhoidjana|raamatukoguhoidja|raamatukoguhoidjat} Mustamäel. Ta on seal töötanud juba {*kakskümmend|kahekümne|kahekümnes} aastat.',
        '',
        'Tema töökoht on {*raamatukogus|raamatukokku|raamatukogust} teisel korrusel. Malle vastutab laste raamatute {*eest|järele|poole}. Ta aitab väikesi {*lugejaid|lugejad|lugejatele} ja annab neile nõu.',
        '',
        'Tööpäev kestab kuus tundi. Hommikul teenindab ta {*kliente|kliendid|kliendil}, pärast lõunat paneb ta raamatud tagasi riiulile. Talle {*meeldib|meeldin|meeldima} tema töö, sest kolleegid on sõbralikud.',
        '',
        'Sofia küsib, kas ta tahab veel kaua töötada. Malle naerab. „Ma olen ju kuuskümmend kuus! Aga kui ma ei {*tööta|töötan|töötama}, on mul igav.”',
      ], 'g_notice'),
      teach(tag(B.adsmatch('061_p_signs', 'Eksaminurk: sildid töökohas.', 'Sofia loeb messil ja firmades silte. Mis silt sobib olukorraga? Kirjuta täht.', [
        ['A. Lao uksel', 'Ainult töötajatele. Lattu tohib minna ainult kollase vestiga. Autod sõidavad siin kogu aeg, seepärast olge ettevaatlik. Külalised küsivad abi kontorist. Lapsed ei tohi laos käia.'],
        ['B. Kontori uksel', 'Tuul Logistika kontor on avatud esmaspäevast reedeni kella poole üheksast viieni. Lõuna on kella kaheteistkümnest üheni, siis palume oodata. Kui uks on kinni, helistage numbril, mis on ukse peal.'],
        ['C. Kohviku köögis', 'Enne tööd peske alati käed ja pange müts pähe. Kuumi potte võtke ainult kinnastega. Telefon jääb töö ajaks riidekappi. Kes lõpetab viimasena, paneb tuled kinni.'],
        ['D. Haigla koridoris', 'Palun olge siin vaikselt. Telefonid hääletuks. Külastusaeg on iga päev kella neljast seitsmeni. Koridoris ärge sööge ega jooge. Lilli ei tohi palatisse tuua.'],
        ['E. Riidekapi juures', 'Võtke võti valvurilt ja kirjutage nimi paberile. Õhtul andke võti tagasi. Raha ega dokumente ärge jätke kappi. Firma ei vastuta kadunud asjade eest.'],
        ['F. Messi kassas', 'Sissepääs on tasuta. Kott ja mantel jäävad garderoobi, see maksab üks euro. Firmade nimekiri on trepi juures. Küsimuste korral minge infolaua juurde esimesel korrusel.'],
      ], [
        ['Sofia tuleb Tuul Logistikasse kell kaksteist ja uks on kinni.', 'B'],
        ['Dmitri tahab oma rahakoti tööl riidekappi jätta.', 'E'],
        ['Grete on köögis ja tema telefon heliseb taskus.', 'C'],
        ['Oskar tahab vaadata, kuidas isa sõber laos töötab.', 'A'],
        ['Lucía tahab tuua sõbrannale haiglasse lilli.', 'D'],
        ['Tom tahab teada, kes messil on.', 'F'],
        ['Markus tuleb tööle ja vesti ei ole seljas.', 'A'],
        ['Jaan läheb viimasena köögist välja.', 'C'],
      ]), { task: 'R07', harno: 'R3' }),
        'Nagu Harno A2 lugemise 3. osas: sildid ja hoiatused, igale olukorrale üks tekst. Õpilane loeb ise, ilma abita; aeg umbes 8–10 minutit. Hinda nagu eksamil: üks punkt olukorra eest.'),
      B.transformation('061_p_again', 'Proovi uuesti: ütle täpsemalt.', 'Nüüd tead reeglit. Kirjuta sama mõte lausega, mille algus on antud.', [
        ['Mu sõbranna on hambaarst.', 'Mu sõbranna töötab …', 'Mu sõbranna töötab hambaarstina.'],
        ['Minu vend on autojuht firmas Tuul.', 'Minu vend töötab …', 'Minu vend töötab firmas Tuul autojuhina.|Minu vend töötab autojuhina firmas Tuul.'],
        ['Kristi töökoht on suur haigla.', 'Kristi töötab …', 'Kristi töötab suures haiglas.'],
        ['Ants hoolitseb kauba eest.', 'Ants vastutab …', 'Ants vastutab kauba eest.'],
        ['Meie isa on sadama tööline.', 'Meie isa töötab …', 'Meie isa töötab sadamas töölisena.|Meie isa töötab töölisena sadamas.'],
        ['Poe kliendid saavad minult abi.', 'Ma teenindan …', 'Ma teenindan poe kliente.'],
        ['Tiiu on juuksur väikeses salongis.', 'Tiiu töötab …', 'Tiiu töötab väikeses salongis juuksurina.|Tiiu töötab juuksurina väikeses salongis.'],
        ['Minu töö firmas on raha kontrollida.', 'Ma vastutan …', 'Ma vastutan firmas raha eest.|Ma vastutan raha eest firmas.'],
      ]),
      B.crossword('061_p_words', 'Ametid ristsõnas.', 'Kes see inimene on? Kirjuta vihje järgi amet.', [['Aitab haigeid inimesi haiglas', 'arst'], ['Müüb poes kaupu', 'müüja'], ['Teeb restoranis süüa', 'kokk'], ['Õpetab lastele keeli ja matemaatikat', 'õpetaja'], ['Juhib suurt bussi', 'bussijuht'], ['Toob kohvikus laua juurde toidu', 'ettekandja'], ['Ehitab maju', 'ehitaja'], ['Hoolitseb ruumide puhtuse eest', 'koristaja']]),
      tag(B.examWriting('061_p_stand', 'Messi vorm.', 'Tuul Logistika laual on vorm. Kirjuta see Sofia eest, kasuta allpool olevat infot.', 'kusimustik', {
        situation: 'Sofia Mets, 27. Elab Mustamäel Akadeemia tee 30-12. Tel 5566 1122. Õpib Keelekool Sõnas. Varem kaks aastat Tartus raamatupoes müüjana. Otsib kontoritööd, vaba augustist.',
        questions: ['Ees- ja perekonnanimi:', 'Vanus:', 'Aadress:', 'Telefon:', 'Mida te praegu teete?', 'Kus te varem töötasite?', 'Mis tööd te otsite?', 'Millal saate alustada?'],
      }), { task: 'W07' }),
      teach(tag(B.rolecards('061_p_customer', 'Kaubahallis on probleem.', 'A on müüja Anna, B on klient. Lamp ei tööta, A aitab.', 'Oled müüja Anna. Sa töötad kodukaupade osakonnas. Klient on pahane. Küsi, mis juhtus. Sina ei vastuta raha eest, seda teeb ülemus Eha. Paku uut lampi.', 'Oled klient. Ostsid eile Kaubahallist lambi, aga see ei tööta. Selgita probleemi. Küsi, kes selle eest vastutab. Sa tahad raha tagasi.', ['Mis juhtus?', 'Mina vastutan …, aga raha eest vastutab …', 'Ma võin pakkuda …'], ['Eile ostsin …', 'Kes selle eest vastutab?', 'Ma tahan …']), { task: 'S10', fluency: true }),
        'Üks-ühele: õpetaja on klient ja on alguses väga pahane. Õpilane on Anna, ütleb, mille eest ta vastutab, ja pakub lahenduse. Siis vahetage rollid ja tehke kõik teist korda kiiremini.'),
    ],
    transfer: [
      B.text('061_t_sit', 'Laupäev töömessil', 'Laupäev, 8. mai. Kultuurimajas Sild on palju inimesi ja lauad on täis firmade kuulutusi. Sofia näeb Tuul Logistika lauda. Seal seisab rahulik naine: juhataja Liis. Ta küsib: „Tere! Kes te olete ja mis tööd te otsite?” Nüüd oled ka sina messil. Enne loe Mareti nõuandeid.'),
      B.insertion('061_t_tips', 'Mareti kiri enne messi.', 'Maret saatis õpilastele nõuanded. Pane igasse lünka sobiv lause. Üks lause jääb üle.', 'Kuidas laua juures rääkida', [
        'Head õpilased! Laupäeval läheb teil kindlasti hästi. Kõigepealt öelge oma nimi ja teretage inimest viisakalt. [[Tööandja tahab näha, et te julgete rääkida.]] Ärge kartke, kui mõni sõna on vale.',
        '',
        'Siis öelge lühidalt, mis tööd te olete varem teinud. Öelge ameti nimi ja koht: ma töötasin müüjana poes. [[Pärast seda rääkige, mille eest te vastutasite.]] Näiteks: ma vastutasin kassa või klientide eest.',
        '',
        'Kolmandaks öelge, mida te praegu teete ja mis tööd te otsite. Kes õpib, võib seda julgelt öelda. [[Keele õppimine näitab, et te tahate edasi minna.]] See meeldib enamikule tööandjatele.',
        '',
        'Lõpuks esitage ise kaks küsimust. Küsige näiteks tööaja ja kolleegide kohta. [[Palga kohta võite ka küsida, see ei ole eestlastele probleem.]] Lõpus öelge aitäh ja võtke kaasa visiitkaart. Edu teile! Maret',
      ], ['Mess on avatud ainult neljapäeval.', 'Tööandja ei taha teie keelest midagi teada.']),
      teach(tag(B.speaking('061_t_stand', 'Sinu kord messil.', 'Õpetaja on tööandja. Räägi 6–8 lausega oma või väljamõeldud tööst ja küsi lõpus kaks küsimust.', ['Kes te olete ja kust te tulete?', 'Kellena ja kus te töötate või töötasite?', 'Mis on teie tööaeg?', 'Mis on teie ülesanded ja mille eest te vastutate?', 'Mida te oma tööandjalt küsite?'], [60, 120], ['Tere! Minu nimi on …', 'Ma töötasin …-na …-s.', 'Minu ülesanne oli …', 'Ma vastutasin … eest.', 'Mis on tööaeg?']), { task: 'S01', level: 4, main: true }),
        'Üks-ühele: õpetaja on tööandja messi laua juures ja küsib lisaküsimusi: „Mille eest te vastutasite?” Õpilane räägib 6–8 lausega ja küsib ise kaks küsimust. Teine katse on ilma märkmeteta.'),
      teach(B.phoneCards('061_t_call', 'Helista Markusele.', 'A on Sofia, B on Markus. Sofia räägib messist, Markus annab nõu.',
        'Laupäeva pärastlõuna. Sofia tuli messilt ära ja tal on Liisi visiitkaart. Vestlus on teisipäeval kell kümme. Markus on laos ja tal on viis minutit aega.',
        ['Sofia', ['Ütle, kellega sa rääkisid.', 'Ütle, mis tööd firma pakub.', 'Küsi, kes on Liis ja milline ta on.', 'Küsi, kuidas kontorisse saab.', 'Ütle aitäh.']],
        ['Markus', ['Küsi, kuidas messil läks.', 'Ütle, et Liis on rahulik ja täpne.', 'Ütle, et sa töötad laos, mitte kontoris.', 'Selgita: buss Peterburi tee peatusesse.', 'Soovi edu.']], [90, 120]),
        'Üks-ühele: õpetaja on Markus ja räägib natuke kiiresti. Õpilane on Sofia, küsib üle ja kordab lõpus: kellega, millal, kuhu. Siis vahetage rollid.'),
      tag(B.examWriting('061_t_note', 'Sõnum Markusele.', 'Sofia kirjutab pärast messi Markusele. Kirjuta 40–60 sõna, kuidas messil läks.', 'teade', {
        situation: 'Sofia rääkis messil Liisiga. Liis andis talle visiitkaardi ja kutsus ta teisipäeval kell kümme vestlusele.',
        points: ['Kellega sa messil rääkisid?', 'Mis tööd see firma pakub?', 'Mis sulle meeldis?', 'Millal on vestlus ja mida sa Markuselt küsid?'],
        words: [40, 60], opening: 'Tere, Markus!', closing: 'Sofia',
      }), { task: 'W02', level: 4 }),
      tag(B.speaking('061_t_record', 'Salvesta: minu amet.', 'Salvesta kodus 45–60 sekundit: sinu amet või amet, mis sulle meeldib.', ['Mis amet see on?', 'Kus see inimene töötab?', 'Mis kell tööpäev algab ja lõpeb?', 'Mille eest ta vastutab?', 'Miks see töö sulle meeldib?'], [45, 60], ['See amet on …', 'Ta töötab …-s.', 'Ta vastutab … eest.']), { task: 'S15' }),
      B.rubric('061_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Rääkimine: 6–8 lauset, amet, töökoht, tööaeg ja ülesanded on olemas.', 'Vormid on õiged: töötan …-na, töötan …-s, vastutan … eest.', 'Õpilane küsib ise kaks küsimust.', 'Sõnumis on kõik neli punkti.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('061_t_self', ['Ma nimetan vähemalt kaksteist ametit ja töökohta.', 'Ma leian tekstist, kes kus ja kellena töötab.', 'Ma ütlen õigesti: töötan müüjana, töötan poes, vastutan kauba eest.', 'Ma räägin oma tööst 6–8 lausega.'], 'Tutvustan oma tööd'),
    ],
  },

  'a2-062': {
    title: 'Pean tegema, oskan teha',
    canDo: 'Ma loen lugu töövestlusest ja kirjutan 60–80 sõnaga loo lõpu: mida inimene peab tegema, mida ta oskab ja mis juhtub (pean + ma-vorm, oskan + da-vorm).',
    discover: [
      B.review('062_d_review', [['Kellega Sofia töömessil rääkis ja mis ta sealt kaasa sai?', 'a2-061'], ['Mida sa paned selga, kui sajab vihma?', 'a2-054'], 'Mida sa pead täna veel tegema?']),
      B.text('062_d_hook', 'Teisipäev kell kümme', 'Liis kutsus Sofia vestlusele. Õhtul ei saanud Sofia hästi magada. Mida küsitakse? Kas tema eesti keel on piisav? Enne lugemist vaata pealkirja ja mõtle: mis Sofia esimesel vestlusel võib juhtuda?'),
      tag(B.reading('062_d_story', 'Loo algus: töövestlus.', 'Enne lugemist arva: kas Sofia saab töö kohe? Siis loe lugu ja vasta lühidalt.', 'Telefon heliseb',
        'Teisipäeval, 11. mail sõitis Sofia esimest korda Tuul Logistikasse. Vestlus oli kell kümme. Buss hilines ja Sofia jooksis viimase peatuse juurest. Ta jõudis Peterburi teele täpselt kell kümme.\n\nJuhataja Liis ootas teda ise ukse juures. „Tere, Sofia! Kõigepealt näitan sulle maja,” ütles ta rahulikult. Laos töötas Markus. Tal oli seljas kollane vest. „Laos peab alati vesti kandma,” ütles Liis. „Kontoris ei pea.” Markus naeris ja näitas pöialt.\n\nSiis istusid nad kontoris maha. „See töö ei ole raske, aga sa pead olema täpne,” ütles Liis. „Sa pead telefonile vastama, kirju kirjutama ja arveid kontrollima. Kliente sa ei pea ise külastama. Mida sa oskad?”\n\n„Ma oskan hästi arvutiga töötada ja ma oskan inglise keelt,” ütles Sofia. „Eesti keelt ma alles õpin. Aga ma tahan paremini rääkida.” Liis noogutas.\n\nSiis vaatas Liis kella. „Hea. Ma pean nüüd kümneks minutiks lattu minema. Oota siin.” Sofia jäi kontorisse üksi. Väljas hakkas vihma sadama. Ja siis hakkas laual telefon helisema. Kolm korda. Neli korda. Viis korda. Kedagi teist ei olnud. Sofia vaatas telefoni, võttis sügavalt õhku ja tõstis toru.',
        [['Miks Sofia jooksis?', 'buss hilines|sest buss hilines'], ['Kes ootas teda ukse juures?', 'Liis|juhataja Liis'], ['Kus peab vesti kandma?', 'laos'], ['Mida peab uus töötaja telefoniga tegema?', 'vastama|telefonile vastama'], ['Mida ta ei pea tegema?', 'kliente külastama|külastama kliente'], ['Mida Sofia hästi oskab?', 'arvutiga töötada|inglise keelt|töötada arvutiga'], ['Miks jäi Sofia kontorisse üksi?', 'Liis läks lattu|Liis pidi lattu minema'], ['Mida tegi Sofia lõpus?', 'tõstis toru|võttis telefoni|vastas telefonile']]), { task: 'R13' }),
      B.notice('062_d_notice', 'Märka: pean + -ma, oskan + -da', [
        'Kohustus: ma **pean** arveid **kontrollima**. Sa **pead** vesti **kandma**. (pidama + ma-vorm)',
        'Eitus: ma **ei pea** kliente **külastama**. (mitte: ei pean)',
        'Oskus: ma **oskan** arvutiga **töötada**. Ta **oskab** autot **juhtida**. (oskama + da-vorm)',
        'Võimalus ja soov: ma **saan** kodust **töötada**. Ma **tahan** eesti keelt **õppida**.',
        'ma **pean**, sa **pead**, ta **peab**, me **peame**, te **peate**, nad **peavad**',
      ], 'full'),
      B.wordorder('062_d_order', 'Kuidas lugu läks?', 'Sõnad on segamini. Pane lauseks, nagu see loos juhtus.', ['Buss hilines ja Sofia jooksis.', 'Liis ootas teda ise ukse juures.', 'Laos peab alati vesti kandma.', 'Kontoris ei pea vesti kandma.', 'Kliente sa ei pea ise külastama.', 'Eesti keelt ma alles õpin.', 'Liis pidi kümneks minutiks lattu minema.', 'Sofia jäi kontorisse üksi.'], 'half', 'g_vocab'),
      tag(B.examListen('062_d_markus', 'Enne vestlust: Markus helistab.', 'Markus annab Sofiale nõu. Kuula kaks korda. Kas lause on õige või vale?', 'truefalse', [
        'Markus: Tere, Sofia! Kas sa oled homseks valmis?',
        'Sofia: Tere! Ei tea. Ma kardan natuke. Mida ma pean kaasa võtma?',
        'Markus: Võta ainult dokument ja lühike kirjeldus oma töödest. Liis ei taha pikka paberit.',
        'Sofia: Milline ta on? Kas ta on range?',
        'Markus: Ta on rahulik ja väga täpne. Sa pead õigel ajal kohal olema. Ta ei armasta hilinemist.',
        'Sofia: Selge. Mis keeles ma pean rääkima?',
        'Markus: Eesti keeles, muidugi. Ta teab, et sa alles õpid. Aga ta tahab näha, et sa proovid ise.',
        'Sofia: Ja mida kontoris tehakse?',
        'Markus: Telefon heliseb terve päeva. Kliendid küsivad, kus nende kaup on. Sa pead vastama ja kirja panema. Arvutiprogrammi saad õppida kuu aja jooksul. Mina olen ainult laos, seda ma hästi ei oska.',
        'Sofia: Kas sa saad mind aidata?',
        'Markus: Ikka. Lõuna ajal söön ma alati kontori köögis. Tule sinna ja me räägime rahulikult.',
        'Sofia: Aitäh! Kas ma pean kollase vesti ka selga panema?',
        'Markus: Ei pea, vesti kannavad ainult lao töötajad. Aga kontoris on sul vaja head mälu, sest kliente on palju. Kirjuta kõik üles. Ja ära muretse, Liis on hea juhataja. Maga hästi ja tule homme õigel ajal! Buss väljub Mustamäelt iga kahekümne minuti järel.',
      ], [
        ['Sofia peab kaasa võtma pika paberi.', false], ['Liis ei armasta, kui inimene tuleb hiljem.', true], ['Vestlus on inglise keeles.', false], ['Liis teab, et Sofia õpib alles eesti keelt.', true],
        ['Kliendid küsivad telefonis oma kauba kohta.', true], ['Uus töötaja peab programmi kohe oskama.', false], ['Markus oskab programmi väga hästi.', false], ['Lõuna ajal saab Markusega köögis rääkida.', true],
      ]), { task: 'L05' }),
      tag(B.letter('062_d_short', 'Sofia sõnum Mallele.', 'Kirjuta Sofia eest 50–60 sõna: kuhu ta homme läheb, mida ta oskab.', 'Tere, Malle!', 'Sofia', [50, 60]), { task: 'W12' }),
      B.vocab('062_d_vocab', 'Tunni sõnad.', ['pidama — быть должным', 'oskama — уметь', 'juhtima — водить / руководить', 'kontrollima — проверять', 'vastama — отвечать', 'aitama — помогать', 'arve — счёт', 'töötaja — работник', 'kandma — носить', 'täpne — точный']),
      teach(tag(B.speaking('062_d_retell', 'Jutusta lugu kaks korda.', 'Jutusta loo algust kaks korda: esimest korda kaks minutit, teist korda üks minut.', ['Mis juhtus hommikul bussiga?', 'Mida Liis laos ütles?', 'Mida uus töötaja peab tegema ja mida ei pea?', 'Mida Sofia oskab?', 'Mis juhtus lõpus kontoris?'], [60, 120], ['Sofia jõudis …', 'Liis ütles, et …', 'Ta peab …, ta ei pea …', 'Ta oskab …']), { task: 'S07', fluency: true }),
        'Üks-ühele: õpilane jutustab õpetajale loo kaks korda; õpetaja hoiab aega ja ei paranda. Teine kord on lühem, aga kõik tähtsad faktid on alles.'),
    ],
    practice: [
      B.formtext('062_p_forms', 'Sofia märkmed.', 'Sofia kirjutab pärast vestlust märkmeid. Pane sulgudes olev tegusõna õigesse vormi.', 'Mida Liis ütles', [
        'Uus töötaja [peab] (pidama) telefonile vastama ja kirju [kirjutama] (kirjutama). Kliente ei [pea] (pidama) ta ise külastama.',
        '',
        'Sofia [oskab] (oskama) hästi arvutiga [töötada] (töötama). Ta tahab eesti keeles paremini [rääkida] (rääkima).',
        '',
        'Liis küsis: „Kas sa [saad] (saama) septembris alustada?” Lao töötajad [peavad] (pidama) kaupa hoolikalt kontrollima.',
      ], 'g_notice'),
      tag(B.reading('062_p_ads', 'Kaks töökuulutust.', 'Sofia vaatab ka teisi kuulutusi. Loe ja vasta: mida töötaja peab tegema ja mida ta peab oskama?', 'Kohvik ja koristusfirma',
        'Kohvik „Mesi” otsib kokka. Sa pead oskama suppi ja salateid teha. Sa pead töötama ka nädalavahetusel. Eesti keelt pead oskama hästi, sest sa räägid ise klientidega. Juhiluba ei pea olema. Tööaeg on kella kaheksast neljani. Palk on 1400 eurot kuus. Kui oled huvitatud, tule kohale või kirjuta kohviku juhatajale.\n\nFirma „Puhas Kodu” otsib koristajat. Sa pead oskama üksi töötada. Sa pead autot juhtima, sest töö on eri linnaosades. Tööriided saad firmalt. Nädalavahetusel ei pea töötama. Eesti keelt ei pea väga hästi oskama, aga sa pead aru saama lihtsatest sõnumitest. Tööd saad alustada kohe. Palk on 11 eurot tunnis. Palun helista firma telefonil.\n\nSofia loeb kuulutusi Mallele. Malle ütleb: „Sul ei ole juhiluba ja sa ei oska suppi teha. Need tööd ei sobi. Parem mine teisipäeval Liisi juurde.” Sofia naerab, sest suppi teeb ta tõesti väga halvasti.',
        [['Kes peab töötama ka nädalavahetusel?', 'kokk|kohviku kokk'], ['Miks peab kokk hästi eesti keelt oskama?', 'ta räägib ise klientidega|sest ta räägib klientidega'], ['Kes ei pea autot juhtima?', 'kokk'], ['Miks peab koristaja autot juhtima?', 'töö on eri linnaosades|sest töö on eri linnaosades'], ['Kust koristaja tööriided saab?', 'firmalt'], ['Kui kiiresti saab koristaja alustada?', 'kohe'], ['Miks ei sobi need tööd Sofiale?', 'tal ei ole juhiluba ja ta ei oska suppi teha|ei ole juhiluba|ei oska suppi teha'], ['Kuhu soovitab Malle Sofial minna?', 'Liisi juurde']]), { task: 'R02' }),
      B.truefalse('062_p_tf', 'Kas Sofia sai kuulutustest õigesti aru?', 'Sofia ütleb Mallele oma mõtteid. Kas see sobib kuulutustega? Õige või vale?', [['Kokk võib töötada ka siis, kui tal ei ole juhiluba.', true], ['Koristaja saab töötada ainult kesklinnas.', false], ['Koristajat ei oodata laupäeval ega pühapäeval tööle.', true], ['Koka palk on suurem kui 1000 eurot kuus.', true], ['Koristaja peab ise tööriided ostma.', false], ['Kokk räägib kohvikus ka klientidega.', true], ['Koristaja peab oskama eesti keelt väga hästi.', false], ['Sofia oskab väga hästi suppi teha.', false]]),
      B.errorfix('062_p_fix', 'Sofia vead Maretile.', 'Sofia kirjutas harjutuseks need laused. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Ma pean töötada laupäeval.', 'Ma pean laupäeval töötama.|Ma pean töötama laupäeval.'], ['Liis oskab autot juhtima.', 'Liis oskab autot juhtida.'], ['Sofia peab minna arsti juurde.', 'Sofia peab minema arsti juurde.|Sofia peab arsti juurde minema.'], ['Sa ei pead homme tulema.', 'Sa ei pea homme tulema.'],
        ['Me tahame eesti keelt õppima.', 'Me tahame eesti keelt õppida.'], ['Kas ma saan küsimuse küsima?', 'Kas ma saan küsimuse küsida?'], ['Markus peavad vesti kandma.', 'Markus peab vesti kandma.'], ['Ma oskan eesti keel natuke.', 'Ma oskan eesti keelt natuke.|Ma oskan natuke eesti keelt.'],
      ]),
      B.dictation('062_p_dict', 'Liisi nõuded.', 'Sofia kirjutab Liisi nõuded üles. Õpetaja loeb iga lause kaks korda, kirjuta täpselt.', ['Uus töötaja peab olema täpne.', 'Telefonile pead vastama kohe.', 'Ma oskan hästi arvutiga töötada.', 'Kliente ei pea ise külastama.', 'Arved pead reedeks üle kontrollima.', 'Sofia tahab eesti keelt paremini osata.', 'Kas te oskate inglise keelt?', 'Laos saab käia ainult vestiga.'], 8),
      tag(B.writing('062_p_link', 'Ühenda kohustused.', 'Kirjuta 6–8 lauset Markuse tööpäevast. Ühenda lauseid sõnadega aga, sest, seepärast.', [6, 8], ['peab', 'oskab', 'sest', 'aga'], 2, 'g_vocab'), { task: 'W09' }),
      teach(tag(B.speaking('062_p_duty', 'Minu kohustused.', 'Räägi kaks korda: mida sa pead, ei pea ja oskad teha. Teine kord räägi kiiremini.', ['Mida sa pead iga päev tegema?', 'Mida sa ei pea tegema?', 'Mida sa hästi oskad?', 'Mida sa ei oska, aga tahad õppida?', 'Mida sa saad laupäeval teha?'], [60, 120], ['Ma pean …-ma.', 'Ma ei pea …-ma.', 'Ma oskan …-da.', 'Ma tahan …-da.']), { task: 'S02', fluency: true }),
        'Üks-ühele: õpilane räägib kaks korda ja õpetaja küsib vahele: „Miks?” Õpetaja ei paranda, ainult loeb, mitu korda õpilane ütles õigesti pean + ma-vorm ja oskan + da-vorm.'),
      teach(tag(B.examWriting('062_p_card', 'Eksaminurk: visiitkaart.', 'Malle küsib, kus Sofia käis. Kirjuta kaardi järgi talle 40–60 sõna.', 'teade', {
        situation: 'Visiitkaart: Liis Laan · juhataja · Tuul Logistika · Peterburi tee 18, Tallinn · E–R 8.30–17 · tel 5588 2244 · info@tuullogistika.ee',
        points: ['Kes on Liis Laan ja mida ta teeb?', 'Kus firma asub?', 'Millal kontor on avatud?', 'Kuidas temaga ühendust saab?'],
        words: [40, 60], opening: 'Tere, Malle!', closing: 'Sofia',
      }), { task: 'W03', harno: 'W1' }),
        'Nagu Harno A2 kirjutamise 1. osas: tekst visiitkaardi järgi, neli punkti. Eksamil on vähemalt 25 sõna; siin on tekst pikem. Õpilane kirjutab ise, aeg umbes 8 minutit. Hinda nagu eksamil: 8 punkti.'),
    ],
    transfer: [
      B.text('062_t_sit', 'Kes helistab?', 'Sofia tõstis toru. Mis edasi juhtus? Sina kirjutad loo lõpu. Vaata enne pilti: sel ajal seisis Liis laos Markuse juures ja näitas talle uusi ülesandeid. Sofia nägi seda aknast. Loe ka Sofia esimest mustandit: selles on mõned asjad puudu.'),
      teach(tag(B.ideaCard('062_t_who', 'Kes telefonis on?', 'A on Sofia, B on Kati. Mõelge kolm võimalust ja valige parim lõpp.',
        'Sofia on kontoris üksi. Telefon heliseb. Võib-olla on see klient, võib-olla Liis ise, võib-olla keegi kolmas.',
        ['klient Pärnust ja tema kaup', 'Liis kontrollib Sofiat', 'vale number', 'keegi räägib väga kiiresti', 'Sofia peab midagi üles kirjutama', 'Sofia ei saa aru'], 'Milline lõpp on kõige parem ja miks? Mida Sofia lõpus teeb?', [90, 120]), { task: 'S12' }),
        'Üks-ühele: õpetaja on Kati ja pakub kõigepealt halva lõpu. Õpilane pakub kaks oma lõppu, kasutab pean ja oskan ning põhjendab, mis on kõige parem.'),
      tag(B.bankText('062_t_draft', 'Sofia mustand.', 'Sofia kirjutas Katile loo algust. Pane lünka sobiv lauseosa, kaks jääb üle.', 'Minu esimene töövestlus', [
        'Tere, Kati! Teisipäeval käisin töövestlusel. Buss hilines ja ma pidin [[viimase peatuse juurest jooksma]]. Õnneks jõudsin õigeks ajaks. Juhataja on väga rahulik inimene.',
        '',
        'Ta ütles, et kontoris pean ma [[telefonile vastama ja kirju kirjutama]]. Laos peab vesti kandma, kontoris ei pea. Ma ütlesin, et ma oskan [[hästi arvutiga töötada]]. See talle meeldis.',
        '',
        'Siis pidi ta lattu minema ja mina jäin üksi. Telefon hakkas helisema. Mis ma pidin tegema? Ma ei tundnud firma kliente. Ma ei tahtnud ka [[midagi valesti öelda]]. Mu eesti keel ei ole veel hea.',
        '',
        'Lõpuks võtsin siiski toru. Mees rääkis väga kiiresti. Ma palusin tal [[aeglasemalt rääkida]] ja võtsin paberi. Mida ta ütles, seda kirjutan sulle homme! Kallistan, Sofia',
      ], ['pean autot juhtima', 'kliente külastama minema']), { task: 'R16' }),
      tag(B.examWriting('062_t_end', 'Loo lõpp.', 'Kirjuta loole „Telefon heliseb” lõpp, 60–80 sõna. Kasuta sõnu pidi, oskas ja tahtis.', 'jutt', {
        situation: 'Sofia on Tuul Logistika kontoris üksi. Ta tõstis toru. Sina otsustad, kes helistab ja mis edasi juhtub.',
        points: ['Kes helistas ja mida ta tahtis?', 'Mida Sofia pidi tegema?', 'Mida ta oskas ja mida mitte?', 'Mida Liis lõpus ütles?'],
        words: [60, 80], opening: 'Sofia tõstis toru ja ütles: „Tere, siin Tuul Logistika.”', closing: '',
      }), { main: true }),
      tag(B.writing('062_t_edit', 'Paranda oma lugu.', 'Loe oma lugu uuesti. Kontrolli vorme pidi ja oskas, kirjuta see puhtalt.', [5, 7], ['pidi', 'oskas', 'tahtis', 'Liis'], 2), { task: 'W10' }),
      tag(B.speaking('062_t_record', 'Salvesta: pilt laos.', 'Vaata pilti ja salvesta kodus 45–60 sekundit: mida töötaja peab ja oskab teha.', ['Kes on pildil ja kus nad on?', 'Mida Liis Markusele näitab?', 'Mis Markusel seljas on ja miks?', 'Mida Markus oskab teha?', 'Mida sa pead oma tööl või koolis iga päev tegema?'], [45, 60], ['Pildil on …', 'Liis näitab …', 'Markus peab …', 'Ta oskab …']), { task: 'S06' }),
      B.rubricW2('062_t_rubric'),
      B.selfcheck('062_t_self', ['Ma ütlen õigesti: pean tegema, ei pea tegema.', 'Ma ütlen õigesti: oskan teha, saan teha, tahan teha.', 'Ma loen lugu ja saan aru, mis juhtub.', 'Ma kirjutan loo lõpu 60–80 sõnaga.'], 'Lugu on minu käes'),
    ],
  },

  'a2-063': {
    title: 'Töökuulutus ja töögraafik',
    canDo: 'Ma saan kuuldust aru tööpakkumisest, leian kuulutusest tööaja, palga ja nõuded ning lepin teisega kokku, mis töö sobib ja miks.',
    discover: [
      B.review('063_d_review', [['Mida Sofia oma loos telefonis tegi?', 'a2-062'], ['Mis juhtus Viktoriga lumetormi ajal metsas?', 'a2-053'], 'Mis kell sinu tööpäev või koolipäev algab?']),
      B.text('063_d_hook', 'Kaks sõnumit', 'Reede, 14. mai, õhtu. Telefonis on kaks häälsõnumit: Liis helistas ja Kaubahalli ülemus Eha ka. Sofial on ühtäkki kaks tööpakkumist. Aga on ka probleem: keeletunnid on päeval. Kuula sõnumeid ja proovi siis Mallele kohe rääkida, mis juhtus.'),
      tag(B.vocab('063_d_vocab', 'Tunni sõnad.', ['vahetus — смена', 'hommikune — утренний', 'kogemus — опыт', 'vajalik — необходимый', 'otsima — искать', 'pakkuma — предлагать', 'kuulutus — объявление', 'valima — выбирать', 'leping — договор', 'sobima — подходить']), { topic: ['vahetus', 'kogemus'] }),
      B.listening('063_d_calls', 'Liis ja Eha jätavad sõnumi.', 'Sofia kuulab kaht häälsõnumit. Kuula kaks korda ja täida kõik laused 1–2 sõnaga.', [
        'Liis: Tere, Sofia! Siin Liis Tuul Logistikast. Sa tegid teisipäeval kõik õigesti: kirjutasid kliendi nime üles ja jäid rahulikuks. Pakun sulle tööd meie kontoris.',
        'Liis: Tööaeg on esmaspäevast reedeni, kella poole üheksast viieni. Lõuna on üks tund. Palk on 1250 eurot kuus, algul kolm kuud katseaega. Töö algab esimesel septembril, sest praegune töötaja läheb siis ära.',
        'Liis: Sa pead hästi telefonile vastama. Kogemust ei ole vaja, ma õpetan sind ise. Palun anna mulle järgmiseks reedeks teada, kas sa võtad selle töö vastu.',
        'Eha: Tere, Sofia! Siin Eha Kaubahallist. Anna rääkis sinust väga head. Meil on suvel vaja müüjat, kodukaupade osakonda.',
        'Eha: Me töötame kahes vahetuses. Hommikune vahetus on kella kaheksast kaheni ja õhtune vahetus kella kahest kaheksani. Töö algab kohe, juba juunis.',
        'Eha: Palk on 950 eurot kuus. Sa pead ka laupäeviti töötama, aga pühapäevad on vabad. Eesti keelt on vaja, aga Anna aitab sind. Helista mulle, palun, juba esmaspäeval!',
      ], ['Kontoritöö algab [esimesel septembril|septembris|1. septembril].', 'Kontoris saab iga kuu palka [1250] eurot.', 'Katseaeg kestab [kolm|3] kuud.', 'Liis õpetab Sofiat [ise].', 'Kaubahall vajab inimest kodukaupade [osakonda].', 'Õhtune vahetus algab kell [kaks|2|14].', 'Kaubahallis tuleb töötada ka [laupäeviti|laupäeval].', 'Ehale tuleb helistada [esmaspäeval].']),
      teach(tag(B.speaking('063_d_try', 'Proovi kohe: räägi Mallele.', 'Malle küsib, mis juhtus. Räägi kohe: mis pakkumised sul on, mis on probleem?', ['Kes helistas?', 'Mis töö see on?', 'Mis on tööaeg?', 'Kui suur on palk?', 'Mis on probleem?'], [60, 90], ['Liis pakub mulle …', 'Eha pakub …', 'Minu probleem on, et …']), { task: 'S13', fluency: true }),
        'Üks-ühele: õpetaja on Malle ja küsib: „Mis kell? Kui palju?” See on esimene katse, viga ei paranda. Märgi üles, mida õpilane ei oska öelda (kellast kellani, vahetus, palk). Lõpus võrdled teise katsega.'),
      B.notice('063_d_notice', 'Märka: kellast kellani? E–R', [
        'Kellast kellani? **Kella kaheksast kaheni.** · **Kella poole üheksast viieni.** · 8–14, 8.30–17',
        'Mis päevadel? **E–R** = **esmaspäevast reedeni** · **L, P** = **laupäeval, pühapäeval** · **laupäeviti** = iga laupäev',
        'Kuulutuses: **Vajalik:** eesti keele oskus. **Kasuks tuleb:** kogemus. **Palk:** 950 eurot kuus.',
        'Kuidas kandideerida? **Saatke** oma andmed. **Kandideerimise** tähtaeg on 28. mai.',
        'Valik: **Kumb töö** sobib sulle paremini? **Hommikune** või **õhtune vahetus**?',
      ], 'full'),
      B.table('063_d_rule', 'Sofia täidab tabeli.', 'Sofia võrdleb sõnumeid. Kirjuta sõnadega või numbritega, mida sa kuulsid.', 'Mida Sofia küsib?, Tuul Logistika, Kaubahall', [
        'Mis päevadel? | esmaspäevast [reedeni] | ka [laupäeviti]', 'Mis kell? | kella poole üheksast [viieni] | kella kaheksast [kaheni] või kella kahest [kaheksani]', 'Palk kuus? | [1250] eurot | [950] eurot', 'Millal töö algab? | [septembris] | [juunis]',
      ], 'g_notice'),
      tag(B.reading('063_d_ad', 'Tuul Logistika kuulutus.', 'Loe kuulutust. Mis pealkiri sobib igale lõigule? Vaata lõike 1–5 ja vasta lühidalt.', 'Otsime kontoriabi',
        '1. Tuul Logistika on Tallinna transpordifirma. Me viime kaupa Eesti poodidesse ja Lätti. Meie juures töötab kakskümmend kaheksa inimest. Kontor ja ladu asuvad Peterburi teel.\n\n2. Otsime kontorisse uut töötajat. Sa vastad telefonile ja kirjadele, kontrollid arveid ja aitad juhatajat. Kliente sa ise ei külasta. Laos ei ole sul vaja käia.\n\n3. Vajalik on arvutioskus, täpsus ja eesti keele oskus vähemalt A2 tasemel. Kasuks tuleb inglise keel. Kogemus kontoris ei ole vajalik, sest õpetame uue töötaja ise välja.\n\n4. Tööaeg on esmaspäevast reedeni, kella poole üheksast viieni, lõuna üks tund. Pakume palka 1250 eurot kuus, kolm kuud katseaega ja head kolleegid. Peatus on maja ees, buss sõidab kesklinnast kümme minutit.\n\n5. Kandideerimiseks saada oma andmed ja lühike kiri juhatajale Liis Laanele hiljemalt 28. maiks. Küsimuste korral helista numbril 5588 2244. Vestlused on mai lõpus.',
        [['Mis lõigu pealkiri on „Mida töötaja teeb”?', '2|lõik 2'], ['Mis lõigu pealkiri on „Kuidas kandideerida”?', '5|lõik 5'], ['Mis lõigus on kirjas, mis firma see on?', '1|lõik 1'], ['Mis lõigus on „Mida firma pakub”?', '4|lõik 4'], ['Mis lõigus on „Mida sa pead oskama”?', '3|lõik 3'], ['Mis keel on kasuks?', 'inglise keel|inglise'], ['Miks ei ole kontoris töökogemus vajalik?', 'firma õpetab ise|õpetame ise välja|firma õpetab uue töötaja välja'], ['Mis kuupäevaks tuleb kiri saata?', '28. maiks|28. mai']]), { task: 'R09' }),
      B.categorize('063_d_sort', 'Kumb töö?', 'Sofia teeb Mallega nimekirja. Mis käib kummagi töö kohta? Pane sõnad õigesse rühma.', [
        ['Tuul Logistika kontor', ['1250 eurot', 'septembrist', 'esmaspäevast reedeni', 'telefon ja kirjad', 'katseaeg', 'ei pea laupäeval töötama']],
        ['Kaubahall', ['950 eurot', 'juunist', 'kaks vahetust', 'seisab terve päeva', 'kodukaupade osakond', 'laupäeviti tööl']],
      ], 'full', 'g_vocab'),
      tag(B.speaking('063_d_432', 'Kolm korda sama lugu.', 'Räägi oma unistuste tööst kolm korda: 2 minutit, siis 1,5 ja 1 minut.', ['Mis on sinu tööaeg?', 'Mis päevadel sa töötad?', 'Milline on sinu vahetus või tööpäev?', 'Kas palk on sulle tähtis ja miks?', 'Mis on selles töös vajalik?'], [60, 120], ['Ma töötan kella …-st …-ni.', 'Esmaspäevast …-ni.', 'Selles töös on vajalik …']), { task: 'S08' }),
    ],
    practice: [
      B.match('063_p_pairs', 'Mida kuulutus tähendab?', 'Kuulutused on lühikesed. Ühenda lühike kuulutuse rida ja selle tähendus.', [
        ['E–R 8–17', 'esmaspäevast reedeni kella kaheksast viieni'], ['Kogemus ei ole vajalik', 'võid tulla ka esimest korda sellele tööle'], ['Kasuks tuleb inglise keel', 'inglise keel on hea, aga mitte kohustuslik'], ['Töö vahetustega', 'vahel hommikul, vahel õhtul'],
        ['Tähtaeg 28.05', 'kandideerida saab maikuu lõpuni'], ['Palk 11 €/h', 'iga töötunni eest 11 eurot'], ['Vajalik juhiluba', 'sa pead oskama autot juhtida'], ['Täiskoht', 'töötad 40 tundi nädalas'],
      ], 'full', 'g_vocab'),
      tag(B.reading('063_p_plan', 'Kaubahalli töögraafik.', 'Vaata graafikut, nagu Anna saatis. Vasta küsimustele: kes millal töötab ja kas see sobib?', 'Kodukaupade osakond, juuni 1. nädal',
        'Graafiku selgitus. H = hommikune vahetus kella kaheksast kaheni. Õ = õhtune vahetus kella kahest kaheksani. V = vaba päev.\n\nE: Anna H, Sofia Õ, Mirjam V\n\nT: Anna H, Sofia V, Mirjam Õ\n\nK: Anna V, Sofia H, Mirjam Õ\n\nN: Anna Õ, Sofia H, Mirjam V\n\nR: Anna Õ, Sofia V, Mirjam H\n\nL: Anna V, Sofia H, Mirjam Õ\n\nP: kõik vabad, pood on suletud.\n\nReeglid: kui sul on vahetuse ajal arst või keeletund, pead vahetuse teise müüjaga ise ära vahetama. Sellest tuleb üks päev varem Ehale öelda. Hommikusse vahetusse tuleb tulla kümme minutit enne kaheksat, sest kassa tuleb avada. Õhtune vahetus peab lõpus poe kokku koristama. Laupäeval on müüjatel lühem lõuna, ainult pool tundi. Palk tuleb iga kuu kümnendal kuupäeval.',
        [['Mis päeval on Sofial esimene hommikune vahetus?', 'kolmapäeval|K'], ['Mitu vahetust on Sofial sel nädalal?', 'neli|4'], ['Kellel on teisipäeval vaba päev?', 'Sofial'], ['Mida peab Sofia tegema, kui tal on vahetuse ajal keeletund?', 'vahetuse ära vahetama|vahetama teise müüjaga'], ['Millal tuleb sellest Ehale rääkida?', 'üks päev varem|päev varem'], ['Miks peab hommikuse vahetuse müüja varem tulema?', 'kassa avamiseks|kassa tuleb avada'], ['Mida õhtune vahetus lõpus teeb?', 'koristab poe|koristab'], ['Mis kuupäeval makstakse palka?', 'kümnendal|10.|kümnes']]), { task: 'R08' }),
      B.choice('063_p_form', 'Õige vorm.', 'Sofia kirjutab Ehale ja Liisile. Vali igasse lausesse sobiv vorm.', [
        ['Kontor on lahti kella poole üheksast ___.', 'viieni', 'viis', 'viiest'], ['Hommikune vahetus algab kella ___.', 'kaheksast', 'kaheksani', 'kaheksa'], ['Kaubahallis töötame esmaspäevast ___.', 'laupäevani', 'laupäevast', 'laupäev'], ['Kas sul on selle töö jaoks ___?', 'kogemust', 'kogemusena', 'kogemuseni'],
        ['Ma tahan selle tööle ___.', 'kandideerida', 'kandideerin', 'kandideerimine'], ['Selles töös on vajalik inglise ___ oskus.', 'keele', 'keelt', 'keel'], ['Mulle sobib rohkem hommikune ___.', 'vahetus', 'vahetust', 'vahetusse'], ['Eha maksab müüjatele palka ___ kuupäeval.', 'kümnendal', 'kümme', 'kümnes'],
      ], 'full', 'g_notice'),
      B.errorfix('063_p_fix', 'Leia vead Sofia kirjas.', 'Sofia kirjutas Ehale esimese mustandi. Igas lauses on üks viga. Kirjuta lause õigesti.', [
        ['Ma töötan kella kaheksa kuni kaks.', 'Ma töötan kella kaheksast kaheni.'], ['Kaubahallis töötan esmaspäev reedeni.', 'Kaubahallis töötan esmaspäevast reedeni.'], ['Mul ei ole see kogemus.', 'Mul ei ole seda kogemust.'], ['Minu palk on 950 euro kuus.', 'Minu palk on 950 eurot kuus.'],
        ['Ma kandideerin selle töö peale.', 'Ma kandideerin sellele tööle.'], ['Ma ootan homme teie kõne.', 'Ma ootan homme teie kõnet.'], ['Kas tööaeg on kaheksa tund?', 'Kas tööaeg on kaheksa tundi?'], ['Õhtune vahetus lõpeb kaheksa.', 'Õhtune vahetus lõpeb kell kaheksa.'],
      ]),
      B.translation('063_p_tr', 'Vene keelest eesti keelde.', 'Sofia sõbrannad küsivad vene keeles, mis töö see on. Kirjuta iga mõte eesti keeles.', ['Рабочий день с девяти до пяти.', 'Для этой работы нужен опыт.', 'Я работаю в две смены.', 'Какая зарплата в месяц?', 'Срок подачи заявки — конец мая.', 'Мне больше подходит утренняя смена.', 'Хозяин ищет нового работника.', 'В субботу я не должна работать.'], 'half', 'g_vocab'),
      tag(B.bankText('063_p_note', 'Anna kiri Sofiale.', 'Anna selgitab, milline on töö Kaubahallis. Pane lünka sõna kastist, kaks sõna jääb üle.', 'Tere, Sofia!', [
        'Tere, Sofia! Sa küsisid, mis tööd ma Kaubahallis teen. Ma töötan siin juba kolm aastat [[müüjana]]. Meil on kaks [[vahetust]], hommikune ja õhtune. Mina olen rohkem hommikul, sest ma armastan õhtuid.',
        '',
        'Eha on hea [[ülemus]], aga ta tahab korda. Poes peab olema puhas ja kassa peab olema õige. Sa pead hästi kliente teenindama ja neid aitama. Eesti keelt on vaja, aga suurt [[kogemust]] ei ole vaja.',
        '',
        'Halb on see, et [[palk]] on väike ja laupäeviti peab töötama. Hea on see, et me kõik aitame üksteist. Kui sa tuled, siis ma näitan sulle kõike ise. Aga ma saan aru, kui Liisi pakkumine sulle rohkem [[sobib]]. Seal saad sa kontoris istuda ja eesti keelt rääkida. Sinu Anna',
      ], ['kolleegi', 'tööandjat']), { task: 'R04' }),
      teach(tag(B.examListen('063_p_talk', 'Eksaminurk: Anna ja Sofia räägivad.', 'Kuula kaks korda, mida Anna ja Sofia räägivad. Ühenda inimene ja lause.', 'match', [
        'Anna: Tere, Sofia! Malle ütles, et sa said kaks pakkumist. Kas see on tõsi?',
        'Sofia: Jah. Ma ei tea, mida teha. Ma küsisin kõigilt nõu ja igaüks ütleb midagi muud.',
        'Anna: Mida Jaan ütles? Ta on ju sinu vend.',
        'Sofia: Jaan ütleb, et kohvikus on tema juures ka tööd. Õhtuti on seal alati vaja abi köögis. Aga mina süüa teha ei oska!',
        'Anna: Ja Grete?',
        'Sofia: Grete ütleb, et ma võin võtta õhtused vahetused kohvikus, nagu tema. Ta on seal ettekandjana juba kaks aastat. Tema sõnul on seal hea jootraha.',
        'Anna: Hm. Mis Dmitri arvab?',
        'Sofia: Dmitri naerab. Tema töötab sadamas ja räägib, et seal on palk kõige suurem. Aga pead hommikul kell kuus kohal olema.',
        'Anna: Ei, see ei ole sulle. Ja Maret?',
        'Sofia: Maret soovitab kontoritööd. Seal räägin ma iga päev eesti keelt. Ta rääkis ka Enega, kes teeb sügisel õhtukursuse.',
        'Anna: See on tark mõte. Ja Malle?',
        'Sofia: Malle küsib ainult, kas ma saan edasi üüri maksta. Ta töötab raamatukogus ja teab, et raha ei ole palju. Aga ta on rahul, kui ma ei jää koju istuma.',
        'Anna: Ja sinu tuttav Toivo, see bussijuht?',
        'Sofia: Tema soovitab bussijuhi kursust. Ütleb, et bussijuhte on alati vaja. Aga juhiluba ei ole mul üldse!',
        'Anna: Mina ütlen sulle ausalt: mine Liisi juurde. Suvel võid minuga Kaubahallis töötada ja sügisel lähed kontorisse. Siis on sul mõlemad!',
        'Sofia: Ohoo, seda ma ei mõelnud! Suvi poes ja sügis kontoris. Raha on siis kogu aeg ja eesti keel ka paraneb.',
        'Anna: Täpselt nii. Eha on väga rahul, kui sa juunist tuled. Ma räägin talle ise ka.',
        'Sofia: Aitäh, Anna! Ma helistan kohe esmaspäeva hommikul Ehale ja siis Liisile. Ja õhtul teen sulle kohvi.',
      ], [
        ['Jaan', 'pakub tööd kohviku köögis.'], ['Grete', 'töötab kohvikus ettekandjana.'], ['Dmitri', 'alustab tööd kell kuus hommikul.'], ['Maret', 'soovitab võtta kontoritöö.'],
        ['Ene', 'teeb sügisel õhtukursuse.'], ['Malle', 'küsib, kas Sofia saab üüri maksta.'], ['Toivo', 'soovitab bussijuhi kursust.'], ['Anna', 'soovitab suvel poes ja sügisel kontoris töötada.'],
      ], 'g_read'), { task: 'L09', harno: 'L4' }),
        'Nagu Harno A2 kuulamise 4. osas: vestlus isiklikust elust, ühendamine, kuulab kaks korda. Õpilane töötab ise, ilma abita; aeg umbes 8–10 minutit. Hinda nagu eksamil: üks punkt ühenduse eest.'),
      teach(B.rolecards('063_p_cards', 'Küsi ja vasta kaardi järgi.', 'A küsib kaardi järgi, B vastab. Siis vahetage ja küsige teise töö kohta.', 'Oled Sofia. Küsi müüja töö kohta: Mis on tööaeg? Mis päevadel? Mis on palk? Kas kogemus on vajalik? Kuidas kandideerida?', 'Oled Anna ja tead kõike: kella 8–14 või 14–20, E–L, 950 eurot kuus, kogemust ei ole vaja, helista Ehale.', ['Mis on tööaeg?', 'Mis päevadel?', 'Kas … on vajalik?'], ['Kella …-st …-ni.', 'Esmaspäevast …-ni.', 'Ei ole vaja.']),
        'Üks-ühele: õpetaja on Anna ja vastab kaardi järgi, õpilane küsib. Siis vahetage rollid: õpilane on Liis ja vastab kontoritöö kohta, õpetaja küsib.'),
    ],
    transfer: [
      B.text('063_t_sit', 'Mida teha?', 'Pühapäeva õhtu. Sofia peab otsustama. Tal on üür 250 eurot kuus ja keeletunnid on teisipäeval ja reedel päeval. Kontoris neid tunde ei saa. Suvel on Kaubahallis vaja abi, aga septembris võib alata Tuul Logistika. Loe enne teiste inimeste vajadusi, sest ka sina pead nõu andma.'),
      tag(B.profiles('063_t_people', 'Kellele mis töö sobib?', 'Keelekooli õpilased otsivad suveks tööd. Loe märkmeid ja täida iga inimese kohta laused.', [
        ['Sofia, 27', ['õpib päeval', 'ei ole juhiluba', 'oskab arvutiga töötada', 'vajab raha üüri jaoks'], ['Sofiale sobib töö [kontoris], sest ta oskab [arvutiga] töötada.', 'Autot ta [juhtida] ei oska.']],
        ['Tom, 26', ['õpetab päeval', 'vaba õhtuti', 'inglise keel väga hea', 'tahab rääkida eesti keelt'], ['Tomile sobib [õhtune] vahetus, sest päeval ta [töötab].', 'Hotellis on tema [inglise] keel kasuks.']],
        ['Lucía, 30', ['töötab hotellis', 'kolm õhtut nädalas vaba', 'armastab ujuda', 'ei taha seista'], ['Lucía ei taha poes töötada, sest seal peab [seisma].', 'Talle meeldib töö [ujulas].']],
        ['Dmitri, 44', ['töötab sadamas', 'on juhiluba', 'vajab raha', 'hommikul vara üleval'], ['Dmitri saab töötada [autojuhina], sest tal on [juhiluba].', 'Talle sobib [hommikune] vahetus.']],
      ], '2'), { level: 3 }),
      teach(tag(B.ideaCard('063_t_decide', 'Mis töö Sofia võtab?', 'A on Sofia, B on Anna. Võrrelge kaht tööd ja leppige kokku, mis Sofia teeb.',
        'Tuul Logistika: E–R 8.30–17, 1250 €, septembrist, päeval ei saa keeletundi. Kaubahall: kaks vahetust, 950 €, juunist, Anna aitab. Üür on 250 € kuus.',
        ['tööaeg ja vahetused', 'palk ja üür', 'millal töö algab', 'keeletunnid', 'kolleegid', 'mida Sofia oskab'], 'Mis töö Sofia võtab? Miks? Mida ta suvel teeb?', [90, 120]), { main: true }),
        'Üks-ühele: õpetaja on Anna ja kaitseb alguses ainult Kaubahalli. Õpilane on Sofia, võrdleb vähemalt nelja asja ja kuulab teist poolt. Lõpus ütleb õpilane otsuse ja kaks põhjust. Võrdle esimese katsega: nüüd on kellast kellani ja palk õiged.'),
      teach(B.phoneCards('063_t_call', 'Helista Enele.', 'A on Sofia, B on Ene. Sofia selgitab probleemi ja Ene pakub õhtukursust.',
        'Sofia võtab septembris kontoritöö. Päevased tunnid enam ei sobi. Keelekoolis on esmaspäeval ja kolmapäeval õhtukursus, kella kuuest kaheksani.',
        ['Sofia', ['Tere! Helistan oma tundide pärast.', 'Septembrist töötan kella poole üheksast viieni.', 'Kas õhtul on kursus?', 'Mis päevadel ja mis kell?', 'Kui palju see maksab?']],
        ['Ene', ['Mis on juhtunud?', 'Kuhu sa tööle lähed?', 'Õhtukursus on E ja K, kella 18–20.', 'Hind on sama.', 'Palun kirjuta mulle oma andmed.']], [90, 120]),
        'Üks-ühele: õpetaja on Ene ja küsib täpsustusi. Õpilane selgitab probleemi ja kordab lõpus üle: päevad, kellaaeg, hind. Teine katse on kiirem ja ilma märkmeteta.'),
      tag(B.letter('063_t_reply', 'Vastus Liisile.', 'Kirjuta Liisile 40–50 sõna: tänan, võtan töö, millal alustan ja mida küsin.', 'Lugupeetud Liis Laan!', 'Lugupidamisega, Sofia Mets', [40, 50]), { task: 'W08' }),
      tag(B.speaking('063_t_record', 'Salvesta: minu unistuste töö.', 'Salvesta kodus 45–60 sekundit: milline on sinu jaoks hea töö ja hea töögraafik.', ['Mis päevadel sa tahad töötada?', 'Kellast kellani?', 'Kas sulle sobib töö vahetustega?', 'Kui suur peab palk olema?', 'Mis kogemus sul on?'], [45, 60], ['Mulle sobib kella …-st …-ni.', 'Hea palk on …', 'Mul on kogemus …']), { task: 'S15' }),
      B.rubric('063_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Võrdluses on vähemalt neli asja: aeg, palk, algus, kolleegid.', 'Otsus ja kaks põhjust on selged.', 'Vormid on õiged: kella kaheksast viieni, esmaspäevast reedeni, palk 950 eurot.', 'Telefonikõnes on kõik vajalik öeldud.', 'Kirjas on tänu ja otsus.', 'Salvestus kestab 45–60 sekundit.']),
      B.selfcheck('063_t_self', ['Ma saan kuuldust aru tööpakkumisest.', 'Ma leian kuulutusest tööaja, palga ja nõuded.', 'Ma ütlen õigesti: kella kaheksast viieni, esmaspäevast reedeni.', 'Ma lepin teisega kokku, mis töö sobib.'], 'Otsus on tehtud'),
    ],
  },

  'a2-064': {
    title: 'Tööjuhised',
    canDo: 'Ma saan kuuldust aru tööjuhistest (alusta, too, vii, helista, ära unusta) ja kirjutan sõbrale 50–70-sõnalise kirja oma uuest tööst.',
    discover: [
      B.review('064_d_review', [['Mis töö Sofia võttis ja miks?', 'a2-063'], ['Mis ilm sulle kõige rohkem meeldib ja miks?', 'a2-051'], 'Mida sa esimesel tööpäeval või koolipäeval kõigepealt teed?']),
      B.text('064_d_goal', 'Proovipäev', 'Sofia ütles Liisile jah. Enne lepingut kutsus Liis ta üheks päevaks proovima: reedel, 28. mail, kell pool üheksa. Liis annab juhiseid suuliselt ja kiiresti, sest tal on palju tööd. Sofia kuulab ja kirjutab üles. Täna õpid sina kuulama ja täpselt tegema, mida öeldakse.'),
      teach(tag(B.listening('064_d_liis', 'Eksaminurk: Liis annab juhiseid.', 'Mida Sofia täna teeb? Kuula Liisi kaks korda ja kirjuta lünka 1–2 sõna.', [
        'Liis: Tere hommikust, Sofia! Istu siia, see on sinu laud täna. Tooli saad ise kõrgemaks teha. Täna on reede ja me oleme väga hõivatud. Ma räägin sulle nüüd kõik ühe korraga. Võta paber ja kirjuta üles. Kui midagi jääb segaseks, küsi kohe, mitte õhtul.',
        'Liis: Alusta kirjadest. Ava arvuti ja vaata postkasti. Seal on praegu umbes kakskümmend kirja. Kõigepealt vasta kirjadele, kus on sõna „kiire”.',
        'Liis: Kella kümneks too mulle Lepiku arve. Lepik on meie klient Pärnus. Arve on kollases kaustas teisel riiulil. Kontrolli enne, kas summa on õige. Õige summa on tuhat kakssada eurot.',
        'Liis: Kell üksteist saabub kuller. Ta toob täna palju pakke, sest nädal oli pikk. Pane pakid ukse kõrvale ja ära ava neid. Pakkides on klientide kaup. Kirjuta kullerile oma nimi paberile, muidu ta ei lähe ära.',
        'Liis: Kell kaksteist on lõuna. Mine kööki, Markus tuleb ka. Ära jää laua taha sööma, sest siin heliseb telefon kogu aeg. Köögis on külmkapp ja kohvimasin. Kohv on tasuta, aga oma tassi pese ise. Lõuna kestab ühe tunni, kella üheni.',
        'Liis: Pärast lõunat vii kaks pakki lattu. Vii need Markusele, mitte Reinule. Laos pane kollane vest selga, see ripub ukse taga.',
        'Liis: Kell kolm helista Lepikule ja ütle, et arve on teel. Kui ta ei vasta, saada talle e-kiri.',
        'Liis: Enne koju minekut pane arvuti kinni ja kirjuta mulle lühike kiri: mis sa täna tegid ja mis jäi tegemata. Ära muretse, kui midagi ei õnnestu. Küsi kohe, kui sa ei saa aru. Kas kõik on selge?',
        'Sofia: Jah, ma loodan. Palun korrake veel üks kord, mis kell kuller tuleb.',
        'Liis: Kell üksteist. Väga hea, et sa küsid. Nüüd alusta!',
      ], ['Kõigepealt vastab Sofia kirjadele, kus on sõna [kiire].', 'Arve on [kollases] kaustas.', 'Õige summa on [tuhat kakssada|1200] eurot.', 'Kuller saabub kell [üksteist|11].', 'Pakid jäävad ukse [kõrvale].', 'Pärast lõunat viib Sofia pakid [lattu|Markusele].', 'Kell kolm helistab Sofia [Lepikule].', 'Päeva lõpus kirjutab Sofia [Liisile].']), { task: 'L03', harno: 'L3' }),
        'Nagu Harno A2 kuulamise 3. osas: monoloog, lühivastused 1–2 sõnaga, kuulab kaks korda. Õpilane kirjutab ise, ilma abita; aeg umbes 8–10 minutit. Hinda nagu eksamil: üks punkt lünga eest.'),
      tag(B.examListen('064_d_times', 'Mis kell mida?', 'Kuidas maja päev käib? Kuula Markust kaks korda ja vali õige aeg.', 'choice', [
        'Markus: Tere, Sofia! Liis palus mul ka natuke rääkida. Meie maja hakkab tööle juba kell seitse, siis tuleb esimene auto.',
        'Markus: Kontor avab kell pool üheksa. Kohvi saab köögist tasuta, aga masin töötab ainult kella viieni.',
        'Markus: Lõuna on kell kaksteist ja kestab ühe tunni. Üle tee on kohvik, seal maksab supp neli eurot. Meie köögis on tasuta.',
        'Markus: Reedel lõpetame varem, kell neli, aga ainult suvel. Teistel aastaaegadel läheme kell viis koju.',
        'Markus: Parkla on maja taga, kaksteist kohta. Bussiga sõidad number kuuega Peterburi tee peatusesse. Buss käib iga kahekümne minuti järel.',
        'Markus: Kui tahad, võid mulle laos helistada. Minu sisenumber on kolmkümmend viis. Liisi number on kaks.',
      ], [
        ['Mis kell tuleb esimene auto?', 'kell seitse', 'kell pool üheksa', 'kell kaheksa'], ['Kuni mis kellani töötab kohvimasin?', 'kella viieni', 'kella neljani', 'kella kuueni'], ['Kui palju maksab supp üle tee?', 'neli eurot', 'kaks eurot', 'kuus eurot'], ['Mis kell lõpetatakse suvel reedel?', 'kell neli', 'kell viis', 'kell kolm'],
        ['Mitu parkimiskohta maja taga on?', '12', '20', '35'], ['Mis bussiga saab tööle?', 'number 6', 'number 12', 'number 20'], ['Kui tihti buss käib?', 'iga 20 minuti järel', 'iga 6 minuti järel', 'iga 30 minuti järel'], ['Mis on Markuse sisenumber?', '35', '2', '53'],
      ], 'g_read'), { task: 'L10' }),
      B.notice('064_d_notice', 'Märka: kuidas juhist antakse?', [
        'Sinule: **Alusta** kirjadest! **Too** arve! **Vii** pakid lattu! **Helista** kliendile! **Kontrolli** summat!',
        'Eitus: **Ära ava** pakke! **Ära unusta** vesti!',
        'Teile (mitmele või viisakalt): **Alustage! Tooge! Viige! Helistage!** **Ärge avage!**',
        'Kui sa ei saa aru: **Palun korrake!** Kas ma pean kõigepealt …? **Mis kell** ma pean …?',
        'Aeg: **kõigepealt, siis, pärast lõunat, enne koju minekut, kohe**',
      ], 'full'),
      B.wordforms('064_d_forms', 'Tee juhis.', 'Kirjuta tegusõna vormis, millega annad juhise ühele inimesele.', [
        ['alustama', 'sina: …!', 'alusta'], ['lõpetama', 'sina: …!', 'lõpeta'], ['tooma', 'sina: …!', 'too'], ['viima', 'sina: …!', 'vii'],
        ['helistama', 'sina: …!', 'helista'], ['saatma', 'sina: …!', 'saada'], ['kontrollima', 'sina: …!', 'kontrolli'], ['unustama', 'sina: ära …!', 'unusta'],
      ], 'half', 'g_notice'),
      B.formtext('064_d_msg', 'Liisi kiri uuele töötajale.', 'Liis kirjutab kontori korra üles. Pane sulgudes olev tegusõna juhise vormi.', 'Kontori kord', [
        'Tere, Sofia! Siin on kontori kord lühidalt. Hommikul [ava] (avama) kõigepealt aken, sest ruumis on umbes. Siis pane arvuti tööle ja [vaata] (vaatama) postkasti.',
        '',
        'Kui kirjas on sõna „kiire”, [vasta] (vastama) sellele kohe. Kui sa ei tea vastust, [küsi] (küsima) minult. Klientidega [räägi] (rääkima) rahulikult ja [kirjuta] (kirjutama) nende nimed täpselt üles.',
        '',
        'Lõunaks mine kööki. Palun [ära söö] (sööma) arvuti juures, see on minu ainus suur palve. Õhtul pane tuled kinni ja [ära unusta] (unustama) ust lukku keerata. Kes läheb viimasena, ütleb valvurile head aega. Liis',
      ], 'g_notice'),
      B.vocab('064_d_vocab', 'Tunni sõnad.', ['alustama — начинать', 'lõpetama — заканчивать', 'tooma — приносить', 'viima — относить', 'helistama — звонить', 'saatma — отправлять', 'uudis — новость', 'kohe — сразу', 'pakk — посылка', 'juhis — инструкция']),
      teach(tag(B.speaking('064_d_survey', 'Küsitlus: mis on kõige raskem?', 'Küsi kolmelt inimeselt samad küsimused. Kes vajab kõige rohkem abi?', ['Mis on sinu esimesel tööpäeval kõige raskem?', 'Kellelt sa abi küsid?', 'Kas sa kirjutad juhised üles?', 'Mida sa teed, kui sa ei saa aru?', 'Mis keeles sulle töö juhiseid antakse?'], [60, 120], ['Kõige raskem on …', 'Ma küsin …', 'Ma ütlen: palun korrake!']), { task: 'S09', fluency: true }),
        'Üks-ühele: õpilane küsib samad küsimused õpetajalt kolm korda; õpetaja vastab iga kord teise inimesena (Sofia, Markus, Anna). Lõpus ütleb õpilane, kes vajab kõige rohkem abi.'),
      tag(B.writing('064_d_nonstop', 'Kaheksa minutit: kuidas ma töötan.', 'Kirjuta 8 minutit järjest: mida sa esimesel tööpäeval teed. Ära peatu, ära paranda.', [8, 10], ['kõigepealt', 'siis', 'pärast', 'lõpuks'], 2, 'g_vocab'), { task: 'W06', fluency: true }),
    ],
    practice: [
      B.choice('064_p_verb', 'Mis juhis sobib?', 'Liis ei ole kontoris ja annab Sofiale telefonis nõu. Vali igasse lausesse õige vorm.', [
        ['Sofia, palun ___ see arve mulle kohe.', 'too', 'tood', 'tooma'], ['Kaks kasti ___ lattu.', 'vii', 'viin', 'viima'], ['Ära ___ pakki, see on kliendile!', 'ava', 'avad', 'avama'], ['Kõigepealt ___ kliendile ja siis kirjuta.', 'helista', 'helistad', 'helistama'],
        ['Kõik töötajad, ___ selle kirja läbi!', 'lugege', 'loe', 'lugema'], ['Ärge ___ oma nime kirjutada.', 'unustage', 'unusta', 'unustama'], ['___ kohe, kui sa ei saa aru.', 'Küsi', 'Küsid', 'Küsima'], ['Palun ___, mida te ütlesite.', 'korrake', 'kordan', 'kordama'],
      ], 'full', 'g_notice'),
      tag(B.examListen('064_p_clips', 'Lühikesed teated firmas.', 'Sofia kuuleb kaheksat lühikest teadet. Kuula kaks korda ja vali õige vastus.', 'choice', [
        'Teadustaja: Tähelepanu! Lao uks number kaks on täna kinni. Autod sõidavad uksest number neli.',
        'Liis: Palun kõik! Koosolek ei ole kell kaks, vaid kell kolm. Koht on sama, teine korrus.',
        'Markus: Sofia, siin Markus! Kuller tõi vale paki. Ära kirjuta nime alla, ma tulen kohe.',
        'Teadustaja: Kontori köögis on külmkapp katki. Palun viige oma lõunasöök täna kohvikusse.',
        'Liis: Sofia, ma lähen kella neljani kliendi juurde. Pärnust helistavad. Vasta palun sina.',
        'Teadustaja: Hommikul ei ole lift töötanud. Kes läheb kolmandale korrusele, palun kasutage treppi.',
        'Eha: Sofia, siin Eha! Sinu esimene vahetus on esmaspäeval kell kaheksa. Tule kümme minutit varem.',
        'Teadustaja: Reedel tuleb arst kontorisse. Kes tahab silmi kontrollida, kirjutab oma nime Liisile.',
      ], [
        ['Mis uksest autod täna sõidavad?', 'number neli', 'number kaks', 'number kolm'], ['Mis kell koosolek on?', 'kell kolm', 'kell kaks', 'kell neli'], ['Mida Sofia ei tohi teha?', 'nime alla kirjutada', 'pakki viia', 'Markusele helistada'], ['Kuhu viia toit?', 'kohvikusse', 'külmkappi', 'lattu'],
        ['Kes vastab Pärnu kliendile?', 'Sofia', 'Liis', 'Markus'], ['Mis ei tööta?', 'lift', 'telefon', 'trepp'], ['Mis kell Sofia peab Kaubahallis olema?', 'kümme minutit enne kaheksat', 'kell kümme', 'kell kaheksa kümme'], ['Miks kirjutada nimi Liisile?', 'silmade kontrolliks', 'palga jaoks', 'lõuna jaoks'],
      ], 'g_read'), { task: 'L01' }),
      B.categorize('064_p_sort', 'Üks inimene või mitu?', 'Kellele need juhised on? Pane iga juhis õigesse rühma.', [
        ['üks inimene (sina)', ['Too see!', 'Vii kast lattu!', 'Helista talle!', 'Ära ava!', 'Saada kiri!', 'Alusta kohe!']],
        ['mitu inimest või viisakalt (teie)', ['Tooge see!', 'Viige kast lattu!', 'Helistage talle!', 'Ärge avage!', 'Saatke kiri!', 'Alustage kohe!']],
      ], 'full', 'g_vocab'),
      B.transformation('064_p_say', 'Ütle lühidalt.', 'Liisil on kiire. Tee pikast lausest lühike juhis. Algus on antud.', [
        ['Sa pead Lepikule arve saatma.', 'Saada …!', 'Saada Lepikule arve!'], ['Sa pead pakid Markusele viima.', 'Vii …!', 'Vii pakid Markusele!'], ['Sa ei tohi oma nime unustada.', 'Ära …!', 'Ära unusta oma nime!'], ['Sa pead kaustad kapist tooma.', 'Too …!', 'Too kaustad kapist!'],
        ['Teie peate arved kontrollima.', 'Kontrollige …!', 'Kontrollige arved!|Kontrollige arveid!'], ['Teie peate kell kaheksa alustama.', 'Alustage …!', 'Alustage kell kaheksa!'], ['Sa pead kliendile tagasi helistama.', 'Helista …!', 'Helista kliendile tagasi!'], ['Teie ei tohi lattu ilma vestita minna.', 'Ärge …!', 'Ärge minge lattu ilma vestita!'],
      ]),
      B.adsmatch('064_p_ads', 'Kontori teadetetahvel.', 'Sofia ja kolleegid vaatavad kontori teadetetahvlit. Mis teade kellele sobib? Kirjuta täht.', [
        ['A. Arvutikursus', 'Tuul Logistika töötajatele on juunis tasuta arvutikursus. Tund toimub kolmapäeviti kella neljast viieni, teisel korrusel. Õpime uut programmi ja arveid. Palun kirjuta oma nimi Liisile esmaspäevaks.'],
        ['B. Bussikaart', 'Kes sõidab tööle ühistranspordiga, saab firmalt kuukaardi. Täida kontoris vorm ja võta kaasa ID-kaart. Kaart kehtib nii bussis kui ka trammis. Autoga tulijad võivad küsida parkimiskohta.'],
        ['C. Lõunapakkumine', 'Kohvik üle tee pakub meie töötajatele kolmekäigulist lõunat. Hind on ainult kuus eurot, sööja näitab töötaja kaarti. Kohvik on avatud kella üheteistkümnest kolmeni. Esmaspäeval on suppi kaks tüüpi.'],
        ['D. Spordipäev', 'Laupäeval, 5. juunil on Pirital meie firma spordipäev. Buss väljub kontori eest kell üheksa. Võta kaasa spordiriided, joogivesi ja hea tuju. Oodatud on ka pered ja lapsed.'],
      ], [
        ['Markus tahab tasuta sõita ühe kaardiga, sest tal ei ole autot.', 'B'],
        ['Sofia ei oska uut programmi ja tahab õppida.', 'A'],
        ['Markuse pere tahab nädalavahetusel koos teistega sportida.', 'D'],
        ['Rein tahab odavalt ja hästi lõunat süüa.', 'C'],
        ['Liis on bussi juures laupäeva hommikul.', 'D'],
        ['Kolleeg Eva tahab kolmapäeva pärastlõunal õppida.', 'A'],
        ['Uus töötaja tahab töötaja kaardiga süüa.', 'C'],
        ['Taavi tuleb autoga ja otsib kohta.', 'B'],
      ], 'g_read'),
      tag(B.reading('064_p_board', 'Kiire lugemine: Markuse nädal.', 'Loe Markuse nädala kava kiiresti, üks minut. Vasta 1–3 sõnaga.', 'Lao nädal',
        'Esmaspäeval tuleb lattu palju kaupa Riiast. Markus alustab juba kell seitse ja töötab kella kolmeni. Teisipäeval on tal vaba hommik, sest ta läheb arsti juurde. Kolmapäeval kontrollib ta koos Reinuga kõiki kaste ja kirjutab numbrid arvutisse. Neljapäeval viib kaks autot kauba Pärnusse ja Tartusse. Reedel koristavad kõik oma riiulid ära. Pärast seda on köögis kohv ja kook. Kui keegi on haige, helistab ta enne kaheksat Markusele. Kes vajab vesti, küsib seda Reinult. Järgmisel nädalal läheb Markus reedel varem koju, sest tema ema tuleb külla.',
        [['Kust tuleb esmaspäeval kaup?', 'Riiast'], ['Miks on Markusel teisipäeval vaba hommik?', 'arst|ta läheb arsti juurde'], ['Kellega ta kolmapäeval kaste kontrollib?', 'Reinuga'], ['Mida tehakse reedel?', 'koristatakse|koristavad riiulid|koristavad'], ['Kellele helistab haige töötaja?', 'Markusele'], ['Kellelt saab vesti?', 'Reinult']]), { task: 'R15' }),
      B.dictation('064_p_dict', 'Liisi juhised telefonis.', 'Liis ütleb Sofiale juhiseid. Õpetaja loeb iga lause kaks korda, sina kirjuta need nimekirja.', ['Alusta kõige kiirematest kirjadest.', 'Too mulle palun Lepiku arve.', 'Ära ava kliendi pakke.', 'Vii need kaks kasti lattu.', 'Pane laos kollane vest selga.', 'Kõigepealt helista kliendile tagasi.', 'Küsi kohe, kui sa ei saa aru.', 'Õhtul pane arvuti kinni.'], 8),
      teach(tag(B.speaking('064_p_opinion', 'Mis on hea ülemus?', 'Ütle oma arvamus ja põhjenda: milline on hea ülemus ja milline on halb ülemus.', ['Kas hea ülemus räägib kiiresti või aeglaselt?', 'Kas ülemus peab kõike ise selgitama?', 'Mida sa ütled, kui sa juhisest aru ei saa?', 'Milline on sinu kõige parem ülemus või õpetaja?', 'Miks on Liis sinu arvates hea ülemus?'], [60, 120], ['Minu arvates …, sest …', 'Hea ülemus …', 'Ma ütlen: …']), { task: 'S11' }),
        'Üks-ühele: õpetaja vaidleb õrnalt vastu ja küsib: „Miks sa nii arvad?” Õpilane põhjendab iga arvamust sõnaga sest ja kasutab vähemalt kolm juhist (nt „Küsi kohe!”).'),
    ],
    transfer: [
      B.text('064_t_sit', 'Pärast proovipäeva', 'Kell on viis. Proovipäev läks hästi, ainult pakid jäid valele korrusele. Sofia sõidab bussiga koju ja telefonis on Liisi häälsõnum. Liisil on uudis. Sofia tahab sellest kohe sõbrannale Katile Soome kirjutada. Sina kuulad sõnumit ja kirjutad sama kirja.'),
      tag(B.listening('064_t_voice', 'Liisi häälsõnum.', 'Kuidas Sofial läks? Kuula Liisi sõnumit kaks korda ja tee kirja jaoks märkmed.', [
        'Liis: Tere, Sofia! Siin Liis. Aitäh tänase päeva eest. Sa tegid oma tööd väga korralikult. Kõik kiired kirjad said vastuse ja Lepik oli sinuga väga rahul. Ta ütles, et sa rääkisid rahulikult ja selgelt.',
        'Liis: Väike viga oli ka. Kaks pakki jäid kolmandale korrusele, aga pole hullu, Markus leidis need üles. Järgmine kord kontrolli kaks korda, mis pakk kuhu läheb.',
        'Liis: Nüüd tähtsaim: töö on sinu oma! Tule palun esmaspäeval, 31. mail, kell neli lepingut allkirjastama. Võta kaasa ID-kaart ja pangakonto number. Palk on 1250 eurot, nagu rääkisime, ja esimesel septembril alustad.',
        'Liis: Sügisel on sul ka õhtukursus, seda teab nüüd kogu firma. Kolmapäeval ei jää sa kauem tööle, sest sa pead õigeks ajaks kohale jõudma. Suvel töötad Kaubahallis, nagu sa ütlesid, ja õpid eesti keelt edasi.',
        'Liis: Ah jaa, reedel kutsub Markus kõik kolleegid kööki kohvile. Tule, kui saad. Head õhtut! Ja ära muretse, sa saad sellega hakkama.',
      ], ['Klient Lepik oli Sofiaga [rahul].', 'Pakid jäid [kolmandale] korrusele.', 'Pakid leidis üles [Markus].', 'Lepingu allkirjastab Sofia [esmaspäeval|31. mail].', 'Kaasa on vaja ID-kaarti ja [pangakonto] numbrit.', 'Töö algab [esimesel septembril|1. septembril].', 'Kolmapäeval ei jää Sofia kauem, sest tal on [õhtukursus].', 'Reedel tuleb Sofia kokku uute [kolleegidega].']), { task: 'L07' }),
      tag(B.reading('064_t_mail', 'Liisi kiri läks segamini.', 'Liis saatis lepingu kirja, aga lõigud läksid segamini. Pane järjekorda ja vasta.', 'Lepingu päev',
        'A. Pärast lepingut näitan sulle sinu lauda ja annan võtme. Köögis joome koos kohvi. Markus tuleb ka.\n\nB. Tere, Sofia! Täna oli hea päev. Kirjutan sulle kokku, mis esmaspäeval juhtub ja mida sa pead kaasa võtma.\n\nC. Kohtumiseni esmaspäeval! Kui sul on veel küsimusi, helista mulle kella viieni. Pärast seda olen ma teel.\n\nD. Esmaspäeval, 31. mail tule palun kell neli kontorisse. Võta kaasa ID-kaart ja pangakonto number. Lepingu lugemiseks on meil pool tundi aega, nii et küsi kõike, mis on segane.',
        [['Mis lõik on esimene?', 'B'], ['Mis lõik on teine?', 'D'], ['Mis lõik on kolmas?', 'A'], ['Mis lõik on viimane?', 'C'], ['Mis saab Sofia pärast lepingut?', 'võtme|võti'], ['Miks ei tasu Liisile õhtul helistada?', 'ta on teel|sest ta on teel']]), { task: 'R10', level: 3 }),
      teach(tag(B.ideaCard('064_t_plan', 'Kuidas Sofia enne septembrit valmis saab?', 'A on Sofia, B on Markus. Leppige kokku, kes mida teeb septembrini.',
        'Sofia alustab 1. septembril. Tal on vaja õppida programmi, arveid ja kliendikõnesid. Suvel töötab ta Kaubahallis, aga Markus on valmis aitama.',
        ['arvutikursus juunis', 'eesti keel: telefonikõned', 'lepingu päev 31. mail', 'nädala plaan', 'kes aitab', 'kohv Markusega'], 'Mida Sofia kõigepealt teeb? Mida Markus teeb? Mis päeval nad kohtuvad?', [90, 120]), { task: 'S03' }),
        'Üks-ühele: õpetaja on Markus ja annab juhiseid liiga kiiresti. Õpilane küsib: „Palun korrake!” Ta annab ise ka vähemalt kolm juhist. Lõpus ütleb õpilane plaani kolme lausega.'),
      tag(B.planning('064_t_plan2', 'Enne kirja Katile.', 'Enne kirjutamist pane iga küsimuse kõrvale paar sõna, siis ei unusta sa midagi.', ['Kuidas sa alustad? (tervitus, uudis)', 'Kus sa hakkad töötama ja kellena?', 'Mida sa pead seal tegema ja mida sa oskad?', 'Mis saab edasi ja mida sa Katilt küsid?'], 2), { task: 'W11' }),
      tag(B.examWriting('064_t_letter', 'Kiri Katile.', 'Kirjuta Katile 50–70 sõna: mis töö sa said ja mis saab edasi.', 'kiri', {
        situation: 'Sa said töö Tuul Logistika kontoris. Sul oli täna proovipäev. Kati elab Soomes ja teab sinu raha muresid.',
        points: ['Mis töö sa said?', 'Mida sa pead tegema?', 'Mis oli proovipäeval raske?', 'Millal sa alustad?'],
        words: [50, 70], opening: 'Tere, Kati!', closing: 'Kallistan!',
      }), { main: true }),
      tag(B.speaking('064_t_record', 'Salvesta: juhis sõbrale.', 'Salvesta kodus 45–60 sekundit: anna uuele töötajale juhiseid, mida teha sinu kodus või töökohas.', ['Millest ta alustab?', 'Mida ta toob või viib?', 'Kellele ta helistab?', 'Mida ta ei tohi unustada?', 'Mis kell ta lõpetab?'], [45, 60], ['Kõigepealt alusta …', 'Siis too …', 'Ära unusta …']), { task: 'S15' }),
      B.rubric('064_t_rubric', 'Hindamine.', 'Õpetaja hindab: iga rida 0–2 punkti.', ['Kirjas on kõik neli punkti (50–70 sõna).', 'Märkmed häälsõnumist on õiged.', 'Juhised on õiges vormis: alusta, too, vii, ära unusta.', 'Plaanis on selge, kes mida teeb.', 'Salvestus on arusaadav ja kestab 45–60 sekundit.']),
      B.selfcheck('064_t_self', ['Ma saan aru tööjuhisest, kui seda öeldakse kaks korda.', 'Ma kirjutan kuuldud juhise üles.', 'Ma annan ise juhiseid: alusta, too, vii, helista.', 'Ma kirjutan sõbrale kirja oma uuest tööst.'], 'Töö on minu!'),
    ],
  },

  'a2-065': {
    title: 'Kontroll 13 — töö ja amet',
    assessment: true,
    canDo: 'Ma näitan kontrollis Harno A2 vormis, et oskan rääkida oma tööst ja kohustustest, saan aru töökuulutusest ja tööjuhisest ning kirjutan lühikese sõnumi (igas osas vähemalt 80%).',
    discover: [
      B.text('065_d_situation', 'Enne kontrolli', 'Enne kontrolli vaatame üle mooduli tähtsama: ametid ja töökoht, pean ja oskan, töökuulutus ja graafik ning tööjuhised. Loe ka, kuidas Sofia lepingu sai. See leht on harjutamiseks, tulemust ei hinnata.'),
      B.notice('065_d_notice', 'Mooduli kokkuvõte', ['Amet: **Ta töötab müüjana poes. Ta vastutab kauba eest. Ma teenindan kliente.**', 'Kohustus ja oskus: **Ma pean tööl olema. Ma ei pea laupäeval töötama. Ma oskan autot juhtida. Ma tahan õppida.**', 'Kuulutus: **E–R 8–17, kella kaheksast viieni, vahetus, palk, kogemus, vajalik, kasuks tuleb, kandideerima**', 'Juhis: **Alusta! Too! Vii! Helista! Ära unusta!** Teile: **Alustage! Tooge! Ärge unustage!**'], 'full'),
      B.vocab('065_d_vocab', 'Mooduli sõnad.', ['lõuna — обед', 'teade — сообщение', 'oskus — умение', 'kaup — товар', 'kontor — офис', 'raha — деньги', 'kiri — письмо', 'arvuti — компьютер', 'kast — коробка', 'riiul — полка']),
      B.reading('065_d_read', 'Sofia leping.', 'Loe, kuidas lepingu päev läks. Vasta küsimustele kahe-kolme sõnaga.', 'Esmaspäev kontoris',
        'Esmaspäeval, 31. mail läks Sofia uuesti Peterburi teele. Sel korral ei hilinenud buss. Sofia jõudis kohale kümme minutit varem ja jõi köögis Markusega kohvi. Markus tõi talle kollase vesti ja ütles: „Suvel seda vaja ei ole, aga sügisel tuleb sulle ka lattu minna.”\n\nKell neli tuli Liis ja nad läksid kontorisse. Leping oli kolm lehekülge pikk. Sofia luges seda aeglaselt ja küsis kaks sõna üle. Mis on katseaeg? Mis on põhipalk? Liis selgitas rahulikult. Siis kirjutas Sofia oma nime alla.\n\n„Tere tulemast Tuul Logistikasse!” ütles Liis ja andis talle võtme. „Septembris alustame. Aga üks asi veel: mis sul telefonis oli, kui see esimene päev helises?” Sofia naeris. „See oli härra Lepik. Ta rääkis nii kiiresti, et ma sain aru ainult kahest sõnast.” Liis naeris ka. „Minul oli esimesel päeval samamoodi.”\n\nÕhtul tegi Malle kooki. Anna, Grete ja Jaan tulid ka. Sofia maksis üüri ja ostis Mallele lilli.',
        [['Mis sel korral bussiga juhtus?', 'see ei hilinenud|ei hilinenud'], ['Kellega jõi Sofia kohvi?', 'Markusega'], ['Mitu lehekülge oli leping?', 'kolm|3'], ['Mida Sofia küsis?', 'kaks sõna|mis on katseaeg'], ['Mida Liis talle andis?', 'võtme|võti'], ['Kes helistas esimesel päeval?', 'härra Lepik|Lepik'], ['Mida tegi Malle õhtul?', 'tegi kooki|kooki']]),
      B.truefalse('065_d_tf', 'Kuidas lepingu päev läks?', 'Mõtle loole Sofia lepingust. Kas see lause on õige või vale?', [['Sofia jõudis lepingule liiga hilja.', false], ['Markus andis talle kollase vesti.', true], ['Sofia ei küsinud lepingu kohta midagi.', false], ['Liis oli esimesel tööpäeval samuti raskustes.', true], ['Õhtul maksis Sofia üüri.', true], ['Sofia alustab tööd juba juunis kontoris.', false]]),
      B.crossword('065_d_cross', 'Töö sõnad.', 'Mooduli kordus: kirjuta vihje järgi töö sõna.', [['Raha, mida saad töö eest', 'palk'], ['Teine inimene sinu töökohas', 'kolleeg'], ['Töö aeg hommikul või õhtul', 'vahetus'], ['Paber, mille alla kirjutad oma nime', 'leping'], ['Inimene, kes ostab kaupa', 'klient'], ['Siin on palju kaupa ja kaste', 'ladu']]),
      B.wordforms('065_d_forms', 'Õige vorm.', 'Mooduli kordus: kirjuta sõna vormis, mida lause küsib.', [['müüja', 'ta töötab …', 'müüjana'], ['pood', 'ta töötab …', 'poes'], ['tegema', 'ma pean …', 'tegema'], ['tegema', 'ma oskan …', 'teha'], ['tooma', 'sõbrale: …!', 'too'], ['kaheksa', 'kella … kuni viieni', 'kaheksast']]),
      B.manymatch('065_d_match', 'Kes mida teeb?', 'Mooduli kordus: kes seda ütleb? Ühenda amet ja lause.', ['Toit on valmis, viin selle lauale.', 'Mis teile valutab?', 'Kas soovite kotti ka?', 'Kõik, avage raamatud!', 'Järgmine peatus on Sõpruse.', 'Kaubakastid on riiulil kaks.'], ['kokk', 'arst', 'müüja', 'õpetaja', 'bussijuht', 'laotöötaja']),
      B.transformation('065_d_trans', 'Kirjuta teisiti.', 'Mooduli kordus: kirjuta sama mõte antud algusega.', [['Tiit on koristaja.', 'Tiit töötab …', 'Tiit töötab koristajana.'], ['Mari tõuseb kell kuus, nii on vaja.', 'Mari peab …', 'Mari peab kell kuus tõusma.'], ['Laupäeval on mul vaba.', 'Laupäeval ma ei pea …', 'Laupäeval ma ei pea töötama.'], ['Mart suudab autot juhtida.', 'Mart oskab …', 'Mart oskab autot juhtida.'], ['Sa pead paki viima.', 'Vii …!', 'Vii pakk!|Vii see pakk!'], ['Tööaeg on 9–17.', 'Ma töötan kella …', 'Ma töötan kella üheksast viieni.']]),
      B.errorfix('065_d_fix', 'Kordame: vead.', 'Mooduli kordus: leia igast lausest viga ja kirjuta lause õigesti.', [['Ma töötan õpetaja.', 'Ma töötan õpetajana.|Ma olen õpetaja.'], ['Ma töötan haiglasse.', 'Ma töötan haiglas.'], ['Ta peab tulla homme.', 'Ta peab homme tulema.|Ta peab tulema homme.'], ['Ta oskab ujuma.', 'Ta oskab ujuda.'], ['Ära unustad võtit!', 'Ära unusta võtit!'], ['Tööaeg on kaheksa kuni viis.', 'Tööaeg on kaheksast viieni.']]),
      B.gaps('065_d_gaps', 'Kordame vorme.', 'Mooduli kordus: pane sulgudes olev sõna lausesse õiges vormis.', ['Ta töötab firmas [autojuhina]. (autojuht)', 'Ma vastutan [kassa] eest. (kassa)', 'Sa pead täna kauem [jääma]. (jääma)', 'Ma tahan uut keelt [õppida]. (õppima)', '[Helista] mulle homme! (helistama)', 'Pood on lahti kella [üheksast] viieni. (üheksa)']),
      B.translation('065_d_tr', 'Vene keelest eesti keelde.', 'Mooduli kordus: tõlgi iga lause eesti keelde ja kirjuta see vihikusse.', ['Я работаю водителем.', 'Мой брат работает в больнице.', 'Мне не нужно работать в воскресенье.', 'Ты умеешь водить машину?', 'Зарплата — девятьсот евро в месяц.', 'Не забудь ключ!']),
      B.wordorder('065_d_order', 'Pane lause kokku.', 'Mooduli kordus: pane lepingu loo sõnad lauseks õiges järjekorras.', ['Sofia jõi köögis Markusega kohvi.', 'Leping oli kolm lehekülge pikk.', 'Liis selgitas kõik rahulikult ära.', 'Sofia kirjutas oma nime alla.', 'Õhtul tegi Malle suure koogi.', 'Sofia ostis Mallele ilusaid lilli.']),
      B.speaking('065_d_say', 'Soojendus: töö ja mina.', 'Enne kontrolli vasta õpetaja küsimustele terve lausega.', ['Kellena sa töötad või tahad töötada?', 'Mida sa pead iga päev tegema?', 'Mida sa hästi oskad?', 'Milline töö sulle ei sobi ja miks?'], [60, 120]),
      B.writing('065_d_write', 'Soojendus: lühike tekst.', 'Kirjuta 6–7 lauset: kes on sinu tuttav, kellena ta töötab ja mida ta peab tegema.', [6, 7], ['töötab', 'peab', 'oskab', 'sest'], 2),
    ],
    practice: [
      PART('065_p_rpart', 'R', { minutes: 40, points: 31, tasks: 5, note: 'Lugemisosa on Harno A2 vormis, lühemana: viis ülesannet, 31 punkti. Kontrolli eesmärk on vähemalt 25 punkti (80 %).' }),
      tag(B.choice('065_p_r1', 'Lugemine 1. Mida öelda?', 'Lugege olukorda. Valige sobiv lause (A, B või C).', [
        ['Uus kolleeg tuleb hommikul kontorisse.', 'Tere tulemast meile!', 'Head aega, kolleeg!', 'Jõudu tööle, tere õhtust!'], ['Ülemus ütleb midagi väga kiiresti.', 'Palun korrake veel üks kord.', 'Palun, võtke istet.', 'Aitäh, mul on kõik.'],
        ['Klient helistab ja ülemust ei ole kohal.', 'Ta ei ole praegu kohal. Mida talle öelda?', 'Mis kell te sööte?', 'Vabandust, see on minu telefon.'], ['Kolleeg läheb nädalaks puhkusele.', 'Ilusat puhkust!', 'Saa ruttu terveks!', 'Palju õnne sünnipäevaks!'],
        ['Tööintervjuu lõpeb ja tööandja tõuseb.', 'Aitäh, et saite aega!', 'Ei, ma ei taha.', 'Tere hommikust!'], ['Sõber sai uue töökoha.', 'Palju õnne, väga tore!', 'Kahjuks ei sobi.', 'Vabandust, ma hilinen.'],
      ], 'full', 'g_use'), { harno: 'R1' }),
      tag(B.adsmatch('065_p_r2', 'Lugemine 2. Kolm teadet.', 'Lugege kolme teksti. Millise teksti kohta lause käib? Kirjutage A, B või C.', [
        ['Bussijuhid kursusele', 'Tallinna bussifirma otsib uusi bussijuhte. Sõidukursus kestab kolm kuud ja selle eest maksab firma. Vajalik on auto juhiluba ja hea tervis. Kursuse ajal saad 800 eurot kuus. Töö on vahetustega. Helista tööpäeviti kella üheksast neljani numbril 645 3322.'],
        ['Suvetöö noortele', 'Kas sa oled kuusteist kuni üheksateist aastat vana? Mustamäe linnaosa otsib noori kolmeks nädalaks suvel parke korda tegema. Töö on kella üheksast üheni. Tööriided saad meilt. Kandideeri koos vanemaga, sest vanem peab lepingule alla kirjutama. Kohti on kolmkümmend.'],
        ['Koosoleku teade', 'Kallid kolleegid! Sel neljapäeval ei ole koosolekut, sest juhataja on Riias. Järgmine koosolek on teisipäeval kell kümme, kolmandal korrusel. Palun lugege enne läbi uus töögraafik. Kes ei saa tulla, kirjutab sellest Merlele.'],
      ], [
        ['Siin ei pea auto juhiluba olema, aga tuleb olla noor.', 'B'],
        ['See tekst on firma enda töötajatele.', 'C'],
        ['Selle töö ajal õpid ja saad ka raha.', 'A'],
        ['Noor inimene ei saa lepingut üksi teha.', 'B'],
        ['See tekst ütleb, et plaan muutus.', 'C'],
        ['Selles töös on hommiku- ja õhtuvahetused.', 'A'],
      ]), { harno: 'R2' }),
      tag(B.adsmatch('065_p_r3', 'Lugemine 3. Sildid ja teated.', 'Lugege silte ja teateid. Milline tekst sobib olukorraga? Kirjutage täht.', [
        ['A. Lift', 'Ainult kaupadele. Inimesed kasutavad treppi.'],
        ['B. Kassa', 'Kassa on suletud. Palun minge kassasse number kolm.'],
        ['C. Kontor', 'Töötame täna kella kolmeni. Homme oleme avatud nagu tavaliselt.'],
        ['D. Kohvimasin', 'Kohvi eest maksab iga inimene ise: 50 senti tass.'],
        ['E. Köök', 'Pese oma tass ise. Toidu võid hoida külmkapis üks päev.'],
        ['F. Parkla', 'Parkimine ainult külalistele. Töötajate parkla on maja taga.'],
      ], [
        ['Te olete kolleeg ja tulete oma autoga tööle.', 'F'],
        ['Tahate täna õhtul kell neli kontorisse minna.', 'C'],
        ['Tahate suure kasti kolmandale korrusele viia.', 'A'],
        ['Tahate maksta, aga müüjat ei ole.', 'B'],
        ['Tahate lõunaks oma supi tööle tuua.', 'E'],
        ['Tahate teada, kui palju maksab tass kohvi.', 'D'],
      ]), { harno: 'R3' }),
      B.reading('065_p_r4text', 'Lugemine 4. Tekst.', 'Lugege teksti Viktori tööst. Küsimused on järgmises ülesandes.', 'Pensionär töötab edasi',
        'Viktor on kuuskümmend kaks aastat vana ja elab Kõrvemaal talus. Noorena töötas ta tehases, nüüd on ta pensionil. Aga ta tõuseb ikka iga päev kell kuus.\n\nViktoril on Mustamäel väike töökoda. Seal parandab ta inimeste jalgrattaid. Hommikul toovad inimesed vanad rattad, õhtul viivad nad need korras ja puhtana tagasi. Raha ta väga palju ei küsi. Vahel maksavad inimesed munade või meega.\n\nKevadel on tal kõige rohkem tööd, sest siis tahavad kõik jälle rattaga sõita. Mõnikord töötab ta hilisõhtuni. Viktori õde Helgi ütleb, et ta peab rohkem puhkama, aga Viktor ei kuula teda. Tema arvates ei ole töö raske, kui see meeldib.\n\nSel suvel tuleb tema juurde õppima naabripoiss Henri. Viktor näitab talle, kuidas ratast parandada. „Ma ei pea üksi olema ja poiss õpib midagi kasulikku,” ütleb ta. Ka Oskar tahab tulla, aga tema on veel väike.',
        []),
      tag(B.choice('065_p_r4', 'Lugemine 4. Küsimused.', 'Lugege teksti uuesti. Valige õige vastus (A, B või C).', [
        ['Mis tööd tegi Viktor varem?', 'Ta töötas tehases.', 'Ta parandas rattaid.', 'Ta oli talupidaja.'],
        ['Kuidas inimesed vahel Viktorile maksavad?', 'toiduga', 'palju rahaga', 'ei maksa üldse'],
        ['Millal on tal kõige rohkem tööd?', 'kevadel', 'talvel', 'sügisel'],
        ['Mida Helgi Viktorile soovitab?', 'rohkem puhata', 'raha küsida', 'rattaid müüa'],
        ['Miks Viktor Henrit õpetab?', 'Nii ei ole ta üksi.', 'Henri maksab talle.', 'Oskar palus seda.'],
      ], 'full', 'g_read'), { harno: 'R4' }),
      tag(B.cloze('065_p_r5', 'Lugemine 5. Kiri.', 'Lugege Sofia kirja. Valige igasse lünka sobiv sõna (A, B või C).', 'Tere, ema!', [
        'Tere, ema! Mul on suur uudis. Ma sain töö! Septembrist töötan ma Tuul Logistikas {*kontoriabina|kontoriabi|kontoriabil}. Minu ülemus on Liis, ta on väga rahulik ja täpne.',
        '',
        'Ma pean telefonile {*vastama|vastata|vastan} ja kirju kirjutama. Kliente ma ei {*pea|pean|pead} külastama. Arvutiga ma {*oskan|pean|tahan} töötada, aga programmi veel õpin.',
        '',
        'Tööaeg on kella poole {*üheksast|üheksa|üheksani} viieni. Suvel olen ma Kaubahallis, Anna kõrval. Eha ütles: „{*Tule|Tuled|Tulema} esmaspäeval kell kaheksa!” Palk ei ole seal suur, aga mul on nüüd raha üüri {*jaoks|järele|vastu}.',
        '',
        'Lõpuks saan ma ka sulle kingituse osta. Kas sa tuled augustis Tallinna? Palun {*kirjuta|kirjutad|kirjutama}, millal sul aega on. Kallistan, Sofia',
      ], 'g_read'), { harno: 'R5' }),
      B.rubric('065_p_how', 'Mis aitas lugemisel?', 'Märgi pärast lugemisosa ära: mis sind lugemisel kõige rohkem aitas?', ['Ma vaatasin kõigepealt küsimused üle.', 'Ma ei peatunud iga võõra sõna juures.', 'Ma kontrollisin lõpus kõik vastused üle.']),
      PART('065_p_wpart', 'W', { minutes: 30, points: 20, tasks: 2, note: 'Visiitkaardi teksti eest saab 8 ja sõnumi eest 12 punkti. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      tag(B.examWriting('065_p_w1', 'Kirjutamine 1. Visiitkaart.', 'Kirjutage visiitkaardi järgi sõbrale vähemalt 25 sõna: kes, kus, millal, kontakt.', 'teade', {
        situation: 'Visiitkaart: Rain Oja · juuksur · Salong Peegel · Sõpruse puiestee 22, Tallinn · T–L 10–18 · tel 5533 7711.',
        points: ['Kes on Rain Oja ja kus ta töötab?', 'Kus salong asub?', 'Millal see on lahti?', 'Kuidas saab aja kinni panna?'],
        words: [25, 40], opening: 'Tere!', closing: '',
      }), { task: 'W07', harno: 'W1' }),
      B.planning('065_p_draft', 'Mustand.', 'Enne sõnumit kirjutage iga küsimuse juurde paar sõna.', ['Miks sa ei saa homme tööle tulla?', 'Kes teeb sinu töö?', 'Mida peab kolleeg tegema?', 'Millal sa tagasi tuled?'], 2),
      tag(B.examWriting('065_p_w2', 'Kirjutamine 2. Sõnum kolleegile.', 'Kirjutage kolleegile vähemalt 30 sõna: te ei saa homme tööle tulla.', 'teade', {
        situation: 'Te olete homme haige või teil on arst. Kolleeg Kati peab teie töö ära tegema.',
        points: ['Miks te ei tule?', 'Mida kolleeg peab kõigepealt tegema?', 'Mida ta ei tohi unustada?', 'Millal te tagasi tulete?'],
        words: [30, 50], opening: 'Tere, Kati!', closing: '',
      }), { task: 'W02', harno: 'W2a' }),
    ],
    transfer: [
      B.text('065_t_situation', 'Kontroll: kuulamine ja rääkimine', 'See leht on kontrolli viimane osa: kuulamine ja rääkimine. Rääkimisosas on õpetaja teie partner. Eesmärk on igas osas vähemalt 80%.'),
      PART('065_t_lpart', 'L', { minutes: 30, points: 25, tasks: 4, note: 'Kuulamisosa on Harno A2 vormis, lühemana: neli ülesannet, 25 punkti. Iga salvestust kuulete kaks korda. Kontrolli eesmärk on vähemalt 20 punkti (80 %).' }),
      tag(B.examListen('065_t_l1', 'Kuulamine 1. Lühikesed teated.', 'Kuulake seitset lühikest teadet kaks korda. Valige igaühe kohta õige vastus.', 'choice', [
        'Teadustaja: Kaubahalli töötajad, tähelepanu! Täna algab õhtune vahetus kell kaks, mitte kell kolm.',
        'Teadustaja: Hea klient! Meie pood on täna kinni kell kuus, sest töötajatel on koosolek.',
        'Teadustaja: Tööbüroo teatab: töötute koolitus on sel neljapäeval kell kümme, ruumis number viis.',
        'Teadustaja: Lastevanemad! Kooli direktor otsib kevadpeoks abilisi. Kirjutage direktorile hiljemalt reedeks.',
        'Teadustaja: Linnaosa otsib aednikku. Töö on hommikuti, palk on kaksteist eurot tunnis.',
        'Teadustaja: Hambakliinik Naeratus: arst Rebane on puhkusel kuni augusti lõpuni. Palun helistage teisele arstile.',
        'Teadustaja: Kolleegid! Köögis on täna kook, sest Markusel on sünnipäev. Tulge kell kolm!',
      ], [
        ['Mis kell algab täna õhtune vahetus?', 'kell kaks', 'kell kolm', 'kell kuus'],
        ['Miks pood varem kinni läheb?', 'töötajatel on koosolek', 'keegi on haige', 'on püha'],
        ['Kus koolitus on?', 'ruumis number viis', 'ruumis number kümme', 'ruumis number neli'],
        ['Mis kuupäevaks tuleb direktorile kirjutada?', 'reedeks', 'kevadeks', 'peoks'],
        ['Kui suur on aedniku palk tunnis?', '12 eurot', '20 eurot', '2 eurot'],
        ['Kuni millal on arst Rebane ära?', 'augusti lõpuni', 'juuli lõpuni', 'esmaspäevani'],
        ['Miks on köögis kook?', 'Markusel on sünnipäev', 'Liis lahkub', 'kolleeg on uus'],
      ]), { task: 'L10', harno: 'L1' }),
      tag(B.examListen('065_t_l2', 'Kuulamine 2. Raadiosaade.', 'Kuulake saadet kaks korda. Märkige iga lause juurde, kas see on õige või vale.', 'truefalse', [
        'Ülle: Tere, kuulajad! Täna on stuudios Piret Vaher, kes aitab inimesi tööd leida. Piret, kuidas töötu inimene tööotsimist alustab?',
        'Piret: Tere! Kõigepealt kirjutage üles, mida te oskate. Paljud arvavad, et nad ei oska midagi, aga see ei ole õige.',
        'Ülle: Kas eesti keel on tähtis?',
        'Piret: Väga tähtis, aga alguses ei pea see olema täiuslik. Minu kliendil Oksanal oli A1 tase, kui ta alustas pagariäris. Nüüd on ta seal juhataja.',
        'Ülle: Kus töökuulutusi vaadata?',
        'Piret: Internetis, aga rääkige ka sõpradega. Pool tööst leitakse tuttavate kaudu. Nii sai ka minu tütar oma esimese töö.',
        'Ülle: Mida vestlusel ei tohi teha?',
        'Piret: Hilineda! Telefon peab olema hääletu. Ja ärge öelge, et vana ülemus oli halb.',
        'Ülle: Aitäh, Piret!',
      ], [
        ['Piret aitab inimestel tööd leida.', true],
        ['Piret ütleb, et eesti keel peab kohe väga hea olema.', false],
        ['Oksana on nüüd pagariäris juhataja.', true],
        ['Pireti arvates tuleb otsida ainult internetist.', false],
        ['Pireti tütar leidis esimese töö tuttavate kaudu.', true],
        ['Vestlusel võib rääkida vana ülemuse halbadest külgedest.', false],
      ]), { harno: 'L2' }),
      tag(B.listening('065_t_l3', 'Kuulamine 3. Juhised uuele töötajale.', 'Kuulake kaks korda, mida Rein laos ütleb. Kirjutage lünka üks või kaks sõna.', [
        'Rein: Tere tulemast lattu! Mina olen Rein ja mina vastutan siin kauba eest.',
        'Rein: Tööpäev algab kell seitse. Kõigepealt pane kollane vest selga. Vest on ukse taga.',
        'Rein: Siis kontrolli autosid. Autod tulevad kuni kella kümneni. Iga auto kohta täida üks vorm.',
        'Rein: Rasked kastid pane alla, kerged kastid üles. Ära tõsta üksi üle kahekümne kilo!',
        'Rein: Lõuna on kell üksteist, köök on teisel korrusel.',
        'Rein: Kui sul on küsimus, helista Markusele. Tema number on telefoni kõrval seina peal.',
      ], ['Rein vastutab [kauba] eest.', 'Vest on ukse [taga].', 'Iga auto kohta täidetakse üks [vorm].', 'Kerged kastid pannakse [üles].', 'Lõuna on kell [üksteist|11].', 'Küsimusega helista [Markusele].']), { task: 'L03', harno: 'L3' }),
      tag(B.examListen('065_t_l4', 'Kuulamine 4. Sõbrad räägivad.', 'Sofia ja Anna räägivad oma tuttavate tööst. Kuulake kaks korda ja ühendage inimene ja tema töö.', 'match', [
        'Anna: Tere, Sofia! Kuidas sul läheb? Kas sa rääkisid Kaubahalli inimestega?',
        'Sofia: Jah, täna oli esimene päev. Mirjam näitas mulle kassat. Ta on nii kannatlik!',
        'Anna: Mirjam on juba viis aastat kassas. Ja Eha?',
        'Sofia: Eha koostas meile uue graafiku. Ta ütles, et sügisel otsib uut inimest minu asemele.',
        'Anna: Jaan rääkis, et ta otsib ka uut kokka. Ta ei jõua kõike ise teha.',
        'Sofia: Ma tean. Grete küsis seda tööd, aga tema ei oska süüa teha. Ta on hea ettekandja.',
        'Anna: Kuidas Malle on?',
        'Sofia: Malle tahtis raamatukogust ära tulla, aga ei suutnud. Nüüd töötab ta seal kolm päeva nädalas.',
        'Anna: Ja Tom?',
        'Sofia: Tom sai uue õpilase. See on Dmitri poeg, kes läheb Inglismaale õppima.',
        'Anna: Väga tore. Ja Dmitri ise?',
        'Sofia: Dmitri töötab endiselt sadamas. Eile ostis ta auto ja hakkab õhtuti taksot sõitma.',
      ], [
        ['Mirjam', 'töötab kassas.'], ['Eha', 'tegi uue graafiku.'], ['Jaan', 'otsib uut kokka.'],
        ['Malle', 'töötab kolm päeva nädalas.'], ['Tom', 'õpetab Dmitri poega.'], ['Dmitri', 'hakkab õhtuti taksot sõitma.'],
      ]), { harno: 'L4' }),
      PART('065_t_spart', 'S', { minutes: 15, points: 20, tasks: 3, note: 'Rääkimise eest saab 20 punkti (neli kriteeriumi, igaüks 0–5). Õpetaja on partner. Kontrolli eesmärk on vähemalt 16 punkti (80 %).' }),
      teach(tag(B.speaking('065_t_s0', 'Rääkimine 0. Sissejuhatus.', 'Tutvustage ennast. Öelge ka, mis tööd te teete või tahate teha.', ['Mis teie nimi on ja kust te pärit olete?', 'Kus te elate?', 'Mis tööd te teete või tahate teha?', 'Kas teile meeldib teie töö või õpingud?'], [45, 60]), { task: 'S01', harno: 'S0' }),
        'Õpetaja: sissejuhatus nagu Harno A2 eksamil, umbes üks minut.'),
      teach(tag(B.speaking('065_t_s1', 'Rääkimine 1. Pilt ja küsimused.', 'Kirjeldage pilti umbes üks minut. Siis vastake õpetaja küsimustele töö ja kohustuste kohta.', ['Kes on pildil ja kus nad on?', 'Mida Anna ja Markus võrdlevad?', 'Mis asjad on laual?', 'Mida sina pead tööl või koolis tegema?', 'Mida sa hästi oskad?', 'Milline töö on sulle kõige huvitavam ja miks?'], [60, 120], ['Pildil on …', 'Anna ja Markus võrdlevad …', 'Mina pean …']), { task: 'S06', harno: 'S1' }),
        'Õpetaja: nagu Harno A2 rääkimise 1. osas: õpilane kirjeldab pilti umbes minuti, õpetaja ei sega. Siis teemakaardi küsimused, kokku 6–7 minutit.'),
      teach(tag(B.rolecards('065_t_s2', 'Rääkimine 2. Töövestlus.', 'Üks küsib kaardi järgi, teine vastab. Siis vahetage rollid. Rääkige 8–10 repliiki.', 'Oled tööandja kohvikus. Küsi: Kellena te varem töötasite? Mida te oskate? Kas saate õhtuti ja laupäeval töötada? Millal saate alustada?', 'Otsid tööd. Sa töötasid kolm aastat poes müüjana, oskad kliente teenindada ja natuke süüa teha. Saad õhtul töötada, aga mitte pühapäeval. Alustada saad kuu pärast. Küsi palga kohta.', ['Kellena te …?', 'Kas te saate …?', 'Millal te …?'], ['Ma töötasin …-na.', 'Ma oskan …', 'Mis on palk?']), { task: 'S05', harno: 'S2' }),
        'Õpetaja: nagu Harno A2 rääkimise 2. osas: üks küsib, teine vastab, siis vahetage. Kokku 5–6 minutit. Hinda sisu, sõnavara, grammatikat ja sujuvust.'),
      B.rubric('065_t_rubric', 'Hindamise tingimused.', 'Õpetaja hindab: iga rida 0–2 punkti. Eesmärk on igas osas vähemalt 80%.', ['Visiitkaardi tekstis on kõik neli punkti.', 'Sõnumis on vastus neljale küsimusele (vähemalt 30 sõna).', 'Pean, oskan, ametid ja juhised on õiges vormis.', 'Pildi kirjeldus on umbes minut, küsimustele on vastus.', 'Töövestluses küsitakse ja vastatakse selgelt.']),
      B.selfcheck('065_t_self', ['Ma saan aru töökuulutusest ja juhistest.', 'Ma kirjutan teksti visiitkaardi järgi ja sõnumi kolleegile.', 'Ma räägin oma tööst ja oskustest.', 'Ma kirjeldan pilti ja vastan küsimustele.'], 'Moodul 13 on läbitud'),
    ],
  },};

// ---------------------------------------------------------------- the v6 lessons
const P061 = {
  goal: 'õppija loeb töömessi lehelt, kes keda otsib, ütleb töötan müüjana, töötan poes, vastutan kassa eest ning räägib messil tööandjale oma tööst ja küsib kaks küsimust.',
  core: 'Mäletad? suuliselt, ilma vaatamata: kuidas sa siia said ja kus maha tulid (tund 56), mis kell sinu buss või rong väljub (tund 57), kuhu sa viimati sõitsid (tund 59) (3) → KÜLM ÜLESANNE „Proovi kohe: räägi oma tööst” ilma abita, õpetaja paneb kirja 3 märget (3) → sõnad (4) → messi leht: ennusta ja loe (9) → Märka (4) → lüngad (5) → hääldusnurk: palga / palka (4) → eksaminurk R3: sildid töökohas (6) → paaris: kes kus töötab? (4) → messil tööandja laua juures (10) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'Proovi kohe → messi leht → Märka → lüngad → messil tööandja laua juures → väljumine; sildid ja hääldusnurk koju (Harjuta).',
  alt: 'väljamõeldud messi asemel päris amet: õppija valib ameti, mida ta Eestis päriselt teeb või tahab teha, ja kaaslane küsib sama kaardiga; kes ei tööta, räägib oma koolist (Ma õpin …-s, ma vastutan … eest).',
  extra: 'õppija nimetab oma pere või sõprade ametid — neli lauset mustriga: Minu … töötab …-na …-s. Ta vastutab … eest.',
  errors: ['„töötan müüja” → töötan müüjana (vene „работаю продавцом” — eesti -na)', '„töötan poesse” → töötan poes (kus?)', '„vastutan kassa” → vastutan kassa eest', '„Mis on palk?” → Kui suur on palk?'],
};
const P062 = {
  goal: 'õppija loeb kolm töökuulutust (eksaminurk R2), leiab, mida töötaja peab tegema ja oskama, ütleb ja kirjutab pean töötama, ei pea töötama, oskan töötada ning kirjutab ühe kuulutuse tööandjale lühikese kandideerimiskirja.',
  core: 'Mäletad? suuliselt: kellena ja kus sa töötad (tund 61), mis pileti sa kassas ostad (tund 58), mida sa eelmisel nädalavahetusel tegid (3) → sõnad (4) → eksaminurk R2: kolm kuulutust, ennusta ja loe (10) → proovi: mida sa pead tegema? (3) → Märka (4) → lüngad (5) → hääldusnurk: räägi kaasa (4) → paaris: mida sa oskad? (5) → kiri tööandjale (10) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (3).',
  short: 'kuulutused → Märka → lüngad → kiri tööandjale → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'tunni kuulutuste asemel päris kuulutus: paar avab CV Keskuse (https://www.cv.ee) või Töötukassa (https://www.tootukassa.ee) lehe, valib ühe lühikese eestikeelse kuulutuse ja kirjutab kirja selle tööandjale (kiri jääb vihikusse, seda ei saadeta).',
  extra: 'õppija kirjutab ühe oma kuulutuse („Otsime …”) kolme lausega: mida töötaja peab tegema, mida ta peab oskama, mida ta ei pea tegema; kaaslane ütleb, kas see töö sobib talle.',
  errors: ['„pean töötada” → pean töötama (pidama + ma-vorm)', '„oskan töötama” → oskan töötada (oskama + da-vorm)', '„ei pean” → ei pea', '„Mis ma pean tegema?” → Mida ma pean tegema?'],
};
const P063 = {
  goal: 'õppija saab aru kahe kolleegi vestlusest töögraafiku üle (eksaminurk L2), ütleb kella kaheksast viieni, esmaspäevast reedeni, hommikune / õhtune vahetus ning lepib kolleegiga varjatud info järgi kokku, kes millal töötab.',
  core: 'Mäletad? suuliselt: mida sa pead tööl või koolis iga päev tegema (tund 62), mis kell rong Tartusse väljub (tund 57), kellena töötab keegi sinu peres (tund 61) (3) → sõnad (4) → vestlus töögraafikust 2×, eksaminurk L2 (9) → Märka (4) → proovi: millal sa töötad? (3) → lüngad (5) → hääldusnurk: töö / too (4) → paaris: minu nädal (5) → vahetus on vaja vahetada, VARJATUD INFOGA (12) → väljumine: 30 s (2) → kodutöö ja enesekontroll (3).',
  short: 'vestlus → Märka → lüngad → vahetuste vahetamine → väljumine; paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'kaartide asemel päris graafik: kumbki õppija kirjutab paberile oma päris nädala (töö, kool, trenn) ja paar otsib aja, millal nad saavad koos eesti keelt harjutada (Kas sa neljapäeval kella viiest kuueni oled vaba?).',
  extra: 'õppija loeb pildilt poe lahtiolekuajad ja ütleb iga päeva kohta ühe lause: Esmaspäevast reedeni on pood lahti kella …-st …-ni.',
  errors: ['„kell kaheksa kuni viis” → kella kaheksast viieni', '„kella kaheksa” → kella kaheksast (mis kellast?)', '„viisini” → viieni', '„esmaspäevast reedeni kuni” → ilma kuni'],
};
const P064 = {
  goal: 'õppija saab aru juhataja häälsõnumist uuele töötajale (eksaminurk L3), annab juhiseid sina- ja teie-vormis ja eitavalt (too, mine, ära hiline; tooge, minge, ärge unustage), kirjutab etteütluse ja kirjutab loo oma esimesest töö- või koolipäevast, millele kaaslane vastab küsimusega.',
  core: 'Mäletad? suuliselt: mis kellast mis kellani sa homme töötad või õpid (tund 63), mida sa hästi oskad (tund 62), kuidas sa eile koju said (tund 56) (3) → sõnad (4) → häälsõnum 2×, eksaminurk L3 (8) → Märka (4) → proovi: juhis kolleegile (3) → lüngad (5) → hääldusnurk: juhis või küsimus? (3) → etteütlus (5) → paaris: juhised uuele kolleegile (4) → minu esimene tööpäev (9) → loe kaaslase lugu ja küsi (4) → väljumine: üks lause uuesti (2) → kodutöö ja enesekontroll (2).',
  short: 'häälsõnum → Märka → lüngad → minu esimene tööpäev → loe kaaslase lugu → väljumine; etteütlus, paaristöö ja hääldusnurk koju (Harjuta).',
  alt: 'töö asemel kool või trenn: õppija kirjutab oma esimesest päevast keelekoolis, uues koolis või trennis; juhised on õpetaja või treeneri omad (Võtke vihik! Ärge hilinege!).',
  extra: 'õppija kirjutab oma töökoha või kodu jaoks sildi viie juhisega (Pese käed! Ära unusta võtit!) ja kaaslane ütleb, kus see silt võiks olla.',
  errors: ['„tooge mulle!” sõbrale → too (sina) — tooge on teie', '„ära hilinege” → ära hiline / ärge hilinege', '„mine kööki” ✓, aga „minna kööki!” → mine', '„Mis ma pean tegema?” → Mida ma pean tegema?'],
};
const P065 = {
  goal: 'kontroll 13: neli oskust 10 punkti, toorpunktid, Harno skaala ja lävendid; võrdlus kontrolliga 12; rääkimise 1. osa on tunni 61 külma ülesande paralleel.',
  core: 'kuidas punkte loetakse (2) → lugemine 1–2 (14) → kuulamine 1–2 (10) → kirjutamine (9) → rääkimine üks-ühele (5) → tulemus ja võrdlus (5).',
  short: 'kui aega on 35 minutit: lugemine, kuulamine ja kirjutamine tunnis, rääkimine järgmise tunni alguses (5 min).',
  alt: 'rühmas: rääkimise 2. osa paaris (üks küsib kaardi järgi, teine vastab; siis vahetus), õpetaja hindab kahte õppijat korraga sama juhendi järgi.',
  extra: 'õppija võrdleb oma tunni 61 külma ülesande märkmeid ja kontrolli rääkimist ning kirjutab kaks lauset: mida ta nüüd oskab ja mida Harjutas kordab.',
  errors: ['lugemisel valitakse kuulutus ühe sõna järgi, mitte mõtte järgi (juhiluba ↔ autojuht)', 'kirjutamisel puudub tööaeg (kella …-st …-ni)', 'rääkimisel „töötan müüja” → müüjana, „pean töötada” → töötama'],
};

export const LESSONS = withShapes({
  // ---------------------------------------------------------------- 061 reading → speaking: jobs and workplaces (interview)
  'a2-061': retire(OLD['a2-061'], {
    title: 'Kellena sa töötad?',
    canDo: 'Ma loen, kes keda tööle otsib, ütlen, kellena ja kus ma töötan ja mille eest vastutan, ning räägin tööandjale oma tööst.',
    teacherPage: P061,
    discover: [
      half(teach(tag(B.speaking('061_d_cold', 'Proovi kohe: räägi oma tööst.', 'Uus tuttav küsib sinu töö kohta. Vasta ilma abita.', [
        'Kellena sa töötad või kus sa õpid?',
        'Kus sinu töökoht või kool on? Mis kell päev algab?',
        'Mille eest sa vastutad? Mis sulle meeldib?',
      ], [45, 60]), { task: 'S01', level: 3 }),
      `${planNote(P061)}\n\nMOODULI KÜLM ÜLESANNE (2–3 min, enne sõnu ja reeglit): õpetaja on uus tuttav, õpilane räägib ilma abita oma tööst või koolist. Õpetaja küsib ainult „Ja siis?” ega aita ega paranda. Pane kirja kolm märget: kas õpilane ütleb ameti -na vormis (töötan müüjana, mitte „töötan müüja”), kas ta ütleb koha kus-vormis (töötan poes, haiglas, mitte „poesse”), kas ta ütleb ühe lause vastutusest (vastutan … eest). Kontrolli 13 rääkimise 1. osa on selle paralleel (uus tuttav küsib; samad kriteeriumid) — võrdle.`)),
      half(tag(v6(B.vocab('061_d_vocab', 'Tunni sõnad.', ['amet — профессия', 'töökoht — место работы', 'tööandja — работодатель', 'kolleeg — коллега', 'klient — клиент', 'õde — медсестра', 'kokk — повар', 'ettekandja — официант(ка)', 'ehitaja — строитель', 'vastutama — отвечать (за что-то)', 'teenindama — обслуживать', 'vahetus — смена']),
        { review: ['peatus', 'pilet', 'hilinema'] }), { topic: ['amet', 'ametit', 'töökoht', 'töökoha', 'tööandja', 'tööandjad', 'tööandjale', 'kolleeg', 'kolleegid', 'klient', 'kliente', 'õde', 'õdesid', 'õena', 'kokk', 'kokka', 'kokana', 'ettekandja', 'ettekandjat', 'ettekandjana', 'ehitaja', 'ehitajaid', 'vastutama', 'vastutab', 'vastutan', 'vastutasid', 'teenindama', 'teenindab', 'vahetus', 'vahetustega', 'müüja', 'müüjat', 'müüjana', 'bussijuht', 'bussijuhte', 'bussijuhina', 'haigla', 'haiglas', 'kohvik', 'kohvikus', 'kassa', 'kassa', 'mess', 'messil', 'töömess', 'kultuurimajas', 'suvetööd', 'ehitusfirma', 'bussifirma', 'haigete', 'kirjeldus', 'riidekapp', 'riidekappi', 'valvur', 'valvuri', 'vest', 'vestiga', 'ladu', 'lattu'] })),
      teach(tag(B.reading('061_d_fair', 'Töömess: kes keda otsib?', 'Enne ennusta pealkirja järgi. Siis loe ja vasta paari sõnaga.', 'Laupäeval on töömess',
        'Laupäeval on kultuurimajas töömess. Uksed on lahti kella kümnest kolmeni ja pilet ei maksa midagi. Kultuurimaja on bussipeatuse kõrval.\n\nHaigla otsib õdesid ja koristajaid. Õde töötab haiglas vahetustega ja vastutab haigete eest. Kohvik Mesi otsib kokka ja ettekandjat. Ettekandja teenindab kliente ja vastutab kassa eest.\n\nPood Kodu otsib müüjat. Müüja töötab poes esmaspäevast reedeni, kella üheksast viieni. Bussifirma otsib bussijuhte. Bussijuht peab olema täpne: kui buss hilineb, ootavad inimesed peatuses kaua.\n\nKoolid otsivad õpetajaid ja kokkasid. Ehitusfirma otsib ehitajaid. Ehitaja töötab õues, ka talvel.\n\nKas sa oled õpilane ja otsid suvetööd? Tule ka! Paljudes töökohtades piisab lihtsast eesti keelest. Ütle laua juures, kellena sa varem töötasid ja mille eest sa vastutasid. Võta kaasa telefon ja lühike kirjeldus oma tööst. Kohvik on maja teisel korrusel.',
        [['Mis kell mess algab?', 'kell kümme|kell 10|kümnest|10|kella kümnest'], ['Kui palju maksab pilet?', 'ei maksa midagi|tasuta|mitte midagi|midagi'], ['Kelle eest vastutab õde?', 'haigete eest|haigete'], ['Kellena saab töötada kohvikus?', 'kokana või ettekandjana|kokana|ettekandjana|kokk|ettekandja'], ['Mille eest vastutab ettekandja?', 'kassa eest|kassa'], ['Millal töötab müüja?', 'esmaspäevast reedeni|E–R|kella üheksast viieni|esmaspäevast reedeni kella üheksast viieni'], ['Miks peab bussijuht olema täpne?', 'inimesed ootavad peatuses|kui buss hilineb, ootavad inimesed|inimesed ootavad|inimesed ootavad peatuses kaua'], ['Mis ajal töötab ehitaja õues?', 'ka talvel|talvel'], ['Mida tuleb laua juures öelda?', 'kellena sa varem töötasid|kellena ma töötasin|mille eest sa vastutasid|kellena ja mille eest']], 'g_read'), { task: 'R13', harno: 'R4', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 lugemise 4. osas, 9 min, ilma abita: messi leht ≈ 140 sõna nagu eksamil, üheksa küsimust (eksamil on samad küsimused valikvastustega A, B, C). Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirja järgi kolm ametit, mis tekstis võiksid olla; siis loeb esimest korda kiiresti (kes keda otsib?) ja teist korda küsimuste järgi. Siis joonib õpilane alla kõik „…-na” ja „vastutab … eest” — Märka-kastis teeb ta nendest reegli. Vanad sõnad: peatus (tund 56), pilet (tund 58), hilinema (tund 57).'),
      B.notice('061_d_notice', 'Märka: töötan müüjana', [
        'Kes ta on? Ta on müüja. · Kellena ta töötab? Ta töötab **müüjana**.',
        '-na: kokk → **kokana**, õde → **õena**, bussijuht → **bussijuhina**',
        'Kus? Ta töötab **poes**, **haiglas**, **kohvikus**. (mitte: poesse)',
        'Mille eest? Ta **vastutab** kassa **eest**.',
        'Vene keeles „работать продавцом” — eesti keeles töötada müüjana (-na).',
      ]),
    ],
    practice: [
      half(tag(B.gaps('061_p_gaps', 'Kellena ja kus?', 'Mis on olukord? Kirjuta lünka amet või koht.', [
        'Müüd riideid. Töötad [müüjana]. (müüja)',
        'Sõber töötab köögis [kokana]. (kokk)',
        'Ema töötab haiglas [õena]. (õde)',
        'Juhid bussi. Töötad [bussijuhina]. (bussijuht)',
        'Müüd leiba. Sa töötad [poes]. (pood)',
        'Olen õde. Ma töötan [haiglas]. (haigla)',
        'Toon kohvi. Ma töötan [kohvikus]. (kohvik)',
        'Võtad raha. Sa [vastutad] kassa eest. (vastutama)',
        'Olen õpetaja. Vastutan laste [eest]. (mille?)',
        'Sinu kord: Ma töötan [müüjana|kokana|õpetajana|õena|bussijuhina|ehitajana|ettekandjana]. (amet)',
      ], '', 'half'), { task: 'G08' })),
      half(teach(tag(v6(B.choice('061_p_pron', 'Hääldusnurk: lühike või pikk?', 'Kuula kahte sõna. Mis sõna kõlas? Vali ja ütle järele.', [
        ['Sõna 1', 'palka', 'palga'],
        ['Sõna 2', 'saada', 'sada'],
        ['Sõna 3', 'linna', 'lina'],
        ['Sõna 4', 'tulle', 'tule'],
      ], 'half', 'g_notice'), { pronunciation: 'välted' }), { task: 'G13' }),
      'Hääldusnurk, 4 min, neli minimaalpaari. Ütle igast reast võtmes oleva sõna (palka, saada, linna, tulle); õpilane valib. Selgita: kui suurt palka? — pikk lk (III välde); palga — lühem (II välde); saada (послать) — pikk aa, sada (сто) — lühike a; linna — pikk nn, lina (простыня) — lühike n; tulle (в огонь) — pikk ll, tule! — lühike l. Siis varjutamine: loe „Kui suur on palk? Ma tahan head palka.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.adsmatch('061_p_signs2', 'Sildid töökohas.', 'Loe töökoha silte. Kirjuta olukorra juurde sobiv täht.', [
        ['Kohviku köögis', 'Enne tööd pese käed ja pane müts pähe. Telefon jääb töö ajaks riidekappi.'],
        ['Lao uksel', 'Ainult töötajatele. Lattu tohib minna ainult kollase vestiga.'],
        ['Kontori uksel', 'Kontor on lahti esmaspäevast reedeni kella üheksast viieni. Lõuna kella kaheteistkümnest üheni.'],
        ['Riidekapi juures', 'Võtme saad valvurilt. Raha ja dokumente ära jäta kappi.'],
        ['Haigla koridoris', 'Palun ole vaikselt. Külastusaeg on iga päev kella neljast seitsmeni.'],
        ['Poe kassas', 'Kassa suleb kell 21. Viimane klient pärast kella üheksat ei saa enam maksta.'],
      ], [
        ['Sa tuled kontorisse kell pool üks ja uks on kinni.', 'C'],
        ['Sa tahad oma rahakoti tööl kappi panna.', 'D'],
        ['Sa oled köögis ja sinu telefon heliseb taskus.', 'A'],
        ['Sa tahad lattu minna, aga vesti sul ei ole.', 'B'],
        ['Sa tahad tuua sõbrale haiglasse lilli kell kümme hommikul.', 'E'],
        ['Sa tuled poodi kell veerand kümme õhtul.', 'F'],
      ]), { task: 'R07', level: 3 }),
      'Lugemine nagu Harno A2 lugemise 3. osas (sildid ja teated, igale olukorrale üks tekst), 6 min, ilma abita. Õpilane loeb olukorra ja otsib sildist mõtte, mitte ühe sõna (kell pool üks → „Lõuna kella kaheteistkümnest üheni”; kell kümme hommikul → külastusaeg algab alles kell neli). Võti: C, D, A, B, E, F. Siis ütleb õpilane ühe lause oma töökoha või kooli sildist: Meie uksel on kirjas …'),
      teach(tag(B.speaking('061_p_pair', 'Paaris: kes kus töötab?', 'Küsi kaaslaselt tema pere töö kohta. Vasta täislausega.', [
        'Kellena töötab sinu ema, isa või sõber? Kus?',
        'Mille eest ta vastutab? Mis kell tema tööpäev algab?',
        'Sinu kord: ütle üks lause oma tööst või koolist.',
      ], [45, 75]), { task: 'S09', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min (üks-ühele: õpetaja küsib, siis vastab). Paranda ainult kahte vormi: -na (töötab müüjana) ja kus-vorm (töötab poes). Teisel korral räägitakse kiiremini. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('061_t_fair', 'Töömessil: räägi oma tööst.', 'A on tööandja, B otsib tööd. Siis vahetage.',
        'Sina oled tööandja: kohvik, pood või haigla. Küsi: Kellena te töötasite? Mille eest vastutasite? Mis tööd otsite? Vasta B kahele küsimusele.',
        'Sina otsid tööd. Räägi 6–8 lausega: kes sa oled, kellena ja kus sa töötad või töötasid, mille eest sa vastutad. Küsi lõpus kaks küsimust: tööaeg ja palk.',
        [], []), {
        taskType: 'interview',
        support: ['Ma töötan …-na …-s.', 'Ma vastutan … eest.', 'Kui suur on palk? Mis kell tööpäev algab?'],
        stretch: 'Ütle ka, mis tööd sa tahad tulevikus teha ja miks.',
      }), { task: 'S02', main: true, level: 4 }),
      'Põhiülesanne, 10 min: messi laud (pildil messi plaan — tööandja valib sealt oma laua). A on tööandja ja küsib täislausega, B räägib 6–8 lausega ja küsib lõpus kaks küsimust; siis vahetage rollid ja tööandja laud. Üks-ühele: õpetaja on tööandja ja küsib lisaküsimuse („Mille eest te vastutasite?”). Paranda ainult -na ja vastutan … eest. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: tulevikutöö ja põhjus.'),
      half(homeTask(teach(tag(B.speaking('061_t_home', 'Kodus: minu amet.', 'Salvesta 45 s: sinu töö või unistuste töö. Harjuta → moodul 13.', [
        'Kellena ja kus sa töötad? Mis kell päev algab? Mille eest sa vastutad?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija räägib oma päris tööst või tööst, mida ta tahab teha (amet, töökoht, tööaeg, vastutus). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse. Harjuta → moodul 13: töötan müüjana / kokana / õena, töötan poes / haiglas / kohvikus, vastutan … eest (10 min).'))),
      half(exitCheck(tag(B.speaking('061_t_exit', 'Väljumine: minu töö.', 'Ütle 30 sekundiga: kellena, kus ja mille eest?', [
        'Kellena sa töötad või tahad töötada? Kus? Mille eest sa vastutad?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      teach(selfcheck('061_t_self', ['Leian tekstist, kes keda tööle otsib.', 'Ütlen: töötan müüjana, töötan poes, vastutan … eest.', 'Räägin tööandjale oma tööst ja küsin kaks küsimust.'], 'Tund 61 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja („tööandja”) ütleb, kas ta sai kõigest aru. Õpilane kirjutab ühe lause (Ma töötan …-na …-s.) tõendiks.'),
    ],
  }),

  // ---------------------------------------------------------------- 062 reading → writing: job ads (message to an employer)
  'a2-062': retire(OLD['a2-062'], {
    title: 'Pean tegema, oskan teha',
    canDo: 'Ma loen töökuulutusi, leian, mida töötaja peab tegema ja oskama, ning kirjutan tööandjale lühikese kirja.',
    teacherPage: P062,
    discover: [
      teach(tag(v6(B.vocab('062_d_vocab', 'Tunni sõnad.', ['kuulutus — объявление', 'otsima — искать', 'pidama (pean) — быть должным', 'oskama — уметь', 'juhtima — водить, управлять', 'juhiluba — водительские права', 'kogemus — опыт', 'vajalik — необходимый', 'nädalavahetus — выходные', 'kandideerima — подавать заявку (на работу)']),
        { review: ['buss', 'jope', 'tasuta'] }), { topic: ['kuulutus', 'kuulutust', 'kuulutused', 'kuulutuse', 'otsima', 'otsib', 'otsime', 'pidama', 'pean', 'pead', 'peab', 'oskama', 'oskan', 'oskad', 'oskab', 'juhtima', 'juhtida', 'juhiluba', 'kogemus', 'kogemust', 'vajalik', 'nädalavahetus', 'nädalavahetusel', 'kandideerima', 'kandideerin', 'koristaja', 'koristajat', 'linnaosades', 'tööriided', 'osaline', 'tööaeg', 'CV', 'e-postiga', 'pluss', 'salateid', 'suppi', 'firmasse', 'firmalt', 'meediapäevik', 'meediapäevikusse'] }), planNote(P062)),
      teach(tag(B.adsmatch('062_d_ads', 'Kolm töökuulutust.', 'Loe kuulutusi. Kellele mis töö sobib? Kirjuta täht.', [
        ['A. Kohvik Mesi otsib kokka', 'Pead oskama teha suppi ja salateid. Pead töötama ka laupäeval, aga pühapäeval ei pea. Eesti keelt pead oskama hästi, sest räägid klientidega. Tööaeg on kella kaheksast neljani. Lõunasöök on töötajatele tasuta. Kohvik on kesklinnas, Pikk tänav kaheksa. Palk on 1400 eurot kuus.'],
        ['B. Puhas Kodu otsib koristajat', 'Pead oskama üksi töötada ja autot juhtida, sest töö on linna eri osades. Tööriided ja jope saad firmalt. Nädalavahetusel ei pea töötama. Eesti keelt ei pea väga hästi oskama. Tööpäev on neli või kuus tundi. Tööd saad alustada kohe. Palk on 11 eurot tunnis.'],
        ['C. Raamatupood otsib müüjat', 'Sobib õpilasele! Pead töötama kolm õhtut nädalas, kella viiest üheksani. Pead oskama arvutiga töötada ja kliente aidata. Kogemus ei ole vajalik, me õpetame. Pood on bussipeatuse kõrval ja on lahti iga päev kella kümnest üheksani. Palk on 9 eurot tunnis. Saada oma CV e-postiga.'],
      ], [
        ['Kristi õpib päeval ülikoolis ja tahab õhtul töötada.', 'C'],
        ['Toomasel on juhiluba ja ta ei taha nädalavahetusel töötada.', 'B'],
        ['Eva teeb väga hästi süüa ja räägib hästi eesti keelt.', 'A'],
        ['Priit ei ole kunagi poes töötanud, aga ta oskab arvutiga töötada.', 'C'],
        ['Olga tahab kohe tööd alustada ja ta oskab üksi töötada.', 'B'],
        ['Marko tahab tööd, kus saab tasuta lõunat süüa.', 'A'],
        ['Tiina tahab töötada ainult esmaspäevast reedeni ja tal on auto.', 'B'],
        ['Rein tahab tööd kesklinnas, ka laupäeval.', 'A'],
        ['Laura tahab tööd, kus ta saab õhtul pärast kooli kliente aidata.', 'C'],
      ]), { task: 'R02', level: 3 }),
      'Tunni sisend nagu Harno A2 lugemise 2. osas: kolm kuulutust (igaüks ≈ 55 sõna), üheksa inimest. 10 min, ilma abita. Lugemisstrateegia (ennusta ja kontrolli): enne lugemist ütleb õpilane pealkirjade järgi, mida kokk, koristaja ja müüja peavad tegema; siis loeb ja kontrollib. Vastus tuleb mõttest, mitte ühest sõnast (Toomas: juhiluba + vaba nädalavahetus → B). Võti: C, B, A, C, B, A, B, A, C. Siis joonib õpilane alla kõik „pead …-ma” ja „oskama …-da” — Märka-kastis teeb ta nendest reegli. Vanad sõnad: buss (tund 56), jope (tund 54), tasuta (tund 49).'),
      half(teach(tag(v6(B.writing('062_d_try', 'Proovi: mida sa pead tegema?', 'Kirjuta kaks lauset: mida sa homme pead ja mida oskad?', [2, 2]), { lines: 2 }), { task: 'W10', level: 3 }),
      'Lugemistund, 1. katse enne Märka-kasti (3 min): õpilane kirjutab kaks lauset ilma reeglita. Õpetaja ei paranda, vaid kirjutab tahvlile kaks nähtud vormi (nt „pean töötada”, „oskan töötama”); pärast lünkade ülesannet parandab õpilane need ise (pean töötama, oskan töötada).')),
      B.notice('062_d_notice', 'Märka: pean töötama, oskan töötada', [
        'Kohustus: ma **pean** · sa **pead** · ta **peab** + ma-vorm: pean **töötama**',
        'Eitus: pühapäeval **ei pea** töötama. (mitte: ei pean)',
        'Oskus: ma **oskan** · ta **oskab** + da-vorm: oskan **töötada**, oskab autot **juhtida**',
        'Vene keeles „я должен работать” — eesti keeles ma pean töötama, aga „я умею работать” — ma oskan töötada.',
      ], 'half'),
    ],
    practice: [
      half(tag(B.gaps('062_p_gaps', 'Pean või oskan?', 'Loe olukorda. Kirjuta tegusõna õiges vormis.', [
        'Kohvik on laupäeval lahti. Kokk [peab] laupäeval töötama. (pidama)',
        'Sinu töö algab kell kaheksa. Sa [pead] olema täpne. (pidama)',
        'Ma töötan poes. Ma [pean] kliente aitama. (pidama)',
        'Pühapäeval on pood kinni. Ma [ei pea] töötama. (pidama, eitus)',
        'Sa oled kontoris. Sa pead terve päeva arvutiga [töötama]. (töö…)',
        'Sinu ema on kokk. Ta [oskab] väga hästi suppi teha. (oskama)',
        'Sa tunned programmi hästi. Sa oskad arvutiga [töötada]. (töö…)',
        'Toomasel on juhiluba. Ta oskab autot [juhtida]. (juhtima)',
        'Ma õpin eesti keelt. Ma [oskan] juba natuke rääkida. (oskama)',
        'Sinu kord: Tööl või koolis ma [pean|ei pea|oskan] … (sinu päev)',
      ], '', 'half'), { task: 'G02' })),
      half(teach(tag(v6(B.speaking('062_p_pron', 'Hääldusnurk: räägi kaasa.', 'Ütle laused õpetajaga samal ajal, kaks korda.', [
        'Ma pean homme kell kaheksa tööl olema.',
        'Ma oskan arvutiga hästi töötada.',
        'Pühapäeval ma ei pea töötama.',
        'Sinu kord: ütle sama mustriga, mida sa homme pead tegema.',
      ], [30, 45], '', 'g_notice'), { pronunciation: 'varjutamine' }), { task: 'G04', fluency: true }),
      'Hääldusnurk, 4 min, varjutamine: loe iga lause rahulikult, õpilane räägib kohe kaasa (mitte pärast), kaks korda. Rõhk on sõna esimesel silbil (PEAN, OSkan, TÖÖtama); ea sõnas pean on üks silp (mitte „pe-an”); töötama — pikk öö, mitte „tjo”. Lõpus „Sinu kord”: õpilane ütleb sama mustriga lause oma homsest päevast.')),
      teach(tag(B.speaking('062_p_pair', 'Paaris: mida sa oskad?', 'Vaata oskuste kaarti. Küsi kaaslaselt, mida ta oskab.', [
        'Mida sa hästi oskad? Mida sa tahad veel õppida?',
        'Mida sa pead iga päev tegema? Mida sa ei pea tegema?',
        'Sinu kord: ütle, mis töö sulle sobib ja miks.',
      ], [45, 75]), { task: 'S06', level: 3 }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja küsib, siis vastab). Pildil on oskuste kaart (arvuti, auto, köök, keeled, lapsed, raha): küsija näitab pildile ja küsib (Kas sa oskad autot juhtida?), vastaja vastab täislausega. Paranda ainult kahte vormi: pean + ma-vorm ja oskan + da-vorm. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('062_t_mail', 'Eksaminurk: kiri tööandjale.', 'Vali üks kuulutus. Kirjuta tööandjale 40–60 sõna.', 'kiri', {
        situation: 'Sa tahad tööd, mis on tunni kuulutuses: kohvik, koristusfirma või raamatupood. Kirjuta tööandjale lühike e-kiri.',
        points: ['kes sa oled ja mis tööd sa tahad', 'mida sa oskad', 'millal sa saad töötada', 'üks küsimus tööandjale'],
        words: [40, 60],
      }), {
        taskType: 'message', realAddressee: 'tööandja, kes loeb kirja ja otsustab, kas kutsub sind vestlusele',
        support: ['Tere! Ma kandideerin …', 'Ma oskan …', 'Ma saan töötada …'],
        stretch: 'Kirjuta ka, mida sa pead veel õppima.',
      }), { task: 'W04', harno: 'W1', main: true, level: 4 }),
      'Põhiülesanne ja eksaminurk nagu Harno A2 kirjutamise 1. osas (lühike tekst nelja punkti järgi; eksamil vähemalt 25 sõna, siin 40–60), 10 min, igaüks ise: kiri ühe kuulutuse tööandjale (kes ma olen, mida oskan, millal saan töötada, üks küsimus). Siis loeb kaaslane kirja nagu tööandja ja ütleb: „Kutsun teid vestlusele” või „Ei kutsu, sest …” — kui ta ei tea, mida kirjutaja oskab, on kirjas midagi puudu. Üks-ühele: õpetaja on tööandja. Kontrolli: pean + ma-vorm, oskan + da-vorm, Kui suur …? / Mida …? küsimus. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: mida pean veel õppima.'),
      half(teach(tag(v6(B.writing('062_t_read', 'Loe kaaslase kirja.', 'Sa oled tööandja. Loe kirja. Vasta: kes, mida oskab, millal?', [2, 3], [], 0, 'g_read'), { lines: 3 }), { task: 'R11', level: 3 }),
      'Kaaslase kiri kui lugemistekst, 4 min: lehed liiguvad, õpilane loeb kaaslase kirja nagu tööandja ja kirjutab kolm lühivastust (kes ta on? mida ta oskab? millal ta saab töötada?) — kui vastust ei leia, on kirjas punkt puudu ja see on kirjutajale tagasiside. Siis ütleb „tööandja”: „Kutsun teid vestlusele” või „Ei kutsu, sest …”.')),
      half(homeTask(teach(tag(B.speaking('062_t_home', 'Kodus: minu oskused.', 'Salvesta 45 sekundit: mida sa oskad ja pead tegema. Harjuta → moodul 13.', [
        'Mida sa hästi oskad? Mida sa pead tööl või koolis iga päev tegema? Mida sa ei pea tegema?',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija räägib oma päris oskustest ja kohustustest 45 sekundiga (pean …-ma, ei pea, oskan …-da). Tunnis kuulab õpetaja salvestuse ja küsib ühe küsimuse (Mida sa tahad veel õppida?). Harjuta → moodul 13: pean / pead / peab + ma-vorm, ei pea, oskan / oskab + da-vorm (10 min).'))),
      half(exitCheck(tag(v6(B.writing('062_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks kirja lause uuesti, kaaslase märkuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('062_t_self', ['Leian kuulutusest, mida töötaja peab tegema ja oskama.', 'Kirjutan: pean töötama, ei pea, oskan töötada.', 'Tööandja saab kirjast aru, mida ma oskan.'], 'Tund 62 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja („tööandja”) ütleb, kas ta kutsuks vestlusele. Õpilane kirjutab ühe lause (Ma oskan …-da.) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 063 listening → speaking: the work schedule (infogap, hidden information)
  'a2-063': retire(OLD['a2-063'], {
    title: 'Kella kaheksast viieni',
    canDo: 'Ma saan aru, kes millal töötab, ütlen, mis kellast mis kellani ja mis päevadel ma töötan, ning lepin kolleegiga vahetuse kokku.',
    teacherPage: P063,
    discover: [
      teach(tag(v6(B.vocab('063_d_vocab', 'Tunni sõnad.', ['töögraafik — график работы', 'vahetus — смена', 'hommikune — утренний', 'õhtune — вечерний', 'vaba — свободный', 'tööaeg — рабочее время', 'asemel — вместо', 'kokku leppima — договориться', 'lahti — открыто', 'kinni — закрыто']),
        { review: ['järgmine', 'hilinema', 'jõudma'] }), { topic: ['töögraafik', 'töögraafikut', 'graafik', 'graafikut', 'vahetus', 'vahetuse', 'vahetust', 'hommikune', 'õhtune', 'vaba', 'tööaeg', 'asemel', 'kokku', 'lepitud', 'leppima', 'lahti', 'kinni', 'kellast', 'kellani', 'kaheksast', 'viieni', 'seitsmest', 'kolmeni', 'üheteistkümneni', 'kümnest', 'kuueni', 'kaheni', 'esmaspäevast', 'reedeni', 'neljapäevani', 'juhatajale', 'müük', 'lahtiolekuajad'] }), planNote(P063)),
      teach(tag(B.reading('063_d_plan', 'Enne kuulamist: töögraafik.', 'Loe poe töögraafikut. Vasta lühidalt.', 'Pood Kodu, järgmine nädal',
        'Hommikune vahetus 7–15: esmaspäevast kolmapäevani Merle, neljapäevast laupäevani Tõnu.\n\nÕhtune vahetus 15–23: esmaspäevast reedeni Andres, laupäeval Laura.\n\nPühapäeval on pood lahti kella kümnest kuueni. Siis töötab Laura.\n\nTähelepanu! Kolmapäeval tuleb kell kuus hommikul uus kaup. Hommikune vahetus algab siis tund aega varem. Puhkust küsi juhatajalt vähemalt kaks nädalat ette. Kui oled haige, helista juhatajale enne kella seitset. Kui tahad vahetust vahetada, räägi kõigepealt kolleegiga ja siis kirjuta juhatajale. Graafik on ka töötajate toas seinal. Lõunapaus on igas vahetuses pool tundi, kella ühest või kella seitsmest.',
        [['Kes töötab teisipäeval hommikul?', 'Merle'], ['Mis kellast mis kellani on õhtune vahetus?', 'kella kolmest üheteistkümneni|kolmest üheteistkümneni|15–23|kella 15-st 23-ni'], ['Kes töötab laupäeva õhtul?', 'Laura'], ['Mis kellast mis kellani on pood pühapäeval lahti?', 'kella kümnest kuueni|kümnest kuueni|10–18'], ['Mis kell algab kolmapäeval hommikune vahetus?', 'kell kuus|kuus|6|kell 6'], ['Millal tuleb puhkust küsida?', 'kaks nädalat ette|vähemalt kaks nädalat ette']], 'g_notice'), { task: 'R08', level: 2 }),
      'Kuulamiseelne lugemine, 5 min: töögraafik toob sõnad hommikune / õhtune vahetus, puhkus ja kellaajad. Graafikus on teised töötajad kui vestluses, nii et vastuseid ette ei anta. Kaks küsimust („Mis kellast mis kellani …?”) kutsuvad vastama uue vormiga — õpilane võib vastata ka numbritega (15–23), Märka-kastis teeb ta sellest sõnad. Pärast ütleb õpilane: „Vestluses kuulan päeva ja kellaaega.”'),
      twice(teach(tag(B.examListen('063_d_shifts', 'Eksaminurk: uus töögraafik.', 'Kuula vestlust kaks korda. Ühenda, kes millal töötab.', 'match', [
        'Ülle: Tere, Rein! Kas sa oled järgmise nädala töögraafikut juba näinud?',
        'Rein: Tere! Jah, vaatasin hommikul. Mul on hommikune vahetus, kella seitsmest kolmeni.',
        'Ülle: Esmaspäevast reedeni?',
        'Rein: Esmaspäevast neljapäevani. Reedel olen vaba, aga laupäeval pean töötama kella kümnest kuueni. Hommikul on raske õigel ajal jõuda, sest minu buss hilineb tihti.',
        'Ülle: Minul on õhtune vahetus, kella kolmest üheteistkümneni. Aga kolmapäeval on mul probleem. Minu poeg on haige ja ma pean temaga arsti juurde minema.',
        'Rein: Mis kell te lähete? Hommikul?',
        'Ülle: Ei, kell neli. Arst töötab ainult pärastlõunal, kella kahest seitsmeni. Kas sa saad kolmapäeval minu vahetuse võtta?',
        'Rein: Terve vahetuse? Siis töötan ma kella seitsmest üheteistkümneni. See on liiga pikk päev.',
        'Ülle: Jah, see on tõsi. Aga kui sa töötad ainult kella kolmest seitsmeni? Siis tulen ma pärast arsti tööle.',
        'Rein: See sobib. Aga siis töötad sina laupäeval minu asemel kella kümnest kaheni.',
        'Ülle: Kokku lepitud! Ma ütlen homme juhatajale. Ja veel üks asi: neljapäeval on koosolek.',
        'Rein: Mis kell?',
        'Ülle: Kella kaheteistkümnest üheni, töötajate toas. Juhataja räägib jõulumüügist.',
        'Rein: Hästi, siis ma võtan lõunapausi hiljem, kella ühest kaheni.',
      ], [
        ['Reini vahetus esmaspäevast neljapäevani', 'kella seitsmest kolmeni'],
        ['Ülle õhtune vahetus', 'kella kolmest üheteistkümneni'],
        ['Reini laupäev graafikus', 'kella kümnest kuueni'],
        ['Arst töötab', 'kella kahest seitsmeni'],
        ['Ülle läheb arsti juurde', 'kell neli'],
        ['Rein töötab kolmapäeval Ülle asemel', 'kella kolmest seitsmeni'],
        ['Ülle töötab laupäeval Reini asemel', 'kella kümnest kaheni'],
        ['Rein ei taha töötada', 'kella seitsmest üheteistkümneni'],
        ['Koosolek on neljapäeval', 'kella kaheteistkümnest üheni'],
        ['Reini lõunapaus neljapäeval', 'kella ühest kaheni'],
        ['Rein on vaba', 'reedel'],
        ['Ülle räägib juhatajaga', 'homme'],
      ], 'g_listen'), { task: 'L06', harno: 'L4', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 kuulamise 4. osas: kahe kolleegi vestlus (≈ 105 s), kaksteist paari ühendada, kaks korda. 8 min, ilma abita. Kuulamisstrateegia (küsimused enne): „Loe enne vasak tulp. Kuula, kes, mis päeval ja mis kellast mis kellani.” Esimesel korral ühendab õpilane kindlad paarid, teisel korral ülejäänud. Siis loe stsenaariumist kõik „kella …-st …-ni” ja „esmaspäevast neljapäevani” — Märka-kastis teeb õpilane nendest reegli. Vanad sõnad: järgmine (tund 58), hilinema (tund 57), jõudma (tund 59). Uus salvestus (063_d_shifts).')),
      B.notice('063_d_notice', 'Märka: kella kaheksast viieni', [
        'Mis kellast mis kellani? **kella kaheksast** **viieni** · **kella seitsmest** **kolmeni**',
        'Mis päevast mis päevani? **esmaspäevast** **reedeni** (E–R)',
        'kell kaheksa → kella kaheksa**st** · kell viis → vii**eni**',
        '**hommikune** vahetus · **õhtune** vahetus',
        'Vene keeles „с восьми до пяти” — eesti keeles kella kaheksast viieni (mitte „kell kaheksa kuni viis”).',
      ], 'half'),
      half(teach(tag(B.rolecards('063_d_try', 'Proovi: millal sa töötad?', 'A küsib kaaslase nädala kohta, B vastab. Vahetage.',
        'Küsi: Mis päevadel sa töötad või õpid? Mis kellast mis kellani?',
        'Vasta oma nädala järgi täislausega.',
        [], []), { task: 'S12', level: 3, fluency: true }),
      'Kuulamistund, 1. katse pärast Märka-kasti (3 min): õpilane ütleb ilma abita oma nädala. Õpetaja kirjutab tahvlile kaks kuuldud vormi (nt „kell üheksa kuni viis”, „kella viisini”); pärast lünkade ülesannet parandab õpilane need ise (kella üheksast viieni).')),
    ],
    practice: [
      half(tag(B.gaps('063_p_gaps', 'Mis kellast mis kellani?', 'Loe olukorda. Kirjuta aeg või päev õiges vormis.', [
        'Sinu töö algab kell kaheksa. Sa töötad [kella kaheksast] viieni. (kell 8)',
        'Sinu töö lõpeb kell viis. Sa töötad kella kaheksast [viieni]. (kell 17)',
        'Sinu vahetus algab kell seitse. Sa töötad [kella seitsmest] kolmeni. (kell 7)',
        'Ma lõpetan tööd kell kolm. Ma töötan kella seitsmest [kolmeni]. (kell 15)',
        'Sa töötad viis päeva, E–R. Sa töötad [esmaspäevast] reedeni. (E)',
        'Laupäeval oled sa vaba. Sa töötad esmaspäevast [reedeni]. (R)',
        'Ma alustan kell seitse hommikul. Mul on [hommikune] vahetus. (hommik)',
        'Ma töötan kella kolmest üheteistkümneni. Mul on [õhtune] vahetus. (õhtu)',
        'Sinu kord: Ma töötan või õpin kella [kaheksast|üheksast|seitsmest|kümnest|kuuest] … (sinu päev)',
      ], '', 'half'), { task: 'G05' })),
      half(teach(tag(v6(B.choice('063_p_pron', 'Hääldusnurk: ö, õ või ü?', 'Kuula sõna. Vali sõna, mida kuulsid, ja korda.', [
        ['Sõna 1', 'töö', 'too'],
        ['Sõna 2', 'üks', 'uks'],
        ['Sõna 3', 'kööki', 'kooki'],
        ['Sõna 4', 'õhtune', 'ohtune'],
      ], 'half', 'g_notice'), { pronunciation: 'vokaalid' }), { task: 'G13' }),
      'Hääldusnurk, 4 min, neli paari. Ütle igast reast võtmes oleva sõna (töö, üks, kööki, õhtune); õpilane valib. Näita suu kuju: ö — huuled ümarad nagu o, keel ees nagu e (töö = работа, too! = принеси); ü — huuled ümarad nagu u, keel ees (üks = один, uks = дверь); kööki (на кухню) ja kooki (торт); õ — huuled laiad, keel taga (mitte „ы”, mitte o). Siis varjutamine: loe „Mul on õhtune vahetus, kella kolmest üheteistkümneni.”, õpilane räägib kohe kaasa, kaks korda.')),
      teach(tag(B.rolecards('063_p_pair', 'Paaris: millal pood lahti on?', 'A küsib, B vaatab pilti ja vastab. Siis vahetage.',
        'Sina tahad poodi minna. Küsi: Mis kellast mis kellani on pood esmaspäeval lahti? Ja laupäeval? Kas pühapäeval saab osta?',
        'Sina vaatad pilti ja vastad täislausega: Esmaspäevast reedeni on pood lahti kella …-st …-ni. Sinu kord: küsi, millal sinu kaaslase pood lahti on.',
        [], []), { task: 'S02', level: 3, fluency: true }),
      'Paaristöö tunnis, 5 min (üks-ühele: õpetaja küsib, siis vastab): päris infovahetus, küsija ei näe pilti. Pildil on poe lahtiolekuajad (E–R 8–20, L 10–18, P kinni; poe kohvik iga päev 9–15): vastaja loeb sildi täislausega (Laupäeval on pood lahti kella kümnest kuueni). Paranda ainult kella …-st …-ni ja esmaspäevast reedeni. „Sinu kord” lause kirjutab õpilane ka Harjutasse.'),
    ],
    transfer: [
      teach(tag(v6(B.rolecards('063_t_swap', 'Vahetus on vaja vahetada.', 'A ja B töötavad samas poes. Leidke aeg, mis sobib.',
        'Sina oled A. Sinu nädal: E–K hommikune vahetus kella seitsmest kolmeni, neljapäeval vaba, reedel õhtune vahetus kella kolmest üheteistkümneni. Reedel kell viis on sinu tütre kontsert. Küsi B-lt, kas ta saab reedel sinu vahetuse võtta.',
        'Sina oled B. Sinu nädal: E–K õhtune vahetus kella kolmest üheteistkümneni, neljapäeval hommikune vahetus kella seitsmest kolmeni, reedel vaba. Neljapäeval kell kümme on sul arsti aeg. Küsi A-lt, kas ta saab neljapäeval sinu vahetuse võtta.',
        [], []), {
        taskType: 'infogap', hiddenInfo: true,
        support: ['Mis kellast mis kellani sa … töötad?', 'Kas sa saad … minu vahetuse võtta?', 'Siis töötan mina sinu asemel …'],
        stretch: 'Kirjuta juhatajale üks lause: kes mis päeval töötab.',
      }), { task: 'S05', main: true, level: 4 }),
      'Infolünk varjatud infoga, 12 min. A ja B ei näita kaarti. Nad küsivad täislausega (Mis kellast mis kellani sa neljapäeval töötad?), kirjutavad tabelisse ja leiavad lahenduse: A töötab neljapäeval B asemel kella seitsmest kolmeni, B töötab reedel A asemel kella kolmest üheteistkümneni. VARJATUD INFO (ütle alles siis, kui paar on kokku leppinud; kaartidel seda ei ole): juhataja helistab — laupäeval on suur müük ja kella kümnest kaheni on vaja veel ühte inimest. Paar otsustab, kes läheb ja mida ta selle eest saab (nt vaba tund esmaspäeval). Üks-ühele: õpetaja on B. Paranda ainult kella …-st …-ni ja minu asemel. Abikaart: kolm lausealgust (märgi kasutamine). Lisaväljakutse: lause juhatajale.'),
      tag(B.table('063_t_table', 'Meie uus graafik.', 'Kirjuta lühidalt: kes, mis päeval, mis kellast mis kellani.', 'Päev, Kes töötab?, Mis kellast mis kellani?', [
        'neljapäev |  | ',
        'reede |  | ',
        'laupäev |  | ',
      ]), { task: 'W07', level: 3 }),
      homeTask(teach(v6(tag(B.examWriting('063_t_home', 'Kodus: minu eesti keele võrgustik.', 'Leia päris töökuulutus. Kirjuta 25–40 sõna. Harjuta → moodul 13.', 'teade', {
        situation: 'Ava CV Keskus (https://www.cv.ee) või Töötukassa (https://www.tootukassa.ee) ja leia üks eestikeelne töökuulutus. Kirjuta meediapäevikusse.',
        points: ['mis lehte sa vaatasid', 'mis amet ja kus', 'mis päevadel ja mis kellast mis kellani', 'mida töötaja peab tegema'],
        words: [25, 40],
      }), { task: 'W12' }), { mediaLog: true }),
      'Meediapäevik „Minu eesti keele võrgustik” (mooduli kirje): õppija avab ise päris eestikeelse tööportaali (lehte sisse ei kopeerita) ja kirjutab neli punkti ühe päris kuulutuse kohta, tööaeg kujul kella …-st …-ni. Järgmise tunni „Mäletad?” küsib, mis kellast mis kellani see töötaja töötab. Harjuta → moodul 13: kella kaheksast viieni, esmaspäevast reedeni, hommikune / õhtune vahetus (10 min).')),
      half(exitCheck(tag(B.speaking('063_t_exit', 'Väljumine: minu homne päev.', 'Ütle 30 sekundiga: mis kellast mis kellani sa homme töötad?', [
        'Mis kellast mis kellani? Millal sa oled vaba?',
      ], [30, 45]), { task: 'S16', level: 3, fluency: true }))),
      half(teach(selfcheck('063_t_self', ['Saan vestlusest aru, kes millal töötab.', 'Ütlen: kella kaheksast viieni, esmaspäevast reedeni.', 'Lepin kolleegiga vahetuse kokku.'], 'Tund 63 on läbitud'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja („kolleeg”) ütleb, kas kokkulepe oli selge. Õpilane kirjutab ühe lause (Ma töötan kella …-st …-ni.) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 064 listening → writing: the first working day (narrative, a classmate answers; the module's last teaching lesson)
  'a2-064': retire(OLD['a2-064'], {
    title: 'Esimene tööpäev',
    canDo: 'Ma saan aru tööjuhistest, annan juhiseid ja kirjutan loo oma esimesest töö- või koolipäevast, millele kaaslane vastab.',
    teacherPage: P064,
    discover: [
      teach(tag(v6(B.vocab('064_d_vocab', 'Tunni sõnad.', ['juhis — указание, инструкция', 'tooma — приносить', 'viima — относить', 'helistama — звонить', 'kontrollima — проверять', 'unustama — забывать', 'pesema — мыть', 'tööriided — рабочая одежда', 'kapp — шкаф', 'häälsõnum — голосовое сообщение']),
        { review: ['tasuta', 'hilinema', 'teenindama'] }), { topic: ['juhis', 'juhist', 'juhiseid', 'juhised', 'tooma', 'too', 'tooge', 'viima', 'vii', 'viige', 'helistama', 'helista', 'helistage', 'kontrollima', 'kontrolli', 'kontrollige', 'unustama', 'unusta', 'unustage', 'pesema', 'pese', 'pesta', 'tööriided', 'kapp', 'kapis', 'häälsõnum', 'häälsõnumit', 'mine', 'minge', 'ära', 'ärge', 'hiline', 'hilinege', 'põll', 'müts', 'kohvimasin', 'tassid', 'laudadele', 'tööpäev', 'esimene', 'etteütlus'] }), planNote(P064)),
      twice(teach(tag(B.listening('064_d_voice', 'Eksaminurk: juhataja häälsõnum.', 'Kuula häälsõnumit kaks korda. Kirjuta lünka 1–2 sõna.', [
        'Piret: Tere, Kristi! Siin Piret kohvikust Mesi. Homme on sinu esimene tööpäev ja ma olen väga rõõmus, et sa tuled meile tööle. Tule palun kell pool kaheksa. Ära hiline, sest kell kaheksa tulevad esimesed kliendid.',
        'Piret: Kohvik on vanalinnas, Pikk tänav kaheksa. Töötajate uks on maja taga, hoovis. Peauks on hommikul veel kinni.',
        'Piret: Kõigepealt mine kööki ja pane tööriided selga. Põll ja müts on kapis number neli, kapi võti on ukse kõrval.',
        'Piret: Siis too laudadele tassid ja lusikad ja kontrolli, kas kohvimasin töötab. Ja ära unusta käsi pesta!',
        'Piret: Hommikul teeninda kliente koos Margusega. Ta on meil töötanud juba kolm aastat ja näitab sulle ka kassat.',
        'Piret: Kell kolm tuleb kohvikusse suur grupp, kakskümmend inimest. Siis aita Margusel lauad kokku panna ja too kõigile vett. Grupp sööb suppi ja kooki ja maksab ühe arvega. Arve tee valmis enne kella nelja.',
        'Piret: Lõuna on kella kaheteistkümnest poole üheni. Söök on töötajatele tasuta.',
        'Piret: Pärast lõunat vii tühjad tassid kööki ja pese need ära. Kell neli on sinu tööpäev läbi. Siis pane tööriided tagasi kappi.',
        'Piret: Kui sul on küsimus, helista mulle. Kui ma ei vasta, saada sõnum. Homme olen ma kontoris kella üheksast kaheni, pärast seda olen poes.',
        'Piret: Ja veel: esimesel nädalal töötad sa kella poole kaheksast neljani, järgmisel nädalal on sul õhtune vahetus. Graafik on köögi seinal. Head õhtut ja kohtumiseni homme hommikul!',
      ], ['Kristi peab tulema tööle kell [pool kaheksa|7.30].', 'Põll ja müts on kapis number [neli|4].', 'Laudadele tuleb tuua [tassid|tasse].', 'Kristi ei tohi unustada [käsi|käsi pesta] pesta.', 'Kassat näitab Kristile [Margus].', 'Lõuna lõpeb kell [pool üks|12.30].', 'Pärast lõunat tuleb tühjad tassid viia [kööki].', 'Kell kolm tuleb kohvikusse suur [grupp].', 'Grupile tuleb tuua [vett|vesi].', 'Grupp maksab [ühe|üks] arvega.'], 'g_listen'), { task: 'L03', harno: 'L3', level: 3 }),
      'Tunni sisend ja eksaminurk nagu Harno A2 kuulamise 3. osas: häälsõnum (≈ 110 s), kümme lünka, märkmed lünka, kaks korda. 8 min, ilma abita. Kuulamisstrateegia (küsimused enne): „Loe enne lüngad. Kuula aega, kohta ja tegevust.” Esimesel korral kirjutab õpilane kindlad vastused, teisel korral ülejäänud. Siis loe stsenaariumist kõik juhised (mine, pane, too, kontrolli, ära unusta, ära hiline, helista) — Märka-kastis teeb õpilane nendest reegli ja lisab teie-vormi. Vanad sõnad: tasuta (tund 49), hilinema (tund 57), teenindama (tund 61). Uus salvestus (064_d_voice).')),
      B.notice('064_d_notice', 'Märka: too, ära unusta', [
        'Sina: **too** tassid · **mine** kööki · **helista** mulle · **kontrolli** masinat',
        'Teie: **tooge** · **minge** · **helistage** · **kontrollige**',
        'Eitus: **ära** hiline! · teie: **ärge** hilinege!',
        'Vene keeles „не забудь” — eesti keeles ära unusta (ära + sina-vorm).',
      ], 'half'),
      half(teach(tag(B.speaking('064_d_try', 'Proovi: juhis kolleegile.', 'Ütle uuele kolleegile kolm juhist.', [
        'Mida ta peab kõigepealt tegema? Mida ta ei tohi unustada?',
      ], [30, 45]), { task: 'S13', level: 3, fluency: true }),
      'Mooduli viimane tund, 1. katse pärast Märka-kasti, ilma valmis lauseteta: õpilane annab oma sõnadega kolm juhist. Õpetaja kirjutab tahvlile kaks kuuldud vormi (nt „ära hilinege” sõbrale, „tooge” ühele inimesele); pärast lünkade ülesannet parandab õpilane need ise.')),
    ],
    practice: [
      half(tag(B.gaps('064_p_gaps', 'Anna juhis.', 'Loe olukorda. Kirjuta juhis õiges vormis.', [
        'Kolleeg küsib, kus tassid on. Sa ütled: [Too] tassid kapist! (tooma)',
        'Uus kolleeg ei tea, kuhu minna. Sa ütled: [Mine] kööki! (minema)',
        'Sinu sõber vajab abi. Sa ütled: [Helista] mulle õhtul! (helistama)',
        'Sa oled juhataja. Sa ütled kahele töötajale: [Tooge] lauad õue! (tooma)',
        'Sa ütled uutele töötajatele: [Minge] kõigepealt kööki! (minema)',
        'Ma ütlen klientidele: Küsimuse korral [helistage] meile! (helistama)',
        'Ma ütlen kolleegidele: [Kontrollige] arved üle! (kontrollima)',
        'Kolleeg tuleb alati hilja. Sa ütled: [Ära] hiline homme! (ei)',
        'Sa ütled uutele töötajatele: [Ärge] unustage käsi pesta! (ei)',
        'Sinu kord: Ütle uuele kolleegile üks juhis: [Too|Mine|Helista|Kontrolli|Ära] … (sinu töö)',
      ], '', 'half'), { task: 'G03' })),
      half(teach(tag(v6(B.choice('064_p_pron', 'Hääldusnurk: juhis või küsimus?', 'Kas õpetaja annab juhise või küsib? Vali ja korda.', [
        ['Lause 1', 'juhis', 'küsimus'],
        ['Lause 2', 'küsimus', 'juhis'],
        ['Lause 3', 'juhis', 'küsimus'],
        ['Lause 4', 'küsimus', 'juhis'],
      ], 'half', 'g_notice'), { pronunciation: 'intonatsioon' }), { task: 'G04' }),
      'Hääldusnurk, 3 min. Loe: 1 „Too tassid!” 2 „Kas sa tood tassid?” 3 „Palun helista mulle.” 4 „Kas sa helistad mulle?” Õpilane valib, siis kordab iga lause kaks korda (varjutamine). Eesti juhis ja Kas-küsimus lähevad mõlemad lõpus alla — vahe teeb sõna (Kas, palun) ja tegusõna vorm (too / tood), mitte hääl üles. Rõhk on esimesel silbil (TOO, HElista); palun teeb juhise viisakaks.')),
      teach(tag(B.dictation('064_p_dict', 'Etteütlus: esimene tööpäev.', 'Õpetaja loeb iga lause kaks korda. Kirjuta täpselt.', [
        'Homme on minu esimene tööpäev.',
        'Tule tööle kell pool kaheksa.',
        'Ära unusta käsi pesta.',
        'Põll ja müts on kapis.',
        'Küsimuse korral helista mulle.',
      ], 5), { task: 'L08' }),
      'Etteütlus, 5 min (A2 etteütlus jääb, moodulis üks): loe iga lause kaks korda rahulikult; õpilane kordab valjusti ja kirjutab. Kontrolli: tööpäev (öö, ä), kaheksa (h), ära (ä), unusta (s), pesta (st), müts (ü, ts), helista. Õpilane parandab oma vead ise võtme järgi ja kirjutab ühe vea Harjutas „Minu vead” alla õigesti.'),
      teach(tag(B.rolecards('064_p_pair', 'Paaris: juhised uuele kolleegile.', 'A on juhataja, B on uus töötaja. Siis vahetage.',
        'Sina oled juhataja. Vaata pilti ja anna uuele töötajale oma sõnadega viis juhist: mis kell tulla, kuhu minna, mida teha, mida mitte unustada.',
        'Sina oled uus töötaja. Kuula, korda juhised ja küsi üks küsimus. Siis oled sina juhataja.',
        [], []), { task: 'S10', level: 3, fluency: true }),
      'Paaristöö tunnis, 4 min, ilma valmis lauseteta (mooduli viimane tund): pildil on kohviku köögi silt ikoonidega (käed, müts, telefon, tassid, prügi). Juhataja annab pildi järgi ja oma sõnadega viis juhist (Pese käed! Ära võta telefoni kööki!), uus kolleeg kordab ja küsib ühe küsimuse (Kas ma pean ka …?). Siis vahetage. Üks-ühele: õpetaja on uus kolleeg. Paranda ainult sina / teie ja ära / ärge.'),
    ],
    transfer: [
      teach(tag(v6(B.examWriting('064_t_story', 'Minu esimene tööpäev.', 'Kirjuta lugu oma esimesest töö- või koolipäevast, 30–50 sõna.', 'jutt', {
        situation: 'Sinu lugu loeb klassikaaslane. Ta kirjutab sulle ühe küsimuse.',
        points: ['kus ja millal see oli', 'mida sulle öeldi (kaks juhist)', 'mis läks hästi ja mis valesti', 'kuidas päev lõppes'],
        words: [30, 50],
      }), {
        taskType: 'narrative', peerReply: true, realAddressee: 'klassikaaslane, kes loeb loo ja kirjutab ühe küsimuse',
        support: ['kus · millal · juhised · hästi / valesti · lõpp'],
        stretch: 'Lisa üks juhis uuele töötajale: Ära …!',
      }), { task: 'W05', main: true, level: 4 }),
      'Põhiülesanne, 9 min, mooduli viimane tund — ilma antud alguse ja valmis lauseteta, abikaart on ainult märksõnad: oma lugu (päris või välja mõeldud) esimesest töö-, kooli- või trennipäevast. Juhised võivad olla jutumärkides (Juhataja ütles: „Too tassid!”). Siis kaaslase vastus (mooduli kaaslase vahetus): lehed liiguvad, kaaslane loeb ja kirjutab alla ühe küsimuse (Kas sa jõudsid õigel ajal? Kes sind aitas?). Üks-ühele: õpetaja on kaaslane. Kontrolli: minevik (tulin, pidin, sain), juhis jutumärkides (too, ära unusta), kella …-st …-ni. Lisaväljakutse: juhis uuele töötajale.'),
      half(teach(tag(v6(B.writing('064_t_peer', 'Loe kaaslase lugu.', 'Loe kaaslase lugu. Vasta: kus, millal, mis juhis? Kirjuta küsimus.', [3, 4], [], 0, 'g_read'), { lines: 4 }), { task: 'R15', level: 3 }),
      'Kaaslase lugu kui lugemistekst, 4 min: lehed liiguvad, õpilane loeb kaaslase loo tähenduse pärast ja kirjutab kolm lühivastust (kus? millal? üks juhis) — kui vastust ei leia, on loos punkt puudu ja see on kirjutajale tagasiside. Siis üks küsimus loo kohta (mitte „Kuidas läheb?”). Kirjutaja loeb vastused ja küsimuse ning vastab väljumisel ühe lausega.')),
      half(homeTask(teach(tag(B.speaking('064_t_home', 'Kodus: minu esimene tööpäev.', 'Salvesta oma lugu ja vastus kaaslasele. Harjuta → moodul 13.', [
        'Loe oma lugu ette. Lisa lõppu vastus kaaslase küsimusele.',
      ], [45, 60]), { task: 'S15' }),
      'Kodune salvestus: õppija loeb parandatud loo ette ja vastab kaaslase küsimusele. Tunnis kuulab õpetaja salvestuse. Harjuta → moodul 13: too, mine, helista, kontrolli, ära hiline; tooge, minge, helistage, ärge unustage (10 min); kirjuta oma üks viga Harjutas „Minu vead” alla õigesti.'))),
      half(exitCheck(tag(v6(B.writing('064_t_exit', 'Väljumine: parem lause.', 'Kirjuta üks loo lause paremini, kaaslase küsimuse järgi.', [1, 2]), { lines: 2 }), { task: 'W10', level: 3 }))),
      half(teach(selfcheck('064_t_self', ['Saan häälsõnumist aru: aeg, koht, tegevus.', 'Kirjutan ja ütlen: too, ära unusta, tooge, ärge hilinege.', 'Kaaslane saab loost aru ja küsib.'], 'Moodul 13: töö ja amet'), 'Üks-ühele: õpilane hindab kolme rida; õpetaja (kaaslane) ütleb, kas loost sai aru. Õpilane kirjutab ühe lause (Minu esimesel tööpäeval …) tõendiks.')),
    ],
  }),

  // ---------------------------------------------------------------- 065 control 13: one sheet, four skills
  'a2-065': retire(OLD['a2-065'], {
    title: 'Kontroll 13 — töö ja amet',
    assessment: true,
    phases: checkSheet('Kontroll', 'Lugemine, kuulamine, kirjutamine ja rääkimine, igaüks 10 punkti (45 min)'),
    canDo: 'Ma näitan ilma abita, et loen töökuulutusi ja vestlusi, saan aru raadiosaatest ja vestlusest, kirjutan oma tööst ja räägin oma tööst; ma tean oma punkte ja lävendeid.',
    teacherPage: P065,
    discover: [
      teach(PART('065_d_rpart', 'R', { exam: 'A2', minutes: 16, points: 10, tasks: 2, note: `Kontrollis on neli osa, igas 10 punkti, kokku 40; töötad 45 minutit ilma abita. Harno A2 eksamil on igas osas 20 punkti: korruta oma punktid kahega. ${THRESHOLDS} Lõpus võrdled tulemust kontrolliga 12 (tund 60).` }), planNote(P065)),
      teach(tag(B.adsmatch('065_d_r2', 'Lugemine 1. Kolm töökuulutust.', 'Loe kuulutusi. Kirjuta lause juurde täht A, B või C. (5 punkti)', [
        ['Lasteaed Päike', 'Otsime abiõpetajat. Töö on esmaspäevast reedeni kella kaheksast neljani. Pead armastama lapsi ja oskama nendega mängida. Eesti keelt pead oskama hästi, sest räägid lastega ja nende vanematega. Lõuna on tasuta. Alustada saad augustis.'],
        ['Hotell Rand', 'Otsime suveks administraatorit, juunist augustini. Töö on vahetustega: hommikune vahetus kella seitsmest kolmeni, õhtune kella kolmest üheteistkümneni. Pead oskama inglise keelt. Tööd on ka nädalavahetusel. Kogemus ei ole vajalik, me õpetame.'],
        ['Ehitusfirma Kivi', 'Otsime autojuhti. Pead juhtima väikest autot ja viima asju linna eri kohtadesse. Juhiluba on vajalik. Tööaeg on kella seitsmest neljani, nädalavahetus on vaba. Palk on 1500 eurot kuus. Saada oma CV e-postiga.'],
      ], [
        ['Sa tahad töötada ainult suvel.', 'B'],
        ['Sul on juhiluba ja sa ei taha laupäeval töötada.', 'C'],
        ['Sa oskad hästi lastega mängida.', 'A'],
        ['Sa räägid hästi inglise keelt, aga sul ei ole kogemust.', 'B'],
        ['Sa tahad tööd, kus oled terve päeva autoga linnas.', 'C'],
      ]), { harno: 'R2', task: 'R02' }),
      'Kuulutused nagu Harno A2 lugemise 2. osas (laused ühendatakse kolme ≈ 45-sõnalise tekstiga). Iga õige vastus 1 punkt. Võti: B, C, A, B, C. Vastus tuleb mõttest, mitte ühest sõnast (nädalavahetus on nii hotellis kui ka ehitusfirmas; „nädalavahetus on vaba” on ainult C).'),
      teach(tag(B.cloze('065_d_r1', 'Lugemine 2. Mida vastata?', 'Loe vestlusi. Vali iga lünga jaoks õige vastus. (5 punkti)', 'Viis vestlust', [
        'Tööandja: Tere! Palun istuge.',
        'Sina: {*Aitäh!|Head isu!|Palju õnne!}',
        '',
        'Kolleeg: Homme on minu esimene tööpäev.',
        'Sina: {*Edu sulle!|Head ööd!|Pole viga, nägemist.}',
        '',
        'Arst: Mis teil valutab?',
        'Sina: {*Mul valutab pea.|Ma olen pea.|Mul on pea hea.}',
        '',
        'Reisija bussis: Vabandust, kas see koht on vaba?',
        'Sina: {*Jah, palun istuge.|Head reisi!|Tere tulemast!}',
        '',
        'Kolleeg: Väljas on täna väga libe.',
        'Sina: {*Aitäh, ma olen ettevaatlik.|Siis lähen randa ujuma.|Siis söön jäätist.}',
      ], 'g_read'), { harno: 'R1', task: 'R12' }),
      'Viisakad vastused nagu Harno A2 lugemise 1. osas, lühem (5 vestlust, igas kolm valikut). Varasemast: 3. vestlus (arsti juures, moodul 9; „Mul valutab pea”), 4. vestlus (bussis, moodul 12) ja 5. vestlus (ilm: libe, moodul 11). Iga õige vastus 1 punkt.'),
      teach(PART('065_d_lpart', 'L', { exam: 'A2', minutes: 10, points: 10, tasks: 2, note: 'Iga salvestus kõlab kaks korda.' }), 'Kuulamise osa: kaks salvestust, mõlemad kaks korda, mängija on lukus.'),
      twice(teach(tag(B.examListen('065_t_l2b', 'Kuulamine 1. Raadiosaade.', 'Kuula saadet kaks korda. Kas lause on õige või vale? (5 punkti)', 'truefalse', [
        'Juhataja: Tere! Täna on saates bussijuht Tiina. Tiina, kui kaua sa bussijuhina töötad?',
        'Tiina: Tere! Ma olen bussijuht juba kaheksa aastat. Praegu sõidan ma linnas bussiga number kolm.',
        'Juhataja: Mis kellast mis kellani sinu tööpäev on?',
        'Tiina: Mul on vahetused. Hommikune vahetus on kella viiest üheni, õhtune kella ühest üheksani.',
        'Juhataja: Mida bussijuht peab oskama?',
        'Tiina: Ta peab hästi juhtima, see on selge. Aga ta peab olema ka rahulik ja viisakas.',
        'Juhataja: Mis sulle selles töös meeldib?',
        'Tiina: Mulle meeldivad inimesed. Paljud ütlevad mulle iga päev tere ja aitäh.',
        'Juhataja: Ja mis on raske?',
        'Tiina: Talvel on teed libedad ja buss hilineb. Siis on inimesed peatuses pahased.',
      ], [
        ['Tiina on olnud bussijuht kaheksa aastat.', true],
        ['Hommikune vahetus algab kell kuus.', false],
        ['Bussijuht peab olema rahulik ja viisakas.', true],
        ['Paljud reisijad ütlevad Tiinale aitäh.', true],
        ['Suvel hilineb buss libedate teede pärast.', false],
      ], 'g_listen'), { harno: 'L2', task: 'L05' }),
      'Raadiosaade nagu Harno A2 kuulamise 2. osas (dialoog, õige / vale), lühem (5 lauset). Varasemast: 5. lause (talv, libe tee, buss hilineb — moodulid 11–12). Iga õige vastus 1 punkt. Uus salvestus (065_t_l2b); vana 065_t_l2 jääb alles.'), true),
      twice(teach(tag(B.examListen('065_t_l4b', 'Kuulamine 2. Vestlus.', 'Kuula vestlust kaks korda. Ühenda inimene ja töökoht. (5 punkti)', 'match', [
        'Kai: Mart, kas sinu õde töötab ikka haiglas?',
        'Mart: Ei, ta töötab nüüd koolis õpetajana. Ta on väga rõõmus.',
        'Kai: Ja sinu vend?',
        'Mart: Vend töötab sadamas. Ta vastutab laevade kauba eest.',
        'Kai: Minu isa on pensionil, aga kaks päeva nädalas töötab ta raamatukogus.',
        'Mart: Tore! Ja sina? Kas sa leidsid töö?',
        'Kai: Jah! Ma töötan kohvikus kokana, kella kaheksast neljani.',
        'Mart: Minu ema töötab ikka poes müüjana. Ta ütleb, et õhtul on jalad väsinud.',
      ], [
        ['Mardi õde töötab', 'koolis'],
        ['Mardi vend töötab', 'sadamas'],
        ['Kai isa töötab', 'raamatukogus'],
        ['Kai töötab', 'kohvikus'],
        ['Mardi ema töötab', 'poes'],
      ], 'g_listen'), { harno: 'L4', task: 'L06' }),
      'Vestlus nagu Harno A2 kuulamise 4. osas (sõprade vestlus, ühendamine), lühem (5 paari). Esimene paar on lõks: õde töötas haiglas, nüüd koolis. Iga õige vastus 1 punkt. Uus salvestus (065_t_l4b); vana 065_t_l4 jääb alles.'), true),
      teach(tag(B.examWriting('065_t_write', 'Kirjutamine (10 min). Sõnum sõbrale: minu töö.', 'Kirjuta sõbrale oma tööst, 30–40 sõna. (10 punkti)', 'kiri', {
        situation: 'Sõber elab teises linnas ja küsib, mis tööd sa teed või tahad teha.',
        points: ['kellena ja kus sa töötad või tahad töötada', 'mis kellast mis kellani on sinu tööpäev', 'mida sa pead tegema ja mida sa oskad'],
        words: [30, 40],
      }), { task: 'W02', harno: 'W2a' }),
      'Üks-ühele: õpilane kirjutab üksi, ilma abita ja ilma antud alguseta. Sama vorm kui Harno A2 kirjutamise 2. osa (kiri sõbrale, kolm punkti, vähemalt 30 sõna). Kes ei tööta, kirjutab tööst, mida ta tahab teha, või oma koolist. Hinda allpool oleva juhendi järgi (kirjutamise viis rida).'),
      teach(tag(B.speaking('065_t_say', 'Rääkimine (5 min). Minu töö.', 'Räägi oma tööst. Siis küsi sõbra uue töö kohta. (10 punkti)', [
        '1. osa: uus tuttav küsib — kellena sa töötad või kus sa õpid, kus su töökoht on, mille eest sa vastutad?',
        '2. osa: sõber leidis uue töö. Küsi: kus, kellena, mis kellast mis kellani, kui suur on palk?',
        '2. osa: mis töö sulle sobib ja miks?',
      ], [45, 75]), { task: 'S05', harno: 'S1' }),
      'Üks-ühele: õpetaja on uus tuttav, siis sõber (kaardi võti: hotell Rand, administraatorina, kella seitsmest kolmeni, 1300 eurot kuus), siis eksamineerija. 1. osa on tunni 61 külma ülesande („Proovi kohe: räägi oma tööst”) tõeline paralleel — sama olukord (uus inimene küsib sinu töö kohta), samad kolm märget (amet -na vormis; töökoht kus-vormis; üks lause vastutusest), uus küsija. Võrdle oma märkmetega. Ära aita. Hinda allpool oleva juhendi järgi.'),
      teach(B.table('065_t_score', 'Hindamine: kirjutamine ja rääkimine.', 'Õpetaja hindab iga rida 0–2 punktiga ja liidab punktid.', 'Hindamisrida (0 / 1 / 2), Punktid', [
        'Kirjutamine, sisu: 2 = vastab kõigile kolmele punktile; 1 = kahele; 0 = ühele või mitte ühelegi. | ',
        'Kirjutamine, pikkus ja selgus: 2 = 30–40 sõna ja lugejal on kõik selge; 1 = alla 30 sõna või osa on segane; 0 = tekstist ei saa aru. | ',
        'Kirjutamine, vormid: 2 = töötan …-na, töötan …-s, pean + ma-vorm, kella …-st …-ni peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = vormidest ei saa aru. | ',
        'Kirjutamine, sõnavara: 2 = ameti ja töö sõnad õiged; 1 = mõni sõna puudub või on vale; 0 = sõnu on väga vähe. | ',
        'Kirjutamine, laused: 2 = terved laused, algus ja lõpp; 1 = osa on ainult sõnad; 0 = ainult sõnad. | ',
        'Rääkimine, minu töö: 2 = ütleb ameti, töökoha ja vastutuse; 1 = üks-kaks asja; 0 = vastust ei ole. | ',
        'Rääkimine, vormid: 2 = müüjana, poes, vastutan … eest, pean töötama, oskan töötada peaaegu alati õiged; 1 = mitu viga, aga arusaadav; 0 = raske aru saada. | ',
        'Rääkimine, küsimused: 2 = neli küsimust kaardi järgi, arusaadavad; 1 = kaks-kolm küsimust või ainult sõnad; 0 = ei küsi. | ',
        'Rääkimine, sõnavara: 2 = ameti, töökoha ja tööaja sõnad õiged; 1 = mõni sõna puudub; 0 = sõnu on väga vähe. | ',
        'Rääkimine, arusaadavus: 2 = kuulaja saab kõigest aru (pausid on lubatud); 1 = kuulaja peab mõnikord üle küsima; 0 = raske aru saada. | ',
      ]), 'Õpetajale: kirjutamise viis rida annavad kirjutamise punktid (/10), rääkimise viis rida rääkimise punktid (/10). Lugemine 5 + 5 küsimust ja kuulamine 5 + 5 küsimust, iga õige vastus 1 punkt — kokku 10 + 10 + 10 + 10 = 40.'),
      teach(B.table('065_t_result', 'Minu tulemus: kontroll 13.', 'Kirjuta punktid tabelisse. Võrdle kontrolliga 12. Ükski osa ei tohi olla 0 punkti.', 'Osa, Punktid (/10), Harno skaala (/20), Kontroll 12 (%), Mida harjutada?', [
        'Lugemine |  |  |  | ',
        'Kuulamine |  |  |  | ',
        'Kirjutamine |  |  |  | ',
        'Rääkimine |  |  |  | ',
        'Kokku (/40) |  |  |  | ',
      ]), 'Õpetajale: Harno järgi sooritatud = kokku ≥ 24/40 (60 %) ja ükski osa ei ole 0. KeeleSepa sisemine lävi: eksamiks valmis ≥ 28/40 (70 %), sertifikaat ≥ 32/40 (80 %). See on mooduli kontroll, mitte proovieksam: eksamivalmidust näitavad täis proovieksamid (tunnid 97, 99 ja 100). Kui osa on alla 6/10, anna üks parandusülesanne: lugemine → Harjuta „Lugemine” (moodul 13), kuulamine → tunni 63 vestlus või tunni 64 häälsõnum uuesti ilma tekstita, kirjutamine → sama kiri parandatult, rääkimine → uus salvestus „Minu amet”. Varasemast (moodulid 9–12) on 4 küsimust 20-st (20 %): lugemine 2.3, 2.4 ja 2.5, kuulamine 1.5.'),
    ],
  }),
}, {
  'a2-061': 'AVAS R→S', 'a2-062': 'LUGE R→W', 'a2-063': 'PROB L→S', 'a2-064': 'LUGU L→W', 'a2-065': 'EKS',
});
