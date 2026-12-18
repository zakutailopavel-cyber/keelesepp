#!/usr/bin/env python3
"""Vocabulary wheel lexicon (docs/VOCAB_WHEEL.md): lemma → sector, built WITHOUT AI and without paid calls, from
1. the hand seed lists below (dictionary forms; an author's choice, not an official list),
2. the course lesson words (crm-v2/src/features/vocabulary/lessonWords/*.json), voting for the sector of their lesson
   (the lesson / module title → sector by TITLE_RULES; roadmaps in data/).
Writes vocabLexicon.json next to this file; vocab_wheel.py reads it on the Mac. Run again after editing the seed or when
the course words change:  python3 tools/lesson-transcriber/vocab-lexicon-build.py
"""
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
SECTORS = [
    ('ISIK', 'Mina ja isikuandmed', 'isikuandmed'),
    ('SUHE', 'Pere ja suhted', 'suhted teiste inimestega'),
    ('KODU', 'Maja ja kodu', 'maja ja kodu'),
    ('YMB', 'Ümbrus ja kohad', 'ümbruskond + kohad'),
    ('PAEV', 'Igapäevaelu', 'igapäevaelu'),
    ('VABA', 'Vaba aeg ja kultuur', 'vaba aeg ja meelelahutus'),
    ('REIS', 'Reisimine', 'reisimine'),
    ('TERV', 'Tervis ja keha', 'tervis ja kehahooldus'),
    ('HARI', 'Haridus ja keel', 'haridus + keel'),
    ('OST', 'Ostud ja raha', 'sisseostude tegemine'),
    ('TEEN', 'Teenused', 'teenused'),
    ('TOIT', 'Söök ja jook', 'söök ja jook'),
    ('ILM', 'Ilm ja loodus', 'ilm'),
    ('TOO', 'Töö ja ühiskond', 'domeenid: töö, avalik elu (B1–C1)'),
]

# lesson / module title → sector: the first rule that matches (order matters: „Stress ja töö-elu tasakaal” is health)
TITLE_RULES = [
    ('TERV', r'tervis|\bkeha|arst|ravim|enesetunne|sümptom|eluviis|stress|valutab'),
    ('TOIT', r'söök|\btoit|jook|kohvik|restoran|tellimus ja arve|partitiiv toidu'),
    ('REIS', r'reis|transport|sõiduplaan|väljumine|teekond'),
    ('OST', r'\bpood|poes|ostu|ostl|\braha|hind|kaup|kviitung|tagastus|eelarve|tarbi|reklaam|säästa'),
    ('TEEN', r'teenus|asjaajamine|broneeri|klienditeenindus|telefon|ametiasutus|kaebus'),
    ('ILM', r'\bilm|aastaaeg|loodus|keskkond|selga'),
    ('KODU', r'\bkodu|korter|\bmaja\b|eluase|naabrus'),
    ('TOO', r'\btöö|\bamet|ühiskond|avalik|meedia|tehnoloogia|sotsiaalmeedia|digi|tehisintellekt|valeinfo|kogukond'),
    ('HARI', r'õppimi|\bkool|õppeaine|haridus|\bkeel(?!d)|kursus|ei saa aru|keeleõpp'),
    ('ISIK', r'eneseinfo|isikuandmed|ankeet|tutvumine|olen, elan|identiteet|enesepilt|väärtused'),
    ('SUHE', r'\bpere|lähedased|inimesed|suhted|iseloom|välimus|külaskäik|külla|viisakus|konflikt|kompromiss|emotsioon|koos veedetud|suhtlus|sõbrale'),
    ('VABA', r'vaba aeg|hobi|meelelahutus|üritus|kultuur|mulle meeldib|kutse|sport|film|muusika'),
    ('YMB', r'\blinn|kohad|tee küsimine|sinna saan|sildid|kaardid|ümbrus'),
    ('PAEV', r'päev|\bkell|harjumus|nädal|argipäev|igapäevaelu|ajamäärus|ajaväljend|sagedus|kui tihti'),
]

