#!/bin/sh
set -eu

project_root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
cd "$project_root"

echo "Dreaming Now project context refresh"
echo "Project: $project_root"
echo "Time: $(date '+%Y-%m-%d %H:%M:%S %z')"
echo
echo "Required synchronization files:"

for relative_path in \
  AGENTS.md \
  docs/CURRENT_VERSION.md \
  docs/PROJECT_HANDOFF.md \
  docs/SYNC_PROTOCOL.md \
  docs/sync/INTEGRATION_STATUS.md \
  modules/program/STATUS.md \
  modules/art/STATUS.md \
  modules/dialogue/STATUS.md \
  modules/ui/STATUS.md
do
  if [ -f "$relative_path" ]; then
    echo "  $relative_path"
  else
    echo "  MISSING: $relative_path"
  fi
done

echo
echo "Page entry check:"
if grep -q 'modules/ui/GameApp' app/page.tsx; then
  echo "  OK: app/page.tsx points to modules/ui/GameApp.tsx"
else
  echo "  WARNING: stop and check app/page.tsx before editing."
fi

echo
echo "Open cross-module requests:"
open_requests=""
if [ -d docs/sync/requests ]; then
  for request_path in docs/sync/requests/*.md; do
    [ -f "$request_path" ] || continue
    [ "$(basename "$request_path")" = "README.md" ] && continue
    if ! grep -Eiq '^[[:space:]]*(状态|status)[[:space:]]*[:：][[:space:]]*(resolved|已完成|完成)' "$request_path"; then
      open_requests="$open_requests $request_path"
    fi
  done
fi
if [ -n "$open_requests" ]; then
  for request_path in $open_requests; do echo "  $(basename "$request_path")"; done
else
  echo "  None"
fi

echo
echo "Current uncommitted changes (first 40):"
git status --short | sed -n '1,40p'
echo
echo "Refresh complete. Read the files above and the source files for this task before editing."
