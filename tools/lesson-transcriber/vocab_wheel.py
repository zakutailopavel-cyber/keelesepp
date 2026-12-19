#!/usr/bin/env python3
"""Vocabulary wheel („Sõnavararatas”, docs/VOCAB_WHEEL.md): which words of which Harno topic and level a learner says
HIMSELF in lessons, free and offline, without AI. vocab-wheel.js runs it once per learner and saves the result as
`learnerVocabWheel/{studentId}` (staff only).

stdin  {"lessons": [{"date": "2026-12-01", "lines": [{text, startMs, prev, turn, unsure: [form, …]}], "sources": [...]}],
        "passive": {"lemma": "leht" | "harjuta"}, "intents": [{sector?, ru, teacher, model, date, conf, cefr}],
        "today": "2026-12-18"}
stdout {"wheel": {...}}

Speech = the learner's own Estonian lines; profile.py `analyse_lines` leaves out the sentences read aloud from the
lesson's worksheets or repeated after the teacher (profile v2). A token is counted when it is S / V / A / D, known to the
speller and at least 2 letters; a token the recogniser marked `unsure` is never counted (a lemma heard only so is listed
apart). Level = profile.py `word_level` (EKI etLex lists; A1 is shown in the A2 ring, no level = 'OUT'). Sector =
vocabLexicon.json (vocab-lexicon-build.py). Tests (fictional lessons only): python3 -m pytest test_vocab_wheel.py
"""
import json
import re
import sys
from datetime import date
from pathlib import Path

import profile as P

VERSION = 4   # 4: fixed phrases as words, intents carry a stable `id`, the full sentence `et` and the short `word`;
# (+ `lessonDates` 2026-12-18, one per lesson, for the window counts) 2: dates `d`, weeks, active words; 3: `d` = one date per lesson, weeks count topic words once a week
HERE = Path(__file__).resolve().parent
CONTENT = ('S', 'V', 'A', 'D')
MAX_WORDS = 600         # sectored words kept in the document (the most used first); the rest only counted
MAX_UNSURE = 80
MAX_PASSIVE = 300
MAX_INTENTS = 60
MINE = re.compile(r'^(.{3,})mine$')

_LEX = None


def lexicon():
    global _LEX
    if _LEX is None:
        d = json.loads((HERE / 'vocabLexicon.json').read_text(encoding='utf-8'))
        _LEX = {'lex': d['lex'], 'general': set(d['general']), 'seeded': set(d['seeded']), 'sectors': d['sectors'],
                'phrases': d.get('phrases') or {}}
    return _LEX


def norm_lemma(lemma):
    return str(lemma or '').lower().replace('_', '').replace('=', '').strip()


def sector_of(lemma, pos=None):
    """The sector of a lemma or None (general word / not in the lexicon). An adverb only when the seed names it; an
    unknown -mine noun → its verb; an unknown compound → its head of at least 4 letters (kõrgharidus → haridus)."""
    L = lexicon()
    if pos == 'D' and lemma not in L['seeded']:
        return None
    if lemma in L['lex']:
        return L['lex'][lemma]
    if lemma in L['general']:
        return None
    m = MINE.match(lemma)
    if m and m.group(1) + 'ma' in L['lex']:
        return L['lex'][m.group(1) + 'ma']
    for i in range(3, len(lemma) - 3):
        head = lemma[i:]
        if head in L['lex'] and head not in L['general']:
            return L['lex'][head]
    return None


def level_of(low, lemma, levels):
    lv = P.word_level(low, lemma, levels)
    return 'A2' if lv == 'A1' else (lv or 'OUT')


def intent_sector(texts):
    """The sector of what the learner wanted to say: nouns and verbs of the teacher's answer (weight 2) and of the model
    sentence (weight 1); the sector with most weight, or None."""
    votes = {}
    for text, weight in texts:
        if not text:
            continue
        for t in P.Text(str(text)).tag_layer('morph_analysis').morph_analysis:
            a = t.annotations[0]
            if a['partofspeech'] in ('S', 'V'):
                sec = sector_of(norm_lemma(a['lemma']), a['partofspeech'])
                if sec:
                    votes[sec] = votes.get(sec, 0) + weight
    return max(votes, key=lambda k: (votes[k], k)) if votes else None


