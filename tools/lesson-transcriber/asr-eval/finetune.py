"""LoRA fine-tune of TalTech's Estonian Whisper (whisper-large-v3-turbo-et-verbatim-2604) on our learners' speech, on
the school Mac (Apple Silicon, PyTorch MPS). docs/LESSON_RECORDING.md „Kõnetuvastuse kohandamine”.

    python finetune.py train  --train train.jsonl --out runs/r1 [--max-steps 2000] [--window 22-02] [--on-guard wait]
    python finetune.py merge  --adapter runs/r1/ckpt --out runs/r1/merged         # LoRA into the weights, fp16
    python finetune.py convert --hf runs/r1/merged --out runs/r1/ggml-cand.bin      # → whisper.cpp ggml

train.jsonl rows: {"audio": "/abs/clip.flac|wav (16 kHz mono)", "text": "…"} (asr_eval.py filter-train).

Safety for a shared Mac:
- resumable: a checkpoint (adapter + optimiser + step + data position) every --save-every steps and whenever it stops;
  run the same command again and it goes on from there;
- lesson guard: before every step it checks ~/KeeleSeppTranscriber/lesson-active.json (fresh = a lesson is being
  recorded); then it saves and waits (--on-guard wait) or saves and exits with code 75 (--on-guard exit);
- night only: --window 22-02 (local hours, start-end, may cross midnight); outside it the same as the guard;
- disk: stops (saved) when the disk has less than --min-free-gb left.
Nothing here touches the production model files; the candidate is promoted only by a person (promote.py says if the
gold set allows it).
"""
import argparse
import json
import math
import os
import random
import shutil
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:] = [p for p in sys.path if os.path.abspath(p or os.curdir) not in (HERE, os.path.dirname(HERE))]

HOME = os.path.expanduser('~')
ROOT = os.environ.get('ASR_GOLD_ROOT', os.path.join(HOME, 'KeeleSeppTranscriber', 'asr-gold'))
BASE = os.environ.get('ASR_BASE_MODEL', os.path.join(ROOT, 'hf', 'taltech-2604'))
FLAG = os.environ.get('LESSON_GUARD_FLAG', os.path.join(HOME, 'KeeleSeppTranscriber', 'lesson-active.json'))
CONVERTER = os.path.join(ROOT, 'tools', 'convert-h5-to-ggml.py')   # whisper.cpp models/convert-h5-to-ggml.py
MEL_FILTERS = os.path.join(ROOT, 'tools', 'mel_filters.npz')        # openai/whisper whisper/assets/mel_filters.npz
TOKENIZER_FILES = ('added_tokens.json', 'merges.txt', 'normalizer.json', 'preprocessor_config.json',
                   'special_tokens_map.json', 'tokenizer.json', 'tokenizer_config.json', 'vocab.json', 'generation_config.json')
EXIT_PAUSED = 75


def log(*a):
    print(time.strftime('%F %T'), *a, flush=True)


def lesson_active(max_age=120):
    try:
        return time.time() - os.stat(FLAG).st_mtime <= max_age
    except OSError:
        return False


def in_window(window, now=None):
    """'22-02' → True between 22:00 and 01:59 local time; '' → always"""
    if not window:
        return True
    a, b = (int(x) for x in window.split('-'))
    h = time.localtime(now).tm_hour
    return a <= h < b if a < b else (h >= a or h < b)


def free_gb(path):
    return shutil.disk_usage(path).free / 1e9


def blocked(a):
    if lesson_active():
        return 'lesson'
    if not in_window(a.window):
        return 'window'
    if free_gb(a.out) < a.min_free_gb:
        return 'disk'
    return ''

# ---------------------------------------------------------------- data


def read_rows(path):
    with open(path, encoding='utf8') as f:
        rows = [json.loads(line) for line in f if line.strip()]
    return [r for r in rows if r.get('text') and os.path.exists(r['audio'])]


