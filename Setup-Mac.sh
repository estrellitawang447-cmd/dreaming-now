#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
machine_arch=$(uname -m)
case "$machine_arch" in
  arm64) platform_name="macos-arm64" ;;
  x86_64) platform_name="macos-x64" ;;
  *) echo "Unsupported macOS architecture: $machine_arch" >&2; exit 1 ;;
esac

platform_root="$project_root/.dev-platform/$platform_name"
marker_path="$project_root/.dev-platform/active-platform.txt"
active_modules="$project_root/node_modules"
mkdir -p "$platform_root"

previous_platform=""
if [ -f "$marker_path" ]; then
  previous_platform=$(tr -d '\r\n' < "$marker_path")
elif [ -f "$active_modules/.bin/vinext.cmd" ]; then
  # Existing repositories created before platform slots were introduced have
  # Windows dependencies but no marker yet.
  previous_platform="windows-x64"
fi

case "$previous_platform" in
  ""|*[!a-z0-9-]*)
    if [ -n "$previous_platform" ]; then
      echo "Invalid platform marker: $previous_platform" >&2
      exit 1
    fi
    ;;
esac

if [ -n "$previous_platform" ] && [ "$previous_platform" != "$platform_name" ] && [ -d "$active_modules" ]; then
  previous_root="$project_root/.dev-platform/$previous_platform"
  previous_modules="$previous_root/node_modules"
  mkdir -p "$previous_root"
  if [ -e "$previous_modules" ]; then
    echo "The saved dependency slot already exists: $previous_modules" >&2
    echo "Check and remove only that stale slot, then retry." >&2
    exit 1
  fi
  mv "$active_modules" "$previous_modules"
fi

saved_modules="$platform_root/node_modules"
if [ ! -d "$active_modules" ] && [ -d "$saved_modules" ]; then
  mv "$saved_modules" "$active_modules"
fi
printf '%s\n' "$platform_name" > "$marker_path"

minimum_node="22.13.0"
node_ok=false
if command -v node >/dev/null 2>&1; then
  if node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a > 22 || (a === 22 && b >= 13) ? 0 : 1)'; then
    if command -v corepack >/dev/null 2>&1 || command -v pnpm >/dev/null 2>&1; then
      node_ok=true
    fi
  fi
fi

if [ "$node_ok" != true ]; then
  node_version="22.13.0"
  case "$machine_arch" in
    arm64) node_arch="arm64" ;;
    x86_64) node_arch="x64" ;;
  esac
  node_package="node-v$node_version-darwin-$node_arch"
  node_archive="$platform_root/$node_package.tar.gz"
  node_root="$platform_root/node"
  if [ ! -x "$node_root/bin/node" ]; then
    echo "Installing portable Node.js $node_version for $machine_arch..."
    curl --fail --location --output "$node_archive" "https://nodejs.org/dist/v$node_version/$node_package.tar.gz"
    curl --fail --location --output "$platform_root/SHASUMS256.txt" "https://nodejs.org/dist/v$node_version/SHASUMS256.txt"
    expected=$(awk -v file="$node_package.tar.gz" '$2 == file { print $1 }' "$platform_root/SHASUMS256.txt")
    actual=$(shasum -a 256 "$node_archive" | awk '{ print $1 }')
    if [ -z "$expected" ] || [ "$actual" != "$expected" ]; then
      echo "Portable Node.js checksum verification failed." >&2
      exit 1
    fi
    rm -rf "$node_root"
    mkdir -p "$node_root"
    tar -xzf "$node_archive" -C "$node_root" --strip-components=1
    rm -f "$node_archive" "$platform_root/SHASUMS256.txt"
  fi
  PATH="$node_root/bin:$PATH"
  export PATH

  # Node.js 22.13.0 bundles an older Corepack whose pnpm signing keys can be
  # stale. Keep the portable toolchain self-contained and refresh Corepack
  # before it verifies the packageManager entry in package.json.
  "$node_root/bin/npm" install --global corepack@0.34.0
fi

export DREAMING_PLATFORM_STATE_ROOT=".dev-platform/$platform_name"
export TMPDIR="$platform_root/tmp"
export NPM_CONFIG_CACHE="$platform_root/npm-cache"
export COREPACK_HOME="$platform_root/corepack"
store_path="$platform_root/pnpm-store"
mkdir -p "$TMPDIR" "$NPM_CONFIG_CACHE" "$COREPACK_HOME" "$store_path"

cd "$project_root"
if command -v corepack >/dev/null 2>&1; then
  corepack pnpm install --frozen-lockfile --store-dir "$store_path"
else
  pnpm install --frozen-lockfile --store-dir "$store_path"
fi
git config core.autocrlf false
git config core.filemode false

echo "macOS development environment is ready: $platform_name"
echo "Start the game with ./Start-Game-Mac.sh"
