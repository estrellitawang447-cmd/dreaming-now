#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
case "$(uname -m)" in
  arm64) platform_name="macos-arm64" ;;
  x86_64) platform_name="macos-x64" ;;
  *) echo "Unsupported macOS architecture." >&2; exit 1 ;;
esac
pid_path="$project_root/.dev-platform/$platform_name/runtime/game-server.pid"

if [ ! -f "$pid_path" ]; then
  echo "No Mac game server PID was found."
  exit 0
fi

server_pid=$(tr -d '\r\n' < "$pid_path")
case "$server_pid" in
  ''|*[!0-9]*) echo "Invalid PID file; removing the stale marker."; rm -f "$pid_path"; exit 0 ;;
esac

command_line=$(ps -p "$server_pid" -o command= 2>/dev/null || true)
case "$command_line" in
  *node_modules/vinext/dist/cli.js*) kill "$server_pid" 2>/dev/null || true ;;
  "") ;;
  *) echo "PID $server_pid is not the Dreaming Now server; it was not stopped." >&2; exit 1 ;;
esac
rm -f "$pid_path"
echo "Mac game server stopped."
