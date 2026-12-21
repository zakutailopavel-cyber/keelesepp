#!/bin/bash
# „Tunni kaitse” for jobs outside the transcriber (docs/LESSON_RECORDING.md „Kakskeelne tuvastus”): waits while a lesson
# is being recorded, then runs the command (or just returns when there is none).
#   lesson-guard.sh node vocab-wheel.js --write      # wait, then run
#   lesson-guard.sh                                  # only wait
# The transcriber (index.js, LESSON_GUARD=on) rewrites ~/KeeleSeppTranscriber/lesson-active.json every ~15 s while a
# lesson records and deletes it after; a file older than 2 minutes (the transcriber is not running) does not hold.
# LESSON_GUARD_MAX_WAIT (seconds, default 4 h): after that the command runs anyway.
FLAG="${LESSON_GUARD_FLAG:-$HOME/KeeleSeppTranscriber/lesson-active.json}"
MAX_WAIT="${LESSON_GUARD_MAX_WAIT:-14400}"
waited=0
fresh() {
  [ -f "$FLAG" ] || return 1
  local age=$(( $(date +%s) - $(stat -f %m "$FLAG" 2>/dev/null || echo 0) ))
  [ "$age" -le 120 ]
}
if fresh; then echo "$(date '+%F %T') lesson guard: a lesson is being recorded, waiting"; fi
while fresh && [ "$waited" -lt "$MAX_WAIT" ]; do
  sleep 30
  waited=$((waited + 30))
done
if [ "$waited" -gt 0 ]; then echo "$(date '+%F %T') lesson guard: waited ${waited}s"; fi
if [ "$#" -gt 0 ]; then exec "$@"; fi
