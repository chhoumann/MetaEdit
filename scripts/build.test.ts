import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { build } from "vite";
import { afterAll, expect, it } from "vitest";

const dir = mkdtempSync(join(process.cwd(), ".build-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

async function bundle(mode: string, entry = "src/main.ts") {
	const result = await build({
		mode,
		logLevel: "silent",
		build: { write: false, lib: { entry } },
	});
	const buildResult = Array.isArray(result) ? result[0] : result;
	if (!("output" in buildResult)) throw new Error("Unexpected watch build");
	const chunk = buildResult.output.find((file) => file.type === "chunk");
	expect(chunk.isEntry).toBe(true);
	expect(chunk.fileName).toBe("main.js");
	expect(chunk.map).toBeTruthy();
	return chunk;
}

it.each(["production", "development"])("bundles the plugin in %s mode", async (mode) => {
	const chunk = await bundle(mode);
	expect(chunk.exports).toContain("default");
	expect(chunk.imports).toEqual(["obsidian"]);
	expect(chunk.code).toContain("metaEditRun");
	expect(chunk.code.includes("reloadMetaEdit")).toBe(mode === "development");
});

it.each(["js", "ts"])("runs state and derived runes from a .svelte.%s module", async (ext) => {
	const entry = join(dir, "counter.svelte." + ext);
	writeFileSync(
		entry,
		`
		let count = $state${ext === "ts" ? "<number>" : ""}(0);
		const doubled = $derived(count * 2);
		export function increment() {
			count++;
			return doubled;
		}
	`,
	);
	const chunk = await bundle("production", entry);
	const file = entry + ".cjs";
	writeFileSync(file, chunk.code);
	const { increment } = createRequire(import.meta.url)(file);
	expect(increment()).toBe(2);
	expect(increment()).toBe(4);
});
