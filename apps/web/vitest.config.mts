import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const root = fileURLToPath(new URL("../..", import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      // Test the packages' source, so results never depend on a stale dist build.
      { find: /^@mockapi\/([^/]+)$/, replacement: `${root}packages/$1/src/index.ts` },
      { find: /^@\//, replacement: fileURLToPath(new URL("./", import.meta.url)) },
    ],
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.{ts,tsx}"],
    hookTimeout: 120_000,
  },
});
