# asr-eval — gold set, benchmark and fine-tune of the Estonian recogniser on our learners

Full description, numbers and decisions: `docs/LESSON_RECORDING.md` → „Kõnetuvastuse kohandamine (ASR fine-tune)”.
Code only lives here. **Audio, texts, references, models and results stay in `~/KeeleSeppTranscriber/asr-gold/`**
(outside the repository; the repository is public).

**Basis (owner 2026-12-22):** the client contract covers using lesson recordings to improve our own service, so every
Estonian learner recording still in Storage may be used. **Opt-out**: a learner whose card (`students/{id}`) has
`asrTrainingOptOut: true` — or `recordingConsent: false` (not recorded at all) — is never cut, and `optout-sync.js`
removes them from the local sets afterwards. **Minors are never trained on** (`isAdult`: birthYear ≥ 19 years back,
grade „Täiskasvanu” or `parentAsStudent`; otherwise not an adult). **Split by learner** (`split.json`): all non-adults
+ 2 adults are eval learners, never in training; `cut.js --role eval|train` is required.

## Folder on the Mac

```
~/KeeleSeppTranscriber/asr-gold/
  .venv/                 python venv: a .pth to the transcriber venv (torch, transformers) + peft, accelerate, soundfile
  hf/taltech-2604/       TalTechNLP/whisper-large-v3-turbo-et-verbatim-2604 (HF weights, 3.2 GB, MIT)
  tools/                 whisper.cpp models/convert-h5-to-ggml.py + openai/whisper mel_filters.npz
  sets/<set>/            clips/, manifest.jsonl, hyps/<system>.jsonl, refs.jsonl, review.html
  runs/<run>/            train.jsonl, ckpt/ (LoRA adapter, resumable), ggml-<run>.bin, score.json, compare.json
```

Setup once (nothing in the transcriber's own venv changes):

```bash
R=~/KeeleSeppTranscriber/asr-gold; mkdir -p $R/hf/taltech-2604 $R/tools
/opt/homebrew/bin/python3.14 -m venv $R/.venv
echo ~/KeeleSeppTranscriber/venv/lib/python3.14/site-packages > "$($R/.venv/bin/python -c 'import site;print(site.getsitepackages()[0])')/zz_transcriber_venv.pth"
$R/.venv/bin/pip install peft==0.17.1 accelerate==1.10.1 soundfile
# HF weights + tokenizer files of TalTechNLP/whisper-large-v3-turbo-et-verbatim-2604 into $R/hf/taltech-2604
# (model.safetensors config.json generation_config.json added_tokens.json merges.txt normalizer.json
#  preprocessor_config.json special_tokens_map.json tokenizer.json tokenizer_config.json vocab.json)
curl -L -o $R/tools/convert-h5-to-ggml.py https://raw.githubusercontent.com/ggml-org/whisper.cpp/master/models/convert-h5-to-ggml.py
curl -L -o $R/tools/mel_filters.npz https://raw.githubusercontent.com/openai/whisper/main/whisper/assets/mel_filters.npz
```

## Gold set (measure first)

```bash
cd tools/lesson-transcriber; export GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json
P=~/KeeleSeppTranscriber/asr-gold/.venv/bin/python
node asr-eval/cut.js --set eval60 --role eval --minutes 60 --per-lesson 4   # eval learners only
$P asr-eval/asr_eval.py recognise --set eval60                     # taltech, turbo, xlsr, night (+ latency)
$P asr-eval/asr_eval.py draft --set eval60                         # draft refs: agreed / disputed / unclear
$P asr-eval/asr_eval.py review-page --set eval60                   # → sets/eval60/review.html
# a person opens review.html (double click), listens, writes VERBATIM (the learner's errors stay), „Laadi alla review.json”
$P asr-eval/asr_eval.py apply-review --set eval60 --file ~/Downloads/review.json
$P asr-eval/asr_eval.py score --set eval60                         # WER/CER + learner metrics (metrics.py)
```

- `taltech` = the production model reading the clip alone (live reading's flags: beam 5, Silero VAD, timestamps on);
  `night` = the production night transcript's line (TalTech inside the whole lesson); `turbo` = generic
  large-v3-turbo `-l et`; `xlsr` = TalTechNLP/xls-r-300m-et (CTC, CPU).
- Draft reference: per word the majority of taltech / turbo / xlsr. `agreed` = TalTech and xls-r (different
  architectures) read the same; `disputed` = they differ in ≤ 50 % of characters (yellow words in the page);
  `unclear` = more (mostly Russian or another language the language check missed, noise) — left out of draft scores
  until a person decides. **Draft WER favours the current model** (it is one of the voters, turbo is weak): the real
  number comes only after the review.
- **On the phone instead** (owner 2026-12-22): `node asr-eval/review-upload.js --set eval60` puts the clips (AAC) and
  `items.json` into Storage `asrReview/eval60/` (admins only, PR #1934 rules); the owner answers at
  `https://crm.epkoolitus.ee/margistus/asr?set=eval60`; `node asr-eval/review-pull.js --set eval60` brings
  `answers.json` back as `sets/eval60/review.json` for `apply-review`. Re-run the upload after a new draft (items only).
- Learner metrics (`metrics.py`, Vabamorf from EstNLTK in the transcriber's venv): case-ending accuracy, learner
  errors kept vs silently corrected (the lesson analysis' said → corrected pairs on the line, when the reference still
  has the learner's words), invented words per 100, invented Estonian over foreign speech, latency.
- WER normalisation (`et_norm`): NFC, lower case, punctuation out, hyphen/slash = space, hesitations (ee, öö, mm,
  mhm …) dropped, digits stay. Corpus WER = word edits / reference words; CER the same on characters.

## Fine-tune (one round)

```bash
nohup tools/lesson-transcriber/asr-eval/night-run.sh r1 train2 >> ~/KeeleSeppTranscriber/asr-gold/runs/r1.log 2>&1 &
```

Training set: `node asr-eval/cut.js --set train2 --role train --minutes 100000 --per-lesson 100000 --format flac`
(train learners = adults outside the eval split; `--exclude <set>` with `--exclude-mode nearby|lesson` can also keep
another set's lines out). Rows (`filter-train`): a teacher's correction (`transcriptCorrections`, when the line is unchanged) always;
otherwise TalTech and xls-r on the clip differ in ≤ 15 % of characters; the text and segment times are TalTech's
reading of the clip. `finetune.py`: LoRA r 32 on q/k/v/out of encoder + decoder, labels with timestamps (the format
the model uses in whisper.cpp), clips packed into ≤ 28-s windows, MPS, resumable checkpoint, lesson guard, night
window, disk guard. `compare` says whether the candidate may replace the production model: needs ≥ 80 % of the
non-agreed eval clips checked by a person, −1 WER point or more, bootstrap P(better) ≥ 0.9, CER not worse, no level
(≥ 30 words) worse by > 2 points, ≥ 10 learner-error spots with errors kept not lower and silent corrections not
higher, case endings not worse by > 1 point, invented words not up by > 0.5 / 100, no more invented Estonian over
foreign speech. **Installing a candidate is a person's decision** (copy it into `~/KeeleSeppTranscriber/models/`,
set `WHISPER_MODEL_ET` in the plist to it, kickstart; rollback = remove the variable).

Tests: `node --test asr-eval/select.test.js`, `python3 -m unittest discover -s asr-eval -p 'test_*.py'`.
