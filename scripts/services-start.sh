#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PID_FILE="$ROOT_DIR/.devserver.pid"
LOG_FILE="$ROOT_DIR/.devserver.log"
PORT="${APP_PORT:-3010}"
HOST="${APP_HOST:-0.0.0.0}"

if [[ -f "$PID_FILE" ]]; then
  existing_pid="$(cat "$PID_FILE" 2>/dev/null || true)"
  if [[ -n "$existing_pid" ]] && kill -0 "$existing_pid" >/dev/null 2>&1; then
    echo "Dev server is already running (PID $existing_pid)."
    echo "Local URL: http://localhost:$PORT/"
    exit 0
  fi
  rm -f "$PID_FILE"
fi

if lsof -ti "tcp:$PORT" -sTCP:LISTEN >/dev/null 2>&1; then
  echo "Port $PORT is already in use."
  echo "Run 'npm run services:stop' or choose another port via APP_PORT."
  exit 1
fi

cd "$ROOT_DIR"
nohup npm run dev -- --host "$HOST" --port "$PORT" >"$LOG_FILE" 2>&1 &
server_pid=$!
echo "$server_pid" >"$PID_FILE"

for _ in $(seq 1 40); do
  if curl -fsS "http://127.0.0.1:$PORT/" >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
done

if ! kill -0 "$server_pid" >/dev/null 2>&1; then
  echo "Failed to start dev server. Check $LOG_FILE."
  rm -f "$PID_FILE"
  exit 1
fi

echo "Dev server started (PID $server_pid)."
echo "Local URL: http://localhost:$PORT/"
echo "Loopback URL: http://127.0.0.1:$PORT/"

lan_url_count=0
for iface in en0 en1; do
  iface_ip="$(ipconfig getifaddr "$iface" 2>/dev/null || true)"
  if [[ -n "$iface_ip" ]]; then
    echo "Network URL: http://$iface_ip:$PORT/"
    lan_url_count=$((lan_url_count + 1))
  fi
done

if [[ "$lan_url_count" -eq 0 ]]; then
  echo "Network URL: unavailable (no LAN interface detected)"
fi

echo "Log file: $LOG_FILE"
