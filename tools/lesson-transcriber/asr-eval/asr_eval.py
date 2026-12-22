"""ASR gold set and benchmark for our learners' Estonian (docs/LESSON_RECORDING.md „Kõnetuvastuse kohandamine”).

Works on a set folder made by cut.js (~/KeeleSeppTranscriber/asr-gold/sets/<set>/: clips/ + manifest.jsonl).
Audio, texts and results stay in that folder, outside the repository.

    python asr_eval.py recognise --set gold                       # 3 recognisers → hyps/<system>.jsonl
    python asr_eval.py recognise --set gold --ggml cand.bin --name cand1   # one more (a fine-tuned candidate)
    python asr_eval.py draft --set gold                           # draft references + disputed words → refs.jsonl
    python asr_eval.py review-page --set gold                     # review.html (static, opens from the folder)
    python asr_eval.py apply-review --set gold --file review.json # the listener's answers → refs.jsonl (status human)
    python asr_eval.py score --set gold [--systems a,b] [--json out.json]
    python asr_eval.py filter-train --set train1 --out train.jsonl # training rows where the readings agree

Recognisers: `taltech` = whisper.cpp + ggml-taltech-et-verbatim-2604 (production model, the clip alone), `turbo` =
whisper.cpp + ggml-large-v3-turbo with `-l et`, `xlsr` = TalTechNLP/xls-r-300m-et (CTC, greedy) on the CPU, and
`night` = the production night transcript's own line (TalTech inside the whole lesson, the text teachers see).
Heavy steps wait while a lesson is being recorded (lesson-active.json fresh) — the Mac also serves live lessons.
"""
import argparse
import json
import os
import random
import re
import shutil
import subprocess
import sys
import time
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
# this folder's parent holds profile.py, which would hide the standard-library `profile` that torch imports
sys.path[:] = [p for p in sys.path if os.path.abspath(p or os.curdir) not in (HERE, os.path.dirname(HERE))]

