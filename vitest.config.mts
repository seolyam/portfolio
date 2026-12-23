import { defineConfig } from "vitest/config";

// tsconfig keeps JSX for Next to compile; tests that render components compile it here.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  oxc: { jsx: { runtime: "automatic" } },
});