def title_sector(*titles):
    for t in titles:
        low = str(t or '').lower()
        for key, rx in TITLE_RULES:
            if re.search(rx, low):
                return key
    return None

SEED = {
 'ISIK': 'nimi perekonnanimi eesnimi vanus sünnipäev sünniaeg aadress telefoninumber e-post isikukood rahvus kodakondsus '
         'emakeel pärit sündima elama elukoht abielus vallaline lahutatud ankeet allkiri dokument pass sugu mees naine '
         'eestlane venelane ukrainlane välismaalane kodanik iseloomustama tutvustama tutvuma',
 'SUHE': 'pere perekond ema isa vend õde poeg tütar laps lapsed vanaema vanaisa abikaasa mees naine abielu pulm sõber sõbranna '
         'tuttav naaber kolleeg sugulane onu tädi lapselaps armastama abielluma tülitsema leppima kohtuma külaline külla '
         'iseloom lahke sõbralik tõsine rõõmus kurb vihane armukade usaldama austama suhe suhtlema konflikt kompromiss '
         'tunne emotsioon vabandama tänama kutsuma õnnitlema kingitus välimus pikk lühike blond habe prillid',
 'KODU': 'kodu maja korter tuba köök elutuba magamistuba vannituba esik rõdu aed trepp korrus uks aken sein põrand lagi '
         'mööbel laud tool diivan voodi kapp riiul lamp külmkapp pliit pesumasin nõudepesumasin televiisor üür üürima '
         'üürnik omanik remont koristama pesema korrastama kolima võti naaber küte elekter sisustama ruut-meeter katus kass koer lemmikloom haldusfirma kommunaalmaksed trepikoda',
 'YMB': 'linn küla linnaosa tänav maja väljak park sild jõgi meri järv mets keskus kesklinn raudteejaam bussijaam haigla '
        'apteek pank postkontor kirik muuseum teater kino raamatukogu kool lasteaed kauplus turg kaubanduskeskus '
        'restoran hotell ristmik foor peatus nurk vasak parem otse kaart ümbrus piirkond vald maakond asula naabruskond '
        'kaugel lähedal kõrval vastas taga ees',
 'PAEV': 'hommik lõuna õhtu öö päev nädal kuu aasta tund minut kell ärkama magama tõusma pesema riietuma hommikusöök '
         'lõunasöök õhtusöök tööle koju argipäev nädalavahetus esmaspäev teisipäev kolmapäev neljapäev reede laupäev '
         'pühapäev tavaliselt alati tihti mõnikord harva kunagi igapäevane harjumus rutiin päevaplaan kiire hilinema '
         'jõudma puhkama väsinud igapäevaelu ajaplaneerimine jaanuar veebruar märts aprill mai juuni juuli august september oktoober november detsember kuupäev kalender',
 'VABA': 'vaba aeg hobi sport jalgpall korvpall ujuma ujumine jooksma suusatama tantsima laulma joonistama lugema '
         'raamat film kino teater kontsert muusika näitus muuseum festival pidu mäng mängima arvutimäng internet '
         'sotsiaalmeedia jalutama matkama kalastama aiandus pilt fotografeerima pilet üritus huvi huvitav igav lõbus '
         'meeldima nautima puhkus kultuur kunst kunstnik laul jõusaal huviring harrastus trenn treener võistlus mängija lõke matk',
 'REIS': 'reis reisima reisija turist turism puhkus välismaa lennuk lennujaam lend buss rong laev praam auto takso tramm '
         'troll jalgratas pilet sõiduplaan väljuma saabuma väljumine saabumine perroon pagas kohver pass viisa hotell '
         'broneering broneerima ööbima majutus teekond sõitma lendama piir giid ekskursioon vaatamisväärsus kaart '
         'välisriik reisibüroo transport ühistransport sõit sõitmine parkimine parkla liiklus juhiluba bussiühendus lennupilet parkimiskoht telk',
 'TERV': 'tervis terve haige haigus arst perearst hambaarst õde haigla apteek ravim tablett retsept palavik köha nohu '
         'gripp külmetus valu valutama pea kõht selg hammas käsi jalg silm kõrv kurk süda keha vererõhk vastuvõtt '
         'uuring ravi ravima paranema haigestuma sport treening tervislik toitumine uni stress väsimus allergia '
         'õnnetus vigastus kiirabi hügieen enesetunne tervisekeskus kehaline',
 'HARI': 'kool õpilane õpetaja klass tund kursus õppima õpetama õppimine haridus ülikool kõrgkool üliõpilane '
         'eksam test kontrolltöö hinne tunnistus diplom õppeaine matemaatika ajalugu füüsika keemia bioloogia '
         'kodutöö harjutus ülesanne vihik raamat sõnaraamat keel eesti inglise vene grammatika sõna sõnavara lause '
         'hääldus tõlkima tõlge rääkima kirjutama lugema kuulama aru saama selgitama küsimus vastus vastama '
         'keeleõpe tase emakeel kutsekool kõrgharidus gümnaasium õpingud koolipäev lõpetaja koolivorm koolitus',
 'OST': 'pood kauplus pood ost ostma müüma maksma hind odav kallis raha euro sent sularaha kaart pangakaart allahindlus '
        'soodustus kampaania kviitung tšekk tagastama vahetama kaup toode suurus number proovikabiin riided kleit '
        'püksid särk jope kingad saapad müüja klient ostukorv kassa järjekord eelarve kulutama säästma tarbija '
        'tarbimine reklaam garantii riie',
 'TEEN': 'teenus teenindus klienditeenindus juuksur ilusalong pank postkontor pakk kuller remont parandama tellima '
         'broneerima registreerima aeg vastuvõtt avaldus taotlus blankett vorm täitma ametnik amet ametiasutus '
         'linnavalitsus politsei dokument leping kaebus kaebama lahtiolekuaeg helistama telefon internet e-post '
         'e-teenus konto parool arve maksma kindlustus notar',
 'TOIT': 'toit söök jook sööma jooma leib sai juust piim vesi kohv mahl õlu vein liha kana kala vorst muna '
         'kartul riis makaron supp salat puuvili köögivili õun banaan apelsin tomat kurk porgand sibul suhkur sool '
         'pipar kook jäätis šokolaad kohvik restoran menüü kelner tellima arve jootraha maitsev magus hapu kibe '
         'soolane küpsetama keetma praadima retsept hommikusöök lõunasöök õhtusöök nälg janu',
 'ILM': 'ilm ilmateade päike päikesepaiste vihm vihmane lumi lumine tuul tuuline pilv pilvine udu äike torm külm '
        'soe kuum jahe kraad temperatuur aastaaeg kevad suvi sügis talv loodus mets meri järv jõgi puu lill loom '
        'lind keskkond saaste prügi taaskasutus kliima sortima jope müts kindad sall vihmavari riietuma',
 'TOO': 'töö töötama tööline töötaja tööandja töökoht amet elukutse palk tööpäev töögraafik vahetus kontor firma '
        'ettevõte ülemus juhataja kolleeg koosolek projekt ülesanne vastutus kogemus CV kandideerima tööintervjuu '
        'tööleping puhkus kaugtöö töötu töötus pension ühiskond riik valitsus seadus valimised poliitika meedia '
        'uudis ajaleht teadus tehnoloogia arvuti tehisintellekt majandus maks ettevõtja ettevõtlus tööturg palgatõus karjäär',
}