def phrases_in(words):
    """The fixed phrases of one own sentence (kokku leppima, aru saama …): the particle form and the verb lemma both in
    it, the particle not marked unsure. → [(name, sector, level)]"""
    lows = {t['low'] for t in words}
    verbs = {norm_lemma(t['lemma']) for t in words if t['pos'] == 'V'}
    return [(name, sec, lv) for name, (parts, verb, sec, lv) in lexicon()['phrases'].items()
            if verb in verbs and any(p in lows for p in parts)]


def intent_id(it):
    """A stable id of an intent (the CRM links the teacher's confirmation to it): sector-free hash of meaning + date."""
    import hashlib
    raw = f"{it.get('date') or ''}|{it.get('ru') or ''}|{it.get('teacher') or ''}"
    return hashlib.sha1(raw.encode('utf-8')).hexdigest()[:12]


def full_phrase(teacher, model):
    """The Estonian to show: the teacher's answer when it is a sentence (≥ 3 words), else the model sentence, else the
    teacher's word (Astra: „Nimistu.” alone does not solve the task)."""
    t = str(teacher or '').strip(); m = str(model or '').strip()
    return t if len(t.split()) >= 3 or not m else m


def week_of(day):
    y, w, _ = date.fromisoformat(day).isocalendar()
    return f'{y}-W{w:02d}'


def active_since(dates):
    """The date a word became ACTIVE (said on its own in a 2nd different lesson), or None. `dates` holds one date per
    lesson, so two lessons on the same day count as two (Astra 2026-12-18)."""
    ds = sorted(d for d in dates if d)
    return ds[1] if len(ds) >= 2 else None


def weekly(said):
    """The weekly series: per ISO week the distinct sectored words said that week (each word once a week) by sector ×
    ring, and the TOPIC words that became active that week (2nd lesson) — overall and by sector, the same base as the
    growth line on the screen (docs/VOCAB_WHEEL.md)."""
    def week(k, day):
        return weeks.setdefault(k, {'week': k, 'start': day, 'said': 0, 'cells': {}, 'newActive': 0, 'newBySector': {}})
    weeks = {}
    for lem, v in said.items():
        ds = lesson_dates(v)
        for k in sorted({week_of(d) for d in ds if d}):
            wk = week(k, min(d for d in ds if d and week_of(d) == k))
            wk['start'] = min(wk['start'], min(d for d in ds if d and week_of(d) == k))
            if v['s']:
                wk['said'] += 1
                cell = wk['cells'].setdefault(v['s'], {})
                cell[v['l']] = cell.get(v['l'], 0) + 1
        a = active_since(ds)
        if a and v['s']:
            wk = week(week_of(a), a)
            wk['newActive'] += 1
            wk['newBySector'][v['s']] = wk['newBySector'].get(v['s'], 0) + 1
    return [weeks[k] for k in sorted(weeks)]


def lesson_dates(v):
    """One date per lesson the word was said in (a list: two lessons on one day → the date twice)."""
    return sorted(v['ld'].values())


