// The grammar scheme of a worksheet's rule box (owner 2026-12-13, docs/GRAMMAR_SCHEME_ON_SHEET.md). A „Märka!” block
// (`notice`) names its rule in the course author's own words; this finds the catalogue rule (catalogue.js) those words
// point to, so the sheet shows the rule's scheme next to the box — at render time, with nothing stored on the sheet.
// That is why a sheet published to Õppevara long ago gets its scheme too. Pure.
//
// A wrong scheme is worse than none: only grammar terms and fixed patterns are matched (never the example sentences'
// forms), a rule of a far level is not offered (a C1 scheme on an A2 sheet), and no match → null.
//
// Stored on the block (both optional): `data.schemeOff: true` — the teacher hid the scheme; `data.schemeRule: '<id>'` —
// the teacher chose the rule by hand.
import { ruleById } from './rules.js';

const LEVELS = ['A2', 'B1', 'B2', 'C1'];
// „A2+”, „B1-”, „Eesti keel B2” → the CEFR step; a sheet of another subject (English, mother tongue) has none
export function sheetLevel(level) {
  const text = String(level || '');
  if (/english|emakeel|matemaatika/i.test(text)) return null;
  const found = /\b(A2|B1|B2|C1)(?![0-9A-Za-z])/.exec(text);
  return found ? found[1] : '';
}

// how far the rule's levels are from the sheet's (0 = the rule is taught at this level). „kool” (school grammar, the
// basics of every level) counts as one step away: allowed everywhere, never preferred over the level's own rule.
function distance(rule, level) {
  const at = LEVELS.indexOf(level);
  if (at < 0) return 0;
  const steps = rule.levels.map((item) => (item === 'kool' ? 1 : Math.abs(LEVELS.indexOf(item) - at)));
  return steps.length ? Math.min(...steps) : 0;
}

// the first rule of the list taught at the sheet's level, else the first one a level away
function pick(ids, level) {
  const rules = ids.map(ruleById).filter((rule) => rule?.scheme);
  return rules.find((rule) => distance(rule, level) === 0) || rules.find((rule) => distance(rule, level) === 1) || null;
}

