import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // The npm package contains types only. SiYuan supplies the runtime.
    alias: { siyuan: fileURLToPath(new URL("./tests/siyuan.ts", import.meta.url)) },
  },
});
