import { defineConfig } from "vitest/config";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  test: {
    environment: "node",
    isolate: false,
    include: ["**/__tests__/**/*.test.js"],
    setupFiles: ["./tests/setup.js"],
  },
  resolve: {
    alias: {
      "#app": path.resolve(__dirname, "app.js"),
      "#api/": path.resolve(__dirname, "api"),
      "#db/": path.resolve(__dirname, "db"),
      "#utils/": path.resolve(__dirname, "utils"),
      "#middleware/": path.resolve(__dirname, "middleware"),
    },
  },
});
