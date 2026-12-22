import { copyFile } from "node:fs/promises";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  build: {
    lib: {
      entry: "src/index.ts",
      formats: ["cjs"],
      fileName: () => "index.js",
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
      async writeBundle({ dir }) {
        const files = ["plugin.json", "README.md", "README.zh-CN.md"];
        await Promise.all(files.map((file) => copyFile(file, `${dir}/${file}`)));
      },
    },
  ],
}));
