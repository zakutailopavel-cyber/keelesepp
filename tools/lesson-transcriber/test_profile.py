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


# ── version 2 (owner 2026-12-09): the profile must not be fooled by reading aloud, short answers, one odd form ──
# All lessons below are FICTIONAL (written for the tests).
WORKSHEET = ('Tallinna vanalinn on väga vana ja ilus linnaosa. Turistid jalutavad kitsastel tänavatel ja vaatavad '
             'kõrgeid kirikutorne, mis on näha juba kaugelt merelt. Raekoja platsil on suvel palju inimesi, kes '
             'joovad kohvi ja kuulavad tänavamuusikuid. Talvel seisab platsil suur jõulukuusk ja seal on jõuluturg, '
             'kus müüakse sooje sokke, piparkooke ja kuuma jooki.')
OWN = ['Ma elan Tartus.', 'Mulle meeldib Tallinn.', 'Ma käin tööl iga päev.', 'Ma töötan poes.',
       'Mu õde elab Pärnus.', 'Ta õpib ülikoolis.', 'Me sõidame bussiga.', 'Ma joon hommikul kohvi.',
       'Ma ostan leiba ja piima.', 'Õhtul ma vaatan telekat.']


def lines_of(texts, prev=None):
    return [{'text': t, 'startMs': i * 1000, **({'prev': prev[i]} if prev and prev[i] else {})} for i, t in enumerate(texts)]


def test_v2_reading_the_worksheet_aloud_is_left_out():
    # the learner reads the worksheet text (the recogniser drops one word and changes one), then speaks on their own
    read = ['Tallinna vanalinn on väga vana ja ilus linnaosa.',
            'Turistid jalutavad kitsastel tänavatel ja vaatavad kõrgeid kirikutorne, mis on näha kaugelt merelt.',
            'Raekoja platsil on suvel palju inimesi, kes joovad kohvi ja kuulavad tänava muusikuid.',
            'Talvel seisab platsil suur jõulukuusk ja seal on jõuluturg, kus müüakse sooje sokke, piparkooke ja kuuma jooki.']
    lines = lines_of(read + OWN)
    without = sp.lesson_profile(lines)                       # no worksheet given: the reading counts as speech (v1 behaviour)
    with_sheet = sp.lesson_profile(lines, sources=[WORKSHEET])
    own_only = sp.lesson_profile(lines_of(OWN))
    assert with_sheet['readAloud']['sentences'] == 4 and with_sheet['readAloud']['words'] >= 50
    assert with_sheet['words'] == own_only['words'] and with_sheet['sentenceLength'] == own_only['sentenceLength']
    assert with_sheet['subordinate']['share'] == own_only['subordinate']['share'] == 0
    assert without['sentenceLength']['avg'] >= 6 > with_sheet['sentenceLength']['avg']
    assert without['subordinate']['share'] > 0


def test_v2_repeating_after_the_teacher_is_left_out_but_an_answer_in_own_words_counts():
    teacher = 'Ütle pärast mind: eelmisel nädalal käisin ma sõbraga kinos ja vaatasin uut filmi.'
    texts = ['Eelmisel nädalal käisin ma sõbraga kinos ja vaatasin uut filmi.', 'Ma ei käinud kinos, ma olin kodus haige.'] + OWN
    p = sp.lesson_profile(lines_of(texts, prev=[teacher, teacher] + [None] * len(OWN)))
    assert p['readAloud']['sentences'] == 1
    assert all('sõbraga kinos' not in x['text'] for x in p['examples'])


def test_v2_short_answers_do_not_shorten_the_sentences():
    shorts = ['Jah.', 'Ei.', 'Okei.', 'Jah, õige.', 'Mhm.', 'Ei tea.', 'Jah.', 'Selge.', 'Jah.', 'Ei.'] * 2
    p = sp.lesson_profile(lines_of(shorts + OWN))
    own = sp.lesson_profile(lines_of(OWN))
    assert p['shortAnswers']['count'] == 20 and p['statements']['count'] == len(OWN)
    assert p['sentenceLength']['avgAll'] < 2.5            # what version 1 reported
    assert p['sentenceLength']['avg'] == own['sentenceLength']['avg'] >= 3.5


