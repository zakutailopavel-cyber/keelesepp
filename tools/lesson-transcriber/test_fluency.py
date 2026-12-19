"""Tests of fluency.py on FICTIONAL speech only (no real lesson, no names).

    python3 -m pytest tools/lesson-transcriber/test_fluency.py
"""
import importlib.util
import sys
from pathlib import Path

import pytest

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import fluency as fl  # noqa: E402


def timed(text, start, gaps=None, word_ms=300, turn=1):
    """A learner line whose words last `word_ms` each, with `gaps[i]` ms of silence after word i (default 50)."""
    words = text.split()
    gaps = gaps or {}
    ms, t = [], 0
    for i, _ in enumerate(words):
        ms += [t, t + word_ms]
        t += word_ms + gaps.get(i, 50)
    return {'text': text, 'startMs': start, 'wordMs': ms, 'turn': turn}


def own(line_index, text, read=False, clauses=None, question=False, found=None, doubt=None):
    n = len(text.split())
    return {'line': line_index, 'w0': 0, 'w1': n, 'read': read, 'words': [{}] * n, 'question': question,
            'clauses': clauses or [{'opener': None, 'lows': [w.strip('.,').lower() for w in text.split()],
                                    'lemmas': [w.strip('.,').lower() for w in text.split()]}],
            'found': found or [], 'doubt': doubt or set()}


def test_syllables_count_vowel_groups():
    assert fl.syllables('maja') == 2
    assert fl.syllables('Töö.') == 1          # a long vowel is one nucleus
    assert fl.syllables('raamatukogu') == 5
    assert fl.syllables('') == 0
    assert fl.syllables('vv') == 1            # a word without vowels still is a syllable


def test_word_times_need_matching_lengths():
    line = timed('Ma lähen poodi', 1000)
    assert fl.word_times(line)[0] == (1000, 1300, 'Ma')
    assert fl.word_times({**line, 'wordMs': line['wordMs'][:-2]}) is None
    assert fl.word_times({'text': 'Ma lähen', 'startMs': 0}) is None


def test_pause_place_mid_clause_and_clause_end():
    # „Ma lähen [600] poodi, [700] sest [800] mul on vaja leiba” — 600 mid, 700 at a comma, 800 after „sest” = mid
    text = 'Ma lähen poodi, sest mul on vaja leiba'
    line = timed(text, 0, gaps={1: 600, 2: 700, 3: 800})
    t = fl.timing(fl.stretches([line], [own(0, text)]))
    assert (t['mid'], t['end']) == (2, 1)
    assert t['runs'] == [3, 2, 1, 6]   # syllables between pauses: Ma lähen | poodi, | sest | mul on vaja leiba
    assert sum(t['runs']) == t['syl']


def test_read_sentence_breaks_the_stretch_and_is_not_counted():
    a, b = 'Ma elan Tallinnas juba kaks aastat', 'Loe tekst ette palun kõigile valjult'
    lines = [timed(a, 0, word_ms=600), timed(b, 4500, word_ms=600)]
    sents = [own(0, a), own(1, b, read=True)]
    st = fl.stretches(lines, sents)
    assert len(st) == 1 and [w[2] for w in st[0]] == a.split()


def test_lines_of_one_turn_join_another_turn_does_not():
    a, b = 'Eile ma käisin kinos', 'ja film oli väga hea'
    lines = [timed(a, 0, word_ms=500), timed(b, 3000, word_ms=500)]
    assert len(fl.stretches(lines, [own(0, a), own(1, b)])) == 1
    lines[1]['turn'] = 2
    # each line alone is still ≥ 3 s? a: 4 words × 500 + gaps < 3 s → dropped; b: 5 words → 2.7 s → dropped
    assert fl.stretches(lines, [own(0, a), own(1, b)]) == []


def test_too_little_speech_gives_null_not_zero():
    text = 'Ma lähen homme hommikul vara tööle'
    out = fl.fluency_measures([timed(text, 0, word_ms=700)], [own(0, text)])
    assert out['speechSec'] > 0
    assert out['artRate'] is None and out['mlr'] is None and out['midPer100'] is None
    assert out['mattr'] is None and out['efc'] is None and out['subShare'] is None


