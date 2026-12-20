// Silbitamine ja algustäht · 5. klass, eesti keel emakeelena (owner 2026-12-20, printed for one learner).
// Paper source: printimiseks/…/silbid-algustaht.html (owner's machine, outside the repo) — pages 1–2 the learner's sheet
// (one sheet, the capital-letter part on a new printed page), page 3 the answers (the tasks' own answer fields + the
// teacher's notes in the key). Texts as on paper.
import { B } from '../course/blocks.js';
import { box, heading, keepOrder, newPage, note } from './build.js';

const P = 'srt-sa5';
// a writing task with as many lines as on paper
const withLines = (block, n) => ({ ...block, data: { ...block.data, lines: n } });
// an option task as on paper: the variants in their written order, the right one marked
const pick = (id, title, instruction, items) => ({
  id, type: 'choice', width: 'full', span: 12, tone: 'sky', goal: 'g_algustaht',
  data: { title, instruction, questions: items.map(([q, options, right]) => ({ q, options: options.map((o, i) => (i === right ? `*${o}` : o)).join('\n') })) },
});

const SHEET = [
  B.text(`${P}-nimi`, '', 'Nimi: ______________________ Kuupäev: ____________'),
  box(`${P}-r1`, 'Meeldetuletus.', [
    '① Üks kaashäälik kahe täishääliku vahel läheb **järgmisse** silpi: ko-du, ka-la. ② Kui täishäälikute vahel on mitu kaashäälikut, läheb järgmisse silpi **ainult viimane**: kas-sid, kir-ju-ta-ma, ak-nad. ③ Pikk täishäälik (aa, öö …) ja diftong (ai, õu, ei …) jäävad **ühte silpi**: koo-li, jõu-lud. ④ Liitsõna silbitatakse osade kaupa: lu-me-memm. ⑤ Poolitamisel ei jäeta **ühte tähte** rea lõppu ega viida uuele reale.',
  ]),
  B.gaps(`${P}-1`, 'Silbita sõnad. Kirjuta, mitu silpi on sõnas.', '', [
    'päkapikk [pä-ka-pikk] ( [3] )',
    'kingitus [kin-gi-tus] ( [3] )',
    'raamatukogu [raa-ma-tu-ko-gu] ( [5] )',
    'jõuluvana [jõu-lu-va-na] ( [4] )',
    'suusatama [suu-sa-ta-ma] ( [4] )',
    'piparkook [pi-par-kook] ( [3] )',
    'talvepuhkus [tal-ve-puh-kus] ( [4] )',
    'küünlad [küün-lad] ( [2] )',
    'sõpradega [sõp-ra-de-ga] ( [4] )',
    'koolimaja [koo-li-ma-ja] ( [4] )',
  ], '', 'full', 'g_silbid'),
  // „✓” or the word again or „õige” — all right for a word that is already right
  B.gaps(`${P}-2`, 'Kas sõna on õigesti silbitatud? Kui ei, paranda.', '', [
    'ka-ss-id [kas-sid]',
    'õ-pe-ta-ja [✓|õige|õ-pe-ta-ja]',
    'la-up-äev [lau-päev]',
    'kart-ul [kar-tul]',
    'hõ-be-da-ne [✓|õige|hõ-be-da-ne]',
    'lin-nud [✓|õige|lin-nud]',
  ], '', 'full', 'g_silbid'),
  // the paper key marks the places with „|” — a word-form row keeps it whole (its variants are split by commas)
  note(B.wordforms(`${P}-3`, 'Poolitamine rea lõpus.', 'Märgi kõik kohad, kus sõna tohib rea lõpus poolitada (näide: õpe|ta|ja — aga mitte õ|petaja!).', [
    ['aiamaja', '', 'aia|ma|ja'], ['emakeel', '', 'ema|keel'], ['uisutamine', '', 'ui|su|ta|mi|ne'], ['õhtusöök', '', 'õh|tu|söök'], ['ilusaim', '', 'ilu|saim'],
  ], 'full', 'g_silbid'), '1. aia|ma|ja · 2. ema|keel (mitte e|ma) · 3. ui|su|ta|mi|ne · 4. õh|tu|söök · 5. ilu|saim (mitte i|lu)'),
  note(withLines(B.writing(`${P}-4`, 'Mäng: sõnad silpidest.', 'Pane silbid kokku ja kirjuta 4 sõna. Igat silpi võib kasutada ainult üks kord.\n\n**lu · ka · memm · ta · jõu · me · na · lu · lu**', [4, 4], [], 0, 'g_silbid'), 2), 'jõu-lu, lu-me-memm, ka-na, ta-lu.'),
  newPage(heading(`${P}-a0`, 'Suur või väike algustäht?')),
  box(`${P}-r2`, '', [
    '**Suure tähega:** inimeste ja loomade nimed, kohanimed (Tallinn, Emajõgi, Saaremaa), riigid ja asutused (Eesti Vabariik, Tartu Ülikool), ajalehed ja ettevõtted („Postimees”, Kalev), teoste pealkirjade **esimene** sõna („Nukitsamees”, „Lotte reis Lõunamaale”).',
    '**Väikese tähega:** nädalapäevad ja kuud (esmaspäev, detsember), pühad (jõululaupäev, jaanipäev, vabariigi aastapäev), rahvused ja keeled (eestlane, vene keel), ametid ja tiitlid (president, õpetaja), kohanime üldosa (Pikk **tänav**, Peipsi **järv**, Narva **maantee**).',
  ]),
  note(withLines(B.writing(`${P}-5`, 'Paranda tekst: kirjuta õigesti suur algustäht.',
    'eelmisel reedel, kahekümnendal detsembril, sõitsime perega tartusse vanaema juurde. vanaema elab raekoja platsi lähedal rüütli tänaval. jõululaupäeval käisime jaani kirikus, kus laulis eesti rahvusmeeskoor. õhtul luges vanaema meile oscar lutsu raamatut „kevade” ja isa jõi kohvi, mille ta oli ostnud rimist. vend tahab suvel minna peipsi järve äärde, aga mina tahaksin näha saaremaad ja kuressaare linnust.',
    [5, 5], [], 0, 'g_algustaht'), 6),
  '*Eelmisel reedel, kahekümnendal detsembril, sõitsime perega **T**artusse vanaema juurde. **V**anaema elab **R**aekoja platsi lähedal **R**üütli tänaval. **J**õululaupäeval käisime **J**aani kirikus, kus laulis **E**esti **R**ahvusmeeskoor. **Õ**htul luges vanaema meile **O**scar **L**utsu raamatut „**K**evade” ja isa jõi kohvi, mille ta oli ostnud **R**imist. **V**end tahab suvel minna **P**eipsi järve äärde, aga mina tahaksin näha **S**aaremaad ja **K**uressaare linnust.*'),
  keepOrder(pick(`${P}-6`, 'Vali õige variant (joonista alla).', '', [
    ['Meil on koolis ___ talvine spordipäev.', ['Jaanuaris', 'jaanuaris'], 1],
    ['Minu sõber on ___ ja räägib kolme keelt.', ['Lätlane', 'lätlane'], 1],
    ['Me elame ___.', ['Kadaka Teel', 'Kadaka teel'], 1],
    ['Kas sa oled lugenud raamatut ___?', ['„Väike Prints”', '„Väike prints”'], 1],
    ['___ vaatame paraadi.', ['Vabariigi Aastapäeval', 'vabariigi aastapäeval'], 1],
    ['Kooli külastas ___.', ['Peaminister', 'peaminister'], 1],
  ]), 2),
  withLines(B.writing(`${P}-7`, 'Kirjuta 3 lauset oma elust, kus on vähemalt üks suure ja üks väikese algustähega nimi.', 'Näide: Esmaspäeval lähen trenni Kalevi spordihalli.', [3, 3], [], 0, 'g_algustaht'), 3),
];

export const SILBID_ALGUSTAHT_5KL = {
  id: 'srt-silbitamine-algustaht-5kl-emakeel',
  title: 'Silbitamine ja algustäht · 5. klass emakeel',
  level: '5. klass',
  added: '2026-12-20',
  lessonTypeLabel: 'Harjutused',
  minutes: 45,
  description: [
    'Silbitamine, poolitamine ning suur ja väike algustäht, 5. klass, eesti keel emakeelena.',
    'Leht 1 „Silbitamine ja algustäht” — õpilasele, 7 ülesannet kahel prinditud leheküljel (reeglid lehel; vastused õpetaja võtmes).',
  ].join('\n'),
  goal: 'Õpilane silbitab ja poolitab sõnu ning kirjutab suure ja väikese algustähe õigesti.',
  goals: {
    g_silbid: 'Silbitab sõnu ja poolitab neid rea lõpus.',
    g_algustaht: 'Kirjutab nimed ja nimetused õige algustähega.',
  },
  sheets: {
    discover: {
      label: '1 Silbitamine ja algustäht',
      title: 'Silbitamine ja poolitamine',
      subtitle: '5. klass · eesti keel · silbitamine',
      blocks: SHEET,
    },
  },
};
