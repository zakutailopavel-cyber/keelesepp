#!/usr/bin/env python3
"""„Kuidas õpilane räägib”: a learner's speech profile from a lesson transcript, free and offline, without AI.

Vabamorf (EstNLTK 1.7.5) tags every word the learner said; small rules then find the constructions the learner uses
(cases, tenses, ma-/da-infinitive, questions, negation, V2 word order, subordinate clauses) and the 12 typical errors of
Russian-speaking learners (V2, agreement, negation, ma/da, direction case, numeral/palju + partitive, object case,
„mina meeldib”, non-existent forms, täisminevik with a past time, „aru saama” government).

The transcriber (index.js → speechProfile.js) runs it after the lesson analysis and saves the result as
`lessonRecordings/{id}.analysis.profile`. Input on stdin, output on stdout, both JSON:

    echo '{"lines": [{"text": "Eile ma läksin poodi.", "startMs": 1000, "prev": "Mida sa eile tegid?"}],
           "sources": ["the text of the lesson worksheet …"]}' | python3 profile.py

`lines` are only the learner's own (Estonian) lines; `prev` is the teacher's line right before (optional), `sources` the
texts of the lesson's worksheets (optional). Output: {"profile": {...}} or {"profile": null} when there is too little
speech. Prototype and research: docs/review/tunnianaluus-sygav-2026-12/RAPORT.md (PR „sügav analüüs”).
Tests (fictional lessons only, never real transcripts — the repository is public): `python3 -m pytest test_profile.py`.

Version 2 (owner 2026-12-09, „если это будет точное — да”), so that the level formula is not fooled:
- a sentence the learner reads aloud from the worksheet or repeats after the teacher (≥ 70 % of its word n-grams are in
  the worksheet texts or the teacher's line before) is left out of everything and only counted in `readAloud`;
- revision 1 (2026-12-10, analyzer check on a real lesson): the speech recogniser spoils read-aloud text (median exact
  n-gram overlap of read sentences was 0.31), so a sentence also counts as read when ≥ 60 % of its content words
  (≥ 5 of them, 5-letter stems, without small function words) come IN THE SAME ORDER inside a short window of one
  worksheet text (`read_fuzzy`). A learner's own answer that reuses the sheet's words scored ≤ 0.5 on the checked lessons;
  revision 1 also stops three false alarms: V2 on a subject with its own attribute („Selle koha teade tuleb”, „Haigusega
  inimene peab”, „Linn või vald korraldab”), „tuleb/tuli/tuleks + da” as a ma/da error, and „vale vorm” on the map row
  „Lihtminevik”. The version stays 2 (`revision` tells the profiles apart); old profiles change only by a backfill;
- revision 2 (2026-12-10, the methodist's review of the same lesson): three new error rules — missing „on” in a clause
  with a subject and a predicative but no verb (`copula`), „väga + keskvõrre” (`comp`; a comparative with nothing to
  compare to is only a hint in `hints`, no weight), „sellest” opening a clause as a reason instead of „seepärast”
  (`conn`, replaces the V2 alarm of that sentence); an unknown form close to a worksheet word („elanikute” ~
  „elanikke”) is `lessonForm` (the learner's form of the lesson word), not `form`; `learningPoints` (teacher only, no
  weight): ≥ 3 different tries of one word in a row. With {"gec": [...]} on stdin it judges GEC corrections instead
  (`gec_guard`, called by gecGuard.js: a made-up word is dropped, a partitive made nominative is „check”);
- sentence length and the subordinate share are measured on the learner's own statements (sentences of ≥ 3 words);
  short answers („jah”, „ei tea”, „okei”) are counted apart in `shortAnswers`;
- a case or a tense counts as a kind the learner uses only when it occurs ≥ 3 times and ≥ 0.5 times per 100 words
  (one accidental täisminevik is not a tense; a long lesson does not get more kinds just by being long);
- word levels are found also in the installed copy (`./didactics`, as analysis.js), by form, lemma, -mine noun or a
  compound of two listed parts (the same order as analysis.js `wordLevel`); `vocabulary.aboveA1` = % of the leveled
  words above A1.

Informative measures `info` (owner 2026-12-09, research arendaja 2026-12-09 23:04): NO weight in the level, the version
stays 2 and speechLevel.js does not read them; checked again on 2027-01-06 against ≥ 20 owner ratings
(tools/speech-calibration; docs/LESSON_RECORDING.md „Informatiivsed mõõdikud (kaalu pole)”):
- `longTurnShare` = % of the learner's own words (not read, not repeated) said in turns of ≥ 20 own words; a turn =
  the learner's lines with no teacher line between (`turn` from speechProfile.js; without it, consecutive lines with
  the same `prev`);
- `lexB1Share` = % of the distinct content lemmas (S, V, A, D) with a level that are B1 or higher;
- `b2Connectors` = connectors of the B2 list (INFO_CONNECTORS) per 100 own words.
"""
import json
import os
import re
import sys
from collections import Counter
from difflib import SequenceMatcher
from pathlib import Path

from estnltk import Text

sys.path.insert(0, str(Path(__file__).resolve().parent))   # fluency.py next to this file (also when loaded by path)
from fluency import errors_by_sentence, fluency_measures  # noqa: E402
from estnltk.vabamorf.morf import Vabamorf, spellcheck

VERSION = 2
ENGINE = 'estnltk-1.7.5-vabamorf'
HERE = Path(__file__).resolve().parent
# the level word lists: $DIDACTICS_DIR, the installed copy (~/KeeleSeppTranscriber/app/didactics, made like
# analysis.js DIDACTICS_DIRS) or the repository; v1 looked only in the repository, so on the Mac every word was „—”
DIDACTICS_DIRS = [Path(p) for p in [os.environ.get('DIDACTICS_DIR')] if p] + [
    HERE / 'didactics', HERE.parents[1] / 'crm-v2/src/features/worksheet-studio/didactics']
LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
MIN_WORDS = 20          # less learner speech than this → no profile (nothing to say about a lesson of „jah, ei”)
MAX_EXAMPLES = 3        # example sentences per error kind and good examples (the document stays small)
MAX_TEXT = 200          # characters of one example sentence
STATEMENT_WORDS = 3     # a sentence of at least this many words is the learner's own statement, shorter = a short answer
KIND_MIN = 3            # a case / tense counts as used only with at least this many occurrences …
KIND_PER100 = 0.5       # … and at least this many per 100 learner words
READ_OVERLAP = 0.7      # this share of a sentence's word n-grams in the worksheet / the teacher's line = read or repeated
READ_MIN_WORDS = 3      # shorter sentences are not checked (their n-grams are everywhere)
READ_FUZZY = 0.6        # revision 1: this share of the content-word stems in the same order in a worksheet window = read
READ_FUZZY_MIN = 5      # … only for sentences with at least this many content words (shorter ones match by chance)
STEM = 5                # letters of a word kept for the fuzzy match (case endings and misheard endings are ignored)
FUZZY_STOP = {'ja', 'on', 'et', 'ma', 'sa', 'see', 'kui', 'ei', 'ka', 'ta', 'mis', 'kes', 'aga', 'või', 'oma', 'siis', 'seda',
              'selle', 'nii', 'nad', 'me', 'te', 'mina', 'sina', 'tema', 'kas', 'veel', 'väga', 'ole', 'olen', 'oli', 'okei',
              'jah', 'noh', 'mhm', 'no', 'siin', 'seal'}