def _load_metrics():
    import importlib.util
    spec = importlib.util.spec_from_file_location('asr_metrics', os.path.join(HERE, 'metrics.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    mod.ae = sys.modules[__name__]
    return mod


HOME = os.path.expanduser('~')
ROOT = os.environ.get('ASR_GOLD_ROOT', os.path.join(HOME, 'KeeleSeppTranscriber', 'asr-gold'))
MODELS = os.path.join(HOME, 'KeeleSeppTranscriber', 'models')
FLAG = os.environ.get('LESSON_GUARD_FLAG', os.path.join(HOME, 'KeeleSeppTranscriber', 'lesson-active.json'))
WHISPER = os.environ.get('WHISPER_BIN', shutil.which('whisper-cli') or '/opt/homebrew/bin/whisper-cli')
GGML = {
    'taltech': os.path.join(MODELS, 'ggml-taltech-et-verbatim-2604.bin'),
    'turbo': os.path.join(MODELS, 'ggml-large-v3-turbo.bin'),
}
VAD_MODEL = os.path.join(MODELS, 'ggml-silero-v5.1.2.bin')
XLSR = os.environ.get('XLSR_MODEL', 'TalTechNLP/xls-r-300m-et')
XLSR_CACHE = os.path.join(MODELS, 'hf')
VOTERS = ('taltech', 'turbo', 'xlsr')   # three different systems; `night` is TalTech again, shown but not voting
STRONG = ('taltech', 'xlsr')            # the two good Estonian readers (Whisper vs CTC); turbo only breaks ties
UNCLEAR_CER = 0.5

# ---------------------------------------------------------------- lesson guard


def lesson_active(flag=FLAG, max_age=120):
    try:
        return time.time() - os.stat(flag).st_mtime <= max_age
    except OSError:
        return False


def wait_for_no_lesson(log=print):
    said = False
    while lesson_active():
        if not said:
            log('lesson guard: a lesson is being recorded, waiting')
            said = True
        time.sleep(30)

# ---------------------------------------------------------------- normalisation and scoring

FILLER = re.compile(r'^(e+h*|ö+h*|õ+h*|ä+h*|a+h|m+|h+m+|mhm+|ahaa*|nojah?h)$')


def et_norm(text, drop_fillers=True):
    """Estonian text → word list for WER: NFC, lower case, ’ ` → ', punctuation out, hyphen/slash = space, š/ž kept,
    hesitations (ee, öö, mm, mhm …) dropped. Digits stay digits (both sides are written by the same convention: the
    verbatim models write numbers in words; a listener should too)."""
    t = unicodedata.normalize('NFC', str(text or '')).lower()
    t = t.replace('’', "'").replace('`', "'").replace('‘', "'")
    t = re.sub(r"[-‐–—/_]", ' ', t)
    t = re.sub(r"[^\w\s']", ' ', t)
    t = t.replace("'", '')
    words = t.split()
    if drop_fillers:
        words = [w for w in words if not FILLER.match(w)]
    return words


def edit_ops(ref, hyp):
    """Levenshtein alignment → list of (op, ref_i, hyp_j) with op in = S D I (backtrace, substitutions preferred)"""
    n, m = len(ref), len(hyp)
    d = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(n + 1):
        d[i][0] = i
    for j in range(m + 1):
        d[0][j] = j
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            d[i][j] = min(d[i - 1][j - 1] + (ref[i - 1] != hyp[j - 1]), d[i - 1][j] + 1, d[i][j - 1] + 1)
    ops = []
    i, j = n, m
    while i > 0 or j > 0:
        if i > 0 and j > 0 and d[i][j] == d[i - 1][j - 1] + (ref[i - 1] != hyp[j - 1]):
            ops.append(('=' if ref[i - 1] == hyp[j - 1] else 'S', i - 1, j - 1))
            i, j = i - 1, j - 1
        elif i > 0 and d[i][j] == d[i - 1][j] + 1:
            ops.append(('D', i - 1, None))
            i -= 1
        else:
            ops.append(('I', None, j - 1))
            j -= 1
    return ops[::-1]


def distance(ref, hyp):
    return sum(1 for op, _, _ in edit_ops(ref, hyp) if op != '=') if (ref or hyp) else 0


def char_seq(words):
    return list(' '.join(words))


def corpus_rates(pairs):
    """pairs [(ref_words, hyp_words)] → {wer, cer, words, chars, clips} in % (corpus level: errors / reference length)"""
    we = wn = ce = cn = 0
    for ref, hyp in pairs:
        we += distance(ref, hyp)
        wn += len(ref)
        rc, hc = char_seq(ref), char_seq(hyp)
        ce += distance(rc, hc)
        cn += len(rc)
    return {
        'wer': round(100.0 * we / wn, 2) if wn else None,
        'cer': round(100.0 * ce / cn, 2) if cn else None,
        'words': wn, 'chars': cn, 'clips': len(pairs), 'wordErrors': we,
    }


def bootstrap_ci(pairs, n=1000, seed=7):
    """95 % interval of the corpus WER by resampling clips (the set is small: say how sure the number is)"""
    if not pairs:
        return None
    per = [(distance(r, h), len(r)) for r, h in pairs]
    rnd = random.Random(seed)
    vals = []
    for _ in range(n):
        e = w = 0
        for _ in per:
            a, b = per[rnd.randrange(len(per))]
            e += a
            w += b
        vals.append(100.0 * e / w if w else 0.0)
    vals.sort()
    return [round(vals[int(0.025 * n)], 1), round(vals[int(0.975 * n) - 1], 1)]


def paired_better(pairs_a, pairs_b, n=1000, seed=11):
    """share of bootstrap resamples where system b has a lower WER than system a (same clips, same refs)"""
    per = [(distance(r, ha), distance(r, hb), len(r)) for (r, ha), (_, hb) in zip(pairs_a, pairs_b)]
    if not per:
        return None
    rnd = random.Random(seed)
    wins = 0
    for _ in range(n):
        ea = eb = 0
        for _ in per:
            a, b, _w = per[rnd.randrange(len(per))]
            ea += a
            eb += b
        wins += eb < ea
    return round(wins / n, 3)

# ---------------------------------------------------------------- draft references (voting over 3 systems)


def draft_reference(hyps, voters=VOTERS, strong=STRONG):
    """hyps {system: word list} → (draft words, disputed word indexes in the draft, agreed: bool).
    Pivot = the reading closest to the others (medoid), so no system is the reference by default. Every other reading is
    aligned to the pivot; per pivot word the majority wins (a deletion is a vote for nothing; a tie keeps the pivot's
    word); words a majority inserts at the same place are added. `agreed` = the two strong Estonian readings (TalTech
    Whisper and the xls-r CTC model: different architectures) are the same after normalisation. A draft word is
    `disputed` when a strong reading differs from the draft there — a human listens to those."""
    names = [v for v in voters if v in hyps]
    if not names:
        return [], [], False
    pivot = min(names, key=lambda a: (sum(distance(hyps[a], hyps[b]) for b in names if b != a), names.index(a)))
    piv = hyps[pivot]
    slots = [[w] for w in piv]
    inserts = [dict() for _ in range(len(piv) + 1)]
    for name in names:
        if name == pivot:
            continue
        buf = []
        for op, i, j in edit_ops(piv, hyps[name]):
            if op == 'I':
                buf.append(hyps[name][j])
                continue
            if buf:
                inserts[i][tuple(buf)] = inserts[i].get(tuple(buf), 0) + 1
                buf = []
            slots[i].append(hyps[name][j] if op in ('=', 'S') else '')
        if buf:
            inserts[len(piv)][tuple(buf)] = inserts[len(piv)].get(tuple(buf), 0) + 1
    need = len(names) // 2 + 1
    out = []

    def add_insert(k):
        if inserts[k]:
            words, votes = max(inserts[k].items(), key=lambda kv: kv[1])
            if votes >= need:
                out.extend(words)
    for k, votes in enumerate(slots):
        add_insert(k)
        counts = {}
        for v in votes:
            counts[v] = counts.get(v, 0) + 1
        word, n = max(counts.items(), key=lambda kv: (kv[1], kv[0] == piv[k]))
        word = word if n >= need else piv[k]
        if word:
            out.append(word)
    add_insert(len(piv))
    strong_here = [s for s in strong if s in hyps]
    agreed = len(strong_here) == len(strong) and all(hyps[s] == hyps[strong_here[0]] for s in strong_here)
    disputed = set()
    if not agreed:
        for s in strong_here:
            for op, i, _j in edit_ops(out, hyps[s]):
                if op in ('S', 'D'):
                    disputed.add(i)
        # an insertion has no draft index: mark the word before it
        for s in strong_here:
            pos = 0
            for op, i, _j in edit_ops(out, hyps[s]):
                if op == 'I' and out:
                    disputed.add(max(0, pos - 1))
                if i is not None:
                    pos = i + 1
    return out, sorted(i for i in disputed if 0 <= i < len(out)), agreed


def cer_of(a_words, b_words):
    a, b = char_seq(a_words), char_seq(b_words)
    return distance(a, b) / max(1, len(a), len(b))


def clip_status(hyps, strong=STRONG, unclear_cer=UNCLEAR_CER):
    """agreed / disputed / unclear: the two strong readings differ in more than half of their characters — mostly
    Russian or another language the language check missed, noise, or mumbling; a human decides (draft scores leave
    these out)"""
    s = [hyps.get(x, []) for x in strong]
    if s[0] == s[1]:
        return 'agreed'
    return 'unclear' if cer_of(s[0], s[1]) > unclear_cer else 'disputed'


# ---------------------------------------------------------------- set files


metrics = _load_metrics()


def set_dir(name):
    d = os.path.join(ROOT, 'sets', name)
    if not os.path.isdir(d):
        sys.exit(f'no set folder {d} (run cut.js first)')
    return d


def read_jsonl(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding='utf8') as f:
        return [json.loads(line) for line in f if line.strip()]


def write_jsonl(path, rows):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf8') as f:
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False) + '\n')
    os.replace(tmp, path)


