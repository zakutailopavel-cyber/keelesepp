#!/bin/zsh
# KeeleSepp помощник: keeps the Mac awake while the bot runs (caffeinate -i), local model via Ollama
cd "$(dirname "$0")"
export NODE_PATH=${PASPARTU_NODE_PATH:-$HOME/KeeleSeppTranscriber/app/node_modules}
export GOOGLE_APPLICATION_CREDENTIALS=${PASPARTU_CREDENTIALS:-$HOME/KeeleSeppTranscriber/service-account.json}
exec /usr/bin/caffeinate -i /opt/homebrew/bin/node bot.cjs >> bot.out 2>&1
