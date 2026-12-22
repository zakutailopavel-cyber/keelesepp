#!/bin/bash
# One fine-tune round on the school Mac, start to end (docs/LESSON_RECORDING.md „Kõnetuvastuse kohandamine”):
#   0. opt-out: learners with asrTrainingOptOut / recordingConsent false are removed from the local sets
#   1. both readers over the training set's clips (TalTech whisper.cpp + xls-r; waits while a lesson is recorded)
#   2. training rows where the two readers agree (+ teachers' corrections)
#   3. LoRA training, only in the night window and never during a recorded lesson (finetune.py: resumable)
#   4. merge → ggml candidate → read the gold set with it → compare with the production model
# The production model in ~/KeeleSeppTranscriber/models is NEVER replaced here: a person decides after `compare`.
#
#   nohup tools/lesson-transcriber/asr-eval/night-run.sh r1 train1 >> ~/KeeleSeppTranscriber/asr-gold/runs/r1.log 2>&1 &
#
# Env: WINDOW (22-02), EPOCHS (2), LR (5e-5), BATCH (4), ACCUM (2), GOLD (eval60 — the eval learners' set). Run it again after a stop: every
# step skips what is already done (hyps, train.jsonl, checkpoint, DONE, ggml).
set -euo pipefail
RUN="${1:?run name}"; SET="${2:?training set name}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ROOT="${ASR_GOLD_ROOT:-$HOME/KeeleSeppTranscriber/asr-gold}"
PY="${ASR_PY:-$ROOT/.venv/bin/python}"
OUT="$ROOT/runs/$RUN"; GOLD="${GOLD:-eval60}"
mkdir -p "$OUT"
export GOOGLE_APPLICATION_CREDENTIALS="${GOOGLE_APPLICATION_CREDENTIALS:-$HOME/KeeleSeppTranscriber/service-account.json}"
say() { echo "$(date '+%F %T') night-run $RUN: $*"; }

say "0/4 opt-out"
node "$HERE/optout-sync.js"
say "1/4 readers over $SET"
"$PY" "$HERE/asr_eval.py" recognise --set "$SET" --systems taltech,xlsr
say "2/4 training rows"
[ -s "$OUT/train.jsonl" ] || "$PY" "$HERE/asr_eval.py" filter-train --set "$SET" --out "$OUT/train.jsonl"
say "3/4 training (window ${WINDOW:-22-02})"
"$PY" "$HERE/finetune.py" train --train "$OUT/train.jsonl" --out "$OUT" --epochs "${EPOCHS:-2}" --lr "${LR:-5e-5}" \
  --batch "${BATCH:-4}" --accum "${ACCUM:-2}" --window "${WINDOW:-22-02}" --on-guard wait
say "4/4 candidate"
if [ ! -s "$OUT/ggml-$RUN.bin" ]; then
  "$PY" "$HERE/finetune.py" merge --adapter "$OUT/ckpt" --out "$OUT/merged"
  "$PY" "$HERE/finetune.py" convert --hf "$OUT/merged" --out "$OUT/ggml-$RUN.bin"
  rm -rf "$OUT/merged"   # 1.6 GB; the adapter (ckpt/) + the ggml file are enough
fi
"$PY" "$HERE/asr_eval.py" recognise --set "$GOLD" --ggml "$OUT/ggml-$RUN.bin" --name "$RUN"
"$PY" "$HERE/asr_eval.py" score --set "$GOLD" --systems night,taltech,"$RUN" --json "$OUT/score.json"
"$PY" "$HERE/asr_eval.py" compare --set "$GOLD" --cand "$RUN" --json "$OUT/compare.json"
say "done: candidate $OUT/ggml-$RUN.bin (not installed)"