# topic words above B1 (Astra review 2026-12-18: the upper rings were nearly empty for lack of lexicon), Harno B2/C1
# topics; seeded like the rest (weight 3)
SEED_UPPER = {
 'ISIK': 'identiteet päritolu kodakondsus elulookirjeldus iseloomuomadus enesehinnang isiksus väärtushinnang',
 'SUHE': 'põlvkond vanemlus kasvatus kasvatama suhtumine lugupidamine usaldus sallivus ühiskonnagrupp üksindus '
         'lähedane kogukond suhtlemisoskus kooselu lahutus',
 'KODU': 'kinnisvara laen kodulaen eluase eluasemeturg üürileping energiatõhusus kõrvalkulud renoveerima ühistu '
         'korteriühistu sisekujundus',
 'YMB': 'linnaplaneerimine infrastruktuur äärelinn maapiirkond rahvastik elanik elukeskkond turvalisus heakord '
        'kohalik omavalitsus',
 'PAEV': 'ajajuhtimine prioriteet tasakaal harjumuspärane kohustus tähtaeg',
 'VABA': 'kultuuripärand traditsioon kirjandus luule romaan lavastus etendus näitleja helilooja meelelahutus '
         'vabatahtlik kultuuriüritus loometöö muuseumikülastus',
 'REIS': 'rändama ränne turismindus reisikindlustus sihtkoht kohalik elanik kultuurierinevus rahvusvaheline '
         'piiriületus jätkusuutlik',
 'TERV': 'tervishoid ennetus ravikindlustus haigekassa vaimne tervis depressioon läbipõlemine sõltuvus vaktsiin '
         'vaktsineerimine eluviis immuunsus taastusravi',
 'HARI': 'õppekava elukestev õpe täiendkoolitus kõrgkoolilõpetaja magistrikraad doktorikraad uurimistöö kraad '
         'riigieksam lõputöö stipendium haridussüsteem keeleoskus mitmekeelsus',
 'OST': 'tarbimisharjumus laenama laen intress inflatsioon hinnatõus kulutus investeering säästud e-pood '
        'internetiost tarbijakaitse',
 'TEEN': 'avalik teenus e-riik digiallkiri id-kaart riigiportaal pöördumine menetlus taotlema volikiri '
         'kindlustusjuhtum lepingutingimus',
 'TOIT': 'toitumisharjumus tasakaalustatud mahetoit taimetoitlane vegan toiduainetööstus toidukultuur '
         'rahvustoit toiduraiskamine',
 'ILM': 'kliimamuutus globaalne soojenemine keskkonnakaitse loodushoid saastatus süsinik taastuvenergia '
        'elurikkus metsaraie jäätmed',
 'TOO': 'tööhõive tööturg kvalifikatsioon spetsialist ametikoht palgaläbirääkimine ametiühing majanduskasv '
        'ettevõtlusvabadus demokraatia kodanikuühiskond valitsus parlament riigikogu seadusandlus maksusüsteem '
        'globaliseerumine digitaliseerimine automatiseerimine ebavõrdsus sotsiaalne',
}
for _k, _w in SEED_UPPER.items():
    SEED[_k] = SEED[_k] + ' ' + _w

