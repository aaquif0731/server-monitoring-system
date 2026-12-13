#!/bin/bash
set -u

SCRIPT_DIR="$(cd -P "$(dirname "${BASH_SOURCE[0]}")" && pwd)" || exit 1
cd "$SCRIPT_DIR" || exit 1

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js is not installed or is not on PATH. Install Node.js 22.13 or newer, then reopen this launcher."
  read -r -p "Press Return to close this window... "
  exit 1
fi

if [ ! -d node_modules ]; then
  echo "Dependencies are missing. Run 'npm install' in this project folder, then reopen this launcher."
  read -r -p "Press Return to close this window... "
  exit 1
fi

server_pid=""
shutdown() {
  if [ -n "$server_pid" ] && kill -0 "$server_pid" 2>/dev/null; then
    kill -TERM "$server_pid" 2>/dev/null || true
    wait "$server_pid" 2>/dev/null || true
  fi
  exit 0
}
trap shutdown INT TERM

read -r server_host server_port <<EOF
$(node -e "const {settings}=require('./src/config'); console.log(settings.host, settings.port)")
EOF
if [ "$server_host" = "0.0.0.0" ] || [ "$server_host" = "::" ]; then server_host=127.0.0.1; fi
dashboard_url="http://${server_host}:${server_port}"

echo "Starting Server Monitoring System…"
node server.js &
server_pid=$!

ready=0
for _ in $(seq 1 60); do
  dashboard_html="$(curl --silent --fail --max-time 1 "${dashboard_url}/" 2>/dev/null || true)"
  if curl --silent --fail --max-time 1 "${dashboard_url}/api/health" 2>/dev/null | grep -q '"ok":true' \
    && printf '%s' "$dashboard_html" | grep -q 'id="content"' \
    && printf '%s' "$dashboard_html" | grep -q '/css/app.css' \
    && printf '%s' "$dashboard_html" | grep -q '/js/app.js' \
    && curl --silent --fail --max-time 1 "${dashboard_url}/css/app.css" >/dev/null 2>&1 \
    && curl --silent --fail --max-time 1 "${dashboard_url}/js/app.js" >/dev/null 2>&1 \
    && curl --silent --fail --max-time 1 "${dashboard_url}/vendor/chart.umd.js" >/dev/null 2>&1 \
    && curl --silent --fail --max-time 1 "${dashboard_url}/socket.io/socket.io.js" >/dev/null 2>&1; then
    ready=1
    break
  fi
  if ! kill -0 "$server_pid" 2>/dev/null; then break; fi
  sleep 1
done

if [ "$ready" -eq 1 ]; then
  echo "Dashboard is ready. Opening ${dashboard_url}"
  open "$dashboard_url"
else
  echo "The dashboard did not become ready. Review the server error above; check port ${server_port} and database access."
  kill -TERM "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  read -r -p "Press Return to close this window... "
  exit 1
fi

wait "$server_pid"
