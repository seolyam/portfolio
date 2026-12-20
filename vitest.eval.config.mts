import { defineConfig } from "vitest/config";

// Live-model evals (`pnpm eval`), kept apart from `pnpm test`, which stays
// offline and free. Needs GOOGLE_GENERATIVE_AI_API_KEY; a run costs under a cent.
export default defineConfig({
  test: {
    include: ["lib/**/*.eval.ts"],
    environment: "node",
    testTimeout: 300_000,
  },
});
