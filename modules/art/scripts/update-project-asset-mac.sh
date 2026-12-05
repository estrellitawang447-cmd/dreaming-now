#!/bin/sh
# macOS equivalent of Update-ProjectAsset.ps1 when PowerShell is unavailable.
# Keep the stable runtime path and exactly one .previous copy.
set -eu
project_root=$(CDPATH= cd -- "$(dirname -- "$0")/../../.." && pwd -P)
target_relative=${1:?Target relative path required}
replacement_relative=${2:?Replacement relative path required}
case "$target_relative" in public/assets/*) ;; *) exit 2 ;; esac
case "$replacement_relative" in modules/art/staging/*) ;; *) exit 2 ;; esac
case "/$target_relative/$replacement_relative/" in */../*|*/./*) exit 2 ;; esac
target_path="$project_root/$target_relative"
replacement_path="$project_root/$replacement_relative"
previous_path="$project_root/.previous/$target_relative"
test -f "$replacement_path"
test ! -L "$target_path"
test ! -L "$replacement_path"
mkdir -p -- "$(dirname -- "$target_path")" "$(dirname -- "$previous_path")"
if test -f "$target_path"; then
  cp -p -- "$target_path" "$previous_path"
fi
cp -p -- "$replacement_path" "$target_path"
cmp -s -- "$replacement_path" "$target_path"
rm -- "$replacement_path"
printf 'Current: %s\nPrevious: %s\n' "$target_relative" ".previous/$target_relative"
