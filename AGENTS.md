# Project operating rules

## Art generation execution rule

- User-confirmed production method (2026-10-04): every image being remade must be generated anew from scratch, not edited, repainted, retouched, filtered, or style-transferred over an existing image. This applies to backgrounds, character sprites, portraits, covers, props, and event images. Existing images may establish character identity, costume, proportions, scene planning, and style references, but must not be designated as edit targets or base canvases. Preserve established character and scene facts through the new generation brief and validate them afterward. Failed candidates must be generated again from a revised brief, not repaired on top of the previous output. Only non-creative delivery conversion (size/format) is allowed afterward. This supersedes older image-edit/repaint instructions; it does not expand production to retired assets or require remaking already accepted assets.

## Canonical game version

- User-confirmed UI baseline (2026-09-11): read `modules/ui/DESIGN_DIRECTION.md` and `modules/ui/STATUS.md` before UI or cover work. Preserve the current transparent blue interface, sans-serif typography, HomeLaunch interactions and `menu-night-manuscript.png`. The old red manga UI/cover is retired, not an alternative to restore from history. This requirement also applies to new conversations.

- The canonical and latest local game is this inner `galgame` Git root (`E:\codex\galgame\galgame` on the current Windows machine; the mounted external-drive path on macOS).
- Keep all project dependencies, caches, temporary files, tools, and model data inside this project on the external drive. Do not write project data to the Windows system drive or the Mac internal drive.
- Its standard test URL is `http://localhost:3002/`.
- Before opening or testing the game, read `docs/CURRENT_VERSION.md` and `docs/PROJECT_HANDOFF.md`, then verify that `app/page.tsx` exports `modules/ui/GameApp.tsx`.
- Do not assume a Codex worktree is the latest playable version. Do not start or open a worktree build on another port unless the user explicitly asks to test that worktree.
- If port `3002` is already serving the canonical project, reuse it instead of starting a duplicate server.

## Version retention and overwrite policy

- A maintained source or runtime asset uses one stable filename. Updating it means overwriting that path, never adding `v2`, `v3`, `final`, `final-new`, `copy`, or date-suffixed siblings.
- Text and code history is provided by Git; do not create local `old`, `bak`, or copied source files.
- For binary assets that need a local rollback copy, use `Update-ProjectAsset.ps1`. It keeps the current file at its stable path and exactly one prior copy under `.previous/`, overwriting the older prior copy on the next update.
- Generated previews, inspection exports, temporary renders, build directories, caches and downloaded webpage bundles are disposable working data. Delete them after the accepted output is in its stable path; they are not project versions.
- Do not delete or version model weights, package dependencies, user saves, authoritative source art, or currently referenced runtime assets as part of routine cleanup.

## Dialogue work

- The current dialogue implementation lives under `modules/dialogue/`; the main UI composition lives in `modules/ui/GameApp.tsx`.
- Preserve the current game presentation and assets when fixing dialogue logic. Do not replace it with an older monolithic `app/page.tsx` implementation.

## Cross-task synchronization

- At the start of every new user turn that may inspect, edit, run, or test the project, refresh from the canonical project root: run `./Refresh-ProjectContext.ps1` on Windows or `sh ./Refresh-ProjectContext.sh` on macOS. This applies to resumed conversations too, even if the same task already read the files earlier.
- Every Galgame task must then re-read any files reported as changed, plus `docs/SYNC_PROTOCOL.md` and all four `modules/*/STATUS.md` files before editing.
- The filesystem is the synchronization source of truth. Chat memory, screenshots, worktrees, and old build output are not synchronization sources.
- Never rely on cached snippets or an earlier turn's understanding after another task may have worked. Re-open the current file from disk immediately before modifying it.
- A task may edit only the module it owns. If the requested change belongs to another module, create a request under `docs/sync/requests/` and do not implement it in the wrong module.
- Before the final response for any completed modification, update the current module's `STATUS.md` with the date, changed files, behavior changes, contract changes, validation, durable user decisions, and any request IDs. Work is not synchronized until this record is written.
- The integration task owns `app/page.tsx`, project configuration, shared contracts, final builds, and `docs/sync/INTEGRATION_STATUS.md`.
- The integration task must update `docs/sync/INTEGRATION_STATUS.md` after cross-module assembly or runtime/configuration changes.
- Before editing a file, check `git status --short` and the module status files. Preserve another task's in-progress changes.
- Do not run a second Galgame server when canonical port `3002` is active. Do not use generated output as source.

## Module ownership

- Program: `modules/program/`, `app/api/`, database/runtime/model integration.
- Art: `modules/art/`, `public/assets/`.
- Dialogue: `modules/dialogue/`.
- UI interaction: `modules/ui/` except story rules and dialogue text.
- Integration only: `app/page.tsx`, `app/layout.tsx`, `app/globals.css`, build/package configuration, shared contracts, cross-module assembly and release validation.

## Codex conversation workstreams

- Preserve the project sidebar order: 程序、原剧本编写、剧情、美术资产、交互、对话、优化. The durable definitions and opening prompts are in `.codex/workstreams.json` and `.codex/workstreams/`; read `docs/CODEX_WORKSTREAMS.md` when recreating the project on another computer.
- 原剧本编写 owns creative source material under `剧本/` and does not edit runtime files. 剧情 owns executable chapter facts and state machines under `modules/dialogue/chapters/`. 对话 owns character voice and prompts under `modules/dialogue/characters/`.
- 优化 owns performance, build, cache, cross-platform setup, and integration configuration, but does not change story, art, or UI design as a side effect.
- On Windows run `Setup-Windows.ps1` before development after returning from macOS. On macOS run `sh ./Setup-Mac.sh`. Source, assets, and model data are shared; native dependencies and runtime caches are kept in separate `.dev-platform/<platform>/` slots.