def manifest(d):
    return read_jsonl(os.path.join(d, 'manifest.jsonl'))


def hyps_of(d, system, full=False):
    rows = read_jsonl(os.path.join(d, 'hyps', f'{system}.jsonl'))
    return {r['id']: (r if full else r['text']) for r in rows}

# ---------------------------------------------------------------- recognisers


def run_whisper(model, clips, threads=4, batch=40, log=print):
    """whisper-cli over many clips (one model load per batch) → {path: {text, segs [[fromMs, toMs, text]]}}. The flags of the live reading (a short
    learner file alone: beam 5, Silero VAD, no context, timestamps on). Without timestamps (-nt) or VAD, whisper loops
    on short clips (one short sentence repeated ×10): measured 234 % WER on the gold set that way."""
    out = {}
    for k in range(0, len(clips), batch):
        wait_for_no_lesson(log)
        part = clips[k:k + batch]
        cmd = [WHISPER, '-m', model, '-l', 'et', '-t', str(threads), '-bs', '5', '-mc', '0', '-sns', '-np', '-oj']
        if os.path.exists(VAD_MODEL):
            cmd += ['--vad', '-vm', VAD_MODEL]
        for c in part:
            cmd += ['-f', c]
        subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        for c in part:
            js = c + '.json'
            with open(js, 'rb') as f:
                data = json.loads(f.read().decode('utf8', errors='replace'))
            os.remove(js)
            segs = [[int(t['offsets']['from']), int(t['offsets']['to']), ' '.join(t['text'].split())]
                    for t in data.get('transcription', []) if t.get('text', '').strip()]
            out[c] = {'text': ' '.join(x[2] for x in segs), 'segs': segs}
        log(f'  whisper {os.path.basename(model)}: {min(k + batch, len(clips))}/{len(clips)}')
    return out


def load_audio(path):
    import soundfile as sf
    import numpy as np
    data, sr = sf.read(path, dtype='float32')
    if data.ndim > 1:
        data = data.mean(axis=1)
    if sr != 16000:
        raise ValueError(f'{path}: {sr} Hz, expected 16000')
    return np.ascontiguousarray(data)


def run_xlsr(clips, log=print):
    import torch
    from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
    torch.set_num_threads(int(os.environ.get('XLSR_THREADS', '4')))
    proc = Wav2Vec2Processor.from_pretrained(XLSR, cache_dir=XLSR_CACHE, local_files_only=True)
    model = Wav2Vec2ForCTC.from_pretrained(XLSR, cache_dir=XLSR_CACHE, local_files_only=True).eval()
    out = {}
    for k, c in enumerate(clips):
        if k % 20 == 0:
            wait_for_no_lesson(log)
        x = proc(load_audio(c), sampling_rate=16000, return_tensors='pt').input_values
        with torch.no_grad():
            ids = model(x).logits.argmax(-1)[0]
        out[c] = ' '.join(proc.decode(ids).split())
    log(f'  xls-r: {len(clips)} clips')
    return out


