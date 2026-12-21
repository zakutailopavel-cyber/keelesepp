"""Simpler synonyms for the constructor's „Asenda lihtsamaga” (docs/WORKSHEET_STUDIO_V1.md „Sõnade tase”).

Source: Estonian Wordnet (Eesti Wordnet, EstWN) 2.7.0, University of Tartu, licence CC BY-SA 4.0 — the database files
the University of Tartu's EstNLTK team publishes for its Wordnet API (resource `estwordnet_2026-02-13`,
https://s3.hpc.ut.ee/estnltk/estnltk_resources/wordnet_2026-02-13.zip, md5 677a7d89c2e9f6412d5fa5f487f97ff9;
listed in https://github.com/estnltk/estnltk_resources/blob/main/resources_index.json). Levels: EKI etLex (CC BY,
tools/lexicon/etlex-levels.json). Word forms: Vabamorf through EstNLTK 1.7.5 (offline).

    .venv/bin/python tools/lexicon/build_synonyms.py fetch   # once: download + md5 check into ~/.cache/keelesepp-estwn
    .venv/bin/python tools/lexicon/build_synonyms.py build   # → didactics/synonyms/synonyms.json (CC BY-SA 4.0)
    .venv/bin/python tools/lexicon/build_synonyms.py build --hypernyms   # also a one-level-up hypernym (default off)

What is kept: for every single-word etLex lemma (A2–C1, noun / adjective / verb / adverb) the single-word members of
its EstWN synsets (kind `s`, a synonym) and, for adjectives and adverbs, of the synsets EstWN links as `similar`
(kind `n`, a near synonym) — only those with an etLex level strictly lower than the word's own level (simpler) and the
same part of speech, and only where that meaning is one of the synonym's first three EstWN senses (not „võtma” #6
for „mõistma”). Ordered: synonyms before near synonyms (EstWN `similar` is looser), then the word's more common sense
first (EstWN sense number), lower level first, then the synonym's own sense number. At most 6 per word; the constructor shows
the first 3 at or below the sheet's ceiling. Each lemma of the file carries its paradigm (Vabamorf: 29 nominal or 46
verb forms in a fixed order) so the constructor can put the synonym in the same form as the word in the text.

The raw EstWN files are not in the repository (36 MB); only the derived synonyms.json, which is CC BY-SA 4.0 like its
source (see its folder's LICENSE.md). The app code that reads it keeps its own licence.
"""
import hashlib
import json
import sqlite3
import sys
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ETLEX = ROOT / 'tools/lexicon/etlex-levels.json'
OUT = ROOT / 'crm-v2/src/features/worksheet-studio/didactics/synonyms/synonyms.json'
CACHE = Path.home() / '.cache/keelesepp-estwn'
URL = 'https://s3.hpc.ut.ee/estnltk/estnltk_resources/wordnet_2026-02-13.zip'
MD5 = '677a7d89c2e9f6412d5fa5f487f97ff9'
VERSION = '2.7.0'
DB_DIR = CACHE / 'wordnet/estwn-et-2.7.0_2026-02-13'

LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1']
RANK = {lv: i for i, lv in enumerate(LEVELS)}
WN_POS = {'S': 'n', 'A': 'a', 'V': 'v', 'D': 'r'}
NOMINAL_CASES = ['n', 'g', 'p', 'ill', 'in', 'el', 'all', 'ad', 'abl', 'tr', 'ter', 'es', 'ab', 'kom']
NOMINAL = [f'sg {c}' for c in NOMINAL_CASES] + ['adt'] + [f'pl {c}' for c in NOMINAL_CASES]
VERB = ['ma', 'mas', 'mast', 'maks', 'mata', 'da', 'des', 'b', 'd', 'n', 'me', 'te', 'vad', 'neg', 'o', 'gu', 'ge', 'gem',
        's', 'sin', 'sid', 'sime', 'site', 'nud', 'tud', 'takse', 'ti', 'tav', 'v', 'ksin', 'ks', 'ksid', 'ksime', 'ksite',
        'vat', 'ta', 'tama', 'tuks', 'nuks', 'neg o', 'neg gu', 'neg nud', 'neg ks', 'neg vat', 'tagu', 'tavat']
MAX_PER_WORD = 6
MAX_OWN_SENSE = 3


def fetch():
    CACHE.mkdir(parents=True, exist_ok=True)
    target = CACHE / 'wordnet_2026-02-13.zip'
    if not target.exists():
        urllib.request.urlretrieve(URL, target)
    digest = hashlib.md5(target.read_bytes()).hexdigest()
    if digest != MD5:
        raise SystemExit(f'md5 mismatch: {digest} != {MD5}')
    with zipfile.ZipFile(target) as z:
        for name in z.namelist():
            if name.endswith('.db') and '/' in name and '..' not in name:
                z.extract(name, CACHE)
    print('ok', DB_DIR)


def paradigm(lemma, pos):
    """The forms of one lemma in a fixed slot order, encoded against the lemma: each variant is „<cut><suffix>” (cut =
    letters removed from the lemma's end, 0–9) or „=<form>”; variants joined with „/”, slots with „,”. '' = uninflected."""
    from estnltk.vabamorf.morf import synthesize
    codes = VERB if pos == 'V' else NOMINAL if pos in ('S', 'A') else []
    if not codes:
        return ''
    slots = []
    for code in codes:
        try:
            values = synthesize(lemma, code, partofspeech=pos) or []
        except Exception:  # noqa: BLE001 — an odd lemma must not stop the build
            values = []
        seen = []
        for v in values:
            w = str(v).replace('+', '').lower()
            if w and ' ' not in w and w not in seen:
                seen.append(w)
        slots.append('/'.join(encode(lemma, w) for w in seen))
    return ','.join(slots) if any(slots) else ''


