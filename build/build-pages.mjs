import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";

const repository = fileURLToPath(new URL("../", import.meta.url));
const output = resolve(repository, "dist-pages");
const game = resolve(repository, "game");
const result = spawnSync(process.execPath, [
  resolve(repository, "node_modules/vite/bin/vite.js"),
  "build", "--config", resolve(repository, "vite.pages.config.ts"),
], { cwd: repository, stdio: "inherit", env: process.env });

if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status || 1);
const html = await readFile(resolve(output, "index.html"), "utf8");
if (!html.includes("/game/")) throw new Error("Game entry was not generated");

// Only this generated directory is replaced; original source/assets stay in place.
if (game !== resolve(repository, "game")) throw new Error("Unexpected game output");
await rm(game, { recursive: true, force: true });
await mkdir(game, { recursive: true });
await cp(resolve(output, "game"), game, { recursive: true });
await writeFile(resolve(repository, "index.html"), html);
await writeFile(resolve(repository, ".nojekyll"), "");
const names = (await readdir(game)).sort();
await rm(output, { recursive: true, force: true });
console.log("GitHub Pages build ready: index.html + game/; runtime assets remain in public/assets/.");
console.log(names.join("\n"));
