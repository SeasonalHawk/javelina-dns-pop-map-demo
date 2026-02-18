#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PID_FILE="$ROOT_DIR/.devserver.pid"
PORT="${APP_PORT:-3010}"
stopped_any=0

if [[ -f "$PID_FILE" ]]; then
  tracked_pid="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [[ -n "$tracked_pid" ]] && kill -0 "$tracked_pid" >/dev/null 2>&1; then
    kill "$tracked_pid" >/dev/null 2>&1 || true
    sleep 1
    if kill -0 "$tracked_pid" >/dev/null 2>&1; then
      kill -9 "$tracked_pid" >/dev/null 2>&1 || true
    fi
    echo "Stopped tracked dev server PID $tracked_pid."
    stopped_any=1
  fi
  rm -f "$PID_FILE"
fi

listeners="$(lsof -ti "tcp:$PORT" -sTCP:LISTEN 2>/dev/null || true)"
if [[ -n "$listeners" ]]; then
  echo "$listeners" | xargs kill >/dev/null 2>&1 || true
  sleep 1
  remaining="$(lsof -ti "tcp:$PORT" -sTCP:LISTEN 2>/dev/null || true)"
  if [[ -n "$remaining" ]]; then
    echo "$remaining" | xargs kill -9 >/dev/null 2>&1 || true
  fi
  echo "Cleared listeners on port $PORT."
  stopped_any=1
fi

if [[ "$stopped_any" -eq 0 ]]; then
  echo "No running dev services found."
else
  echo "Services stopped."
fi
