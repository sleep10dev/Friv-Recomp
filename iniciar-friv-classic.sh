#!/usr/bin/env bash
# Friv Classic Reborn — inicia o app web local no Linux/macOS
set -e
cd "$(dirname "$0")"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js não encontrado. Instale em https://nodejs.org e tente de novo." >&2
  exit 1
fi

PORT="${PORT:-4180}"
echo "Abrindo Friv Classic Reborn em http://friv.com.localhost:$PORT ..."
( sleep 1; xdg-open "http://friv.com.localhost:$PORT/" >/dev/null 2>&1 || open "http://friv.com.localhost:$PORT/" >/dev/null 2>&1 || true ) &
PORT="$PORT" exec node tools/serve.mjs
