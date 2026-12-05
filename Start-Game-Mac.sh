#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
case "$(uname -m)" in
  arm64) platform_name="macos-arm64" ;;
  x86_64) platform_name="macos-x64" ;;
  *) echo "Unsupported macOS architecture." >&2; exit 1 ;;
esac
platform_root="$project_root/.dev-platform/$platform_name"
marker_path="$project_root/.dev-platform/active-platform.txt"

if [ ! -f "$marker_path" ] || [ "$(tr -d '\r\n' < "$marker_path")" != "$platform_name" ] || [ ! -f "$project_root/node_modules/vinext/dist/cli.js" ]; then
  echo "Run ./Setup-Mac.sh before starting the game on this Mac." >&2
  exit 1
fi

if [ -x "$platform_root/node/bin/node" ]; then
  node_cmd="$platform_root/node/bin/node"
else
  node_cmd=$(command -v node || true)
fi
if [ -z "$node_cmd" ]; then echo "Node.js was not found. Run ./Setup-Mac.sh." >&2; exit 1; fi

runtime_root="$platform_root/runtime"
mkdir -p "$runtime_root" "$platform_root/tmp"
export DREAMING_PLATFORM_STATE_ROOT=".dev-platform/$platform_name"
export TMPDIR="$platform_root/tmp"
cd "$project_root"

"$node_cmd" node_modules/vinext/dist/cli.js dev --host 127.0.0.1 --port 3002 &
server_pid=$!
printf '%s\n' "$server_pid" > "$runtime_root/game-server.pid"
cleanup() {
  kill "$server_pid" 2>/dev/null || true
  rm -f "$runtime_root/game-server.pid"
}
trap cleanup INT TERM EXIT
echo "Dreaming Now is running at http://localhost:3002/"
wait "$server_pid"
