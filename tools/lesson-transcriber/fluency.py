"""„Kõne sujuvus”: standard CAF measures of the learner's own speech in one lesson (docs/MEASURES_SPEC.md).

Called by profile.py `lesson_profile` with the learner's lines and the analysed sentences; the result is
`analysis.profile.fluency`. No weight in the level (speechLevel.js does not read it). A measure with too little speech
under it is `null`, never 0 — the CRM then says „vähe andmeid”.

Fluency (F2, F4, F5) needs the line's word times `wordMs` (transcriber 2026-12-18, flat [start0, end0, start1, …] in ms
from the line's `startMs`); lessons without them get `null` there. Complexity and accuracy (C2b, C3, A2) come from the
text alone, so they exist for older lessons too.

Only the learner's own speech: sentences read from the worksheet or repeated after the teacher (`read`) are left out of
everything; words in them break a stretch of speech.
"""
import re

FLUENCY_VERSION = 1
PAUSE_MS = 250            # a silent pause (de Jong & Bosker 2013)
STRETCH_MIN_MS = 3000     # a stretch of own speech shorter than this says nothing about fluency (short answers)
STRETCH_MIN_WORDS = 3
JOIN_GAP_MS = 3000        # two lines of one turn closer than this are one stretch; the gap is a pause
MIN_SPEECH_S = 60         # F2 articulation rate needs this much speech in stretches
MIN_RUNS = 30             # F4 mean length of run
MIN_PAUSES = 20           # F5 pause place
MATTR_WINDOW = 50         # C3 (Covington & McFall 2010)
MATTR_MIN = 100           # lemmas
EFC_MIN = 30              # A2 judged clauses
EFC_MIN_COVERAGE = 0.6    # judged / all clauses — below it the share is `null` (too much the recogniser was unsure of)
SUB_MIN = 20              # C2b clauses
STATEMENT_WORDS = 3
VOWELS = re.compile(r'[aeiouõäöüy]+')
END_PUNCT = re.compile(r'[.,!?;:…]$')
# a pause right before these words is at a clause boundary (as profile.py clauses_of + relative words)
CLAUSE_OPEN = {'ja', 'aga', 'et', 'kui', 'sest', 'kuna', 'kuigi', 'kuid', 'ning', 'või', 'mis', 'kes', 'mida', 'mille',
               'kus', 'kuhu', 'kust', 'kuidas', 'millal', 'miks', 'kuni', 'ehk', 'siis', 'seega', 'nii', 'vaid'}
SUBORD = {'et', 'kui', 'sest', 'kuna', 'kuigi', 'kuni', 'mis', 'kes', 'mida', 'mille', 'kus', 'kuhu', 'kust', 'kuidas',
          'millal', 'miks', 'kas'}


def letters(word):
    return re.sub(r'[^\w]|[\d_]', '', str(word or '').lower())


def syllables(word):
    """Estonian syllables ≈ groups of vowel letters (a diphthong is one nucleus); a word with letters has ≥ 1."""
    w = letters(word)
    return max(1, len(VOWELS.findall(w))) if w else 0


def norm_words(text):
    return re.findall(r'[^\W\d_]+', str(text or '').lower())


def errors_by_sentence(sents):
    """Per sentence: the evidence word sets of its counted errors — an error on a word the recogniser was unsure of is
    not counted (as profile.py revision 3), so a „kontrolli” error never makes a clause wrong."""
    out = []
    for s in sents:
        doubt = s.get('doubt') or set()
        out.append([set(norm_words(ev)) for _, ev in s.get('found') or [] if not (doubt and set(norm_words(ev)) & doubt)])
    return out


def word_times(line):
    """[(startMs, endMs, word)] in lesson ms for a line whose `wordMs` match its words, else None."""
    words = str(line.get('text') or '').strip().split()
    ms = line.get('wordMs')
    start = line.get('startMs')
    if not isinstance(ms, list) or len(ms) != 2 * len(words) or not isinstance(start, (int, float)) or not words:
        return None
    if not all(isinstance(x, (int, float)) for x in ms):
        return None
    out = []
    for i, w in enumerate(words):
        a, b = start + ms[2 * i], start + ms[2 * i + 1]
        if b < a:
            return None
        out.append((a, b, w))
    return out


def stretches(lines, sents):
    """Stretches of the learner's own timed speech: consecutive own words of one turn, lines ≤ JOIN_GAP_MS apart joined.
    A read / repeated sentence, a line without times, another turn or a longer gap ends the stretch."""
    own = {}   # line index → set of own word indexes
    for s in sents:
        if not s.get('read') and s.get('line') is not None:
            own.setdefault(s['line'], set()).update(range(s['w0'], s['w1']))
    out, cur, last_turn = [], [], object()
    for li, line in enumerate(lines):
        times = word_times(line)
        turn = line.get('turn')
        if times is None or turn != last_turn or (cur and times[0][0] - cur[-1][1] > JOIN_GAP_MS):
            if cur:
                out.append(cur)
            cur = []
        last_turn = turn
        if times is None:
            continue
        mine = own.get(li, set())
        for i, t in enumerate(times):
            if i in mine:
                cur.append(t)
            elif cur:
                out.append(cur)
                cur = []
    if cur:
        out.append(cur)
    return [s for s in out if len(s) >= STRETCH_MIN_WORDS and s[-1][1] - s[0][0] >= STRETCH_MIN_MS]