REVISION = 3            # 1: fuzzy read-aloud, V2 attribute, tuleb + da, map (2026-12-10); 2: methodist's review (below)
#                         3: ASR audit (2026-12-18): an error on a word the recogniser was not sure of is not counted
LONG_TURN_WORDS = 20    # info.longTurnShare: a turn of at least this many own words is a long turn
# info.b2Connectors: connectors that grow only from B2 on (EVKK medians per 100 words: A2 0, B1 0, B2 0.4, C1 0.8)
INFO_CONNECTORS = {'seega', 'sellegipoolest', 'kuigi', 'samas', 'ometi', 'seetõttu', 'siiski', 'pealegi', 'niisiis',
                   'järelikult', 'nimelt', 'muide', 'eelkõige', 'ent', 'mistõttu', 'kusjuures', 'vaatamata', 'olenemata',
                   'seevastu', 'sealjuures', 'seejuures', 'lisaks', 'samuti', 'vastupidi', 'eriti', 'hoopis', 'vähemalt',
                   'isegi', 'kuna', 'teisalt', 'ühelt', 'teiselt', 'igatahes'}

# ── word lists for the rules ──
PERS_NOM = {'mina': '1sg', 'ma': '1sg', 'sina': '2sg', 'sa': '2sg', 'tema': '3sg', 'ta': '3sg', 'meie': '1pl', 'me': '1pl',
            'teie': '2pl', 'te': '2pl', 'nemad': '3pl', 'nad': '3pl'}
PERSON_FORMS = {'1sg': {'n', 'sin', 'ksin'}, '2sg': {'d', 'sid', 'ksid'}, '3sg': {'b', 's', 'ks'}, '1pl': {'me', 'sime', 'ksime'},
                '2pl': {'te', 'site', 'ksite'}, '3pl': {'vad', 'sid', 'ksid', 'ks'}}
FINITE = {'n', 'd', 'b', 'me', 'te', 'vad', 'sin', 'sid', 's', 'sime', 'site', 'ksin', 'ksid', 'ks', 'ksime', 'ksite', 'neg', 'takse', 'ti'}
PRESENT = {'n', 'd', 'b', 'me', 'te', 'vad'}
PAST = {'sin', 'sid', 's', 'sime', 'site'}
MA_INF = {'ma', 'mas', 'mast', 'maks', 'mata'}
NEEDS_MA = {'pidama', 'hakkama', 'minema', 'tulema', 'harjuma', 'õppima', 'aitama', 'jääma', 'kutsuma', 'käima'}
NEEDS_DA = {'tahtma', 'oskama', 'võima', 'saama', 'armastama', 'meeldima', 'proovima', 'püüdma', 'unustama', 'otsustama',
            'lootma', 'julgema', 'tohtima', 'suutma', 'plaanima', 'kavatsema', 'soovima', 'viitsima'}
NECESSIVE_FORMS = {'b', 's', 'ks', 'nud', 'vat'}   # tulema + da-infinitive in these forms = necessity, not an error
MOTION = {'minema', 'tulema', 'sõitma', 'lendama', 'jooksma', 'kolima', 'kõndima', 'tormama'}
TIME_NOUNS = {'kell', 'aeg', 'tund', 'minut', 'päev', 'nädal', 'kuu', 'aasta', 'kord', 'hommik', 'õhtu'}
TRANSITIVE = {'ostma', 'lugema', 'leidma', 'vaatama', 'tegema', 'sööma', 'jooma', 'õppima', 'teadma', 'otsima', 'tellima',
              'nägema', 'kirjutama', 'armastama', 'ootama', 'võtma', 'andma', 'tooma', 'müüma', 'kuulama', 'küsima',
              'koristama', 'pesema', 'tundma', 'kasutama', 'parandama'}
ATELIC = {'vaatama', 'otsima', 'armastama', 'ootama', 'kuulama', 'teadma', 'tundma', 'õppima', 'kasutama'}
SUBORD = {'et', 'kui', 'sest', 'kuna', 'kuigi', 'kuni', 'mis', 'kes', 'mida', 'mille', 'kus', 'kuhu', 'kust', 'kuidas', 'millal', 'miks', 'kas'}
# words before the verb that do not take the first place (V2): conjunctions and discourse particles; revision 1 adds the
# spoken „no / nu / okei / ahah / mhm” („No ma kutsun.” is not a word-order error)
CONJ = {'ja', 'aga', 'või', 'ning', 'kuid', 'jah', 'ei', 'tere', 'aitäh', 'oo', 'noh', 'nojah', 'no', 'nu', 'noo', 'okei', 'ok',
        'ahah', 'ahaa', 'aha', 'mhm'}
QWORDS = {'kes', 'mis', 'kus', 'kuhu', 'kust', 'millal', 'miks', 'kuidas', 'kas', 'mitu', 'milline', 'missugune', 'kui'}
PAST_TIME = re.compile(r'\b(eile|üleeile|eelmisel|möödunud|eelmine|mullu|\d{4}\. aastal)\b', re.I)
CASE_ET = {'n': 'nimetav', 'g': 'omastav', 'p': 'osastav', 'ill': 'sisseütlev', 'adt': 'sisseütlev', 'in': 'seesütlev',
           'el': 'seestütlev', 'all': 'alaleütlev', 'ad': 'alalütlev', 'abl': 'alaltütlev', 'tr': 'saav', 'ter': 'rajav',
           'es': 'olev', 'ab': 'ilmaütlev', 'kom': 'kaasaütlev'}
KIND_ET = {'v2': 'sõnajärg (V2)', 'agree': 'ühildumine', 'neg': 'eitus', 'inf': 'ma-/da-vorm', 'dir': 'kuhu? -sse/-le',
           'num': 'arvsõna + osastav', 'palju': 'palju + osastav', 'obj': 'sihitise kääne', 'meeldima': 'mulle meeldib',
           'form': 'vale vorm', 'tense': 'aja valik', 'gov': 'rektsioon', 'order': 'määrsõna koht', 'vocab': 'sõnavalik',
           'missing': 'sõna puudu'}
KIND_ET.update({'copula': '„on” puudu', 'comp': 'väga + keskvõrre', 'conn': 'põhjus: seepärast, mitte sellest',
                'lessonForm': 'tunni sõna vale vorm'})
RULE_KINDS = {'v2', 'agree', 'neg', 'inf', 'dir', 'num', 'palju', 'obj', 'meeldima', 'form', 'tense', 'gov', 'copula', 'comp',
              'conn', 'lessonForm'}

# ── revision 2 (methodist's review 2026-12-10, docs/LESSON_RECORDING.md „Analyzer fixes 2”) ──
# missing „on” („Dokumendi asjad väga aeglased.”): a statement of ≥ 3 words with no verb at all, a subject (noun or
# pronoun in the nominative) and after it a predicative adjective / comparative (not followed by a noun) or a final adverb
COPULA_SKIP_SUBJ = {'kõik', 'mis', 'kes', 'too'}   # „Kõik hästi / korras” is a set phrase, „mis/kes” ask
COPULA_SKIP_PRED = {'väga', 'nii', 'liiga', 'ka', 'ju', 'siis', 'veel', 'ainult', 'juba', 'kõige', 'ikka', 'just', 'nüüd',
                    'praegu', 'täna', 'eile', 'homme', 'seal', 'siin', 'kus', 'mitte', 'vist', 'muidugi', 'jah', 'ei', 'okei',
                    'no', 'noh', 'aga', 'ja', 'või', 'samuti', 'kindlasti', 'tegelikult', 'kuidas', 'nagu', 'sest'}
# a comparative that already compares („palju kiirem”, „kiirem kui”, „minust vanem”) or a fixed comparative word;
# without any of these it is only a hint (an ellipsis „Ma tahan suuremat korterit” is normal Estonian), not an error
COMP_MARKERS = {'kui', 'palju', 'veel', 'natuke', 'veidi', 'pisut', 'aina', 'üha', 'järjest', 'märksa', 'tunduvalt',
                'oluliselt', 'mida', 'seda', 'kõige', 'korda', 'võrreldes', 'võrrelda', 'kumb', 'kumma', 'pigem', 'hoopis',
                'kaugelt', 'tublisti', 'kaks', 'kolm'}
