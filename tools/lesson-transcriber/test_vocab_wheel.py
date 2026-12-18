"""Tests of the vocabulary wheel (fictional lessons only — the repository is public)."""
import vocab_wheel as V

LEVELS = {'arst': 'A1', 'haigla': 'A2', 'reis': 'A1', 'pilet': 'A1', 'kohver': 'B1', 'perearst': 'B1'}


def lesson(day, *texts, unsure=None, sources=None):
    return {'date': day, 'sources': sources or [],
            'lines': [{'text': t, 'startMs': i * 1000, 'unsure': (unsure or {}).get(i, [])} for i, t in enumerate(texts)]}


def test_sector_lookup_rules():
    assert V.sector_of('arst') == 'TERV'
    assert V.sector_of('olema') is None                    # general word
    assert V.sector_of('kõrgharidus') == 'HARI'           # compound → head
    assert V.sector_of('kaugel', 'D') == 'YMB'            # a seeded adverb
    assert V.sector_of('väga', 'D') is None               # other adverbs never


def test_counts_lessons_last_date_and_unsure():
    data = {'today': '2026-12-18', 'lessons': [
        lesson('2026-11-01', 'Eile ma käisin arsti juures.'),
        lesson('2026-12-10', 'Arst ütles, et pean haiglasse minema.', 'Ma ostsin pileti.', unsure={1: ['pileti']}),
    ]}
    w = V.wheel(data, LEVELS)
    by = {x['w']: x for x in w['words']}
    assert by['arst']['n'] == 2 and by['arst']['last'] == '2026-12-10' and by['arst']['s'] == 'TERV'
    assert by['haigla']['l'] == 'A2'
    assert 'pilet' not in by and {'w': 'pilet', 's': 'REIS'} in w['unsure']
    assert w['lessons'] == 2 and w['from'] == '2026-11-01' and w['to'] == '2026-12-10'
    assert w['lessonDates'] == ['2026-11-01', '2026-12-10']


def test_read_aloud_sentence_is_left_out():
    text = 'Reisija võttis kohvri ja läks rongi peale kiiresti tagasi.'
    w = V.wheel({'lessons': [lesson('2026-12-01', text, sources=[text])]}, LEVELS)
    assert w['coverage']['readSentences'] == 1 and not w['words']


def test_passive_and_intents():
    data = {'lessons': [lesson('2026-12-01', 'Mul on uus arst.')],
            'passive': {'arst': 'leht', 'kohver': 'harjuta', 'olema': 'leht'},
            'intents': [{'ru': 'чемодан', 'teacher': 'Kohver.', 'model': 'Mu kohver on suur.', 'date': '2026-12-01', 'conf': 'high'}]}
    w = V.wheel(data, LEVELS)
    assert w['passive'] == [{'w': 'kohver', 's': 'REIS', 'src': 'harjuta'}]   # said words and general words left out
    assert w['intents'][0]['s'] == 'REIS' and w['intents'][0]['et'] == 'Mu kohver on suur.' and w['intents'][0]['word'] == 'Kohver.'


def test_weeks_and_active_words():
    data = {'lessons': [
        lesson('2026-11-02', 'Arst on hea.'),            # ISO week 45
        lesson('2026-11-10', 'Ma läksin arsti juurde.'),  # week 46: arst becomes active
        lesson('2026-11-11', 'Ma läksin arsti juurde.'),  # same week, 3rd lesson
    ]}
    w = V.wheel(data, LEVELS)
    arst = next(x for x in w['words'] if x['w'] == 'arst')
    assert arst['d'] == ['2026-11-02', '2026-11-10', '2026-11-11'] and arst['n'] == 3
    weeks = {x['week']: x for x in w['weeks']}
    assert weeks['2026-W45']['cells']['TERV']['A2'] == 1 and weeks['2026-W45']['newActive'] == 0
    assert weeks['2026-W46']['newActive'] == 2 and weeks['2026-W46']['newBySector'] == {'TERV': 2}   # arst + „arsti juurde minema”
    assert weeks['2026-W46']['cells']['TERV']['A2'] == 2   # each word once although said in 2 lessons of the week
    assert w['coverage']['activeSectored'] == 2
    assert 'detail' not in w


def test_detail_only_on_request():
    w = V.wheel({'detail': True, 'lessons': [dict(lesson('2026-12-01', 'Arst on hea.'), id='rec1')],
                 'intents': [{'ru': 'x', 'teacher': 'Kohver.', 'date': '2026-12-01', 'lesson': 'rec1', 't': 61}]}, LEVELS)
    occ = next(x for x in w['detail'] if x['w'] == 'arst')['occ'][0]
    assert occ['lesson'] == 'rec1' and occ['ms'] == 0 and occ['date'] == '2026-12-01'
    assert w['intents'][0]['t'] == 61


def test_two_lessons_on_one_day_are_two_lessons():
    w = V.wheel({'lessons': [lesson('2026-12-01', 'Arst on hea.'), lesson('2026-12-01', 'Ma läksin arsti juurde.')]}, LEVELS)
    arst = next(x for x in w['words'] if x['w'] == 'arst')
    assert arst['d'] == ['2026-12-01', '2026-12-01'] and arst['n'] == 2
    assert w['coverage']['activeSectored'] == 1 and w['weeks'][0]['newActive'] == 1


def test_fixed_phrases_and_full_intent_sentence():
    w = V.wheel({'lessons': [lesson('2026-12-01', 'Me leppisime kokku.'), lesson('2026-12-03', 'Ma ei saanud aru.')],
                 'intents': [{'ru': 'есть ли места', 'teacher': 'Nimistu.', 'model': 'Kas nimistus on vabu kohti?', 'date': '2026-12-01'}]}, LEVELS)
    names = {x['w']: x for x in w['words']}
    assert names['kokku leppima']['s'] == 'TEEN' and names['aru saama']['s'] == 'HARI'
    it = w['intents'][0]
    assert it['et'] == 'Kas nimistus on vabu kohti?' and it['word'] == 'Nimistu.' and len(it['id']) == 12