def cmd_recognise(a):
    d = set_dir(a.set)
    rows = manifest(d)
    os.makedirs(os.path.join(d, 'hyps'), exist_ok=True)
    jobs = []
    if a.ggml:
        jobs.append((a.name or os.path.splitext(os.path.basename(a.ggml))[0], 'whisper', a.ggml))
    else:
        systems = a.systems.split(',') if a.systems else ['taltech', 'turbo', 'xlsr', 'night']
        for s in systems:
            jobs.append((s, 'xlsr' if s == 'xlsr' else ('night' if s == 'night' else 'whisper'), GGML.get(s)))
    for name, kind, model in jobs:
        dest = os.path.join(d, 'hyps', f'{name}.jsonl')
        have = hyps_of(d, name, full=True)
        todo = [r for r in rows if r['id'] not in have]
        if not todo:
            print(f'{name}: all {len(rows)} clips read already')
            continue
        t0 = time.time()
        if kind == 'night':
            got = {r['id']: {'text': r.get('night', '')} for r in todo}
        else:
            paths = {os.path.join(d, r['audio']): r['id'] for r in todo}
            got = {}
            for k in range(0, len(paths), 400):          # saved every 400 clips: a stop loses little
                chunk = list(paths)[k:k + 400]
                res = run_xlsr(chunk) if kind == 'xlsr' else run_whisper(model, chunk, threads=a.threads)
                got.update({paths[p]: (v if isinstance(v, dict) else {'text': v}) for p, v in res.items()})
                have.update(got)
                write_jsonl(dest, [{'id': r['id'], **have[r['id']]} for r in rows if r['id'] in have])
        have.update(got)
        write_jsonl(dest, [{'id': r['id'], **have[r['id']]} for r in rows if r['id'] in have])
        audio_s = sum(r['durMs'] for r in todo) / 1000
        wall = time.time() - t0
        print(f'{name}: {len(got)} clips, {audio_s / 60:.1f} min audio in {wall:.0f} s')
        if kind != 'night' and got:
            with open(os.path.join(d, 'hyps', f'{name}.meta.json'), 'w') as f:   # latency of this reader on this Mac
                json.dump({'clips': len(got), 'audioSec': round(audio_s, 1), 'wallSec': round(wall, 1),
                           'secPerAudioMin': round(wall / (audio_s / 60), 2), 'msPerClip': round(1000 * wall / len(got)),
                           'at': time.strftime('%F %T')}, f)

# ---------------------------------------------------------------- draft, review, apply


def cmd_draft(a):
    d = set_dir(a.set)
    rows = manifest(d)
    hy = {s: hyps_of(d, s) for s in VOTERS}
    old = {r['id']: r for r in read_jsonl(os.path.join(d, 'refs.jsonl'))}
    out = []
    stats = {'agreed': 0, 'disputed': 0, 'unclear': 0, 'human': 0, 'teacher': 0, 'excluded': 0}
    for r in rows:
        prev = old.get(r['id'])
        if prev and prev.get('status') in ('human', 'excluded'):
            out.append(prev)            # a listener's answer is never overwritten by a new draft
            stats[prev['status']] += 1
            continue
        if r.get('corrected'):
            out.append({'id': r['id'], 'text': r['corrected'], 'status': 'teacher', 'disputed': []})
            stats['teacher'] += 1
            continue
        hyps = {s: et_norm(hy[s].get(r['id'], '')) for s in VOTERS if r['id'] in hy[s]}
        words, disputed, _agreed = draft_reference(hyps)
        status = clip_status(hyps)
        stats[status] += 1
        out.append({'id': r['id'], 'text': ' '.join(words), 'status': status, 'disputed': disputed})
    write_jsonl(os.path.join(d, 'refs.jsonl'), out)
    print(json.dumps(stats))