# fixed phrases (particle verbs and noun + verb, Astra review 2026-12-18): counted as ONE word when the particle form
# and the verb lemma are in the same own sentence. name → [particle surface forms, verb lemma, sector, level]
PHRASES = {
    'aru saama': [['aru'], 'saama', 'HARI', 'A2'],
    'kokku leppima': [['kokku'], 'leppima', 'TEEN', 'B1'],
    'ühendust võtma': [['ühendust'], 'võtma', 'TEEN', 'B1'],
    'hakkama saama': [['hakkama'], 'saama', 'PAEV', 'B1'],
    'osa võtma': [['osa'], 'võtma', 'VABA', 'B1'],
    'vastu võtma': [['vastu'], 'võtma', 'TOO', 'B1'],
    'läbi viima': [['läbi'], 'viima', 'TOO', 'B2'],
    'ette valmistama': [['ette'], 'valmistama', 'HARI', 'B1'],
    'tähele panema': [['tähele'], 'panema', 'HARI', 'B1'],
    'huvi tundma': [['huvi'], 'tundma', 'VABA', 'B1'],
    'tööle võtma': [['tööle'], 'võtma', 'TOO', 'B1'],
    'arvesse võtma': [['arvesse'], 'võtma', 'TOO', 'B2'],
    'järele mõtlema': [['järele'], 'mõtlema', 'HARI', 'B1'],
    'aega broneerima': [['aega', 'aja'], 'broneerima', 'TEEN', 'A2'],
    'arsti juurde minema': [['arsti'], 'minema', 'TERV', 'A2'],
    'raha säästma': [['raha'], 'säästma', 'OST', 'B1'],
    'otsust tegema': [['otsust', 'otsuse'], 'tegema', 'TOO', 'B1'],
    'muret tundma': [['muret'], 'tundma', 'SUHE', 'B1'],
    'nõu andma': [['nõu'], 'andma', 'SUHE', 'B1'],
    'sõna pidama': [['sõna'], 'pidama', 'SUHE', 'B2'],
}