// TERMS: a grammar term, looked for in the title and then at the start of a line of the box. The order is the
// priority: the narrow rule stands before the wide one.
const TERMS = [
  [/eitus minevikus/i, ['eitus-minevikus']],
  [/lihtminevik|si-minevik|i-minevik/i, ['lihtminevik']],
  [/täisminevik/i, ['taisminevik']],
  [/enneminevik/i, ['enneminevik']],
  [/ajavorm|kolm minevikku/i, ['ajavormid-tekstis']],
  [/olevik ja eitus/i, ['olema-olevik-eitus']],
  [/pööramine|pöördelõp/i, ['poorded']],
  [/mitmuse omastav|omastav\S* mitmus/i, ['mitmuse-omastav']],
  [/mitmuse osastav|osastav\S* mitmus/i, ['mitmuse-osastav']],
  [/nimetav\S* mitmus|mitmuse nimetav/i, ['nimetav-mitmus']],
  [/14 käänet|neliteist käänet/i, ['neliteist-kaanet']],
  [/astmevaheldus/i, ['astmevaheldus']],
  [/lühike sisseütlev/i, ['lyhike-sisseutlev']],
  [/kohanim/i, ['kohanimed']],
  [/sihitis/i, ['sihitis']],
  [/rektsioon/i, ['rektsioon']],
  [/kaasaütlev|ilmaütlev/i, ['ilmautlev-kaasautlev']],
  [/olev\S* kää|saav\S* kää/i, ['olev-saav']],
  [/omastav/i, ['omastav']],
  [/osastav|partitiiv/i, ['osastav-kogused']],
  [/kohakää|sisekohak|väliskohak|sisseütlev|seesütlev|seestütlev|alaleütlev|alalütlev|alaltütlev/i, ['kohakaanded']],
  [/ühildu/i, ['uhildumine']],
  [/arvsõna|järgarv/i, ['arvsonad']],
  [/kellaa(eg|ja)/i, ['kellaaeg']],
  [/käskiv/i, ['kaskiv-koneviis']],
  [/viisakas palve/i, ['viisakas-palve', 'tingiv-koneviis']],
  [/tingiv/i, ['tingiv-koneviis']],
  [/kaud\S+ kõne|vat-vorm/i, ['kaudne-kone']],
  [/umbisikul|tegumood/i, ['umbisikuline', 'isikuline-umbisikuline']],
  [/kõneviisid|modaalsus/i, ['koneviisid']],
  [/ma-vorm käändes|mas-vorm|mast-vorm|mata-vorm|-mas, -mast/i, ['ma-tegevusnime-vormid']],
  [/ma- (ja|või) da-|ma-tegevusnim|da-tegevusnim|ma-infinitiiv|da-infinitiiv/i, ['ma-da-tegevusnimi']],
  [/modaalverb/i, ['modaalverbid']],
  [/des-vorm/i, ['des-vorm']],
  [/lauselühend|lühendatud tarind/i, ['lyhendatud-tarindid', 'des-vorm']],
  [/kesksõn/i, ['kesksonad', 'lyhendatud-tarindid']],
  [/nominalis|nimisõnasta|mine-nimisõna/i, ['nominalisatsioon']],
  [/infostruktuur/i, ['sonajarg-infostruktuur', 'sonajarg']],
  [/sõnajär/i, ['sonajarg', 'sonajarg-infostruktuur']],
  [/relatiiv|suhtesõna/i, ['relatiivlaused']],
  [/kõrvallause/i, ['korvallaused', 'relatiivlaused']],
  [/kui-lause|tingimuslause/i, ['kui-siis']],
  [/põhjus ja tagajärg/i, ['pohjus-tagajarg']],
  [/ühendverb|ühendtegusõn/i, ['uhendverbid']],
  [/võrdlusaste|keskvõrre|ülivõrre/i, ['vordlemine', 'vordlusaste']],
  [/küsisõna|küsilause/i, ['kusisonad']],
  [/isikuli\S+ asesõna/i, ['asesonad']],
  [/viiteselgus/i, ['viiteselgus']],
  [/kaassõna/i, ['kaassonad-koht', 'kaassonad']],
  [/sidend|sidesõna/i, ['sidendid']],
  [/paralleelvorm|stiilivariant/i, ['stiilivariandid']],
  [/kirjavahemär/i, ['liitlause-koma', 'kirjavahemargid']],
  [/tuleviku väljend/i, ['tulevik']],
];

// FORMS: how the course titles its rule boxes without the term — the question or the model forms of the rule („Märka:
// kus? kuhu? kust?”, „Märka: pean ootama, võin oodata”). Checked in the title only, after TERMS.
const FORMS = [
  [/kus\? kuhu\? kust\?|kust\? kus\? kuhu\?|kuhu\? kus\? kust\?|\blaual, lauale\b/i, ['kohakaanded']],
  [/\bkõrval\b.*\bvastas\b/i, ['kaassonad-koht']],
  [/\bkelle\?/i, ['omastav']],
  [/kui palju\?/i, ['osastav-kogused']],
  [/-ga, ilma|-ni, -ta, -ga/i, ['ilmautlev-kaasautlev']],
  [/\bkellena\b|\bjäin \S+ks\b|\bmuutuvad \S+ks\b/i, ['olev-saav']],
  [/mis kell\?|mis kellast mis kellani/i, ['kellaaeg']],
  [/mina → tema|\bma lähen, ta läheb\b/i, ['poorded']],
  [/^(pean|peab)\b.*\b(võin|võib|saan|saab|tohin|tohi|oskan)\b/i, ['modaalverbid']],
  [/\btahan\b.*\bhakkan\b/i, ['tahan-hakkan']],
  [/\bmeeldib\b/i, ['meeldima']],
  [/pane — pange|tulge sisse|täitke vorm|palun korrake!/i, ['kaskiv-koneviis']],
  [/\bma, da ja nende vormid\b|\bkäin \S+mas\b/i, ['ma-tegevusnime-vormid']],
  [/\btehti\b|\S{3,}takse\b|\bavaldati\b|kes seda teeb\? ei ole tähtis/i, ['umbisikuline', 'isikuline-umbisikuline']],
  [/\bolevat\b|\bta ütles, et\b|teise sõnu edasi/i, ['kaudne-kone']],
  [/\boli (selleks ajaks |juba |enne )*juhtunud\b/i, ['enneminevik']],
  [/\bolen käinud\b/i, ['taisminevik']],
  [/\beile\b|\bkäisin\b|\btulin\b/i, ['lihtminevik']],
  [/\bhomme lähen\b|tulevik/i, ['tulevik']],
  [/-ks\b|\boleks\b|\bsaaksite\b|\bpaluksin\b/i, ['tingiv-koneviis']],
  [/\bkui\s?…,? siis\b|\bkui \S+,? siis\b/i, ['kui-siis']],
  [/\bsest\b,? (ja )?\bkuna\b/i, ['sest-kuna']],
  [/tegusõna valib käände|mida tegusõna nõuab|tahavad oma käänet|tegusõna ja kääne|tegusõnad ja nende kääne|huvitun millest/i, ['rektsioon']],
  [/\b(kehtiv|tellitud|makstud)\b/i, ['kesksonad', 'lyhendatud-tarindid']],
  [/tegusõnast nimisõnaks/i, ['nominalisatsioon']],
  [/lause algu|lause algab|\bsõitsin ma\b|\bräägin ma\b/i, ['sonajarg']],
  [/\S+, (kes|mis)\s?…|\bkes ja mis\b|kes, kelle, mis, mille/i, ['relatiivlaused']],
  [/võrdle|võrrel|võrdlus|\b\S+m kui\b/i, ['vordlemine', 'vordlusaste']],
  [/küsimuse tüüp/i, ['kusisonad']],
  [/kes on „ta”/i, ['viiteselgus']],
  [/mõtteid siduda|\bsillad\b/i, ['sidendid']],
  [/\bkoma\b/i, ['liitlause-koma', 'kirjavahemargid']],
];