REVIEW_HTML = r"""<!doctype html><html lang="et"><head><meta charset="utf-8"><title>ASR kuldkogum — kuulamine</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{font:15px/1.45 -apple-system,system-ui,sans-serif;margin:0;background:#f6f7f9;color:#111}
header{position:sticky;top:0;background:#fff;border-bottom:1px solid #ddd;padding:10px 16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
header b{font-size:16px} .bar{flex:1;min-width:120px;height:6px;background:#e5e7eb;border-radius:3px}.bar i{display:block;height:6px;background:#2563eb;border-radius:3px}
button{font:inherit;border:1px solid #cbd5e1;background:#fff;border-radius:6px;padding:5px 10px;cursor:pointer}button.p{background:#2563eb;color:#fff;border-color:#2563eb}
main{max-width:860px;margin:0 auto;padding:12px 16px 80px}.item{background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:12px;margin:10px 0}
.item.cur{border-color:#2563eb;box-shadow:0 0 0 2px #bfdbfe}.item.done{opacity:.6}.meta{color:#666;font-size:12px}
.draft span.d{background:#fde68a;border-radius:3px;padding:0 2px}.alts{font-size:13px;color:#444;margin:6px 0}.alts div{margin:2px 0}.alts em{color:#888;font-style:normal;display:inline-block;width:64px}
textarea{width:100%;box-sizing:border-box;font:inherit;padding:6px;border:1px solid #cbd5e1;border-radius:6px;min-height:42px}
.row{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.st{font-size:12px;padding:1px 6px;border-radius:9px;background:#eef}
.help{font-size:13px;color:#444;background:#fff;border:1px solid #e5e7eb;border-radius:8px;padding:10px 12px}
</style></head><body>
<header><b>Kuldkogum: kuula ja paranda</b><span id="cnt"></span><div class="bar"><i id="prog"></i></div>
<label><input type="checkbox" id="showAll"> näita ka kokkulangevaid (показать совпавшие)</label>
<button class="p" id="dl">Laadi alla review.json (скачать)</button></header>
<main><div class="help"><b>Sõna-sõnalt:</b> kirjuta nii, nagu õpilane <b>päriselt ütles</b> — tema vead, valed käänded ja
pooleli sõnad jäävad alles (ära paranda!), kirjavahemärgid pole olulised. Pool lauset vene keeles → „Pole eesti keel”.
Kollased sõnad = tuvastajad ei olnud ühel meelel. Klahvid: <b>Tühik</b> mängi, <b>Enter</b> salvesta ja järgmine,
<b>Esc</b> „ei saa aru”. Пишите <b>дословно</b>, как ученик реально сказал — с его ошибками и неправильными окончаниями (не исправлять!). Жёлтые слова — распознаватели
разошлись. Пробел — слушать, Enter — сохранить и дальше, Esc — «не разобрать». Valmis? Vajuta „Laadi alla” ja pane fail
samasse kausta.</div><div id="list"></div></main>
<script>
const DATA = __DATA__;
const KEY = 'asr-review:' + DATA.set;
const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
let cur = 0, audio = null;
function visible(){ return DATA.items.filter(x => document.getElementById('showAll').checked || x.status !== 'agreed'); }
function esc(s){ return String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function render(){
  const items = visible(); const list = document.getElementById('list'); list.innerHTML = '';
  items.forEach((x, i) => {
    const ans = saved[x.id]; const words = x.text.split(' ');
    const draft = words.map((w, k) => x.disputed.includes(k) ? '<span class="d">' + esc(w) + '</span>' : esc(w)).join(' ');
    const el = document.createElement('div'); el.className = 'item' + (i === cur ? ' cur' : '') + (ans ? ' done' : ''); el.id = 'it' + i;
    el.innerHTML = '<div class="meta">' + (i + 1) + ' / ' + items.length + ' · ' + x.level + ' · ' + (x.durMs / 1000).toFixed(1) + ' s · <span class="st">' + x.status + '</span>' + (ans ? ' · ✓ ' + esc(ans.status) : '') + '</div>'
      + '<div class="draft">' + (draft || '<i>(tühi)</i>') + '</div>'
      + '<div class="alts">' + Object.entries(x.alts).map(([k, v]) => '<div><em>' + esc(k) + '</em>' + esc(v) + '</div>').join('') + '</div>'
      + '<textarea>' + esc(ans ? ans.text : x.text) + '</textarea>'
      + '<div class="row"><button data-a="play">▶ Mängi</button><button class="p" data-a="ok">Salvesta (Enter)</button>'
      + '<button data-a="unclear">Ei saa aru / не разобрать</button><button data-a="foreign">Pole eesti keel / не эстонский</button><button data-a="noise">Müra / шум</button></div>';
    el.addEventListener('click', ev => { const a = ev.target.dataset.a; if (!a) { cur = i; mark(); return; } cur = i; act(a); });
    list.appendChild(el);
  });
  const n = Object.keys(saved).length; const need = DATA.items.filter(x => x.status !== 'agreed').length;
  document.getElementById('cnt').textContent = 'tehtud ' + n + ' · vaidlusi ' + need;
  document.getElementById('prog').style.width = Math.min(100, need ? 100 * DATA.items.filter(x => x.status !== 'agreed' && saved[x.id]).length / need : 100) + '%';
}
function mark(){ document.querySelectorAll('.item').forEach((e, i) => e.classList.toggle('cur', i === cur)); }
function play(){ const x = visible()[cur]; if (!x) return; if (audio) audio.pause(); audio = new Audio(x.audio); audio.play(); }
function act(a){
  const x = visible()[cur]; if (!x) return;
  if (a === 'play') return play();
  const text = document.querySelectorAll('.item textarea')[cur].value.replace(/\s+/g, ' ').trim();
  saved[x.id] = a === 'ok' ? { status: 'human', text } : { status: 'excluded', why: a, text: '' };
  localStorage.setItem(KEY, JSON.stringify(saved));
  cur = Math.min(cur + 1, visible().length - 1); render(); document.getElementById('it' + cur)?.scrollIntoView({ block: 'center' }); play();
}
document.addEventListener('keydown', e => {
  const inText = e.target.tagName === 'TEXTAREA';
  if (e.key === ' ' && !inText) { e.preventDefault(); play(); }
  else if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); act('ok'); }
  else if (e.key === 'Escape') { e.preventDefault(); act('unclear'); }
});
document.getElementById('showAll').onchange = () => { cur = 0; render(); };
document.getElementById('dl').onclick = () => {
  const blob = new Blob([JSON.stringify({ set: DATA.set, answers: saved }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'review.json'; a.click();
};
render();
</script></body></html>
"""