def test_v2_one_accidental_tense_is_not_a_tense_the_learner_uses():
    one = OWN + ['Ma olen Pariisis käinud.']
    p = sp.lesson_profile(lines_of(one))
    assert p['tenses']['täisminevik'] == 1 and 'täisminevik' not in p['tenseKindsUsed']
    three = OWN + ['Ma olen Pariisis käinud.', 'Ma olen palju lugenud.', 'Mu õde on Rootsis elanud.']
    q = sp.lesson_profile(lines_of(three))
    assert q['tenses']['täisminevik'] == 3 and 'täisminevik' in q['tenseKindsUsed']
    assert q['tenseKinds'] == p['tenseKinds'] + 1


def test_v2_a_long_lesson_does_not_get_more_case_kinds_by_being_long():
    rare = ['Ma sõidan Tallinnast koju.']                  # the elative once in a short and once in a very long lesson
    short = sp.lesson_profile(lines_of(OWN + rare * 3))
    long = sp.lesson_profile(lines_of(OWN * 30 + rare * 3))
    assert 'seestütlev' in short['caseKindsUsed']
    assert long['cases']['seestütlev'] >= 3 and 'seestütlev' not in long['caseKindsUsed']


def test_v2_word_levels_from_the_installed_copy_and_like_analysis_js(tmp_path, monkeypatch):
    # the Mac runs ~/KeeleSeppTranscriber/app/profile.py with the lists in ./didactics (no repository around it)
    (tmp_path / 'levelForms.A1.json').write_text(json.dumps({'forms': 'maja\nkass\nõppima\nelan\nma'}), encoding='utf-8')
    (tmp_path / 'levelForms.A2.json').write_text(json.dumps({'forms': 'raamat'}), encoding='utf-8')
    monkeypatch.setattr(sp, 'DIDACTICS_DIRS', [tmp_path / 'missing', tmp_path])
    monkeypatch.setattr(sp, '_LEVELS', None)
    levels = sp.load_levels()
    assert levels['maja'] == 'A1' and levels['raamat'] == 'A2'
    assert sp.word_level('õppimisest', 'õppimine', levels) == 'A1'     # -mine noun → its verb
    assert sp.word_level('majaraamat', 'majaraamat', levels) == 'A2'    # compound of two listed parts → the higher
    assert sp.word_level('elama', 'elama', levels) is None
    assert sp.word_level('kassid', 'kass', levels) == 'A1'               # a form the list lacks → the lemma


def test_v2_vocabulary_has_levels_in_the_repository():
    p = sp.lesson_profile(lines_of(OWN))
    lv = p['vocabulary']['levels']
    assert set(lv) - {'—'}, lv                           # version 1 on the Mac: {'—': N} only
    assert isinstance(p['vocabulary']['aboveA1'], float) and 0 <= p['vocabulary']['aboveA1'] <= 100
    assert p['version'] == 2 and p['kindRule'] == {'min': 3, 'per100': 0.5}


def test_v2_the_installed_copy_looks_in_its_own_didactics_folder_first():
    dirs = [d for d in sp.DIDACTICS_DIRS]
    i_copy, i_repo = dirs.index(sp.HERE / 'didactics'), dirs.index(sp.HERE.parents[1] / 'crm-v2/src/features/worksheet-studio/didactics')
    assert i_copy < i_repo


# ── informative measures `info` (owner 2026-12-09): recorded, NO weight in the level, the version stays 2 ──
# FICTIONAL lesson: one long monologue turn (≥ 20 own words) and several short answers.
LONG_TURN = ['Eelmisel suvel sõitsin ma perega Saaremaale, sest me tahtsime merd näha.',
             'Kuigi ilm oli vahel vihmane, käisime me siiski iga päev rannas ja matkasime metsas.',
             'Seetõttu oli puhkus väga tore ja ma tahan sinna kindlasti tagasi minna.']
SHORT_TURNS = ['Ma elan Tartus.', 'Mulle meeldib kohv.', 'Ma töötan poes.', 'Me sõidame bussiga.']


