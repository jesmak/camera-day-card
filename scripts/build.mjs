// Bundles src/ into the one file Home Assistant loads: dist/camera-day-card.js, lit included.
import { build } from "esbuild";
import { readFile } from "node:fs/promises";

const packageJson = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));

await build({
    entryPoints: ["src/camera-day-card.ts"],
    outfile: "dist/camera-day-card.js",
    bundle: true,
    format: "esm",
    target: "es2020",
    minify: false,
    legalComments: "none",
    define: { __CARD_VERSION__: JSON.stringify(packageJson.version) },
    logLevel: "info",
});