COMP_FIXED = {'parem', 'halvem', 'suurem', 'väiksem', 'vanem', 'noorem', 'hilisem', 'varasem', 'edasisem', 'ülem', 'alam',
              'eelmine', 'järgmine', 'keskmine', 'enam', 'rohkem', 'vähem'}
# „Sellest …” at the start as a reason („Sellest ma pöördusin politseisse” → „Seepärast …”) — not when a verb of the
# sentence takes the elative („Sellest me räägime”, „Sellest sai hea film”) or an elative noun follows („Sellest ajast”)
ELATIVE_VERBS = {'rääkima', 'kirjutama', 'mõtlema', 'teadma', 'saama', 'unistama', 'loobuma', 'huvituma', 'sõltuma',
                 'olenema', 'kuulma', 'lugema', 'rõõmustama', 'hoolima', 'keelduma', 'vabanema', 'tulenema', 'järeldama',
                 'piisama', 'sündima', 'tegema', 'arvama', 'hoiduma', 'algama', 'alustama', 'jutustama', 'teatama',
                 'teavitama', 'informeerima', 'küsima', 'õppima', 'puuduma', 'möödama', 'aru', 'kahju', 'puudu', 'üle'}
CONN_LEAD = {'ja', 'aga', 'no', 'noh', 'nii', 'et', 'siis', 'okei'}
LESSON_FORM_MIN = 4      # an unknown word is a form of a sheet word when they share this many first letters …
LESSON_FORM_RATIO = 0.7  # … and are this similar (difflib ratio): „elanikute” ~ „elanikke” (0.82)
# „учебная точка” (learning point): the learner tries ≥ 3 different forms of one word in a row („Elanikuid. —
# Eleanike. — Elanikke.”) within LP_SPAN_MS, at least two of the tries in short answers (≤ LP_SHORT words)
LP_MIN_FORMS = 3
LP_SPAN_MS = 120000
LP_SHORT = 3
LP_GAP = 2               # at most this many other learner sentences between two tries
LP_MAX = 5


_LEVELS = None


def didactics_dir():
    return next((d for d in DIDACTICS_DIRS if (d / 'levelForms.A1.json').exists()), None)


def load_levels():
    """word form → the first level (A1…C1) whose list has it (levelForms.*.json, EKI etLex forms). {} without the lists."""
    global _LEVELS
    if _LEVELS is None:
        _LEVELS = {}
        d = didactics_dir()
        for lvl in LEVELS if d else []:
            f = d / f'levelForms.{lvl}.json'
            if f.exists():
                for w in json.loads(f.read_text(encoding='utf-8'))['forms'].split('\n'):
                    if w:
                        _LEVELS.setdefault(w.lower(), lvl)
    return _LEVELS


_MINE = re.compile(r'^(.{2,})mi(ne|se|st|sel|sele|selt|ses|sesse|sest|seks|seni|sena|seta|sega|sed|ste|si|sid|sile|sil|silt|sis|sisse|sist|siks)$')


def word_level(low, lemma, levels):
    """The level of a word as analysis.js wordLevel finds it (form, -mine noun → its verb, compound of two listed
    parts), plus the lemma Vabamorf gave (a form the lists do not have). None = not in the lists."""
    if not levels or not low:
        return None
    if low in levels:
        return levels[low]
    lem = str(lemma or '').lower().replace('_', '').replace('=', '')
    if lem and lem in levels:
        return levels[lem]
    m = _MINE.match(low)
    if m and f'{m.group(1)}ma' in levels:
        return levels[f'{m.group(1)}ma']
    for i in range(3, len(low) - 2):
        a, b = levels.get(low[:i]), levels.get(low[i:])
        if a and b:
            return max(a, b, key=LEVELS.index)
    return None


# ── read aloud / repeated: word n-grams of the worksheet texts and of the teacher's line before ──
def norm_words(text):
    return re.findall(r'[^\W\d_]+', str(text or '').lower())


def ngram_size(n_words):
    return 3 if n_words >= 6 else 2


def ngrams(words, n):
    return {tuple(words[i:i + n]) for i in range(len(words) - n + 1)}


def source_grams(texts):
    """{2: set of bigrams, 3: set of trigrams} of the given texts (each text on its own: no n-gram across two texts)."""
    out = {2: set(), 3: set()}
    for t in texts or []:
        w = norm_words(t)
        out[2] |= ngrams(w, 2)
        out[3] |= ngrams(w, 3)
    return out


def read_overlap(sentence, grams):
    """The share of the sentence's word n-grams found in `grams` (0 for sentences under READ_MIN_WORDS words)."""
    w = norm_words(sentence)
    if len(w) < READ_MIN_WORDS:
        return 0.0
    n = ngram_size(len(w))
    own = [tuple(w[i:i + n]) for i in range(len(w) - n + 1)]
    return sum(1 for g in own if g in grams[n]) / len(own) if own else 0.0


def stems(text):
    """The content-word stems of a text for the fuzzy read-aloud match (words of ≥ 3 letters, no function words)."""
    return [w[:STEM] for w in norm_words(text) if len(w) >= 3 and w not in FUZZY_STOP]


def _lcs(a, b):
    prev = [0] * (len(b) + 1)
    for x in a:
        cur = [0]
        for j, y in enumerate(b):
            cur.append(prev[j] + 1 if x == y else max(prev[j + 1], cur[j]))
        prev = cur
    return prev[-1]


def read_fuzzy(sentence, source_stems):
    """The share of the sentence's content-word stems found in the same order inside one window (2 × n + 4 stems) of one
    worksheet text; 0 for sentences with fewer than READ_FUZZY_MIN content words. `source_stems`: [stems(text), …]."""
    w = stems(sentence)
    if len(w) < READ_FUZZY_MIN:
        return 0.0
    need, best, width = set(w), 0.0, 2 * len(w) + 4
    for s in source_stems:
        pos = [p for p, x in enumerate(s) if x in need]
        if len({s[p] for p in pos}) / len(w) <= best:
            continue
        for p in pos:
            best = max(best, _lcs(w, s[p:p + width]) / len(w))
    return best


def tokens_of(sentence):
    t = Text(sentence).tag_layer('morph_analysis')
    out = []
    for w in t.morph_analysis:
        a = w.annotations[0]
        # after a personal pronoun in the nominative a word that can be a finite verb is the verb („ma joon”, „ta pead”)
        # (the disambiguator keeps one reading, so the word is analysed again alone, without disambiguation)
        prev = out[-1] if out else None
        if prev and prev['low'] in PERS_NOM and a['partofspeech'] != 'V':
            readings = Vabamorf.instance().analyze([w.text], disambiguate=False, guess=True)[0]['analysis']
            verb = next((b for b in readings if b['partofspeech'] == 'V' and b['form'] in FINITE), None)
            if verb is not None:
                a = verb
                prev['form'] = 'sg n' if prev['pos'] == 'P' else prev['form']
        out.append({'text': w.text, 'low': w.text.lower(), 'lemma': a['lemma'], 'pos': a['partofspeech'], 'form': a['form']})
    words = [x['text'] for x in out if x['pos'] != 'Z']
    known = {s['text']: s['spelling'] for s in spellcheck(words, suggestions=False)} if words else {}
    for x in out:
        x['known'] = known.get(x['text'], True)
    return out


def case_of(tok):
    f = tok['form']
    if tok['pos'] not in ('S', 'H', 'A', 'P', 'N', 'C', 'U', 'O') or not f:
        return None
    parts = f.split()
    return parts[-1] if parts[-1] in CASE_ET else None