def test_info_measures_are_recorded_without_changing_the_version_or_the_old_measures():
    lines = [{'text': t, 'startMs': i * 1000, 'prev': 'Räägi oma suvest.', 'turn': 1} for i, t in enumerate(LONG_TURN)]
    lines += [{'text': t, 'startMs': 9000 + i * 1000, 'prev': f'Küsimus {i}?', 'turn': 2 + i} for i, t in enumerate(SHORT_TURNS)]
    p = sp.lesson_profile(lines)
    info = p['info']
    assert p['version'] == 2                                    # no new version: the level comparison stays as it is
    assert info['turns'] == 5 and info['longTurns'] == 1
    long_words, short_words = p['words'] - sum(len(sp.norm_words(t)) for t in SHORT_TURNS), sum(len(sp.norm_words(t)) for t in SHORT_TURNS)
    assert long_words >= 20 and info['longTurnShare'] == round(100 * long_words / p['words'], 1)
    assert 50 < info['longTurnShare'] < 100 and short_words > 0
    assert info['b2Connectors'] == round(100 * 3 / p['words'], 2)   # „kuigi”, „siiski”, „seetõttu”
    assert info['lexB1Share'] is None or 0 <= info['lexB1Share'] <= 100
    # the old measures are the same as without the info (the same lines without `turn`)
    q = sp.lesson_profile([{k: v for k, v in l.items() if k != 'turn'} for l in lines])
    assert {k: v for k, v in p.items() if k != 'info'} == {k: v for k, v in q.items() if k != 'info'}
    assert q['info'] == info                                    # without `turn`: a new `prev` = a new turn


def test_info_short_answers_only_have_no_long_turns_and_lemma_levels_count_once(tmp_path, monkeypatch):
    lines = [{'text': t, 'startMs': i, 'turn': i} for i, t in enumerate(SHORT_TURNS * 3)]
    p = sp.lesson_profile(lines)
    assert p['info']['longTurnShare'] == 0 and p['info']['longTurns'] == 0 and p['info']['b2Connectors'] == 0
    # the same lines in ONE turn (no teacher between) = one long turn
    one = sp.lesson_profile([{**l, 'turn': 0} for l in lines])
    assert one['info']['longTurnShare'] == 100 and one['info']['turns'] == 1
    # lexB1Share counts distinct lemmas, not words: B1 = „töötama”, A1 = the rest
    (tmp_path / 'levelForms.A1.json').write_text(json.dumps({'forms': 'elama\nmeeldima\nkohv\npood\nsõitma\nbuss\nma\nmina'}), encoding='utf-8')
    (tmp_path / 'levelForms.B1.json').write_text(json.dumps({'forms': 'töötama'}), encoding='utf-8')
    monkeypatch.setattr(sp, 'DIDACTICS_DIRS', [tmp_path])
    monkeypatch.setattr(sp, '_LEVELS', None)
    r = sp.lesson_profile(lines)
    assert r['info']['lexB1Share'] == round(100 * 1 / 7, 1)       # elama, meeldima, kohv, töötama, pood, sõitma, buss: 1 of 7


# „Kirjutamise tase” (docs/KEELEPROFIIL.md): a handed-in text goes through the same lesson_profile, one text line = one
# learner line, no `prev`, no sources (writing_profiles.js). A fictional letter, not a learner's text.
WRITTEN = """Tere, Mari!
Kirjutan sulle, sest eelmisel nädalal kolisin uude korterisse Tartus.
Korter on väike, aga väga hele ja soe, kuigi aknad on vanad.
Mulle meeldib, et pood ja bussipeatus on maja lähedal.
Hommikuti sõidan bussiga tööle ja õhtuti jalutan jõe ääres.
Kui sul on aega, tule mulle külla, siis näitan sulle linna.
Ma arvan, et sulle meeldiks Tartu, sest siin on palju noori ja ilusaid kohvikuid.
Kirjuta mulle, millal sa saaksid tulla.
Ma ootan sind väga ja loodan, et sul läheb tööl hästi.
Parimate soovidega
Jaan"""


def test_written_text_profile_has_the_writing_measures():
    lines = [{'text': s} for s in WRITTEN.split('\n') if s.strip()]
    p = sp.lesson_profile(lines)
    assert p is not None and p['version'] == 2
    assert p['words'] >= 80 and p['readAloud']['sentences'] == 0          # nothing is „read” without sources
    for key in ('caseKinds', 'errorsPer100'):
        assert isinstance(p[key], (int, float))
    assert p['sentenceLength']['avg'] > 5 and 0 < p['subordinate']['share'] <= 100
    assert p['info']['lexB1Share'] is None or 0 <= p['info']['lexB1Share'] <= 100
    # the same text in one line gives the same measures as line by line (sentences are split inside a line)
    one = sp.lesson_profile([{'text': ' '.join(s for s in WRITTEN.split('\n') if s.strip())}])
    assert one['words'] == p['words'] and one['caseKinds'] == p['caseKinds']


