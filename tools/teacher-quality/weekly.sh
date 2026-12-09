#!/bin/zsh
# Weekly teacher-quality report (docs/TEACHER_QUALITY.md §5). READ-ONLY on production; writes the report outside the
# repository. Runs the code of a fresh origin/main checkout (default: the nightly refreshed ~/.keelesepp-helpers/crm-main).
#
#   TQ_REPO=<checkout>  TQ_OUT=<dir>  TQ_DAYS=7  TQ_GEC=1 (also check the teacher's Estonian with the local GEC model)
set -euo pipefail
REPO="${TQ_REPO:-$HOME/.keelesepp-helpers/crm-main}"
OUT="${TQ_OUT:-$HOME/.keelesepp-helpers/office/shared/teacher-quality}"
LOG="$HOME/.keelesepp-helpers/office/log/teacher-quality.log"
export GOOGLE_APPLICATION_CREDENTIALS="${GOOGLE_APPLICATION_CREDENTIALS:-$HOME/KeeleSeppTranscriber/service-account.json}"
export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
mkdir -p "$OUT" "$(dirname "$LOG")"
if [[ ! -f "$REPO/tools/teacher-quality/weekly.mjs" ]]; then
  echo "$(date '+%F %T') no tools/teacher-quality in $REPO (not merged yet?)" >> "$LOG"; exit 1
fi
ARGS=(--days "${TQ_DAYS:-7}" --out "$OUT" --json)
[[ "${TQ_GEC:-0}" == "1" ]] && ARGS+=(--gec)
{ echo "$(date '+%F %T') start ${ARGS[*]} (repo $(git -C "$REPO" rev-parse --short HEAD 2>/dev/null || echo '?'))"
  node "$REPO/tools/teacher-quality/weekly.mjs" "${ARGS[@]}"
  echo "$(date '+%F %T') done"
  # reports hold names and quotes: keep 8 weeks
  find "$OUT" -name '20*-quality.*' -mtime +56 -delete
} >> "$LOG" 2>&1