def cmd_review_page(a):
    d = set_dir(a.set)
    rows = {r['id']: r for r in manifest(d)}
    alts = {s: hyps_of(d, s) for s in (*VOTERS, 'night')}
    items = []
    for ref in read_jsonl(os.path.join(d, 'refs.jsonl')):
        m = rows.get(ref['id'])
        if not m or ref['status'] == 'teacher':
            continue
        items.append({
            'id': ref['id'], 'audio': m['audio'], 'level': m.get('level', '?'), 'durMs': m['durMs'],
            'status': ref['status'], 'text': ref['text'],
            'disputed': ref.get('disputed', []),
            'alts': {s: alts[s].get(ref['id'], '') for s in alts if ref['id'] in alts[s]},
        })
    items.sort(key=lambda x: (x['status'] == 'agreed', x['id']))
    html = REVIEW_HTML.replace('__DATA__', json.dumps({'set': a.set, 'items': items}, ensure_ascii=False).replace('</', '<\\/'))
    out = os.path.join(d, 'review.html')
    with open(out, 'w', encoding='utf8') as f:
        f.write(html)
    dis = [x for x in items if x['status'] in ('disputed', 'unclear')]
    print(f'{out}: {len(dis)} disputed clips, {sum(x["durMs"] for x in dis) / 60000:.1f} min of audio to listen to')


def cmd_apply_review(a):
    d = set_dir(a.set)
    with open(a.file, encoding='utf8') as f:
        data = json.load(f)
    if data.get('set') != a.set:
        sys.exit(f'review.json is for set {data.get("set")!r}, not {a.set!r}')
    refs = read_jsonl(os.path.join(d, 'refs.jsonl'))
    n = 0
    for r in refs:
        ans = data['answers'].get(r['id'])
        if not ans:
            continue
        r['status'] = 'human' if ans['status'] == 'human' else 'excluded'
        r['text'] = ' '.join(et_norm(ans.get('text', ''), drop_fillers=False)) if r['status'] == 'human' else ''
        r['disputed'] = []
        if r['status'] == 'excluded':
            r['why'] = ans.get('why', '')
        n += 1
    write_jsonl(os.path.join(d, 'refs.jsonl'), refs)
    print(f'{n} answers applied')

# ---------------------------------------------------------------- score


def score_set(d, systems, statuses=None):
    rows = {r['id']: r for r in manifest(d)}
    refs = [r for r in read_jsonl(os.path.join(d, 'refs.jsonl')) if r['status'] not in ('excluded', 'unclear') and r['text']]
    if statuses:
        refs = [r for r in refs if r['status'] in statuses]
    report = {'clips': len(refs), 'minutes': round(sum(rows[r['id']]['durMs'] for r in refs) / 60000, 1),
              'refStatus': {}, 'systems': {}}
    for r in refs:
        report['refStatus'][r['status']] = report['refStatus'].get(r['status'], 0) + 1
    pairs_of = {}
    for s in systems:
        hy = hyps_of(d, s)
        pairs = [(et_norm(r['text']), et_norm(hy.get(r['id'], ''))) for r in refs if r['id'] in hy]
        pairs_of[s] = pairs
        res = corpus_rates(pairs)
        res['ci95'] = bootstrap_ci(pairs)
        res['byLevel'] = {}
        for lvl in sorted({rows[r['id']].get('level', '?') for r in refs}):
            sub = [(et_norm(r['text']), et_norm(hy.get(r['id'], ''))) for r in refs
                   if r['id'] in hy and rows[r['id']].get('level', '?') == lvl]
            res['byLevel'][lvl] = corpus_rates(sub)
        res['learner'] = metrics.learner_metrics(
            [{'ref': et_norm(r['text']), 'hyp': et_norm(hy.get(r['id'], '')), 'errors': rows[r['id']].get('errors')}
             for r in refs if r['id'] in hy])
        foreign = [r['id'] for r in read_jsonl(os.path.join(d, 'refs.jsonl'))
                   if r['status'] == 'unclear' or (r['status'] == 'excluded' and r.get('why') == 'foreign')]
        res['foreignInvention'] = metrics.foreign_invention([et_norm(hy[i]) for i in foreign if i in hy])
        res['foreignClips'] = len(foreign)
        meta = os.path.join(d, 'hyps', f'{s}.meta.json')
        if os.path.exists(meta):
            with open(meta) as f:
                res['latency'] = json.load(f)
        res['byRefStatus'] = {}
        for st in sorted(report['refStatus']):
            sub = [(et_norm(r['text']), et_norm(hy.get(r['id'], ''))) for r in refs if r['id'] in hy and r['status'] == st]
            res['byRefStatus'][st] = corpus_rates(sub)
        report['systems'][s] = res
    return report, pairs_of