# ── revision 1 (2026-12-10): the recogniser spoils reading aloud; fuzzy match by stems in the same order ──
def test_r1_misheard_reading_is_left_out_but_own_words_about_the_sheet_count():
    # read from WORKSHEET, but the recogniser changed endings, dropped and misheard words (exact n-grams fail)
    misheard = ['Turistit jalutava kitsastes tänavates ja vaatava kõrge kirikutornid, mis näha juba kauge mere.',
                'Talvel seisab platsil suure jõulukuuse ja seal jõuluturu, kus müüakse soojad sokid ja piparkoogid.']
    # the learner's own answer about the sheet: the sheet's words, other order, own sentence
    own_about = 'Mulle meeldib jõuluturg, sest seal on piparkoogid ja sooja jooki ning Raekoja plats on talvel ilus.'
    grams = sp.source_grams([WORKSHEET])
    src = [sp.stems(WORKSHEET)]
    for s in misheard:
        assert sp.read_overlap(s, grams) < sp.READ_OVERLAP
        assert sp.read_fuzzy(s, src) >= sp.READ_FUZZY
    assert sp.read_fuzzy(own_about, src) < sp.READ_FUZZY
    assert sp.read_fuzzy('Ma elan Tartus.', src) == 0.0          # too few content words to judge
    p = sp.lesson_profile(lines_of(misheard + [own_about] + OWN), sources=[WORKSHEET])
    assert p['readAloud']['sentences'] == 2 and p['readAloud']['fuzzy'] == 2
    assert p['revision'] == sp.REVISION and p['version'] == 2
    assert any('jõuluturg' in x['text'] for x in p['examples']) or p['words'] > sp.lesson_profile(lines_of(OWN))['words']


def test_r1_v2_subject_with_its_attribute_is_not_a_word_order_error():
    for ok in ['Selle koha teade tuleb kahe nädala jooksul.', 'Haigusega inimene peab minema arsti juurde.',
               'Linn või vald korraldab seda.', 'Lasteta pere saab väiksema toetuse.', 'Minu ema töötab poes.',
               'No ma kutsun sind külla.', 'Okei, me läheme koju.']:
        assert [k for k, _ in sp.analyse_sentence(ok, False)[1] if k == 'v2'] == [], ok
    for wrong in ['Pühapäeval Mari ostis leiba.', 'Eile ma läksin poodi.', 'Koolis lapsed õpivad matemaatikat.']:
        assert 'v2' in [k for k, _ in sp.analyse_sentence(wrong, False)[1]], wrong


def test_r1_tuleb_plus_da_is_necessity_not_a_ma_da_error():
    for ok in ['Uuest elukohast tuleb teatada kahe nädala jooksul.', 'Mul tuli kõik uuesti teha.', 'Sul tuleks arsti juurde minna.']:
        assert 'inf' not in [k for k, _ in sp.analyse_sentence(ok, False)[1]], ok
    for wrong in ['Ma pean minna poodi.', 'Ma tahan minema koju.', 'Me hakkame õppida eesti keelt.']:
        assert 'inf' in [k for k, _ in sp.analyse_sentence(wrong, False)[1]], wrong


def test_r1_unknown_forms_are_not_past_tense_errors_on_the_map():
    lines = lines_of(['Ma käisin eile poes ja ostsin leiba.', 'Siis ma läksin koju ja tegin süüa.',
                      'Ma nägin tänaval oma sõpra.', 'Ta ütles, et ta oli haige.', 'Kõrval oli mingi plõksimaja ja trullakas.',
                      'Ma jõin kohvi ja lugesin raamatut.', 'Pärast seda ma vaatasin telekat.'])
    p = sp.lesson_profile(lines)
    assert any(e['kind'] == 'form' for e in p['errors'])
    row = next(m for m in p['map'] if m['key'] == 'lihtminevik')
    assert row['errors'] == 0 and row['state'] == 'uses'


