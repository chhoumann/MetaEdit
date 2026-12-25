import { defineConfig } from "vitest/config";

export default defineConfig({
	test: {
		include: ["tests/e2e/**/*.test.ts"],
		environment: "node",
		// 0 disables Vitest's own 5s/10s defaults. The harness waits carry their own deadlines.
		testTimeout: 0,
		hookTimeout: 0,
		fileParallelism: false,
		maxWorkers: 1,
	},
});