def label_ids(tok, row, dur_ms):
    """Decoder targets in the format the model itself uses in whisper.cpp (timestamps on, as on the Mac):
    <|et|> <|transcribe|> <|t0|> text <|t1|> … <|endoftext|>. TalTech's checkpoint ends every reading with a timestamp
    token even when asked for <|notimestamps|> (checked 22.12: that target cost 10 nats at <|endoftext|>), so plain
    text labels would teach it a new format. Segments come from the TalTech reading (`segs`, ms in the clip); a row
    without them (a teacher's correction) is one segment over the clip. <|et|> and <|transcribe|> are forced when
    decoding and are left out of the loss (-100)."""
    ts0 = tok.convert_tokens_to_ids('<|0.00|>')
    sot = tok.convert_tokens_to_ids('<|startoftranscript|>')
    ids = [tok.convert_tokens_to_ids('<|et|>'), tok.convert_tokens_to_ids('<|transcribe|>')]
    segs = row.get('segs') or [[0, int(dur_ms), row['text']]]

    def ts(ms):
        return ts0 + max(0, min(1500, int(round(ms / 20.0))))
    for a, b, text in segs:
        ids.append(ts(a))
        ids += tok.encode(' ' + ' '.join(str(text).split()), add_special_tokens=False)
        ids.append(ts(max(b, a + 20)))
    ids.append(tok.eos_token_id)
    assert sot not in ids
    return ids[:440]


PACK_MS = 28000   # clips are packed into one window up to this length (whisper always encodes 30 s)
GAP_MS = 300      # silence between packed clips


def pack(rows, order, pack_ms=PACK_MS):
    """clip indexes in `order` → windows of several clips (≤ pack_ms with the gaps). A 3–6 s learner clip alone would
    leave 80–90 % of the 30-s window empty; packed, one step learns from 4–6 clips for the same compute — and a window
    with several utterances is what the night pipeline reads too (chunks ≤ 28 s)."""
    groups, cur, length = [], [], 0
    for i in order:
        d = int(rows[i].get('durMs') or 0) or 5000
        if cur and length + GAP_MS + d > pack_ms:
            groups.append(cur)
            cur, length = [], 0
        cur.append(i)
        length += d + (GAP_MS if len(cur) > 1 else 0)
    if cur:
        groups.append(cur)
    return groups


