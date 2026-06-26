// import { loadEnvFile } from "node:process";
// import { defineConfig } from "vitest/config";

// export default defineConfig(() => ({
//   test: {
//     env: loadEnvFile(),
//   },
// }));

// vitest.config.js
import { defineConfig } from "vitest/config";
import "dotenv/config";

export default defineConfig({
  test: { environment: "node" },
});
