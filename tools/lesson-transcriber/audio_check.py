"""Audio cross-check („heli kontroll”, audioCheck.js): a second, independent Estonian recogniser listens to the
learner's own audio around a flagged error.

Model: TalTechNLP/xls-r-300m-et (wav2vec2 XLS-R 300M fine-tuned for Estonian, CTC; TalTech, licence CC-BY-4.0).
For every piece it returns what the model heard (greedy CTC) and the CTC negative log-likelihood of two texts on that
audio: the sentence as Whisper transcribed it (`said`) and the corrected sentence (`corrected`). Lower NLL = the audio
fits the text better. `heard` is, per word the error is about, the best difflib ratio against the words the model heard.
The decision (counted / kontrolli) is made in audioCheck.js.

    python audio_check.py --serve      # JSON lines: one request {"items": [...]} → one answer {"results": [...]}
    python audio_check.py --download   # once, at deploy: the model into the cache (~1.3 GB), then exit

Request item: {"id", "wav" (16 kHz mono PCM16), "said", "corrected", "words": [...]}.
Answer item:  {"id", "hyp", "nllSaid", "nllFix", "frames", "sec", "heard": [...]} or {"id", "error"}.
The first line of --serve is {"ready": true, ...} or {"ready": false, "error": ...} (then exit 3): no model or no
torch never breaks the transcriber, it only switches the check off.

Environment: AUDIO_CHECK_MODEL (repo id or local folder), AUDIO_CHECK_CACHE (Hugging Face cache folder),
AUDIO_CHECK_THREADS (torch CPU threads, default 4). At --serve the model is read from the cache only (no network).
"""
import difflib
import json
import os
import re
import sys
import time
import wave

# this folder holds profile.py, which would hide the standard-library `profile` that torch imports
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:] = [p for p in sys.path if os.path.abspath(p or os.curdir) != HERE]

MODEL = os.environ.get('AUDIO_CHECK_MODEL', 'TalTechNLP/xls-r-300m-et')
CACHE = os.environ.get('AUDIO_CHECK_CACHE') or os.path.join(os.path.expanduser('~'), 'KeeleSeppTranscriber', 'models', 'hf')
THREADS = int(os.environ.get('AUDIO_CHECK_THREADS', '4'))
SAMPLE_RATE = 16000


def norm_text(text):
    """lower case, punctuation out, hyphen = space (the model's alphabet has no punctuation)"""
    t = re.sub(r'[^\w\s-]', ' ', str(text or '').lower()).replace('-', ' ').replace('_', ' ')
    return re.sub(r'\s+', ' ', t).strip()


def words_of(text):
    return norm_text(text).split()


def heard_ratio(word, heard_words):
    """the best similarity of one word to any word the model heard (0 … 1)"""
    w = norm_text(word).replace(' ', '')
    if not w:
        return 1.0
    return max([difflib.SequenceMatcher(None, w, x).ratio() for x in heard_words] + [0.0])


def text_ids(text, vocab, space_id):
    out = []
    for ch in norm_text(text):
        if ch == ' ':
            if space_id is not None and out and out[-1] != space_id:
                out.append(space_id)
        elif ch in vocab:
            out.append(vocab[ch])
    while out and out[-1] == space_id:
        out.pop()
    return out


def read_wav(path):
    import numpy as np
    with wave.open(path, 'rb') as w:
        if w.getframerate() != SAMPLE_RATE or w.getnchannels() != 1 or w.getsampwidth() != 2:
            raise ValueError(f'expected 16 kHz mono PCM16, got {w.getframerate()} Hz × {w.getnchannels()} × {w.getsampwidth() * 8} bit')
        data = w.readframes(w.getnframes())
    return np.frombuffer(data, dtype='<i2').astype('float32') / 32768.0


class Checker:
    def __init__(self, local_only=True):
        import torch
        from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor
        torch.set_num_threads(THREADS)
        self.torch = torch
        kw = {'cache_dir': CACHE, 'local_files_only': local_only}
        if os.path.isdir(MODEL):
            kw = {'local_files_only': True}
        self.proc = Wav2Vec2Processor.from_pretrained(MODEL, **kw)
        self.model = Wav2Vec2ForCTC.from_pretrained(MODEL, **kw).eval()
        self.vocab = self.proc.tokenizer.get_vocab()
        self.blank = self.proc.tokenizer.pad_token_id
        self.space = self.vocab.get('|')

    def nll(self, log_probs, text):
        ids = text_ids(text, self.vocab, self.space)
        if not ids:
            return None
        torch = self.torch
        target = torch.tensor([ids])
        return torch.nn.functional.ctc_loss(log_probs.transpose(0, 1), target, torch.tensor([log_probs.shape[1]]),
                                            torch.tensor([len(ids)]), blank=self.blank, reduction='sum',
                                            zero_infinity=True).item()

    def check(self, item):
        t0 = time.time()
        audio = read_wav(item['wav'])
        if len(audio) < SAMPLE_RATE // 5:
            raise ValueError('audio shorter than 0.2 s')
        with self.torch.no_grad():
            x = self.proc(audio, sampling_rate=SAMPLE_RATE, return_tensors='pt').input_values
            logits = self.model(x).logits
            log_probs = logits.log_softmax(-1)
        hyp = self.proc.batch_decode(logits.argmax(-1))[0]
        heard_words = words_of(hyp)
        ns, nc = self.nll(log_probs, item.get('said', '')), self.nll(log_probs, item.get('corrected', ''))
        if ns is None or nc is None:
            raise ValueError('empty text after normalisation')
        return {
            'id': item.get('id'), 'hyp': hyp, 'nllSaid': round(ns, 2), 'nllFix': round(nc, 2),
            'frames': int(log_probs.shape[1]), 'sec': round(time.time() - t0, 2),
            'heard': [round(heard_ratio(w, heard_words), 3) for w in item.get('words') or []],
        }


def emit(obj):
    sys.stdout.write(json.dumps(obj, ensure_ascii=False) + '\n')
    sys.stdout.flush()


def serve():
    t0 = time.time()
    try:
        checker = Checker(local_only=True)
    except Exception as err:  # no torch / transformers / model: the Node side switches the check off
        emit({'ready': False, 'error': f'{type(err).__name__}: {err}'[:300]})
        sys.exit(3)
    emit({'ready': True, 'model': MODEL, 'loadSec': round(time.time() - t0, 1)})
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            items = json.loads(line).get('items') or []
        except Exception as err:
            emit({'error': f'bad request: {err}'[:200], 'results': []})
            continue
        results = []
        for item in items:
            try:
                results.append(checker.check(item))
            except Exception as err:
                results.append({'id': item.get('id'), 'error': f'{type(err).__name__}: {err}'[:200]})
        emit({'results': results})


def download():
    t0 = time.time()
    Checker(local_only=False)
    size = 0
    for root, _, files in os.walk(CACHE):
        for f in files:
            p = os.path.join(root, f)
            if not os.path.islink(p):
                size += os.path.getsize(p)
    print(json.dumps({'model': MODEL, 'cache': CACHE, 'mb': round(size / 1e6), 'sec': round(time.time() - t0, 1)}))


if __name__ == '__main__':
    if '--download' in sys.argv:
        download()
    elif '--serve' in sys.argv:
        serve()
    else:
        print(__doc__)
        sys.exit(2)