class Batcher:
    """packed windows → features + decoder inputs + labels; the same order for the same seed and epoch, so a resumed
    run goes on exactly where it stopped (state['pos'] = batches done)"""

    def __init__(self, rows, processor, batch, seed, pack_ms=PACK_MS):
        self.rows, self.proc, self.batch, self.seed, self.pack_ms = rows, processor, batch, seed, pack_ms
        self._groups = {}

    def groups(self, epoch):
        if epoch not in self._groups:
            idx = list(range(len(self.rows)))
            random.Random(f'{self.seed}:{epoch}').shuffle(idx)
            self._groups = {epoch: pack(self.rows, idx, self.pack_ms)}
        return self._groups[epoch]

    def per_epoch(self):
        return max(1, len(self.groups(0)) // self.batch)

    def window(self, group):
        """one packed window → (audio, row with shifted segments)"""
        import numpy as np
        import soundfile as sf
        parts, segs, at = [], [], 0
        for n, i in enumerate(group):
            x, sr = sf.read(self.rows[i]['audio'], dtype='float32')
            if x.ndim > 1:
                x = x.mean(axis=1)
            assert sr == 16000, self.rows[i]['audio']
            if n:
                parts.append(np.zeros(16 * GAP_MS, dtype='float32'))
                at += GAP_MS
            parts.append(x)
            dur = len(x) / 16
            own = self.rows[i].get('segs') or [[0, int(dur), self.rows[i]['text']]]
            segs += [[at + a, at + b, t] for a, b, t in own]
            at += dur
        audio = np.concatenate(parts)[:16000 * 30]
        return audio, {'segs': segs, 'text': ' '.join(t for _, _, t in segs)}

    def get(self, pos):
        """the batch at global position `pos` (in batches) → (input_features, (decoder_input_ids, labels), epoch)"""
        import torch
        epoch, k = divmod(pos, self.per_epoch())
        groups = self.groups(epoch)[k * self.batch:(k + 1) * self.batch]
        wins = [self.window(g) for g in groups]
        feats = self.proc.feature_extractor([w[0] for w in wins], sampling_rate=16000, return_tensors='pt').input_features
        tok = self.proc.tokenizer
        seqs = [label_ids(tok, w[1], len(w[0]) / 16) for w in wins]
        n = max(len(x) for x in seqs)
        sot = tok.convert_tokens_to_ids('<|startoftranscript|>')
        lab = torch.full((len(seqs), n), -100, dtype=torch.long)
        dec = torch.full((len(seqs), n), tok.eos_token_id, dtype=torch.long)
        for i, ids in enumerate(seqs):
            lab[i, 2:len(ids)] = torch.tensor(ids[2:])          # <|et|> <|transcribe|> are forced: no loss
            dec[i, :len(ids)] = torch.tensor([sot] + ids[:-1])   # given explicitly: HF would put pad where labels are -100
        return feats, (dec, lab), epoch, sum(len(g) for g in groups)

# ---------------------------------------------------------------- train


def save_ckpt(model, opt, sched, state, out):
    import torch
    tmp = os.path.join(out, 'ckpt.tmp')
    shutil.rmtree(tmp, ignore_errors=True)
    model.save_pretrained(tmp)
    torch.save({'opt': opt.state_dict(), 'sched': sched.state_dict()}, os.path.join(tmp, 'optim.pt'))
    with open(os.path.join(tmp, 'state.json'), 'w') as f:
        json.dump(state, f)
    final = os.path.join(out, 'ckpt')
    old = os.path.join(out, 'ckpt.old')
    shutil.rmtree(old, ignore_errors=True)
    if os.path.exists(final):
        os.replace(final, old)
    os.replace(tmp, final)
    shutil.rmtree(old, ignore_errors=True)


def cmd_train(a):
    import torch
    from peft import LoraConfig, PeftModel, get_peft_model
    from transformers import WhisperForConditionalGeneration, WhisperProcessor, get_cosine_schedule_with_warmup
    os.makedirs(a.out, exist_ok=True)
    rows = read_rows(a.train)
    if not rows:
        sys.exit('no training rows')
    dev = 'mps' if torch.backends.mps.is_available() and not a.cpu else 'cpu'
    torch.manual_seed(a.seed)
    proc = WhisperProcessor.from_pretrained(a.base)
    model = WhisperForConditionalGeneration.from_pretrained(a.base, dtype=torch.float32)
    model.config.use_cache = False
    model.config.forced_decoder_ids = None
    model.gradient_checkpointing_enable(gradient_checkpointing_kwargs={'use_reentrant': False})
    ckpt = os.path.join(a.out, 'ckpt')
    state = {'step': 0, 'pos': 0, 'losses': []}
    if os.path.exists(os.path.join(ckpt, 'state.json')):
        model = PeftModel.from_pretrained(model, ckpt, is_trainable=True)
        with open(os.path.join(ckpt, 'state.json')) as f:
            state = json.load(f)
        log(f'resume from step {state["step"]}')
    else:
        cfg = LoraConfig(r=a.lora_r, lora_alpha=2 * a.lora_r, lora_dropout=0.05, bias='none',
                         target_modules=['q_proj', 'k_proj', 'v_proj', 'out_proj'])
        model = get_peft_model(model, cfg)
    model.to(dev).train()
    params = [p for p in model.parameters() if p.requires_grad]
    log(f'{len(rows)} clips, {sum(p.numel() for p in params) / 1e6:.1f} M trainable parameters, device {dev}')
    opt = torch.optim.AdamW(params, lr=a.lr, weight_decay=0.01)
    batcher = Batcher(rows, proc, a.batch, a.seed)
    if a.epochs:
        a.max_steps = max(1, math.ceil(a.epochs * batcher.per_epoch() / a.accum))
        log(f'{len(batcher.groups(0))} packed windows an epoch → {a.max_steps} steps for {a.epochs} epoch(s)')
    sched = get_cosine_schedule_with_warmup(opt, min(a.warmup, a.max_steps // 10 + 1), a.max_steps)
    if os.path.exists(os.path.join(ckpt, 'optim.pt')):
        o = torch.load(os.path.join(ckpt, 'optim.pt'), map_location='cpu')
        opt.load_state_dict(o['opt'])
        sched.load_state_dict(o['sched'])
    with open(os.path.join(a.out, 'run.json'), 'w') as f:
        json.dump({k: v for k, v in vars(a).items() if k != 'fn'} | {'rows': len(rows), 'device': dev}, f, indent=1)
    t_last = time.time()
    while state['step'] < a.max_steps:
        why = blocked(a)
        if why:
            save_ckpt(model, opt, sched, state, a.out)
            log(f'paused at step {state["step"]} ({why}); checkpoint saved')
            if a.on_guard == 'exit' or why == 'disk':
                sys.exit(EXIT_PAUSED)
            while blocked(a):
                time.sleep(60)
            log('going on')
        opt.zero_grad(set_to_none=True)
        loss_sum = 0.0
        for _ in range(a.accum):
            feats, (dec, labels), epoch, nclips = batcher.get(state['pos'])
            state['clips'] = state.get('clips', 0) + nclips
            state['pos'] += 1
            out = model(input_features=feats.to(dev), decoder_input_ids=dec.to(dev), labels=labels.to(dev))
            (out.loss / a.accum).backward()
            loss_sum += out.loss.item() / a.accum
        torch.nn.utils.clip_grad_norm_(params, 1.0)
        opt.step()
        sched.step()
        state['step'] += 1
        state['losses'].append(round(loss_sum, 4))
        state['epoch'] = epoch
        if state['step'] % a.log_every == 0 or state['step'] == 1:
            dt = (time.time() - t_last) / (a.log_every if state['step'] > 1 else 1)
            t_last = time.time()
            recent = state['losses'][-a.log_every:]
            log(f'step {state["step"]}/{a.max_steps} epoch {epoch} loss {sum(recent) / len(recent):.4f} '
                f'lr {sched.get_last_lr()[0]:.2e} {dt:.2f} s/step, {state.get("clips", 0)} clips seen')
        if state['step'] % a.save_every == 0:
            save_ckpt(model, opt, sched, state, a.out)
    save_ckpt(model, opt, sched, state, a.out)
    with open(os.path.join(a.out, 'DONE'), 'w') as f:
        f.write(str(state['step']))
    log(f'done: {state["step"]} steps')

# ---------------------------------------------------------------- merge + convert


def cmd_merge(a):
    import torch
    from peft import PeftModel
    from transformers import WhisperForConditionalGeneration
    model = WhisperForConditionalGeneration.from_pretrained(a.base, dtype=torch.float32)
    model = PeftModel.from_pretrained(model, a.adapter).merge_and_unload()
    model = model.to(torch.float16)
    os.makedirs(a.out, exist_ok=True)
    model.save_pretrained(a.out, safe_serialization=True)
    for f in TOKENIZER_FILES:
        if os.path.exists(os.path.join(a.base, f)):
            shutil.copy(os.path.join(a.base, f), a.out)
    log(f'merged → {a.out}')


def cmd_convert(a):
    """HF folder → ggml (fp16) with whisper.cpp's own converter; the whisper repo is only needed for mel_filters.npz"""
    repo = os.path.join(ROOT, 'tools', 'whisper-repo')
    os.makedirs(os.path.join(repo, 'whisper', 'assets'), exist_ok=True)
    dst = os.path.join(repo, 'whisper', 'assets', 'mel_filters.npz')
    if not os.path.exists(dst):
        shutil.copy(MEL_FILTERS, dst)
    tmp = a.out + '.dir'
    os.makedirs(tmp, exist_ok=True)
    subprocess.run([sys.executable, CONVERTER, a.hf, repo, tmp], check=True, stdout=subprocess.DEVNULL, cwd=tmp)
    os.replace(os.path.join(tmp, 'ggml-model.bin'), a.out)
    shutil.rmtree(tmp, ignore_errors=True)
    log(f'ggml → {a.out} ({os.path.getsize(a.out) / 1e9:.2f} GB)')


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('train')
    s.add_argument('--train', required=True)
    s.add_argument('--out', required=True)
    s.add_argument('--base', default=BASE)
    s.add_argument('--max-steps', type=int, default=1000)
    s.add_argument('--epochs', type=float, default=0, help='if set, max-steps = epochs × windows / (batch × accum)')
    s.add_argument('--batch', type=int, default=4)
    s.add_argument('--accum', type=int, default=4)
    s.add_argument('--lr', type=float, default=1e-4)
    s.add_argument('--warmup', type=int, default=50)
    s.add_argument('--lora-r', type=int, default=32)
    s.add_argument('--seed', type=int, default=1)
    s.add_argument('--save-every', type=int, default=50)
    s.add_argument('--log-every', type=int, default=10)
    s.add_argument('--window', default='22-02', help="local hours 'start-end'; '' = any time")
    s.add_argument('--on-guard', choices=('wait', 'exit'), default='wait')
    s.add_argument('--min-free-gb', type=float, default=4.0)  # merge + convert need ≈ 3.3 GB after training
    s.add_argument('--cpu', action='store_true')
    s.set_defaults(fn=cmd_train)
    s = sub.add_parser('merge')
    s.add_argument('--adapter', required=True)
    s.add_argument('--out', required=True)
    s.add_argument('--base', default=BASE)
    s.set_defaults(fn=cmd_merge)
    s = sub.add_parser('convert')
    s.add_argument('--hf', required=True)
    s.add_argument('--out', required=True)
    s.set_defaults(fn=cmd_convert)
    a = p.parse_args(argv)
    a.fn(a)


if __name__ == '__main__':
    main()
