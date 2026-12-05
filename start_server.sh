#!/bin/zsh
set -euo pipefail
cd "$(dirname "$0")"
PORT="${PORT:-3000}"
echo "Starting SkinWise AI server on http://localhost:${PORT} ..."
exec /Users/jhessen/AI/venv/bin/python -m backend.server