def test_enough_speech_gives_rates():
    lines, sents = [], []
    for k in range(25):   # 25 lines × 6 words, a mid-clause pause in every line, 3 s+ each
        text = 'Ma tahan homme minna linna sõpradega'
        lines.append(timed(text, k * 10000, gaps={2: 500}, word_ms=500, turn=k))
        sents.append(own(k, text))
    out = fl.fluency_measures(lines, sents)
    assert out['speechSec'] >= 60
    assert out['artRate'] > out['speechRate'] > 0
    assert out['pauses'] == 25 and out['midShare'] == 100 and out['endPer100'] == 0
    assert out['mlr'] is not None and out['runs'] == 50
    assert out['pauseMeanMs'] == 500


def test_lessons_without_word_times_still_get_text_measures():
    sents = []
    for k in range(40):
        sents.append(own(k, 'Ma arvan et see on hea', clauses=[
            {'opener': None, 'lows': ['ma', 'arvan'], 'lemmas': ['mina', 'arvama']},
            {'opener': 'et', 'lows': ['see', 'on', 'hea'], 'lemmas': ['see', 'olema', f'hea{k}']}]))
    out = fl.fluency_measures([{'text': 'Ma arvan et see on hea', 'startMs': 0}] * 40, sents)
    assert out['timedLines'] == 0 and out['artRate'] is None
    assert out['subShare'] == 50.0
    assert out['efc'] == 100.0 and out['coverage'] == 100
    assert out['mattr'] is not None and 0 < out['mattr'] <= 1


def test_error_free_clauses_skip_unsure_and_kontrolli_errors():
    two = [{'opener': None, 'lows': ['ma', 'lähen', 'pood'], 'lemmas': ['mina', 'minema', 'pood']},
           {'opener': 'sest', 'lows': ['mul', 'on', 'vaja'], 'lemmas': ['mina', 'olema', 'vaja']}]
    sents = []
    for k in range(20):
        sents.append(own(k, 'Ma lähen pood sest mul on vaja', clauses=two, found=[('dir', 'lähen pood')]))
    # an error on a word the recogniser was unsure of („kontrolli”) does not count, and that clause is not judged
    for k in range(20):
        sents.append(own(k, 'Ma lähen pood sest mul on vaja', clauses=two, found=[('dir', 'lähen pood')], doubt={'pood'}))
    out = fl.fluency_measures([], sents)
    # 80 clauses, 60 judged (20 unsure clauses out), wrong = the 20 first clauses with a counted error
    assert (out['clauses'], out['judged'], out['coverage']) == (80, 60, 75)
    assert out['efc'] == pytest.approx(66.7)


def test_low_coverage_gives_null():
    c = [{'opener': None, 'lows': ['ma', 'tulen'], 'lemmas': ['mina', 'tulema']}]
    sents = [own(k, 'Ma tulen ka', clauses=c, doubt={'tulen'}) for k in range(30)] + [own(k, 'Ma tulen ka', clauses=c) for k in range(30)]
    assert fl.fluency_measures([], sents)['efc'] is None   # coverage 50 % < 60 %


def test_question_word_opening_a_question_is_not_a_subordinate_clause():
    q = [{'opener': 'kus', 'lows': ['kus', 'sa', 'elad'], 'lemmas': ['kus', 'sina', 'elama']}]
    out = fl.clause_measures([own(k, 'Kus sa elad?', clauses=q, question=True) for k in range(25)], [[]] * 25)
    assert out['subShare'] == 0


def test_mattr_window():
    assert fl.mattr(['a'] * 99) is None
    assert fl.mattr(['a'] * 120) == pytest.approx(1 / 50, abs=1e-3)
    assert fl.mattr([str(i) for i in range(120)]) == 1.0


@pytest.mark.skipif(importlib.util.find_spec('estnltk') is None, reason='EstNLTK missing')
def test_profile_carries_fluency():
    spec = importlib.util.spec_from_file_location('speech_profile_fl', HERE / 'profile.py')
    sp = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(sp)
    text = 'Eile ma käisin poes ja ostsin leiba, sest kodus ei olnud midagi süüa.'
    lines = [timed(text, k * 20000, gaps={3: 700, 6: 400}, word_ms=450, turn=k) for k in range(12)]
    p = sp.lesson_profile(lines, word_levels={})
    f = p['fluency']
    assert f['version'] == 1 and f['timedLines'] == 12 and f['stretches'] == 12
    assert f['speechSec'] >= 60 and f['artRate'] is not None
    assert f['pauses'] == 24 and f['endPer100'] is not None