def is_finite(tok):
    return tok['pos'] == 'V' and tok['form'] in FINITE


def clauses_of(toks):
    """Split a sentence at commas and coordinating/subordinating words; each clause knows its opening word."""
    out, cur, opener = [], [], None
    for t in toks:
        if t['text'] == ',' or (t['pos'] == 'J' and t['low'] in ('ja', 'aga', 'sest', 'et', 'kui', 'kuid', 'ning', 'kuna', 'kuigi') and cur):
            if cur:
                out.append({'opener': opener, 'toks': cur})
            cur, opener = [], (t['low'] if t['text'] != ',' else None)
            continue
        if t['pos'] == 'Z':
            continue
        if not cur and opener is None and t['low'] in SUBORD:
            opener = t['low']
            if t['low'] in ('mis', 'kes', 'mida', 'mille', 'kus', 'kuhu', 'kust', 'kuidas', 'millal', 'miks'):
                cur.append(t)
            continue
        cur.append(t)
    if cur:
        out.append({'opener': opener, 'toks': cur})
    return out


# ── revision 2 detectors (methodist's review 2026-12-10) ──
def sheet_vocabulary(sources):
    """The worksheet words by their first LESSON_FORM_MIN letters: {prefix: {word, …}} (for `sheet_form`)."""
    out = {}
    for t in sources or []:
        for w in norm_words(t):
            if len(w) >= LESSON_FORM_MIN:
                out.setdefault(w[:LESSON_FORM_MIN], set()).add(w)
    return out


def sheet_form(low, sheet):
    """The worksheet word an unknown form is closest to („elanikute” → „elanikke”), or None: same first letters and a
    difflib ratio ≥ LESSON_FORM_RATIO. Then the learner tried a word of the lesson, not recogniser garbage."""
    if not sheet or len(low) < LESSON_FORM_MIN:
        return None
    best, score = None, LESSON_FORM_RATIO
    for w in sorted(sheet.get(low[:LESSON_FORM_MIN], ())):
        r = SequenceMatcher(None, low, w).ratio()
        if w != low and r >= score:
            best, score = w, r
    return best


def missing_copula(words, is_question):
    """„Dokumendi asjad väga aeglased.” (one clause): no verb at all, a nominative subject and after it a predicative adjective (not
    before a noun) or a final adverb → the evidence, else None."""
    if is_question or len(words) < STATEMENT_WORDS or words[0]['low'] in SUBORD:
        return None
    if any(t['pos'] == 'V' or t['low'] in ('ei', 'pole', 'polnud') for t in words):
        return None
    # a fragment of a subordinate clause („…, et parasjagu”) or a misheard word / letter: not judged
    if any(t['low'] in SUBORD or not t['known'] or len(t['low']) == 1 for t in words):
        return None
    subj = None
    for i, t in enumerate(words):
        if subj is None:
            if t['pos'] in ('S', 'P') and case_of(t) == 'n' and t['low'] not in COPULA_SKIP_SUBJ and t['lemma'] not in COPULA_SKIP_SUBJ:
                subj = i
            continue
        nxt = words[i + 1] if i + 1 < len(words) else None
        if (t['pos'] in ('A', 'C') and not (nxt and nxt['pos'] in ('S', 'H', 'A', 'C'))) or \
                (t['pos'] == 'D' and nxt is None and t['low'] not in COPULA_SKIP_PRED):
            return ' '.join(x['text'] for x in words[subj:i + 1])
    return None


def comparative(words, prev=''):
    """(error evidence, hint evidence): „väga + keskvõrre” („väga aeglasem”) is an error; a comparative with nothing it
    compares to (no „kui”, no „palju/veel …”, no elative before it, not in the teacher's line before) is only a hint."""
    error = hint = None
    lows = {t['low'] for t in words}
    prev_words = set(norm_words(prev))
    for i, t in enumerate(words):
        if t['pos'] != 'C':
            continue
        if i and words[i - 1]['low'] == 'väga':
            error = error or f"väga {t['text']}"
            continue
        if t['low'] in COMP_FIXED or t['lemma'] in COMP_FIXED or lows & COMP_MARKERS:
            continue
        if i and case_of(words[i - 1]) == 'el':
            continue
        if prev_words & COMP_MARKERS or any(w[:5] == t['low'][:5] for w in prev_words):
            continue
        hint = hint or t['text']
    return error, hint


def sellest_reason(clauses):
    """„… ja sellest ma pöördusin politseisse”: a clause that opens with „sellest” used as „seepärast” → evidence."""
    for cl in clauses:
        ct = cl['toks']
        i = 0
        while i < len(ct) and ct[i]['low'] in CONN_LEAD:
            i += 1
        if i + 1 >= len(ct) or ct[i]['low'] != 'sellest' or cl['opener'] not in (None, 'ja', 'aga'):
            continue
        nxt = ct[i + 1]
        if nxt['low'] in ('et', 'kui', 'mis', 'kes', 'mida') or case_of(nxt) == 'el':
            continue
        if not any(t['pos'] == 'V' for t in ct) or any(t['lemma'] in ELATIVE_VERBS for t in ct):
            continue
        return f"sellest {nxt['text']}"
    return None