def wheel(data, levels=None):
    levels = P.load_levels() if levels is None else levels
    detail = bool(data.get('detail'))
    today = date.fromisoformat(data.get('today') or date.today().isoformat())
    lessons = sorted(data.get('lessons') or [], key=lambda l: l.get('date') or '')
    words = {}
    cov = {'tokens': 0, 'unsureTokens': 0, 'leveled': 0, 'sectored': 0, 'readSentences': 0, 'ownSentences': 0}
    for i, les in enumerate(lessons):
        unsure = {l.get('startMs'): {str(u).lower() for u in l.get('unsure') or []} for l in les.get('lines') or []}
        for s in P.analyse_lines(les.get('lines') or [], les.get('sources') or []):
            if s['read']:
                cov['readSentences'] += 1
                continue
            cov['ownSentences'] += 1
            uns = unsure.get(s['startMs'], set())
            for name, sec, lv in phrases_in([t for t in s['words'] if t['low'] not in uns]):
                w = words.setdefault(name, {'s': sec, 'l': lv, 'lessons': set(), 'ld': {}, 'last': '', 'occ': []})
                if detail:
                    w['occ'].append({'date': les.get('date'), 'lesson': les.get('id', ''), 'ms': s['startMs'],
                                     'unsure': False, 'text': s['text'][:200]})
                w['lessons'].add(i)
                w['ld'][i] = les.get('date') or ''
                w['last'] = max(w['last'], les.get('date') or '')
            for t in s['words']:
                if t['pos'] not in CONTENT or not t['known'] or len(t['low']) < 2:
                    continue
                lem = norm_lemma(t['lemma'])
                is_unsure = t['low'] in uns
                cov['tokens'] += 1
                cov['unsureTokens'] += is_unsure
                w = words.setdefault(lem, {'s': sector_of(lem, t['pos']), 'l': level_of(t['low'], t['lemma'], levels),
                                           'lessons': set(), 'ld': {}, 'last': '', 'occ': []})
                if detail:
                    w['occ'].append({'date': les.get('date'), 'lesson': les.get('id', ''), 'ms': s['startMs'],
                                     'unsure': is_unsure, 'text': s['text'][:200]})
                if is_unsure:
                    continue
                cov['leveled'] += w['l'] != 'OUT'
                cov['sectored'] += bool(w['s'])
                w['lessons'].add(i)
                w['ld'][i] = les.get('date') or ''
                w['last'] = max(w['last'], les.get('date') or '')
    said = {k: v for k, v in words.items() if v['lessons']}
    sectored = sorted(((k, v) for k, v in said.items() if v['s']), key=lambda kv: (-len(kv[1]['lessons']), kv[0]))
    out_words = [{'w': k, 's': v['s'], 'l': v['l'], 'n': len(v['lessons']), 'last': v['last'], 'd': lesson_dates(v)}
                 for k, v in sectored[:MAX_WORDS]]
    unsure_only = [{'w': k, 's': v['s']} for k, v in sorted(words.items()) if not v['lessons'] and v['s']][:MAX_UNSURE]
    passive = [{'w': w, 's': sector_of(w), 'src': src} for w, src in sorted((data.get('passive') or {}).items())
               if w not in said and sector_of(w)][:MAX_PASSIVE]
    intents = []
    for it in (data.get('intents') or [])[:MAX_INTENTS]:
        sec = it.get('sector') or intent_sector([(it.get('teacher'), 2), (it.get('model'), 1)])
        intents.append({'id': intent_id(it), 's': sec, 'ru': str(it.get('ru') or '')[:120],
                        'et': full_phrase(it.get('teacher'), it.get('model'))[:160], 'word': str(it.get('teacher') or '')[:80],
                        'date': str(it.get('date') or '')[:10], 'conf': it.get('conf') or '', 'cefr': it.get('cefr') or '',
                        **({'lesson': it.get('lesson') or '', 't': it.get('t')} if detail else {})})
    dates = [l.get('date') for l in lessons if l.get('date')]
    lemmas = len(said)
    result = {
        'version': VERSION, 'engine': P.ENGINE, 'lexicon': len(lexicon()['lex']),
        'from': min(dates) if dates else None, 'to': max(dates) if dates else None, 'lessons': len(lessons),
        'lessonDates': sorted(str(d)[:10] for d in dates),   # one per lesson: the screen counts lessons per window
        'today': today.isoformat(),
        'words': out_words, 'general': sum(1 for v in said.values() if not v['s']),
        'unsure': unsure_only, 'passive': passive, 'intents': intents,
        'coverage': {**cov, 'lemmas': lemmas, 'lemmasLeveled': sum(1 for v in said.values() if v['l'] != 'OUT'),
                     'lemmasSectored': len(sectored), 'unsureOnly': sum(1 for v in words.values() if not v['lessons']),
                     'active': sum(1 for v in said.values() if len(v['lessons']) >= 2),
                     'activeSectored': sum(1 for _, v in sectored if len(v['lessons']) >= 2)},
        'weeks': weekly(said),
    }
    if detail:   # the owner's check export (vocab-wheel-export.js): every word with where it was said; never stored
        result['detail'] = [{'w': k, 's': v['s'], 'l': v['l'], 'active': active_since(lesson_dates(v)), 'occ': v['occ']}
                            for k, v in sorted(words.items())]
    return result


def main():
    data = json.loads(sys.stdin.read() or '{}')
    json.dump({'wheel': wheel(data)}, sys.stdout, ensure_ascii=False)


if __name__ == '__main__':
    main()