# ── revision 2 (methodist's review 2026-12-10): new rules, the GEC guard and learning points; fictional sentences ──
def kinds(sentence, sheet=None, prev=''):
    return [k for k, _ in sp.analyse_sentence(sentence, sp.is_question_sentence(sentence), sheet, prev)[1]]


def test_r2_missing_copula():
    for wrong in ['Bussi piletid väga kallid.', 'Eesti keel väga raske.', 'Ja see ka hea.', 'Minu korter liiga väike.']:
        assert 'copula' in kinds(wrong), wrong
    for ok in ['Bussi piletid on väga kallid.', 'Väga hea idee.', 'Kõik väga hästi.', 'Ilus ilm täna.', 'Minu nimi Mari.',
               'Kõik selge, aitäh.', 'Mis see on?', 'Raamat laual.', 'Ma ei tea.', 'Kas see kallis?']:
        assert 'copula' not in kinds(ok), ok


def test_r2_comparative_after_vaga_is_an_error_alone_only_a_hint():
    assert 'comp' in kinds('Täna on ilm väga külmem.')
    for ok in ['Rong on palju kiirem kui buss.', 'Ta on minust vanem.', 'Ma tahan suuremat korterit.', 'See on parem.',
               'Buss on veel aeglasem.']:
        assert 'comp' not in kinds(ok), ok
    words, found, uses, hints = sp.analyse_sentence('See on aeglasem süsteem.', False)
    assert hints == [('compAlone', 'aeglasem')] and not found
    # the teacher asked a comparison: the answer is not a hint
    assert sp.analyse_sentence('See on aeglasem süsteem.', False, None, 'Kumb on kiirem, buss või rong?')[3] == []
    p = sp.lesson_profile(lines_of(['See on aeglasem süsteem.'] + OWN))
    assert p['hints'][0]['kind'] == 'compAlone' and all(e['kind'] != 'compAlone' for e in p['errors'])


def test_r2_sellest_as_a_reason():
    assert kinds('Mul oli pass kadunud ja sellest ma pöördusin politseisse.') == ['conn']   # not also V2
    for ok in ['Sellest me räägime homme.', 'Sellest sai hea film.', 'Sellest ajast ma elan Tartus.',
               'Sellest, et ta haige oli, ma ei teadnud.', 'Seepärast ma pöördusin politseisse.', 'Sellest.']:
        assert 'conn' not in kinds(ok), ok


SHEET2 = 'Ühistu juhatus teavitab elanikke remondist. Kord aastas toimub üldkoosolek, kus kõik osalevad.'


def test_r2_unknown_form_of_a_worksheet_word_is_the_lessons_form_error():
    sheet = sp.sheet_vocabulary([SHEET2])
    words, found, uses, hints = sp.analyse_sentence('Juhatus teavitab elanikute remondist.', False, sheet)
    assert found == [('lessonForm', 'elanikute (lehel: elanikke)')]
    assert sp.analyse_sentence('Mingi plõksimaja oli seal.', False, sheet)[1] == [('form', 'plõksimaja')]
    assert sp.sheet_form('elanikute', {}) is None


def test_r2_learning_point_when_the_learner_tries_three_forms_in_a_row():
    lines = [{'text': t, 'startMs': ms, 'prev': 'Keda juhatus teavitab?'} for t, ms in [
        ('Ma loen edasi teksti.', 0), ('Elanikuid.', 10000), ('Eleanike.', 15000), ('Elanike on remont.', 20000),
        ('Elanikke.', 30000)]] + lines_of(OWN)
    p = sp.lesson_profile(lines, sources=[SHEET2])
    assert len(p['learningPoints']) == 1
    lp = p['learningPoints'][0]
    assert lp['forms'][:4] == ['elanikuid', 'eleanike', 'elanike', 'elanikke'] and lp['tries'] == 4
    assert lp['last'] == 'elanikke' and lp['lastKnown'] and lp['startMs'] == 10000 and lp['endMs'] == 30000
    # the same word in long own sentences (talking about Eesti) is not a learning point
    talk = lines_of(['Ma elan Eestis juba kaua.', 'Eesti keel on mulle tähtis.', 'Eestlased on rahulikud inimesed.'] + OWN)
    assert sp.lesson_profile(talk)['learningPoints'] == []


def guard(said, corrected, sources=None):
    return sp.gec_guard([{'said': said, 'corrected': corrected}], sources)[0]