def timing(stretch_list):
    """Fluency numbers over the stretches: speech time, syllables, pauses (mid-clause / at a clause end), runs."""
    total_ms = syl = pause_ms = 0
    mid = end = 0
    runs = []
    for st in stretch_list:
        total_ms += st[-1][1] - st[0][0]
        run = 0
        for i, (a, b, w) in enumerate(st):
            n = syllables(w)
            syl += n
            run += n
            if i + 1 < len(st):
                gap = st[i + 1][0] - b
                if gap >= PAUSE_MS:
                    pause_ms += gap
                    nxt = letters(st[i + 1][2])
                    if END_PUNCT.search(w) or nxt in CLAUSE_OPEN:
                        end += 1
                    else:
                        mid += 1
                    runs.append(run)
                    run = 0
        if run:
            runs.append(run)
    return {'ms': total_ms, 'syl': syl, 'pauseMs': pause_ms, 'mid': mid, 'end': end, 'runs': runs}


def mattr(lemmas, window=MATTR_WINDOW):
    """Moving-average type–token ratio; None under MATTR_MIN lemmas."""
    if len(lemmas) < max(window, MATTR_MIN):
        return None
    counts, types, total = {}, 0, 0.0
    for i, x in enumerate(lemmas):
        counts[x] = counts.get(x, 0) + 1
        types += counts[x] == 1
        if i >= window:
            y = lemmas[i - window]
            counts[y] -= 1
            types -= counts[y] == 0
        if i >= window - 1:
            total += types / window
    return round(total / (len(lemmas) - window + 1), 3)


def clause_measures(sents, errs):
    """Error-free clauses (A2) and subordinate clauses (C2b) over the learner's own statements (≥ 3 words)."""
    clauses = judged = free = sub = 0
    for s, ev in zip(sents, errs):
        if s.get('read') or len(s.get('words') or []) < STATEMENT_WORDS:
            continue
        doubt = s.get('doubt') or set()
        cls = [c for c in s.get('clauses') or [] if c['lows']]
        wrong = set()
        for e in ev:   # each counted error → the clause with its evidence words (else the first clause)
            hit = next((i for i, c in enumerate(cls) if e & set(c['lows'])), 0)
            wrong.add(hit)
        for i, c in enumerate(cls):
            clauses += 1
            if c['opener'] in SUBORD and not (i == 0 and s.get('question')):
                sub += 1
            if doubt & set(c['lows']):
                continue   # a word the recogniser was unsure of: the clause is not judged
            judged += 1
            free += i not in wrong
    coverage = judged / clauses if clauses else 0
    efc = round(100 * free / judged, 1) if judged >= EFC_MIN and coverage >= EFC_MIN_COVERAGE else None
    return {'efc': efc, 'judged': judged, 'clauses': clauses, 'coverage': round(100 * coverage),
            'subShare': round(100 * sub / clauses, 1) if clauses >= SUB_MIN else None}


def fluency_measures(lines, sents, errs=None):
    errs = errs if errs is not None else errors_by_sentence(sents)
    st = stretches(lines, sents)
    t = timing(st)
    sec = t['ms'] / 1000
    phon = (t['ms'] - t['pauseMs']) / 1000
    pauses = t['mid'] + t['end']
    timed_lines = sum(1 for l in lines if word_times(l) is not None)
    own = [s for s in sents if not s.get('read')]
    lemmas = [str(lm).lower() for s in own for c in s.get('clauses') or [] for lm in c['lemmas'] if lm]
    cm = clause_measures(sents, errs)
    enough = sec >= MIN_SPEECH_S
    return {
        'version': FLUENCY_VERSION,
        'timedLines': timed_lines, 'stretches': len(st), 'speechSec': round(sec, 1), 'syllables': t['syl'],
        # F2 syllables per second of speaking (pauses ≥ 250 ms out)
        'artRate': round(t['syl'] / phon, 2) if enough and phon > 0 else None,
        # F1 syllables per second with the pauses
        'speechRate': round(t['syl'] / sec, 2) if enough else None,
        # F4 mean syllables between pauses
        'mlr': round(sum(t['runs']) / len(t['runs']), 1) if len(t['runs']) >= MIN_RUNS else None,
        'runs': len(t['runs']),
        # F5 pauses per 100 syllables, mid-clause and at a clause end; mid share of all pauses
        'pauses': pauses,
        'midPer100': round(100 * t['mid'] / t['syl'], 1) if enough and pauses >= MIN_PAUSES and t['syl'] else None,
        'endPer100': round(100 * t['end'] / t['syl'], 1) if enough and pauses >= MIN_PAUSES and t['syl'] else None,
        'midShare': round(100 * t['mid'] / pauses) if enough and pauses >= MIN_PAUSES else None,
        'pauseMeanMs': round(t['pauseMs'] / pauses) if enough and pauses >= MIN_PAUSES else None,
        # C3 lexical diversity on lemmas
        'mattr': mattr(lemmas), 'lemmaTokens': len(lemmas),
        # A2 error-free clauses (judged = no unsure word), C2b subordinate clauses
        **cm,
    }
