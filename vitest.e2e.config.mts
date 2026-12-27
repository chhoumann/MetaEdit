import { basename } from "node:path";
import { defineConfig } from "vitest/config";
import { BaseSequencer, type TestSpecification } from "vitest/node";

// Approximate seconds from CI run 51601439578. Use timings only for balancing:
// every discovered file, including new suites, is assigned to exactly one shard.
const seconds: Record<string, number> = {
	"metaedit-runtime": 22,
	"audit-settings": 15,
	"native-properties": 13,
	"kanban-helper": 11,
	"multi-value": 10,
	"bulk-metadata": 9,
	"audit-gaps": 8,
	"audit-api": 8,
	"tag-editing": 5,
	"auto-properties": 5,
	"audit-modals": 4,
	"audit-suggester": 4,
};

class E2ESequencer extends BaseSequencer {
	override async shard(files: TestSpecification[]) {
		const { index, count } = this.ctx.config.shard;
		const shards = Array.from({ length: count }, () => ({ duration: 0, files: [] as TestSpecification[] }));
		const weighted = files.map((file) => ({
			file,
			duration: seconds[basename(file.moduleId, ".test.ts")] ?? 2,
		}));
		weighted.sort((a, b) => b.duration - a.duration || a.file.moduleId.localeCompare(b.file.moduleId));
		for (const { file, duration } of weighted) {
			const shortest = shards.reduce((a, b) => (a.duration <= b.duration ? a : b));
			shortest.files.push(file);
			shortest.duration += duration;
		}
		return shards[index - 1].files;
	}
}

export default defineConfig({
	test: {
		sequence: { sequencer: E2ESequencer },
		include: ["tests/e2e/**/*.test.ts"],
		environment: "node",
		// obsidian-e2e has no limits of its own, so these stop a stuck step while the CI job
		// (10 minutes) can still upload failure artifacts. The whole suite takes about a minute.
		testTimeout: 90_000,
		hookTimeout: 90_000,
		fileParallelism: false,
		maxWorkers: 1,
	},
});