def analyse_sentence(sent, is_question, sheet=None, prev='', with_clauses=False):
    toks = tokens_of(sent)
    words = [t for t in toks if t['pos'] != 'Z']
    found = []   # (kind, evidence)
    uses = Counter()
    cls = clauses_of(toks)
    sentence_starts_sub = bool(cls) and cls[0]['opener'] in ('kui', 'kuna', 'kuigi', 'et')
    for ci, cl in enumerate(cls):
        ct = cl['toks']
        sub = cl['opener'] in SUBORD and cl['opener'] not in ('ja', 'aga')
        if cl['opener'] in ('et', 'kui', 'sest', 'kuna', 'kuigi'):
            uses[f"sub:{cl['opener']}"] += 1
        if ct and ct[0]['low'] in ('mis', 'kes', 'mida', 'mille') and ci > 0:
            uses['sub:mis/kes'] += 1
        fv = next((i for i, t in enumerate(ct) if is_finite(t)), None)
        # V2 in a main (not question) clause; „ei” clauses are left alone (subject before „ei” is normal in speech)
        if not sub and not is_question and fv is not None and ct[fv]['form'] != 'neg':
            before = ct[:fv]
            content = [t for t in before if t['low'] not in CONJ]
            if content:
                subj = content[-1]
                subj_is_pron = subj['lemma'] in ('mina', 'sina', 'tema', 'meie', 'teie', 'nemad') and case_of(subj) == 'n'
                subj_is_noun = subj['pos'] in ('S', 'H') and case_of(subj) == 'n'
                rest = content[:-1]
                # revision 1: the subject's own attributes are not a fronted adverbial — a genitive noun („Selle koha
                # teade”), a comitative / abessive noun („Haigusega inimene”, „Lasteta pere”) or a coordinated subject
                # („Linn või vald korraldab”); an adverbial in another case („Pühapäeval Mari ostis”) still is one
                coordinated = any(t['low'] in ('ja', 'või', 'ning', 'ega') for t in before)
                attr = all((t['pos'] in ('A', 'N', 'P') and case_of(t) in ('n', 'g'))
                           or (t['pos'] in ('S', 'H') and (case_of(t) in ('g', 'kom', 'ab') or (coordinated and case_of(t) == 'n')))
                           for t in rest)
                fronted = bool(rest) and (subj_is_pron or (subj_is_noun and not attr))
                if fronted:
                    found.append(('v2', ' '.join(t['text'] for t in before + [ct[fv]])))
                elif len(content) >= 1 and not (subj_is_pron or subj_is_noun) and content[0]['pos'] in ('D', 'S', 'A', 'P', 'N', 'K'):
                    # fronted adverbial with the verb right after it: correct V2 (the „Pühapäeval ostsin ma” type)
                    if any(case_of(t) not in (None, 'n') or t['pos'] == 'D' for t in content) and content[0]['lemma'] not in ('mina', 'mu', 'minu'):
                        uses['v2:ok'] += 1
            # main clause right after a fronted „kui/kuna/kuigi” clause: „Kui ma saan raha, ma ostan …”
            elif ci > 0 and sentence_starts_sub and not content and fv == 1 and ct[0]['lemma'] in PERS_NOM.keys() | {'mina', 'sina', 'tema', 'meie', 'teie', 'nemad'}:
                pass
            if ci == 1 and sentence_starts_sub and fv is not None and fv >= 1 and ct[fv - 1]['lemma'] in ('mina', 'sina', 'tema', 'meie', 'teie', 'nemad') and case_of(ct[fv - 1]) == 'n' and len([t for t in ct[:fv] if t['low'] not in CONJ]) == 1:
                found.append(('v2', ' '.join(t['text'] for t in ct[:fv + 1])))
        for i, t in enumerate(ct):
            # agreement: a personal pronoun right before/after a finite verb of another person
            if t['low'] in PERS_NOM and case_of(t) == 'n':
                for j in (i + 1, i - 1):
                    if 0 <= j < len(ct) and is_finite(ct[j]) and ct[j]['form'] not in ('neg', 'takse', 'ti'):
                        person = PERS_NOM[t['low']]
                        if ct[j]['form'] not in PERSON_FORMS[person] and not (person == '3pl' and ct[j]['form'] == 'vad'):
                            if ct[j]['lemma'] != 'meeldima':
                                found.append(('agree', f"{t['text']} {ct[j]['text']}"))
                        break
            # negation: „ei” + a finite non-negative form
            if t['low'] == 'ei' and t['form'] == 'neg':
                uses['neg'] += 1
                for u in ct[i + 1:i + 3]:
                    if u['pos'] == 'V':
                        if u['form'] in PRESENT | PAST:
                            found.append(('neg', f"ei {u['text']}"))
                        break
            # infinitives and their governing verb
            if t['pos'] == 'V' and t['form'] in MA_INF:
                uses['inf:ma'] += 1
            if t['pos'] == 'V' and t['form'] == 'da':
                uses['inf:da'] += 1
            if t['pos'] == 'V' and t['form'] not in MA_INF | {'da'} and (t['lemma'] in NEEDS_MA or t['lemma'] in NEEDS_DA):
                for u in ct[i + 1:i + 6]:
                    if u['pos'] == 'V' and u['form'] in MA_INF | {'da'}:
                        if u['low'] == 'süüa':
                            continue
                        need = 'ma' if t['lemma'] in NEEDS_MA else 'da'
                        got = 'ma' if u['form'] in MA_INF else 'da'
                        # revision 1: impersonal „tuleb / tuli / tuleks + da” = „one must” („Elukohast tuleb teatada”)
                        if t['lemma'] == 'tulema' and got == 'da' and t['form'] in NECESSIVE_FORMS:
                            break
                        if need != got:
                            found.append(('inf', f"{t['text']} … {u['text']}"))
                        break
                    if is_finite(u):
                        break
            # direction: a motion verb + inessive or a bare nominative/genitive place
            if t['pos'] == 'V' and t['lemma'] in MOTION and t['form'] not in MA_INF | {'da'}:
                for k, u in enumerate(ct[i + 1:i + 4]):
                    c = case_of(u)
                    if u['pos'] in ('S', 'H') and u['lemma'] not in TIME_NOUNS:
                        nxt = ct[i + 2 + k] if i + 2 + k < len(ct) else None
                        if c == 'in' or (c in ('n', 'g') and not (nxt and nxt['pos'] in ('S', 'H'))):
                            found.append(('dir', f"{t['text']} {u['text']}"))
                        break
            # numeral (not „üks”) + a plural noun
            if t['pos'] == 'N' and t['lemma'] not in ('üks',) and case_of(t) == 'n' and i + 1 < len(ct):
                u = ct[i + 1]
                if u['pos'] in ('S', 'A') and u['form'].startswith('pl'):
                    found.append(('num', f"{t['text']} {u['text']}"))
                elif u['pos'] in ('S', 'A') and u['form'] == 'sg p':
                    uses['num:ok'] += 1
            if t['low'] == 'palju' and i + 1 < len(ct):
                u = ct[i + 1]
                if u['pos'] in ('S', 'A') and case_of(u) == 'n':
                    found.append(('palju', f"palju {u['text']}"))
                elif u['pos'] in ('S', 'A') and case_of(u) == 'p':
                    uses['palju:ok'] += 1
            # „mina meeldib”
            if t['lemma'] == 'meeldima' and is_finite(t):
                if any(u['lemma'] in ('mina', 'sina', 'meie', 'teie') and case_of(u) == 'n' for u in ct if u is not t):
                    found.append(('meeldima', ' '.join(u['text'] for u in ct[:i + 1])))
                elif any(case_of(u) == 'all' for u in ct):
                    uses['meeldima:ok'] += 1
            # object case after a transitive verb: a nominative singular noun (any nominative after an atelic verb)
            if t['pos'] == 'V' and t['lemma'] in TRANSITIVE and t['form'] not in ('o', 'ge', 'gem', 'takse', 'ti', 'tud'):
                for u in ct[i + 1:i + 5]:
                    c = case_of(u)
                    if u['pos'] in ('S', 'H') and u['lemma'] not in TIME_NOUNS:
                        if c == 'n' and (u['form'] == 'sg n' or t['lemma'] in ATELIC):
                            found.append(('obj', f"{t['text']} … {u['text']}"))
                        elif c == 'p':
                            uses['obj:p'] += 1
                        break
                    if u['pos'] == 'V' or u['pos'] == 'J':
                        break
            # „aru saama” + a word that is not elative
            if t['lemma'] == 'aru' and any(u['lemma'] == 'saama' for u in ct):
                for u in ct[max(0, i - 2):i] + ct[i + 1:i + 3]:
                    if case_of(u) in ('n', 'p', 'g') and u['pos'] in ('P', 'S'):
                        found.append(('gov', f"{u['text']} aru"))
                        break
            # a word the speller does not know (non-existent form); names and acronyms left out. Revision 2: close to a
            # word of the lesson's worksheet („elanikute” ~ „elanikke”) = the learner's form of the lesson word
            if not t['known'] and not t['text'][:1].isupper() and t['pos'] not in ('H', 'Y', 'G'):
                near = sheet_form(t['low'], sheet)
                found.append(('lessonForm', f"{t['text']} (lehel: {near})") if near else ('form', t['text']))
        # täisminevik: present of „olema” + nud participle; with an explicit past time it is the wrong tense
        for i, t in enumerate(ct):
            if t['lemma'] == 'olema' and t['form'] in PRESENT and any(u['pos'] == 'V' and u['form'] == 'nud' for u in ct[i + 1:i + 4]):
                if not any(u['low'] == 'ei' for u in ct):
                    uses['täisminevik'] += 1
                    if PAST_TIME.search(' '.join(u['text'] for u in ct)):
                        found.append(('tense', ' '.join(u['text'] for u in ct[:i + 2])))
            if t['lemma'] == 'olema' and t['form'] in PAST and any(u['pos'] == 'V' and u['form'] == 'nud' for u in ct[i + 1:i + 4]):
                uses['enneminevik'] += 1
    for t in words:
        if t['pos'] == 'V' and t['form'] in PRESENT and t['lemma'] != 'olema' or (t['lemma'] == 'olema' and t['form'] in PRESENT):
            uses['olevik'] += 1
        if t['pos'] == 'V' and t['form'] in PAST:
            uses['lihtminevik'] += 1
        if t['pos'] == 'V' and t['form'] == 'nud' and any(u['low'] == 'ei' for u in words):
            uses['lihtminevik'] += 1
        if t['pos'] == 'V' and t['form'].startswith('ks'):
            uses['tingiv'] += 1
        c = case_of(t)
        if c:
            uses[f'case:{CASE_ET[c]}'] += 1
    if is_question:
        uses['küsimus'] += 1
    # revision 2: missing „on”, „väga + keskvõrre”, „sellest” as a reason; a comparative alone is only a hint
    hints = []
    # per clause: „Dokumendi asjad väga aeglased, sest see ongi aeglane.” misses „on” in its first clause
    copula = next((c for c in (missing_copula(cl['toks'], is_question) for cl in cls) if c), None)
    if copula:
        found.append(('copula', copula))
    comp_error, comp_hint = comparative(words, prev)
    if comp_error:
        found.append(('comp', comp_error))
    elif comp_hint and not is_question:
        hints.append(('compAlone', comp_hint))
    conn = sellest_reason(cls)
    if conn:   # the word order is not the problem there, the connector is
        found = [x for x in found if x[0] != 'v2'] + [('conn', conn)]
    # one error per kind per sentence (the teacher counts sentences, not tokens)
    seen, uniq = set(), []
    for k, ev in found:
        if k not in seen:
            seen.add(k)
            uniq.append((k, ev))
    return (words, uniq, uses, hints, cls) if with_clauses else (words, uniq, uses, hints)