# general vocabulary: frequent words that carry no topic (they stay in the wheel's centre, never in a sector)
GENERAL = set('''olema saama tegema minema tulema tahtma pidama võima paluma tänama ütlema rääkima arvama käima nägema
vaatama leidma võtma panema andma aitama hakkama alustama küsima vastama teadma mõtlema kasutama oskama soovima vajama
tähendama jääma jätma tooma viima kuulma kuulama otsima ootama proovima muutma lõpetama algama juhtuma toimuma tundma
asuma kuuluma sõltuma selguma vajalik võimalik oluline erinev selge raske kerge lihtne hea halb uus vana suur väike
õige vale tore huvitav aeg asi koht inimene näide kord osa viis moodus olukord probleem küsimus vastus põhjus tulemus
variant võimalus mure abi info teema'''.split())


def build():
    votes = defaultdict(Counter)
    for key, words in SEED.items():
        for w in words.lower().split():
            votes[w][key] += 3
    seeded = {w for ws in SEED.values() for w in ws.lower().split()}
    lesson_sector = {}
    for pat in ['a2-roadmap', 'a2-b1-roadmap', 'b1-b2-roadmap']:
        for f in sorted(REPO.glob(f'data/keelesepp-{pat}-0*.json')):
            for m in json.loads(f.read_text(encoding='utf-8'))['modules']:
                for l in m['lessons']:
                    lesson_sector[l['id']] = title_sector(l['title'], m['title'])
    for f in sorted(REPO.glob('data/keelesepp-c1-curriculum-*.json')):
        m = json.loads(f.read_text(encoding='utf-8'))['module']
        for l in m.get('lessons', []):
            lesson_sector[l['id']] = title_sector(l.get('title'), m.get('title'))
    course_sectors = defaultdict(set)
    for f in sorted((REPO / 'crm-v2/src/features/vocabulary/lessonWords').glob('*.json')):
        for lid, words in json.loads(f.read_text(encoding='utf-8')).items():
            sec = lesson_sector.get(lid)
            for w in words:
                et = str(w.get('et') or '').strip().lower()
                if sec and et and ' ' not in et:
                    votes[et][sec] += 1
                    course_sectors[et].add(sec)
    lex = {}
    for w, c in sorted(votes.items()):
        if w in GENERAL:
            continue
        top, n = sorted(c.items(), key=lambda kv: (-kv[1], KEYS.index(kv[0])))[0]
        if w in seeded:
            lex[w] = top
        elif n >= 2 and len(course_sectors[w]) <= 2 and n >= 0.6 * sum(c.values()):
            lex[w] = top
    return {'version': 1, 'sectors': [{'key': k, 'name': n, 'harno': h} for k, n, h in SECTORS],
            'general': sorted(GENERAL), 'seeded': sorted(seeded), 'lex': lex, 'phrases': PHRASES}


KEYS = [k for k, _, _ in SECTORS]

if __name__ == '__main__':
    out = build()
    (HERE / 'vocabLexicon.json').write_text(json.dumps(out, ensure_ascii=False, indent=0, sort_keys=True) + '\n', encoding='utf-8')
    print('lemmas', len(out['lex']), Counter(out['lex'].values()))