def cmd_score(a):
    d = set_dir(a.set)
    have = sorted(f[:-6] for f in os.listdir(os.path.join(d, 'hyps')) if f.endswith('.jsonl'))
    systems = a.systems.split(',') if a.systems else have
    report, _ = score_set(d, systems, a.status.split(',') if a.status else None)
    refs_all = read_jsonl(os.path.join(d, 'refs.jsonl'))
    report['leftOut'] = {st: sum(1 for r in refs_all if r['status'] == st) for st in ('unclear', 'excluded')}
    human = report['refStatus'].get('human', 0) + report['refStatus'].get('teacher', 0)
    report['draft'] = human < report['clips']
    print(f"set {a.set}: {report['clips']} clips, {report['minutes']} min, references {report['refStatus']}"
          f"{'  — DRAFT (not all checked by a human)' if report['draft'] else ''}; left out {report['leftOut']}")
    for s, r in report['systems'].items():
        lv = '  '.join(f"{k} {v['wer']}" for k, v in r['byLevel'].items())
        print(f"  {s:12s} WER {r['wer']:6} % [{r['ci95'][0]}–{r['ci95'][1]}]  CER {r['cer']:6} %  ({r['words']} words)  per level: {lv}")
        lm = r['learner']
        lat = r.get('latency', {})
        print(f"  {'':12s} endings {lm['endingAccuracy']} % ({lm['endingErrors']}/{lm['endingWords']} wrong)  "
              f"learner errors kept {lm['errorsKept']} % / silently corrected {lm['errorsSilentlyCorrected']} % "
              f"of {lm['errorSpots']}  invented {lm['inventedPer100']}/100  "
              f"foreign→Estonian {r['foreignInvention']} % of {r['foreignClips']}  "
              f"{str(lat.get('msPerClip', '—')) + ' ms/clip' if lat else ''}")
    if a.json:
        with open(a.json, 'w', encoding='utf8') as f:
            json.dump(report, f, ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- training rows


def train_rows(rows, hy, max_cer=0.15):
    """Which clips may teach the model, with which text. A teacher's correction always (it is the truth). Otherwise the
    two strong readers of the clip itself must agree: TalTech Whisper and the independent xls-r CTC model differ in at
    most 15 % of the characters (after normalisation), at least 2 words. The text is TalTech's reading of the clip
    (with punctuation and capitals — the model writes them). Not the night line: its times are cut from the lesson
    and often hold a neighbour's word, so it fits the clip worse (on the gold set 47 of 123 night lines ≠ the clip)."""
    out, why = [], {}
    for r in rows:
        if r.get('corrected'):
            out.append({'audio': r['audio'], 'text': r['corrected'], 'source': 'teacher', 'id': r['id']})
            why['teacher'] = why.get('teacher', 0) + 1
            continue
        tl, xl = hy.get('taltech', {}), hy.get('xlsr', {})
        if r['id'] not in tl or r['id'] not in xl:
            reason = 'not read'
        else:
            clip, x = et_norm(tl[r['id']]['text']), et_norm(xl[r['id']]['text'])
            if len(clip) < 2:
                reason = 'short'
            elif cer_of(clip, x) > max_cer:
                reason = 'readers differ'
            else:
                reason = 'agree'
                out.append({'audio': r['audio'], 'text': ' '.join(tl[r['id']]['text'].split()), 'segs': tl[r['id']].get('segs'),
                            'source': 'agree', 'id': r['id']})
        why[reason] = why.get(reason, 0) + 1
    return out, why


def cmd_filter_train(a):
    d = set_dir(a.set)
    rows = manifest(d)
    hy = {s: hyps_of(d, s, full=True) for s in ('taltech', 'xlsr')}
    out, why = train_rows(rows, hy, a.max_cer)
    for o in out:
        o['audio'] = os.path.join(d, o['audio'])
        o['durMs'] = next(r['durMs'] for r in rows if r['id'] == o['id'])
    write_jsonl(a.out, out)
    print(json.dumps({'kept': len(out), 'hours': round(sum(o['durMs'] for o in out) / 3.6e6, 2), 'why': why}))


def promote_verdict(report, pairs_of, base, cand, human_share, min_gain=1.0, min_p=0.9, max_level_loss=2.0,
                    min_human=0.8):
    """May the candidate replace the production model? Only a person does it; this says whether the gold set allows it."""
    b, c = report['systems'][base], report['systems'][cand]
    reasons = []
    if human_share < min_human:
        reasons.append(f'references checked by a human {human_share:.0%} < {min_human:.0%} (draft refs favour the current model)')
    gain = round(b['wer'] - c['wer'], 2)
    if gain < min_gain:
        reasons.append(f'WER gain {gain} points < {min_gain}')
    p = paired_better(pairs_of[base], pairs_of[cand])
    if p is None or p < min_p:
        reasons.append(f'bootstrap P(better) {p} < {min_p}')
    if c['cer'] > b['cer']:
        reasons.append(f'CER worse ({b["cer"]} → {c["cer"]})')
    bl, cl = b.get('learner') or {}, c.get('learner') or {}
    if (cl.get('errorSpots') or 0) >= 10:
        if (cl.get('errorsKept') or 0) < (bl.get('errorsKept') or 0):
            reasons.append(f'learner errors kept {bl.get("errorsKept")} → {cl.get("errorsKept")} % (it corrects learners)')
        if (cl.get('errorsSilentlyCorrected') or 0) > (bl.get('errorsSilentlyCorrected') or 0):
            reasons.append(f'silent corrections {bl.get("errorsSilentlyCorrected")} → {cl.get("errorsSilentlyCorrected")} %')
    else:
        reasons.append(f'only {cl.get("errorSpots", 0)} learner-error spots in the references (need ≥ 10 to check preservation)')
    if cl.get('endingAccuracy') is not None and bl.get('endingAccuracy') is not None and cl['endingAccuracy'] < bl['endingAccuracy'] - 1.0:
        reasons.append(f'case endings {bl["endingAccuracy"]} → {cl["endingAccuracy"]} %')
    if cl.get('inventedPer100') is not None and bl.get('inventedPer100') is not None and cl['inventedPer100'] > bl['inventedPer100'] + 0.5:
        reasons.append(f'invented words {bl["inventedPer100"]} → {cl["inventedPer100"]} per 100')
    if c.get('foreignInvention') is not None and b.get('foreignInvention') is not None and c['foreignInvention'] > b['foreignInvention']:
        reasons.append(f'Estonian invented over foreign speech {b["foreignInvention"]} → {c["foreignInvention"]} %')
    for lvl, r in c['byLevel'].items():
        rb = b['byLevel'].get(lvl, {})
        if r.get('wer') is not None and rb.get('wer') is not None and r['wer'] - rb['wer'] > max_level_loss and r['words'] >= 30:
            reasons.append(f'level {lvl} worse by {round(r["wer"] - rb["wer"], 1)} points')
    return {'promote': not reasons, 'gainWer': gain, 'pBetter': p, 'reasons': reasons}


def cmd_compare(a):
    d = set_dir(a.set)
    report, pairs_of = score_set(d, [a.base, a.cand])
    refs = read_jsonl(os.path.join(d, 'refs.jsonl'))
    need = [r for r in refs if r['status'] not in ('agreed',)]
    human_share = (sum(1 for r in need if r['status'] in ('human', 'teacher', 'excluded')) / len(need)) if need else 1.0
    v = promote_verdict(report, pairs_of, a.base, a.cand, human_share)
    keys = ('wer', 'cer', 'ci95', 'learner', 'foreignInvention', 'latency')
    v.update({'base': {k: report['systems'][a.base].get(k) for k in keys},
              'cand': {k: report['systems'][a.cand].get(k) for k in keys},
              'byLevel': {lvl: [report['systems'][a.base]['byLevel'][lvl]['wer'], r['wer']]
                          for lvl, r in report['systems'][a.cand]['byLevel'].items()},
              'clips': report['clips'], 'humanShare': round(human_share, 3)})
    print(json.dumps(v, ensure_ascii=False, indent=1))
    if a.json:
        with open(a.json, 'w', encoding='utf8') as f:
            json.dump(v, f, ensure_ascii=False, indent=1)


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('recognise')
    s.add_argument('--set', required=True)
    s.add_argument('--systems', default='')
    s.add_argument('--ggml', default='')
    s.add_argument('--name', default='')
    s.add_argument('--threads', type=int, default=4)
    s.set_defaults(fn=cmd_recognise)
    s = sub.add_parser('draft')
    s.add_argument('--set', required=True)
    s.set_defaults(fn=cmd_draft)
    s = sub.add_parser('review-page')
    s.add_argument('--set', required=True)
    s.set_defaults(fn=cmd_review_page)
    s = sub.add_parser('apply-review')
    s.add_argument('--set', required=True)
    s.add_argument('--file', required=True)
    s.set_defaults(fn=cmd_apply_review)
    s = sub.add_parser('score')
    s.add_argument('--set', required=True)
    s.add_argument('--systems', default='')
    s.add_argument('--status', default='')
    s.add_argument('--json', default='')
    s.set_defaults(fn=cmd_score)
    s = sub.add_parser('filter-train')
    s.add_argument('--set', required=True)
    s.add_argument('--out', required=True)
    s.add_argument('--max-cer', type=float, default=0.15)
    s.set_defaults(fn=cmd_filter_train)
    s = sub.add_parser('compare')
    s.add_argument('--set', required=True)
    s.add_argument('--base', default='taltech')
    s.add_argument('--cand', required=True)
    s.add_argument('--json', default='')
    s.set_defaults(fn=cmd_compare)
    a = p.parse_args(argv)
    a.fn(a)


if __name__ == '__main__':
    main()