def sentences(text):
    return [s.strip() for s in re.split(r'(?<=[.!?])\s+', text) if s.strip()]




def is_question_sentence(s):
    first = s.split()[0].lower().strip(',') if s.split() else ''
    return s.endswith('?') or first in QWORDS - {'kui'}


# the construction map the teacher sees: (key, name, use counters, error kinds)
MAP = [
    ('olevik', 'Olevik', ['olevik'], ['agree']),
    # revision 1: „vale vorm” (a word the speller does not know, often the recogniser's) is not a past-tense error;
    # it stays in the error list, but no row of the map gets it
    ('lihtminevik', 'Lihtminevik', ['lihtminevik'], []),
    ('taisminevik', 'Täisminevik', ['täisminevik'], ['tense']),
    ('eitus', 'Eitus (ei + vorm)', ['neg'], ['neg']),
    ('infinitiiv', 'ma-/da-vorm', ['inf:ma', 'inf:da'], ['inf']),
    ('v2', 'Sõnajärg: aeg ees → tegusõna teisena', ['v2:ok'], ['v2']),
    ('kysimus', 'Küsimused', ['küsimus'], []),
    ('korvallause', 'et-, kui-, sest-laused', ['sub:et', 'sub:kui', 'sub:sest'], []),
    ('siduvlause', 'mis-/kes-laused', ['sub:mis/kes'], []),
    ('osastav', 'Osastav (sihitis, arv, palju)', ['obj:p', 'num:ok', 'palju:ok'], ['obj', 'num', 'palju']),
    ('suund', 'Kuhu? -sse / -le', ['case:sisseütlev', 'case:alaleütlev'], ['dir']),
    ('meeldima', 'mulle meeldib', ['meeldima:ok'], ['meeldima']),
]


def construction_map(uses, error_kinds):
    """✓ uses (state 'uses') / ~ with errors ('errors', at least a quarter wrong) / — avoids ('avoids', 0–1 times)."""
    rows = []
    for key, name, use_keys, err_keys in MAP:
        n_use = sum(uses.get(k, 0) for k in use_keys)
        n_err = sum(error_kinds.get(k, 0) for k in err_keys)
        if n_use + n_err <= 1 and n_err == 0:
            state = 'avoids'
        elif n_err and n_err / max(1, n_use + n_err) >= 0.25:
            state = 'errors'
        else:
            state = 'uses'
        rows.append({'key': key, 'name': name, 'uses': n_use, 'errors': n_err, 'state': state})
    return rows


def clip(text):
    text = ' '.join(str(text or '').split())
    return text if len(text) <= MAX_TEXT else text[:MAX_TEXT - 1].rstrip() + '…'


def analyse_lines(lines, sources=None):
    """Per sentence of the learner's lines: its words, the errors found (kind, evidence) and the constructions used.
    A sentence read from the worksheet (`sources`) or repeated after the teacher (the line's `prev`) gets read=True."""
    grams = source_grams(sources)
    src_stems = [x for x in (stems(t) for t in sources or []) if x]
    sheet = sheet_vocabulary(sources)
    out = []
    turn, count, last_prev = None, 0, object()
    for li, line in enumerate(lines):
        text = str(line.get('text') or '').strip()
        if not text:
            continue
        # the turn (info.longTurnShare): given by speechProfile.js; else another teacher line before = a new turn
        if line.get('turn') is not None:
            turn = ('given', line.get('turn'))
        else:
            if line.get('prev') != last_prev:
                count += 1
            turn = ('prev', count)
        last_prev = line.get('prev')
        prev = source_grams([line.get('prev')]) if line.get('prev') else None
        # revision 3: the line's words the recogniser was not sure of (speechProfile.js `doubt`)
        doubt = {w for x in (line.get('doubt') or []) for w in norm_words(x)}
        w0 = 0   # the sentence's first word in the line's `text.split()` (fluency: the line's `wordMs`)
        for s in sentences(text):
            n = len(s.split())
            overlap = max(read_overlap(s, grams), read_overlap(s, prev) if prev else 0.0)
            fuzzy = overlap < READ_OVERLAP and read_fuzzy(s, src_stems) >= READ_FUZZY
            question = is_question_sentence(s)
            words, found, uses, hints, cls = analyse_sentence(s, question, sheet, line.get('prev') or '', with_clauses=True)
            if words:
                out.append({'text': s, 'startMs': line.get('startMs'), 'words': words, 'found': found, 'uses': uses,
                            'hints': hints, 'read': overlap >= READ_OVERLAP or fuzzy, 'fuzzy': fuzzy, 'turn': turn,
                            'doubt': doubt, 'line': li, 'w0': w0, 'w1': w0 + n, 'question': question,
                            'clauses': [{'opener': c['opener'], 'lows': [t['low'] for t in c['toks']],
                                         'lemmas': [t['lemma'] for t in c['toks'] if t.get('known', True)]} for c in cls]})
            w0 += n
    return out


def _same_word(a, b):
    """Two tries of one word: the same lemma (both known), or the same first 4 letters and similar enough
    („elanikuid” / „eleanike” / „elanikke”)."""
    if a['low'] == b['low']:
        return True
    if a['known'] and b['known']:   # two real words: the same lemma or not („elan” is not a try at „elanikke”)
        return a['lemma'] == b['lemma'] and len(a['lemma']) >= 4
    if min(len(a['low']), len(b['low'])) < 0.7 * max(len(a['low']), len(b['low'])):
        return False
    r = SequenceMatcher(None, a['low'], b['low']).ratio()
    return r >= 0.75 or (a['low'][:3] == b['low'][:3] and r >= 0.6) or (a['low'][:2] == b['low'][:2] and r >= 0.7)


