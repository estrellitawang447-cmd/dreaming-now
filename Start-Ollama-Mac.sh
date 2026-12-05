#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
project_ollama="$project_root/tools/ollama-macos/Ollama.app/Contents/Resources/ollama"
if [ -x "$project_ollama" ]; then
  ollama_cmd="$project_ollama"
elif command -v ollama >/dev/null 2>&1; then
  ollama_cmd=$(command -v ollama)
elif [ -x "/Applications/Ollama.app/Contents/Resources/ollama" ]; then
  ollama_cmd="/Applications/Ollama.app/Contents/Resources/ollama"
else
  echo "Ollama for macOS was not found in tools/ollama-macos or the system." >&2
  exit 1
fi

export OLLAMA_MODELS="$project_root/models/ollama"
export OLLAMA_HOST="127.0.0.1:11434"
export OLLAMA_KEEP_ALIVE="30m"
export OLLAMA_LOAD_TIMEOUT="15m"
export OLLAMA_NO_CLOUD="1"
case "$(uname -m)" in
  arm64) platform_name="macos-arm64" ;;
  x86_64) platform_name="macos-x64" ;;
  *) echo "Unsupported macOS architecture." >&2; exit 1 ;;
esac
mkdir -p "$project_root/.dev-platform/$platform_name/tmp"
export TMPDIR="$project_root/.dev-platform/$platform_name/tmp"

echo "Starting Ollama with models from $OLLAMA_MODELS"
exec "$ollama_cmd" serve
