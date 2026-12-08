"""Tests of profile.py on FICTIONAL lessons only (fixtures/*.txt); real transcripts never go into the repository.

    python3 -m pytest tools/lesson-transcriber/test_profile.py
"""
import importlib.util
import json
import subprocess
import sys
from pathlib import Path

import pytest

pytest.importorskip('estnltk')

HERE = Path(__file__).resolve().parent
# loaded by path: the name „profile” is also a standard-library module
_spec = importlib.util.spec_from_file_location('speech_profile', HERE / 'profile.py')
sp = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(sp)
FIXTURES = HERE / 'fixtures'


def parse_fixture(path):
    """`== id | date | title | target` starts a lesson; `S|text|gold,kinds` a learner line, `T|text` the teacher."""
    lessons, cur = [], None
    for raw in path.read_text(encoding='utf-8').splitlines():
        line = raw.strip()
        if not line or line.startswith('#'):
            continue
        if line.startswith('=='):
            lid, date, title, target = [x.strip() for x in line.strip('= ').split('|')]
            cur = {'id': lid, 'date': date, 'title': title, 'lines': []}
            lessons.append(cur)
            continue
        parts = line.split('|')
        gold = [g for g in (parts[2].split(',') if len(parts) > 2 else []) if g]
        cur['lines'].append({'speaker': 'student' if parts[0] == 'S' else 'teacher', 'text': parts[1], 'gold': gold,
                             'startMs': len(cur['lines']) * 1000})
    return lessons


def accuracy(lessons):
    """Per learner line: the error kinds the rules found against the kinds written in the fixture (gold)."""
    tp = fp = fn = 0
    for les in lessons:
        for ln in les['lines']:
            if ln['speaker'] != 'student':
                continue
            found = {k for s in sp.analyse_lines([ln]) for k, _ in s['found']}
            gold = set(ln['gold']) & sp.RULE_KINDS  # „order”, „vocab”, „missing” are beyond the rules (AI's job)
            tp += len(gold & found)
            fp += len(found - gold)
            fn += len(gold - found)
    return {'recall': round(100 * tp / max(1, tp + fn)), 'precision': round(100 * tp / max(1, tp + fp)), 'caught': tp,
            'missed': fn, 'false': fp}


def learner(lesson):
    return [{'text': l['text'], 'startMs': l['startMs']} for l in lesson['lines'] if l['speaker'] == 'student']


@pytest.fixture(scope='module')
def fictional():
    return parse_fixture(FIXTURES / 'fictional_lessons.txt')


@pytest.fixture(scope='module')
def holdout():
    return parse_fixture(FIXTURES / 'holdout_lesson.txt')[0]


def test_rules_catch_the_written_errors_of_the_fictional_lessons(fictional):
    acc = accuracy(fictional)
    assert acc['recall'] >= 90, acc
    assert acc['precision'] >= 95, acc


def test_holdout_lesson_written_before_the_rules(holdout):
    acc = accuracy([holdout])
    assert acc['recall'] >= 75, acc
    assert acc['precision'] >= 70, acc


def test_profile_of_the_holdout_lesson(holdout):
    p = sp.lesson_profile(learner(holdout))
    assert p['version'] == sp.VERSION and p['engine'].startswith('estnltk-1.7.5')
    assert p['words'] >= 140 and p['sentences'] >= 27
    assert p['subordinate']['et'] >= 2 and p['subordinate']['kui'] >= 2 and p['subordinate']['sest'] >= 1
    assert p['tenses']['lihtminevik'] >= 10 and p['tenses']['täisminevik'] >= 1
    assert p['caseKinds'] >= 6
    kinds = {e['kind']: e for e in p['errors']}
    assert {'v2', 'num', 'obj', 'agree', 'inf'} <= set(kinds)
    assert kinds['v2']['count'] >= 4 and kinds['v2']['label'] == 'sõnajärg (V2)'
    # examples are the learner's own sentences, at most three per kind, with their time
    assert all(len(e['examples']) <= sp.MAX_EXAMPLES for e in p['errors'])
    said = {l['text'] for l in learner(holdout)}
    assert all(any(x['said'] in s for s in said) and isinstance(x['startMs'], int) for e in p['errors'] for x in e['examples'])
    assert 1 <= len(p['examples']) <= sp.MAX_EXAMPLES
    assert all(any(x['text'] in s for s in said) for x in p['examples'])
    states = {m['key']: m['state'] for m in p['map']}
    assert states['v2'] == 'errors' and states['korvallause'] == 'uses' and states['lihtminevik'] == 'uses'
    assert set(states.values()) <= {'uses', 'errors', 'avoids'} and len(states) == 12
    # small enough for a Firestore field next to the rest of the analysis
    assert len(json.dumps(p, ensure_ascii=False).encode()) < 20_000


def test_too_little_speech_gives_no_profile():
    assert sp.lesson_profile([{'text': 'Jah.', 'startMs': 0}, {'text': 'Ei tea.', 'startMs': 1000}]) is None
    assert sp.lesson_profile([]) is None
    assert sp.lesson_profile([{'text': '   ', 'startMs': 0}]) is None


def test_command_line_json_in_json_out(holdout):
    payload = json.dumps({'lines': learner(holdout)}, ensure_ascii=False)
    res = subprocess.run([sys.executable, str(HERE / 'profile.py')], input=payload, capture_output=True, text=True, check=True)
    out = json.loads(res.stdout)
    assert out['profile']['words'] == sp.lesson_profile(learner(holdout))['words']
    res = subprocess.run([sys.executable, str(HERE / 'profile.py')], input='{"lines": []}', capture_output=True, text=True, check=True)
    assert json.loads(res.stdout) == {'profile': None}