def test_r2_gec_guard_marks_a_partitive_made_nominative_and_never_drops_it():
    assert guard('Eesti probleeme.', 'Eesti probleemid.') == {'verdict': 'check', 'reason': 'osastav võis olla õige'}
    # the same shape of change is a real learner error here: it must stay in the list
    for said, right in [('Mul on autot.', 'Mul on auto.'), ('Talle meeldib seda filmi.', 'Talle meeldib see film.'),
                        ('Ma lugesin selle raamatut läbi.', 'Ma lugesin selle raamatu läbi.')]:
        assert guard(said, right)['verdict'] == 'check', said
    mixed = guard('See võiks teha uut probleem.', 'See võib tekitada uue probleemi.')
    assert mixed['verdict'] == 'check' and 'osastav' in mixed['reason'] and 'corrected' not in mixed
    assert guard('Vajavad muutused.', 'Vajavad muutusi.')['verdict'] == 'keep'          # nominative → partitive stays
    assert guard('Ma läksin kool.', 'Ma läksin kooli.') == {'verdict': 'keep'}


def test_r2_gec_guard_drops_a_made_up_word_and_marks_a_guess():
    assert guard('Teha uut pasikart.', 'Teha uus pasikart.')['verdict'] in ('drop', 'check')
    made_up = guard('Mul on vaja inikart.', 'Mul on vaja inimkart.')
    assert made_up == {'verdict': 'drop', 'reason': 'sõna pole sõnastikus'}
    assert guard('Kus olukusse.', 'Kus olukord?') == {'verdict': 'check', 'reason': 'tuvastus ebakindel'}


def test_r2_gec_guard_keeps_a_try_at_a_worksheet_word():
    v = guard('Juhatus teavitab elanikute remondist.', 'Juhatus teavitab elanike remondist.', [SHEET2])
    assert v == {'verdict': 'keep', 'lessonWord': {'said': 'elanikute', 'sheet': 'elanikke'}}


def test_r2_gec_guard_on_the_command_line():
    out = subprocess.run([sys.executable, str(HERE / 'profile.py')], capture_output=True, text=True, check=True,
                         input=json.dumps({'gec': [{'said': 'Eesti probleeme.', 'corrected': 'Eesti probleemid.'}], 'sources': []}))
    assert json.loads(out.stdout) == {'gec': [{'verdict': 'check', 'reason': 'osastav võis olla õige'}]}


def test_r2_missing_copula_is_not_judged_on_fragments_or_misheard_words():
    for skip in ['No ja, ja v plõksene, et parasjagu.', 'Minu korter plõksi väike.']:
        assert 'copula' not in kinds(skip), skip


def test_r2_missing_copula_in_one_clause_of_a_longer_sentence():
    assert 'copula' in kinds('Bussi piletid väga kallid, sest see ongi kallis linn.')
    assert 'copula' not in kinds('Bussi piletid on väga kallid, sest see ongi kallis linn.')


def test_r2_gec_guard_keeps_a_long_correction_with_real_errors_next_to_a_guess():
    v = guard('Nad otsivad koht, kus saavad peidama ja tundma rõõmupidu.', 'Nad otsivad kohta, kus saavad peituda ja tunda rõõmupidustust.')
    assert v['verdict'] == 'check'


def test_r3_an_error_on_a_word_the_recogniser_was_not_sure_of_is_not_counted():
    # ASR audit 2026-12-18: „ma palus” may be the learner's error or the recogniser's — with „palus” unsure (two runs
    # heard it differently) the error goes out of the count and only `asrDoubt` shows it
    sure = sp.lesson_profile(lines_of(OWN + ['Ma palus teda.']))
    assert sure['errorCount'] >= 1 and sure['asrDoubt']['errors'] == 0
    lines = lines_of(OWN + ['Ma palus teda.'])
    lines[-1]['doubt'] = ['palus']
    doubt = sp.lesson_profile(lines)
    assert doubt['errorCount'] == sure['errorCount'] - 1
    assert doubt['asrDoubt'] == {'errors': 1, 'words': 1}
    assert doubt['words'] == sure['words']
    # a doubtful word elsewhere in the sentence does not hide the error
    lines[-1]['doubt'] = ['teda']
    assert sp.lesson_profile(lines)['errorCount'] == sure['errorCount']
