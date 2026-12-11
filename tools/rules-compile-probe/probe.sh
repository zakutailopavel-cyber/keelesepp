#!/usr/bin/env bash
# Compile check (and optional size measurement) of firestore.rules in the EMPTY probe project
# rules-size-probe-c1939a — never in production. Owner allowed the probe project 2026-11-28.
#
#   tools/rules-compile-probe/probe.sh [rules-file] [--size] [--tries N]
#
# - Copies the rules into a temp folder with its own firebase.json, so the repo's default project is never used.
# - Compile: `firebase deploy --only firestore:rules --project rules-size-probe-c1939a`, retried up to N times
#   (default 3): Google's Rules API answered „Ruleset is too complex to compile” intermittently on 2026-12-12 even
#   for a one-function ruleset, so one refusal alone does not prove the file is too complex.
# - --size: appends padding matches until the release is refused with „actual: N bytes” (nothing is released then),
#   twice, and prints the compiled size of the file itself (limit 256 000 B).
# Needs the firebase CLI logged in with access to the probe project (owner's Mac). There is no CI key for the probe
# project, so this is not part of CI.
set -uo pipefail

PROJECT=rules-size-probe-c1939a
RULES=firestore.rules
SIZE=0
TRIES=3
while [ $# -gt 0 ]; do
  case "$1" in
    --size) SIZE=1 ;;
    --tries) TRIES="$2"; shift ;;
    *) RULES="$1" ;;
  esac
  shift
done
[ -f "$RULES" ] || { echo "no rules file: $RULES" >&2; exit 2; }

WORK=$(mktemp -d)
trap 'rm -rf "$WORK"' EXIT
echo '{"firestore":{"rules":"firestore.rules","indexes":"firestore.indexes.json"}}' > "$WORK/firebase.json"
echo '{"indexes":[],"fieldOverrides":[]}' > "$WORK/firestore.indexes.json"

# deploy <padding-count> → prints OK | TOO_COMPLEX | SIZE <bytes> | OTHER <line>
deploy() {
  cp "$RULES" "$WORK/firestore.rules"
  if [ "$1" -gt 0 ]; then
    # padding goes inside the database match: drop the file's last two closing braces, add matches, close again
    python3 - "$WORK/firestore.rules" "$1" <<'PY'
import sys, re, random
p, n = sys.argv[1], int(sys.argv[2])
s = open(p).read().rstrip()
assert s.endswith('}')
s = s[:-1].rstrip()
assert s.endswith('}')
s = s[:-1].rstrip()
pad = ''.join(f"\n    match /zz{i}/{{d}} {{ allow read: if request.auth.uid == 'p{i}' && resource.data.a == {i}; }}" for i in range(n))
open(p, 'w').write(s + pad + '\n  }\n}\n')
PY
  fi
  printf '\n// probe %s\n' "$RANDOM$RANDOM" >> "$WORK/firestore.rules"   # never „already up to date”
  local out
  out=$(cd "$WORK" && perl -e 'alarm shift; exec @ARGV' 180 firebase deploy --only firestore:rules --project "$PROJECT" 2>&1)
  if echo "$out" | grep -q "Deploy complete"; then echo OK
  elif echo "$out" | grep -q "too complex"; then echo TOO_COMPLEX
  elif echo "$out" | grep -qE 'actual: [0-9]+ bytes'; then echo "SIZE $(echo "$out" | grep -oE 'actual: [0-9]+' | grep -oE '[0-9]+' | head -1)"
  else echo "OTHER $(echo "$out" | grep -E '^Error' | head -1 | cut -c1-160)"; fi
}

# retry while Google answers TOO_COMPLEX / OTHER
deploy_retry() {
  local r i
  for i in $(seq 1 "$TRIES"); do
    r=$(deploy "$1")
    echo "  padding=$1 try $i: $r" >&2
    case "$r" in OK|SIZE*) echo "$r"; return ;; esac
  done
  echo "$r"
}

r=$(deploy_retry 0)
echo "compile: $r"
case "$r" in OK) ;; *) echo "FAIL: not compiled in $TRIES tries (see above)"; exit 1 ;; esac

if [ "$SIZE" = 1 ]; then
  A=700; B=800
  ra=$(deploy_retry $A); rb=$(deploy_retry $B)
  case "$ra $rb" in
    SIZE*SIZE*)
      sa=${ra#SIZE }; sb=${rb#SIZE }
      python3 -c "a,b,A,B=$sa,$sb,$A,$B; p=(b-a)/(B-A); s=a-A*p; print(f'size: about {s:.0f} B of 256000 (headroom {256000-s:.0f} B; {p:.1f} B per padding match)')" ;;
    *) echo "size: not measured ($ra / $rb)"; exit 1 ;;
  esac
fi
