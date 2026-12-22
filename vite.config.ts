import { copyFile, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { zipSync } from "fflate";
import { defineConfig } from "vite";
import manifest from "./plugin.json" with { type: "json" };

const metadata = [
  "plugin.json",
  "LICENSE",
  "CHANGELOG.md",
  ...Object.values(manifest.readme),
  manifest.icon,
  manifest.preview,
];
const dependencyLicenses = "THIRD-PARTY-LICENSES.md";

export default defineConfig(({ mode }) => ({
  build: {
    license: { fileName: dependencyLicenses },
    lib: {
      entry: "src/index.ts",
      formats: ["cjs"],
      fileName: () => "index.js",
      cssFileName: "index",
    },
    rolldownOptions: {
      external: ["siyuan"],
      output: { exports: "default" },
    },
    minify: mode !== "development",
    sourcemap: mode === "development",
  },
  plugins: [
    {
      name: "siyuan-plugin-files",
      buildStart() {
        for (const file of metadata) this.addWatchFile(file);
      },
      async writeBundle({ dir = "dist" }) {
        for (const file of metadata) await copyFile(file, join(dir, file));
        if (mode !== "production") return;

        // Keep the plugin at the zip root and exclude local builds and source maps.
        const files: Record<string, Uint8Array> = {};
        for (const name of [...metadata, dependencyLicenses, "index.js", "index.css"]) {
          files[name] = await readFile(join(dir, name));
        }
        await writeFile("package.zip", zipSync(files));
      },
    },
  ],
}));
