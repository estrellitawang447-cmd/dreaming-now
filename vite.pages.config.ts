import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

const repository = fileURLToPath(new URL(".", import.meta.url));
const base = process.env.PAGES_BASE || "/dreaming-now/";
const publicAssetPrefix = `${base}public/assets/`;

function pagesAssetPaths(): Plugin {
  return {
    name: "dreaming-now-pages-assets",
    enforce: "pre",
    transform(code, id) {
      if (!/\.[cm]?[jt]sx?(?:\?|$)/.test(id) || id.includes("node_modules") || !code.includes("/assets/")) return;
      return { code: code.replaceAll("/assets/", publicAssetPrefix), map: null };
    },
    generateBundle(_options, bundle) {
      // Vite rewrites CSS public URLs to base/assets/. Keep the original
      // public/assets directory as the single copy used by GitHub Pages.
      for (const output of Object.values(bundle)) {
        if (output.type === "asset" && output.fileName.endsWith(".css") && typeof output.source === "string") {
          output.source = output.source.replaceAll(`${base}assets/`, publicAssetPrefix);
        }
      }
    },
  };
}

export default defineConfig({
  root: resolve(repository, "pages"),
  base,
  publicDir: resolve(repository, "public"),
  resolve: { alias: { "@": repository } },
  plugins: [pagesAssetPaths(), react()],
  build: {
    outDir: resolve(repository, "dist-pages"),
    assetsDir: "game",
    copyPublicDir: false,
    emptyOutDir: true,
    sourcemap: false,
    chunkSizeWarningLimit: 900,
  },
});
