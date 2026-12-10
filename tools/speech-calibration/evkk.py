#!/usr/bin/env python3
"""EVKK check of the „Kõne tase” norms (docs/LESSON_RECORDING.md „EVKK võrdlus”): learner texts with a known CEFR level
from the Estonian Interlanguage Corpus (EVKK / ELLE, Tallinn University, https://elle.tlu.ee, texts CC BY 4.0) are run
through the SAME profile.py as our lesson recordings; evkk.mjs then puts the numbers next to speechLevel.js ANCHORS.

The corpus texts are NEVER committed (the repository is public): everything goes to /tmp/evkk (or $EVKK_DIR); only the
aggregated numbers in docs/ are kept. Polite use of the public ELLE API (the same calls as the „Päring” → „Laadi alla”
buttons, no login): one list query and one ZIP download per subcorpus × level, with pauses.

    python3 evkk.py download        # lists + ZIPs (exam subcorpus clWmOIrLa, L2 subcorpus cFOoRQekA; A2, B1, B2, C1)
    $HOME/KeeleSeppTranscriber/venv/bin/python evkk.py profile    # → $EVKK_DIR/measures.json (per text, no text)
    node evkk.mjs                    # → the distributions and the comparison with ANCHORS

A written text is fed to profile.lesson_profile as the learner's lines (one line of the text = one line), without
worksheet sources (nothing is read aloud). The level of an exam text is the level of the exam taken (passed or not is
not in the public metadata); the L2 subcorpus level is an assessment by at least two specialists.
"""
import json
import os
import re
import sys
import time
import urllib.request
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
DIR = Path(os.environ.get('EVKK_DIR', '/tmp/evkk/data'))
API = 'https://elle.tlu.ee/api/texts'
CORPORA = {'clWmOIrLa': 'exam', 'cFOoRQekA': 'l2'}
LEVELS = ['A2', 'B1', 'B2', 'C1']
UA = 'KeeleSepp-research (internal analysis; CC BY 4.0 attribution to Tallinn University, elle.tlu.ee)'


def post(path, body):
    req = urllib.request.Request(f'{API}/{path}', data=json.dumps(body).encode(), method='POST',
                                 headers={'Content-Type': 'application/json', 'User-Agent': UA})
    with urllib.request.urlopen(req, timeout=180) as r:
        return r.read()


def download():
    DIR.mkdir(parents=True, exist_ok=True)
    for corpus in CORPORA:
        for level in LEVELS:
            ids = [x['text_id'] for x in json.loads(post('detailneparing', {'corpuses': [corpus], 'level': level}))]
            time.sleep(2)
            (DIR / f'zip_{corpus}_{level}.zip').write_bytes(
                post('tekstidfailina', {'form': 'BASIC_TEXT', 'fileType': 'ZIP', 'fileList': ids}))
            print(corpus, level, len(ids))
            time.sleep(3)


def texts():
    for corpus, name in CORPORA.items():
        for level in LEVELS:
            zf = zipfile.ZipFile(DIR / f'zip_{corpus}_{level}.zip')
            for n in zf.namelist():
                m = re.search(r'\(([0-9a-f-]{36})\)', n)
                yield {'id': m.group(1) if m else n, 'corpus': name, 'level': level,
                       'text': zf.read(n).decode('utf-8', 'replace').replace('\\n', '\n')}


def profile():
    sys.path.insert(0, str(HERE.parent / 'lesson-transcriber'))
    import profile as P  # noqa: E402  the same code as the lesson recordings
    levels = P.load_levels()
    out = []
    for i, t in enumerate(texts()):
        lines = [{'text': s} for s in t['text'].split('\n') if s.strip()]
        p = P.lesson_profile(lines, word_levels=levels)
        if p:
            out.append({'id': t['id'], 'corpus': t['corpus'], 'level': t['level'], 'words': p['words'],
                        'len': p['sentenceLength']['avg'], 'sub': p['subordinate']['share'], 'cas': p['caseKinds'],
                        'ten': p['tenseKinds'], 'err': p['errorsPer100'], 'voc': p['vocabulary']['aboveA1'],
                        'stw': p['statements']['words'], 'lexB1': p['info']['lexB1Share'],
                        'conn': p['info']['b2Connectors'],
                        'errKinds': {e['kind']: e['count'] for e in p['errors']}})
        if i % 200 == 0:
            print(i, file=sys.stderr)
    (DIR / 'measures.json').write_text(json.dumps(out))
    print(len(out), 'profiles →', DIR / 'measures.json')


if __name__ == '__main__':
    {'download': download, 'profile': profile}[sys.argv[1] if len(sys.argv) > 1 else 'profile']()