const first = (table, text, level) => {
  for (const [re, ids] of table) {
    if (!re.test(text)) continue;
    const rule = pick(ids, level);
    if (rule) return rule;
  }
  return null;
};

// boxes that are no rule: a picture prompt, a reminder for the teacher, a box that is a scheme itself
const NO_RULE_TITLE = /^\s*(vaata pilti|nb!|skeem|õpetajale)\b/i;
// what may stand before the term at the start of a line: „1. ”, „Kordamine (B1): ”, „B2: ”, „Mida? → ”
const LINE_PREFIX = /^\s*(?:\d+\.\s*)?(?:(?:kordamine|meeldetuletus)[^:]{0,12}:\s*)?(?:(?:A2|B1|B2|C1):\s*)?(?:[^→:]{1,16}\?\s*→\s*)?/i;
const plain = (text) => String(text || '').replace(/[*_`$]/g, '');

/**
 * The catalogue rule whose scheme belongs next to a „Märka!” block, or null.
 * `data`: the block's data ({ title, lines, schemeOff?, schemeRule? }); `level`: the sheet's level (meta.level).
 */
export function schemeRuleForNotice(data, { level = '' } = {}) {
  if (!data || data.schemeOff || data.ownRule) return null;
  if (data.schemeRule) {
    const chosen = ruleById(data.schemeRule);
    return chosen?.scheme ? chosen : null;
  }
  const base = sheetLevel(level);
  if (base === null) return null;
  const title = plain(data.title);
  if (NO_RULE_TITLE.test(title)) return null;
  // „Jaam 3 · Märka: pean ootama, võin oodata” → „pean ootama, võin oodata”
  const core = title.replace(/^\s*jaam \d+\s*·\s*/i, '').replace(/^\s*märka\s*[:!]?\s*/i, '');
  const named = first(TERMS, core, base) || first(FORMS, core, base);
  if (named) return named;
  // the title names no rule: the first line of the box that starts with a grammar term („Mida? → osastav: …”,
  // „Täisminevik = olema + -nud”). A term inside an example sentence is not the box's topic.
  for (const line of plain(data.lines).split('\n')) {
    const head = line.replace(LINE_PREFIX, '');
    for (const [re, ids] of TERMS) {
      const found = re.exec(head);
      if (!found || found.index > 0) continue;
      const rule = pick(ids, base);
      if (rule) return rule;
    }
  }
  return null;
}

// does the automatic choice find a scheme (the editor shows the „Skeem” fields only then, or when one is chosen by hand)
export const autoSchemeRule = (data, options) => schemeRuleForNotice({ ...data, schemeOff: false, schemeRule: '' }, options);
