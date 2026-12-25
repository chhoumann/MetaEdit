import { describe, expect, test } from "vitest";
import {
	CLOSE_ALL_MODALS_JS,
	createMetaEditE2EHarness,
	evalJsonAsync,
	PLUGIN_ID,
	WAIT_OPTS,
	writeLiveFile,
} from "./harness";

const getContext = createMetaEditE2EHarness("audit-gaps");

describe("MetaEdit audit gap coverage", () => {
	test("AUTO-01: with Auto Properties disabled, autoprop() returns null and opens no modal", async () => {
		const { obsidian } = getContext();
		const result = await evalJsonAsync<{ resultWhenDisabled: unknown; modalOpened: boolean }>(
			obsidian,
			`
			(async () => {
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const prevEnabled = plugin.settings.AutoProperties.enabled;
				const prevProps = plugin.settings.AutoProperties.properties;
				plugin.settings.AutoProperties.enabled = false;
				plugin.settings.AutoProperties.properties = [{ name: "mood", choices: ["good", "bad"] }];
				try {
					const before = document.querySelectorAll(".modal").length;
					const r = await plugin.api.autoprop("mood");
					await new Promise(res => setTimeout(res, 150));
					const after = document.querySelectorAll(".modal").length;
					return { resultWhenDisabled: r, modalOpened: after > before };
				} finally {
					plugin.settings.AutoProperties.enabled = prevEnabled;
					plugin.settings.AutoProperties.properties = prevProps;
				}
			})()
		`,
		);
		expect(result.resultWhenDisabled).toBeNull();
		expect(result.modalOpened).toBe(false);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("RUN-08: duplicate body #tags are disambiguated with line and ordinal in the suggester", async () => {
		const { obsidian, sandbox } = getContext();
		const notePath = sandbox.path("dup-tags.md");
		const labels = await evalJsonAsync<string[]>(
			obsidian,
			`
			(async () => {
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const path = ${JSON.stringify(notePath)};
				let f = app.vault.getAbstractFileByPath(path);
				const body = "First #dup here.\\nSecond #dup there.\\n";
				if (f) { await app.vault.modify(f, body); } else { f = await app.vault.create(path, body); }
				// Wait for tag spans to validate against disk.
				for (let i = 0; i < 60; i++) {
					await new Promise(r => setTimeout(r, 50));
					const props = await plugin.controller.getPropertiesInFile(f);
					const tags = props.filter(p => p.type === 2 && p.key === "#dup");
					if (tags.length === 2 && tags.every(t => t.position && body.slice(t.position.start, t.position.end) === t.key)) break;
				}
				// Open the real suggester and read the disambiguated row labels from the DOM.
				await plugin.runMetaEditForFile(f);
				const sleep = (ms) => new Promise(r => setTimeout(r, ms));
				let items = [];
				for (let i = 0; i < 60; i++) {
					await sleep(80);
					items = Array.from(document.querySelectorAll(".suggestion-item"));
					if (items.length) break;
				}
				const texts = items.map(el => ((el.querySelector(".suggestion-item-text") || el).textContent || "").trim());
				${CLOSE_ALL_MODALS_JS}
				await closeAllModals();
				return texts.filter(t => t.startsWith("#dup"));
			})()
		`,
		);
		// Each occurrence is labelled with its line and ordinal (1/2 and 2/2).
		expect(labels.length).toBe(2);
		expect(labels.some((t) => /1\/2/.test(t))).toBe(true);
		expect(labels.some((t) => /2\/2/.test(t))).toBe(true);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("PROG-04: updates promptly after rapid saves, skipping Excalidraw and unloaded work", async () => {
		const { obsidian, sandbox } = getContext();
		const drawing = "drawing.excalidraw.md";
		const pending = "pending.md";
		const control = "tasks.md";
		const body = "---\ntaskCount: 0\n---\n- [ ] one\n";
		await writeLiveFile(obsidian, sandbox.path(pending), body);
		await writeLiveFile(
			obsidian,
			sandbox.path(drawing),
			body.replace("taskCount", "excalidraw-plugin: parsed\ntaskCount"),
		);
		await writeLiveFile(obsidian, sandbox.path(control), body);

		const result = await evalJsonAsync<{ visits: string[]; elapsed: number }>(
			obsidian,
			`
			(async () => {
				function enableProgress() {
					const plugin = app.plugins.plugins.${PLUGIN_ID};
					plugin.settings.ProgressProperties = { enabled: true, properties: [{ name: "taskCount", type: "Total Tasks" }] };
					plugin.toggleAutomators();
					return plugin;
				}
				const old = enableProgress();
				const pending = app.vault.getFileByPath(${JSON.stringify(sandbox.path(pending))});
				await app.vault.append(pending, "- [x] two\\n");
				// Queue the file as indexed, then unload the real plugin before the queue drains.
				old.automatorManager.modifiedFiles.add(pending);
				old.automatorManager.onFileIndexed(pending, "changed", { frontmatter: { taskCount: 0 } });
				await app.plugins.disablePlugin("${PLUGIN_ID}");
				await app.plugins.enablePlugin("${PLUGIN_ID}");
				const plugin = enableProgress();
				const controller = plugin.controller;
				const handle = controller.handleProgressProps;
				const visits = [];
				let elapsed;
				const drawing = app.vault.getFileByPath(${JSON.stringify(sandbox.path(drawing))});
				const control = app.vault.getFileByPath(${JSON.stringify(sandbox.path(control))});
				const finished = Promise.withResolvers();
				let started;
				controller.handleProgressProps = async function(props, file) {
					visits.push(file.name);
					if (file === control) elapsed = performance.now() - started;
					await handle.call(this, props, file);
					// The two saves may be indexed, and so handled, separately.
					if (file === control && (await app.vault.read(file)).includes("taskCount: 3")) finished.resolve();
				};
				try {
					await app.vault.append(drawing, "- [x] two\\n");
					started = performance.now();
					await app.vault.append(control, "- [x] two\\n");
					await app.vault.append(control, "- [ ] three\\n");
					const timeout = setTimeout(() => finished.reject(new Error("No progress update")), ${WAIT_OPTS.timeoutMs});
					try {
						await finished.promise;
					} finally {
						clearTimeout(timeout);
					}
					return { visits, elapsed };
				} finally {
					controller.handleProgressProps = handle;
					plugin.settings.ProgressProperties = { enabled: false, properties: [] };
					plugin.toggleAutomators();
				}
			})()
			`,
		);
		expect(new Set(result.visits)).toEqual(new Set([control]));
		expect(result.elapsed).toBeLessThan(5000);
		expect(await sandbox.read(control)).toContain("taskCount: 3\n");
		expect(await sandbox.read(drawing)).toContain("taskCount: 0");
		expect(await sandbox.read(pending), "unloaded plugin must not write queued progress").toContain("taskCount: 0");
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("YAML-06: updateMultipleInFile writes nested YAML paths without creating new keys", async () => {
		const { obsidian, sandbox } = getContext();
		const notePath = sandbox.path("multi-nested.md");
		const result = await evalJsonAsync<{ cache: Record<string, unknown> }>(
			obsidian,
			`
			(async () => {
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const path = ${JSON.stringify(notePath)};
				let f = app.vault.getAbstractFileByPath(path);
				const body = "---\\nmeta:\\n  a: 1\\n  b: 2\\n---\\nbody\\n";
				if (f) { await app.vault.modify(f, body); } else { f = await app.vault.create(path, body); }
				await new Promise(r => setTimeout(r, 300));
				// Build nested-path Property objects (existing leaves) and write in one batch.
				const props = [
					{ key: "meta.a", content: "10", type: 0, path: ["meta", "a"], rootKey: "meta", isNested: true },
					{ key: "meta.b", content: "20", type: 0, path: ["meta", "b"], rootKey: "meta", isNested: true },
				];
				await plugin.controller.updateMultipleInFile(props, f);
				await new Promise(r => setTimeout(r, 300));
				return { cache: app.metadataCache.getFileCache(f)?.frontmatter ?? {} };
			})()
		`,
		);
		// Both existing nested leaves are updated in a single batched frontmatter write
		// (values written verbatim as the strings provided).
		expect(result.cache.meta).toEqual({ a: "10", b: "20" });
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("PROG-03: only [x]/[X] tasks count as complete; custom markers count as incomplete", async () => {
		const { obsidian, sandbox } = getContext();
		const notePath = sandbox.path("task-counts.md");
		const result = await evalJsonAsync<{ done: unknown; todo: unknown; total: unknown }>(
			obsidian,
			`
			(async () => {
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const path = ${JSON.stringify(notePath)};
				let f = app.vault.getAbstractFileByPath(path);
				const body = "---\\ndone: 0\\ntodo: 0\\ntotal: 0\\n---\\n- [ ] a\\n- [x] b\\n- [/] c\\n- [-] d\\n- [X] e\\n";
				if (f) { await app.vault.modify(f, body); } else { f = await app.vault.create(path, body); }
				// Wait for the listItems/tasks cache to populate.
				for (let i = 0; i < 60; i++) {
					await new Promise(r => setTimeout(r, 50));
					const li = app.metadataCache.getFileCache(f)?.listItems?.filter(x => x.task);
					if (li && li.length === 5) break;
				}
				const prevEnabled = plugin.settings.ProgressProperties.enabled;
				plugin.settings.ProgressProperties.enabled = true;
				plugin.settings.ProgressProperties.properties = [
					{ name: "done", type: "Completed Tasks" },
					{ name: "todo", type: "Incomplete Tasks" },
					{ name: "total", type: "Total Tasks" },
				];
				try {
					const props = await plugin.controller.getPropertiesInFile(f);
					await plugin.controller.handleProgressProps(props, f);
					await new Promise(r => setTimeout(r, 300));
					const fm = app.metadataCache.getFileCache(f)?.frontmatter ?? {};
					return { done: fm.done, todo: fm.todo, total: fm.total };
				} finally {
					plugin.settings.ProgressProperties.enabled = prevEnabled;
					plugin.settings.ProgressProperties.properties = [];
				}
			})()
		`,
		);
		// [x] b and [X] e are complete (2); [ ] a, [/] c, [-] d are incomplete (3); total 5.
		expect(result).toEqual({ done: 2, todo: 3, total: 5 });
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("BULK-05: merge policy appends uniquely into a list and is idempotent", async () => {
		const { obsidian, sandbox } = getContext();
		const result = await evalJsonAsync<{ first: unknown; second: unknown }>(
			obsidian,
			`
			(async () => {
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const dir = ${JSON.stringify(sandbox.path("bulk-merge"))};
				const path = dir + "/note.md";
				if (!app.vault.getAbstractFileByPath(dir)) await app.vault.createFolder(dir).catch(() => {});
				let f = app.vault.getAbstractFileByPath(path);
				const body = "---\\ntags: [a, b]\\n---\\nbody\\n";
				if (f) { await app.vault.modify(f, body); } else { f = await app.vault.create(path, body); }
				await new Promise(r => setTimeout(r, 300));
				const files = [f];
				// merge "b" (dup) and "c" (new) into the existing list.
				await plugin.bulkEditor.apply(files, "tags", "b", "merge");
				await plugin.bulkEditor.apply(files, "tags", "c", "merge");
				await new Promise(r => setTimeout(r, 200));
				const first = app.metadataCache.getFileCache(f)?.frontmatter?.tags;
				// Re-run "c": should not duplicate (idempotent).
				await plugin.bulkEditor.apply(files, "tags", "c", "merge");
				await new Promise(r => setTimeout(r, 200));
				const second = app.metadataCache.getFileCache(f)?.frontmatter?.tags;
				return { first, second };
			})()
		`,
		);
		expect(result.first).toEqual(["a", "b", "c"]);
		expect(result.second).toEqual(["a", "b", "c"]);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});
});
