#!/bin/bash
# „KeeleSepp · Räägi” — the tutor Liis on the school Mac (docs/RAAGI_APP.md „Maci paigaldus”).
# Needs the lesson transcriber already installed (~/KeeleSeppTranscriber: models, key, app). Nothing of the
# transcriber is changed. Re-run after `git pull` to update. Uninstall: launchctl unload <plist>; rm -rf ~/KeeleSeppRaagi
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(git -C "$HERE" rev-parse --show-toplevel)"
T="$HOME/KeeleSeppTranscriber"
DATA="$HOME/KeeleSeppRaagi"
APP="$DATA/app"
PLIST="$HOME/Library/LaunchAgents/ee.keelesepp.raagi.plist"
say() { printf '\n== %s\n' "$*"; }

[ "$(uname)" = "Darwin" ] || { echo "See skript on Maci jaoks."; exit 1; }
for f in "$T/service-account.json" "$T/app/liveAsr.js" "$T/app/whisperServer.js" "$T/models/ggml-taltech-et-verbatim-2604.bin" "$T/models/ggml-large-v3-turbo.bin"; do
  [ -s "$f" ] || { echo "Puudub $f — paigalda kõigepealt tunni transkribeerija (tools/lesson-transcriber/install-mac.sh)."; exit 1; }
done
WHISPER="$(command -v whisper-cli)"; FFMPEG="$(command -v ffmpeg)"; NODE="$(command -v node)"
command -v whisper-server >/dev/null || echo "HOIATUS: whisper-server puudub — iga vastus käivitab whisper-cli (aeglasem)"

say "Kohalik keelemudel (Ollama)"
if command -v ollama >/dev/null && ollama list 2>/dev/null | grep -q '^gemma4:26b-a4b'; then echo "olemas: gemma4:26b-a4b"; else echo "HOIATUS: gemma4:26b-a4b puudub — Liis vastab ainult reeglitega"; fi

say "Programm ($APP)"
mkdir -p "$APP/engine-src"
rsync -a --delete --exclude node_modules --exclude tts --exclude '*.test.js' "$HERE/" "$APP/" --exclude engine-src
rsync -a --delete --exclude "*.test.js" "$REPO/crm-v2/src/features/raagi/engine/" "$APP/engine-src/engine/"
rsync -a --delete "$REPO/crm-v2/src/features/raagi/content/" "$APP/engine-src/content/"
echo '{"type":"module"}' > "$APP/engine-src/package.json"
(cd "$APP" && npm install --omit=dev --no-audit --no-fund)

say "Automaatne käivitus (launchd)"
mkdir -p "$(dirname "$PLIST")" "$DATA"
sed -e "s#__HOME__#$HOME#g" -e "s#__NODE__#$NODE#" -e "s#__WHISPER__#$WHISPER#" -e "s#__FFMPEG__#$FFMPEG#" "$HERE/ee.keelesepp.raagi.plist" > "$PLIST"
launchctl unload "$PLIST" 2>/dev/null || true
launchctl load -w "$PLIST"
sleep 5
tail -n 5 "$DATA/raagi.log" || true
echo
echo "Valmis. Liis kuulab nüüd uusi vastuseid (tutorTurns). Rakendus kasutab Maci Liisi ise, kui Mac on viimase 3 minuti jooksul märku andnud (raagiWorker/mac); sundida: …/raagi?pakkuja=mac, välja: ?pakkuja=skript."
