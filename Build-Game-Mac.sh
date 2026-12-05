#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
case "$(uname -m)" in
  arm64) platform_name="macos-arm64" ;;
  x86_64) platform_name="macos-x64" ;;
  *) echo "Unsupported macOS architecture." >&2; exit 1 ;;
esac
platform_root="$project_root/.dev-platform/$platform_name"

if [ -x "$platform_root/node/bin/node" ]; then node_cmd="$platform_root/node/bin/node"; else node_cmd=$(command -v node || true); fi
if [ -z "$node_cmd" ] || [ ! -f "$project_root/node_modules/vinext/dist/cli.js" ]; then
  echo "Run ./Setup-Mac.sh before building on this Mac." >&2
  exit 1
fi

mkdir -p "$platform_root/tmp"
export DREAMING_PLATFORM_STATE_ROOT=".dev-platform/$platform_name"
export TMPDIR="$platform_root/tmp"
cd "$project_root"
"$node_cmd" node_modules/vinext/dist/cli.js build