def encode(lemma, form):
    k = 0
    while k < len(lemma) and k < len(form) and lemma[k] == form[k]:
        k += 1
    cut = len(lemma) - k
    return f'{cut}{form[k:]}' if cut <= 9 else f'={form}'


def build(hypernyms=False):
    con = sqlite3.connect(DB_DIR / 'wordnet_entry.db')
    con.execute(f"attach '{DB_DIR / 'wordnet_relation.db'}' as r")
    # etLex: lemma → {pos: level}
    etlex = {}
    for lemma, pos, level in json.loads(ETLEX.read_text())['lemmas']:
        if ' ' in lemma or pos not in WN_POS:
            continue
        cur = etlex.setdefault(lemma, {})
        if pos not in cur or RANK[level] < RANK[cur[pos]]:
            cur[pos] = level
    members = {}  # synset id → [(literal, sense)]
    senses = {}   # (literal, wnpos) → [(sense, synset id)]
    for sid, literal, wnpos, sense in con.execute('select id, literal, pos, sense from wordnet_entry'):
        members.setdefault(sid, []).append((literal, sense))
        senses.setdefault((literal, wnpos), []).append((sense, sid))
    for v in senses.values():
        v.sort()
    rels = {'similar': {}, 'hypernym': {}}
    for a, b, rel in con.execute("select start_vertex, end_vertex, relation from r.wordnet_relation where relation in ('similar', 'hypernym')"):
        rels[rel].setdefault(a, []).append(b)

    def candidates(lemma, pos, level):
        wnpos = WN_POS[pos]
        found = {}
        for order, (sense, sid) in enumerate(senses.get((lemma, wnpos), [])):
            groups = [('s', sid)]
            if pos in ('A', 'D'):
                groups += [('n', x) for x in rels['similar'].get(sid, [])]
            if hypernyms and pos in ('S', 'V'):
                groups += [('h', x) for x in rels['hypernym'].get(sid, [])]
            for kind, gid in groups:
                for literal, own_sense in members.get(gid, []):
                    if literal == lemma or ' ' in literal or '-' in literal or not literal.islower():
                        continue
                    if own_sense > MAX_OWN_SENSE:  # a rare meaning of the other word („võtma” #6 = mõistma)
                        continue
                    if (literal, wnpos) not in senses:  # the related synset must be the same part of speech
                        continue
                    lv = etlex.get(literal, {}).get(pos)
                    if not lv or RANK[lv] >= RANK[level]:
                        continue
                    key = ('snh'.index(kind), order, RANK[lv], own_sense, len(literal))
                    if literal not in found or key < found[literal][0]:
                        found[literal] = (key, kind, lv)
        return sorted(found.items(), key=lambda x: x[1][0])[:MAX_PER_WORD]

    rows = {}   # (lemma, pos) → row index
    table = []
    links = {}

    def row(lemma, pos, level):
        k = (lemma, pos)
        if k not in rows:
            rows[k] = len(table)
            table.append([lemma, level, pos, None])
        return rows[k]

    stats = {lv: [0, 0] for lv in LEVELS}
    for lemma, by_pos in sorted(etlex.items()):
        for pos, level in by_pos.items():
            if RANK[level] < 1:
                continue
            stats[level][0] += 1
            cands = candidates(lemma, pos, level)
            if not cands:
                continue
            stats[level][1] += 1
            src = row(lemma, pos, level)
            links[src] = [(row(lit, pos, lv), kind) for lit, (_, kind, lv) in cands]
    for i, r in enumerate(table):
        r[3] = paradigm(r[0], r[2])
    out = {
        'source': f'Eesti Wordnet (Estonian Wordnet, EstWN) {VERSION}, University of Tartu, CC BY-SA 4.0 ({URL}); '
                  'levels EKI etLex (CC BY); forms Vabamorf. Derived file, CC BY-SA 4.0 (see LICENSE.md in this folder).',
        'license': 'CC BY-SA 4.0',
        'version': VERSION,
        'columns': ['lemma', 'level', 'pos', 'paradigm', 'synonyms'],
        'slots': {'S': NOMINAL, 'A': NOMINAL, 'V': VERB},
        # synonyms: „<row>[~]” joined with „,” — „~” marks a near synonym (EstWN `similar`), „^” a hypernym
        'rows': [[r[0], r[1], r[2], r[3], ','.join(f"{t}{'' if kind == 's' else '~' if kind == 'n' else '^'}" for t, kind in links.get(i, []))] for i, r in enumerate(table)],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')) + '\n')
    print('rows', len(table), 'sources', len(links))
    for lv, (n, k) in stats.items():
        if n:
            print(f'{lv}: {k}/{n} words with ≥1 simpler synonym ({100 * k / n:.1f} %)')


if __name__ == '__main__':
    if len(sys.argv) > 1 and sys.argv[1] == 'fetch':
        fetch()
    elif len(sys.argv) > 1 and sys.argv[1] == 'build':
        build(hypernyms='--hypernyms' in sys.argv)
    else:
        print(__doc__)