def learning_points(sents, sheet=None):
    """„Учебная точка” for the teacher (no weight in the level): the learner tries ≥ LP_MIN_FORMS different forms of
    one word in a row (≤ LP_GAP other sentences between tries, within LP_SPAN_MS, at least two tries in short answers
    of ≤ LP_SHORT words) — the place the learner is learning, not recogniser garbage. `sents` = analysed sentences in
    order (read ones left out by the caller)."""
    chains = []
    for k, s in enumerate(sents):
        ms = s['startMs'] if isinstance(s.get('startMs'), (int, float)) else None
        short = len(s['words']) <= LP_SHORT
        for t in s['words']:
            if len(t['low']) < 4 or t['pos'] in ('J', 'Z', 'I', 'P', 'K') or t['low'] in FUZZY_STOP:
                continue
            open_ = [c for c in chains if k - c['last'] <= LP_GAP + 1 and k != c['last']
                     and (ms is None or c['ms0'] is None or 0 <= ms - c['ms0'] <= LP_SPAN_MS)
                     and any(_same_word(t, x) for x in c['toks'])]
            if open_:
                c = open_[-1]
                c['toks'].append(t)
                c['last'], c['short'] = k, c['short'] + short
                c['msN'] = ms if ms is not None else c['msN']
            else:
                chains.append({'toks': [t], 'first': k, 'last': k, 'short': int(short), 'ms0': ms, 'msN': ms})
    out = []
    for c in chains:
        forms = list(dict.fromkeys(t['low'] for t in c['toks']))
        if len(forms) < LP_MIN_FORMS or c['short'] < 2:
            continue
        last = c['toks'][-1]
        near = next((sheet_form(f, sheet) for f in reversed(forms) if sheet_form(f, sheet)), None) if sheet else None
        out.append({'forms': forms[:8], 'tries': len(c['toks']), 'startMs': c['ms0'], 'endMs': c['msN'],
                    'last': last['low'], 'lastKnown': bool(last['known']),
                    **({'sheet': near} if near else {})})
    return out[:LP_MAX]


def used_kinds(counts, n_words):
    """The kinds (cases or tenses) the learner really uses: ≥ KIND_MIN times and ≥ KIND_PER100 per 100 words."""
    need = max(KIND_MIN, KIND_PER100 * n_words / 100)
    return sorted(k for k, v in counts.items() if v >= need)


def info_measures(sents, content, word_levels):
    """The informative measures (no weight in the level): long turns, B1+ lemmas, B2 connectors. `sents` = the learner's
    own sentences (not read, not repeated), `content` = their known content words (S, V, A, D)."""
    n_words = sum(len(s['words']) for s in sents)
    turns = Counter()
    for s in sents:
        turns[s['turn']] += len(s['words'])
    long_words = sum(n for n in turns.values() if n >= LONG_TURN_WORDS)
    lemma_level = {}
    for t in content:            # a lemma's level = the level of its first occurrence (as in the research)
        lemma_level.setdefault(t['lemma'], word_level(t['low'], t['lemma'], word_levels))
    leveled = [lv for lv in lemma_level.values() if lv]
    b1 = sum(1 for lv in leveled if lv in LEVELS[2:])
    conn = sum(1 for s in sents for t in s['words'] if t['low'] in INFO_CONNECTORS)
    return {'longTurnShare': round(100 * long_words / max(1, n_words), 1),
            'longTurns': sum(1 for n in turns.values() if n >= LONG_TURN_WORDS), 'turns': len(turns),
            'lexB1Share': round(100 * b1 / len(leveled), 1) if leveled else None,
            'b2Connectors': round(100 * conn / max(1, n_words), 2)}


def lesson_profile(lines, word_levels=None, sources=None):
    """The learner's speech profile of one lesson, or None when the learner said fewer than MIN_WORDS own words.

    lines: [{"text": str, "startMs": int|None, "prev": str|None}] — only the learner's own lines (the caller leaves out
    the teacher and other languages); prev = the teacher's line right before. sources: the worksheet texts of the
    lesson. The result is small (counts and a few example sentences) and fits a Firestore field."""
    word_levels = load_levels() if word_levels is None else word_levels
    analysed = analyse_lines(lines, sources)
    sents = [s for s in analysed if not s['read']]
    read = [s for s in analysed if s['read']]
    words_all = [t for s in sents for t in s['words']]
    if len(words_all) < MIN_WORDS:
        return None
    uses = Counter()
    for s in sents:
        uses += s['uses']
    # revision 3 (ASR audit 2026-12-18): an error whose evidence has a word the recogniser was not sure of is likely
    # the recogniser's, not the learner's — not counted (errors, errorsPer100, the map), only counted in `asrDoubt`
    errors, doubtful = [], []
    for s in sents:
        for k, ev in s['found']:
            e = {'kind': k, 'evidence': ev, 'said': s['text'], 'startMs': s['startMs']}
            (doubtful if s.get('doubt') and set(norm_words(ev)) & s['doubt'] else errors).append(e)
    hints = [{'kind': k, 'label': 'keskvõrre ilma võrdluseta (kui …?)', 'evidence': clip(ev), 'said': clip(s['text']),
              'startMs': s['startMs']} for s in sents for k, ev in s.get('hints', [])][:MAX_EXAMPLES * 2]
    error_kinds = Counter(e['kind'] for e in errors)

    statements = [s for s in sents if len(s['words']) >= STATEMENT_WORDS]
    lens = [len(s['words']) for s in statements]
    lens_all = [len(s['words']) for s in sents]
    sub = {'et': uses.get('sub:et', 0), 'kui': uses.get('sub:kui', 0), 'sest': uses.get('sub:sest', 0),
           'misKes': uses.get('sub:mis/kes', 0)}
    with_sub = sum(1 for s in statements if any(k.startswith('sub:') for k in s['uses']))
    cases = {k[5:]: v for k, v in sorted(uses.items()) if k.startswith('case:')}
    tenses = {k: uses.get(k, 0) for k in ('olevik', 'lihtminevik', 'täisminevik', 'enneminevik', 'tingiv')}
    case_used = used_kinds(cases, len(words_all))
    tense_used = used_kinds(tenses, len(words_all))
    content = [t for t in words_all if t['pos'] in ('S', 'V', 'A', 'D') and t['known']]
    lemmas = {t['lemma'] for t in content}
    levels = Counter((word_level(t['low'], t['lemma'], word_levels) or '—') for t in words_all
                     if t['pos'] not in ('H', 'Z', 'Y') and t['known'])
    leveled = sum(v for k, v in levels.items() if k in LEVELS)
    above = sum(v for k, v in levels.items() if k in LEVELS[1:])

    by_kind = []
    for kind, count in error_kinds.most_common():
        examples = [{'said': clip(e['said']), 'evidence': clip(e['evidence']), 'startMs': e['startMs']}
                    for e in errors if e['kind'] == kind][:MAX_EXAMPLES]
        by_kind.append({'kind': kind, 'label': KIND_ET.get(kind, kind), 'count': count, 'examples': examples})

    # the learner's own best sentences: no error found, at least 5 words, a subordinate clause or a past tense first
    def rank(s):
        richer = any(k.startswith('sub:') for k in s['uses']) + any(k in ('lihtminevik', 'täisminevik') for k in s['uses'])
        return (richer, len(s['words']))
    good = sorted((s for s in sents if not s['found'] and len(s['words']) >= 5 and all(t['known'] for t in s['words'])),
                  key=rank, reverse=True)
    seen, examples = set(), []
    for s in good:
        key = s['text'].lower()
        if key not in seen:
            seen.add(key)
            examples.append({'text': clip(s['text']), 'startMs': s['startMs'], 'words': len(s['words'])})
        if len(examples) >= MAX_EXAMPLES:
            break

    return {
        'version': VERSION, 'revision': REVISION, 'engine': ENGINE,
        'lines': sum(1 for l in lines if str(l.get('text') or '').strip()), 'sentences': len(sents), 'words': len(words_all),
        # sentence length = the learner's own statements (≥ 3 words); avgAll = every sentence, as in version 1
        'sentenceLength': {'avg': round(sum(lens) / max(1, len(lens)), 1), 'avgAll': round(sum(lens_all) / max(1, len(lens_all)), 1),
                           'max': max(lens_all or [0]), 'long': sum(1 for n in lens if n >= 8)},
        'statements': {'count': len(statements), 'words': sum(lens), 'share': round(100 * len(statements) / max(1, len(sents)))},
        'shortAnswers': {'count': len(sents) - len(statements), 'share': round(100 * (len(sents) - len(statements)) / max(1, len(sents)))},
        'readAloud': {'sentences': len(read), 'words': sum(len(s['words']) for s in read),
                      'fuzzy': sum(1 for s in read if s.get('fuzzy'))},
        'subordinate': {**sub, 'sentences': with_sub, 'share': round(100 * with_sub / max(1, len(statements)))},
        'cases': cases, 'caseKinds': len(case_used), 'caseKindsUsed': case_used,
        'tenses': tenses, 'tenseKinds': len(tense_used), 'tenseKindsUsed': tense_used,
        'kindRule': {'min': KIND_MIN, 'per100': KIND_PER100},
        'infinitive': {'ma': uses.get('inf:ma', 0), 'da': uses.get('inf:da', 0)},
        'questions': uses.get('küsimus', 0), 'negations': uses.get('neg', 0),
        'vocabulary': {'lemmas': len(lemmas), 'ratio': round(len(lemmas) / max(1, len(content)), 2),
                       'levels': {k: levels[k] for k in LEVELS + ['—'] if levels.get(k)},
                       'aboveA1': round(100 * above / leveled, 1) if leveled else None},
        'errors': by_kind, 'errorCount': len(errors), 'errorsPer100': round(100 * len(errors) / max(1, len(words_all)), 1),
        'asrDoubt': {'errors': len(doubtful), 'words': sum(1 for s in sents for t in s['words'] if t['low'] in (s.get('doubt') or ()))},
        'map': construction_map(uses, error_kinds),
        'examples': examples,
        # informative only (owner 2026-12-09): no weight in the level, the version stays 2 (see the module docstring)
        'info': info_measures(sents, content, word_levels),
        # revision 2, for the teacher only (no weight in the level): hints and the places the learner kept trying a form
        'hints': hints,
        'learningPoints': learning_points(sents, sheet_vocabulary(sources)),
        # 2026-12-18 (docs/MEASURES_SPEC.md): standard CAF measures — pauses, mean length of run, articulation rate
        # (from the line's word times `wordMs`), MATTR, error-free clauses, subordinate clauses; no weight in the level
        'fluency': fluency_measures(lines, sents, errors_by_sentence(sents)),
    }


