import vinext from "vinext";
import { defineConfig } from "vite";
// Public source defaults: no account-specific Sites configuration is required.
const hostingConfig: { d1: string | null; r2: string | null } = { d1: null, r2: null };
import { sites } from "./build/sites-vite-plugin";

const SITE_CREATOR_PLACEHOLDER_DATABASE_ID =
  "00000000-0000-4000-8000-000000000000";

const { d1, r2 } = hostingConfig;

// macOS Seatbelt blocks FSEvents, so Codex previews need polling for HMR.
const isCodexSeatbeltSandbox = process.env.CODEX_SANDBOX === "seatbelt";
const platformStateRoot =
  process.env.DREAMING_PLATFORM_STATE_ROOT ?? ".dev-platform/shared";

// Keep the dev server focused on files that can actually affect the running
// game. This repository also contains model weights, source art, exported web
// references, presentation inspection data and runtime logs. Watching those
// trees makes opening the project and keeping a preview alive unnecessarily
// expensive on Windows.
const devWatchIgnored = [
  "**/.codex-tmp/**",
  "**/.dev-platform/**",
  "**/.git/**",
  "**/.next/**",
  "**/.npm-cache/**",
  "**/.pnpm-cache/**",
  "**/.pnpm-store/**",
  "**/.previous/**",
  "**/.runtime/**",
  "**/.tmp/**",
  "**/.vinext/**",
  "**/.wrangler/**",
  "**/dist/**",
  "**/docs/**",
  "**/models/**",
  "**/modules/art/archive/**",
  "**/modules/art/reviews/**",
  "**/modules/art/source/**",
  "**/modules/program/models/**",
  "**/modules/ui/references/**",
  "**/tools/**",
  "**/剧本/**",
  "**/*.inspect.ndjson",
  "**/*.pptx",
];

const localBindingConfig = {
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
  d1_databases: d1
    ? [
        {
          binding: d1,
          database_name: "site-creator-d1",
          database_id: SITE_CREATOR_PLACEHOLDER_DATABASE_ID,
        },
      ]
    : [],
  r2_buckets: r2
    ? [
        {
          binding: r2,
          bucket_name: "site-creator-r2",
        },
      ]
    : [],
};

export default defineConfig(async () => {
  // Keep Wrangler and Miniflare state project-local. These are non-secret tool
  // settings; application environment belongs in ignored `.env*` files.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= `${platformStateRoot}/wrangler/logs`;
  process.env.MINIFLARE_REGISTRY_PATH ??=
    `${platformStateRoot}/wrangler/registry`;

  // Wrangler snapshots its log path while the Cloudflare plugin is imported.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    server: {
      allowedHosts: true,
      watch: {
        ignored: devWatchIgnored,
        ...(isCodexSeatbeltSandbox
          ? { useFsEvents: false, usePolling: true }
          : {}),
      },
    },
    plugins: [
      vinext(),
      sites(),
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        config: localBindingConfig,
      }),
    ],
  };
});