# ── GEC guard (revision 2, methodist P1.1): harmful GEC corrections never reach the learner ──
# gecGuard.js sends the lesson's GEC corrections {"gec": [{"said", "corrected"}], "sources": [...]}; each gets a verdict:
#   drop  — taken out: the correction only guesses a non-dictionary word from a misheard one („inikart” → „inimkart”);
#   check — keep it, but „kontrolli salvestisest” (unsure): a partitive made nominative / genitive („Eesti probleeme” →
#           „probleemid”, but also the real error „Mul on autot”), a misheard word replaced by another word, or a
#           compound not in the word lists;
#   keep  — nothing found; `lessonWord` when an unknown form is close to a worksheet word („elanikute” ~ „elanikke”):
#           the learner's form of the lesson word, which the second look must not throw away as garbage.
TOTAL_CASES = {'n', 'g'}


def _readings(word):
    """All Vabamorf readings of one word (no disambiguation), for comparing lemmas and finding compounds."""
    return Vabamorf.instance().analyze([word], disambiguate=False, guess=True)[0]['analysis']


def guard_one(said, corrected, sheet, levels):
    s_toks = [t for t in tokens_of(said) if t['pos'] != 'Z']
    c_toks = [t for t in tokens_of(corrected) if t['pos'] != 'Z']
    s_low = Counter(t['low'] for t in s_toks)
    c_low = Counter(t['low'] for t in c_toks)
    removed = [t for t in s_toks if s_low[t['low']] > c_low.get(t['low'], 0)]
    added = [t for t in c_toks if c_low[t['low']] > s_low.get(t['low'], 0)]
    lemmas = {}

    def lemma_set(t):
        if t['low'] not in lemmas:
            lemmas[t['low']] = {str(r['lemma']).lower().replace('=', '') for r in _readings(t['text'])} | {t['lemma'].lower()}
        return lemmas[t['low']]
    pairs = []
    for x in added:
        w = next((w for w in removed if lemma_set(w) & lemma_set(x) and w not in [p[0] for p in pairs]), None)
        if w is not None:
            pairs.append((w, x))
    lesson = next(({'said': w['low'], 'sheet': sheet_form(w['low'], sheet)} for w in removed
                   if not w['known'] and sheet_form(w['low'], sheet)), None)
    # 1) a partitive turned into a nominative / genitive → „check”, never „drop” (review 2026-12-10): the model may spoil
    # a right form („Eesti probleeme”), but the same change is also the usual learner error („Mul on autot”, „Ma lugesin
    # selle raamatut läbi”), and the forms alone cannot tell them apart
    revert = [(w, x) for w, x in pairs if w['known'] and case_of(w) == 'p' and case_of(x) in TOTAL_CASES]
    # 2) a word GEC made up or guessed: not a dictionary word, or a misheard word replaced by another one
    paired = {id(x) for _, x in pairs}
    guessed = []
    for x in added:
        if id(x) in paired and x['known']:
            continue
        listed = not levels or x['low'] in levels or str(x['lemma']).lower() in levels
        compound = any('_' in str(r.get('root', '')) for r in _readings(x['text']))
        if not x['known'] or (compound and not listed):
            guessed.append(x)
    misheard = [w for w in removed if not w['known'] and not w['text'][:1].isupper()]
    # drop only when the guess replaces a misheard word and nothing else changes (besides a partitive put back):
    # „Teha uut inikart” → „uus inimkart”; a longer correction with real errors next to the guess stays („check”)
    guess_of = [(w, x) for x in guessed for w in misheard if SequenceMatcher(None, w['low'], x['low']).ratio() >= 0.6]
    used_w = {id(w) for w, _ in guess_of} | {id(w) for w, _ in revert}
    used_x = {id(x) for _, x in guess_of} | {id(x) for _, x in revert}
    if guess_of and not lesson and all(id(w) in used_w for w in removed) and all(id(x) in used_x for x in added):
        return {'verdict': 'drop', 'reason': 'sõna pole sõnastikus'}
    reasons = []
    if revert:
        reasons.append('osastav võis olla õige')
    if guessed:
        reasons.append('sõna pole sõnastikus')
    if misheard and not lesson:
        reasons.append('tuvastus ebakindel')
    out = {'verdict': 'check' if reasons else 'keep'}
    if reasons:
        out['reason'] = ', '.join(reasons)
    if lesson:
        out['lessonWord'] = lesson
    return out


def gec_guard(items, sources=None, levels=None):
    levels = load_levels() if levels is None else levels
    sheet = sheet_vocabulary(sources)
    out = []
    for it in items or []:
        said, corrected = str(it.get('said') or ''), str(it.get('corrected') or '')
        try:
            out.append(guard_one(said, corrected, sheet, levels) if said and corrected else {'verdict': 'keep'})
        except Exception as err:  # one odd sentence never stops the lesson's analysis
            out.append({'verdict': 'keep', 'error': str(err)[:100]})
    return out


def main():
    data = json.loads(sys.stdin.read() or '{}')
    sources = [str(s) for s in (data.get('sources') or []) if s]
    if 'gec' in data:
        sys.stdout.write(json.dumps({'gec': gec_guard(data.get('gec'), sources)}, ensure_ascii=False))
        return
    profile = lesson_profile(data.get('lines') or [], sources=sources)
    sys.stdout.write(json.dumps({'profile': profile}, ensure_ascii=False))


if __name__ == '__main__':
    main()
