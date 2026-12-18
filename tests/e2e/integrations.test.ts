import { describe, expect, test } from "vitest";
import { createMetaEditE2EHarness, evalJsonAsync, writeLiveFile } from "./harness";

const getContext = createMetaEditE2EHarness("integrations");

describe("MetaEdit note boundaries", () => {
	test("appendDataviewField leaves non-Markdown attachments untouched by path and by file", async () => {
		const { obsidian, sandbox } = getContext();
		const path = sandbox.path("attachment.txt");
		const result = await evalJsonAsync<string>(
			obsidian,
			`(async () => {
				const api = app.plugins.plugins.metaedit.api;
				const file = await app.vault.create(${JSON.stringify(path)}, "plain text");
				await api.appendDataviewField("status", "draft", file);
				await api.appendDataviewField("status", "draft", file.path);
				return app.vault.read(file);
			})()`,
		);
		expect(result).toBe("plain text");
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});
});

describe("Native CLI", () => {
	// Use the CLI transport directly so the shell argument parser and plugin registration both participate.
	const direct = { recoverable: false };

	test("lists YAML and inline values and reads false as JSON", async () => {
		const { obsidian, sandbox } = getContext();
		const path = sandbox.path("Note with spaces.md");
		await writeLiveFile(obsidian, path, "---\npublished: false\n---\nstatus:: in progress\n");
		expect(await obsidian.execJson("metaedit:read", { path }, direct)).toEqual([
			{ name: "published", type: "YAML", value: false },
			{ name: "status", type: "Dataview", value: "in progress" },
		]);
		expect(await obsidian.execJson("metaedit:read", { path, name: "published" }, direct)).toBe(false);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("updates inline text and adds and updates YAML without losing the body", async () => {
		const { obsidian, sandbox } = getContext();
		const path = sandbox.path("Set.md");
		await writeLiveFile(obsidian, path, "status:: draft\nKeep this.\n");
		for (const [name, value] of [
			["status", "ready for review"],
			["owner", "Alice"],
			["owner", "Bob"],
		]) {
			expect(await obsidian.execJson("metaedit:set", { path, name, value }, direct)).toEqual({ path, name });
			expect(await obsidian.execJson("metaedit:read", { path, name }, direct)).toBe(value);
		}
		const text = await sandbox.read("Set.md");
		expect(text).toContain("owner: Bob");
		expect(text).toContain("status:: ready for review\nKeep this.");
		expect(text).not.toContain("status:: draft");
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test.each([
		{ initial: "status: draft", concurrent: ["review", "approved"], kind: "list" },
		{ initial: "other: keep", concurrent: { owner: "Alice" }, kind: "mapping" },
	])("refuses to overwrite a $kind committed after the CLI read", async ({ initial, concurrent }) => {
		const { obsidian, sandbox } = getContext();
		const path = sandbox.path("Concurrent.md");
		await writeLiveFile(obsidian, path, `---\n${initial}\n---\nBody\n`);

		// Commit the other edit after the CLI has queued its write, just before
		// Obsidian supplies the live frontmatter to the mutation callback.
		await evalJsonAsync(
			obsidian,
			`(() => {
				const controller = app.plugins.plugins.metaedit.controller;
				const process = controller.processFrontMatter.bind(controller);
				controller.processFrontMatter = async (file, edit) => {
					if (file.path !== ${JSON.stringify(path)}) return process(file, edit);
					delete controller.processFrontMatter;
					await app.fileManager.processFrontMatter(file, fm => { fm.status = ${JSON.stringify(concurrent)}; });
					await process(file, edit);
				};
			})()`,
		);
		const result = await obsidian.execText("metaedit:set", { path, name: "status", value: "published" }, direct);
		expect(result).toContain("Not a text property: status");
		expect(await obsidian.execJson("metaedit:read", { path, name: "status" }, direct)).toEqual(concurrent);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("reports missing notes and properties and refuses to flatten a list", async () => {
		const { obsidian, sandbox } = getContext();
		const path = sandbox.path("List.md");
		const original = "---\ntags: [keep]\n---\nBody\n";
		await writeLiveFile(obsidian, path, original);
		expect(await obsidian.execText("metaedit:read", { path: sandbox.path("missing.md") }, direct)).toContain(
			"Markdown note not found",
		);
		expect(await obsidian.execText("metaedit:read", { path, name: "missing" }, direct)).toContain(
			"Property not found: missing",
		);
		expect(await obsidian.execText("metaedit:set", { path, name: "tags", value: "replace" }, direct)).toContain(
			"Not a text property: tags",
		);
		expect(await sandbox.read("List.md")).toBe(original);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});
});

test("a synthetic property-menu event opens the native editor on Obsidian 1.16.0+ and is ignored before", async () => {
	const { obsidian, sandbox } = getContext();
	// MetaEdit subscribes only where Obsidian emits property-menu (requireApiVersion("1.16.0")).
	const [major, minor] = (await obsidian.app.version()).split(/[ .]/).map(Number);
	const subscribed = major > 1 || (major === 1 && minor >= 16);
	const path = sandbox.path("Property menu.md");
	await writeLiveFile(obsidian, path, "---\nstatus: draft\n---\n");
	await obsidian.open({ path });
	await obsidian.waitForActiveFile(path);

	const titles = await obsidian.dev.evalJson<string[]>(`(() => {
		const titles = [];
		const menu = {
			addItem(build) {
				const item = {
					setTitle(title) { titles.push(title); return this; },
					setIcon() { return this; },
					onClick(handler) { void handler(); return this; },
				};
				build(item);
			}
		};
		app.workspace.trigger("property-menu", menu, ["status"], "property-editor");
		return titles;
	})()`);
	if (!subscribed) {
		expect(titles).toEqual([]);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
		return;
	}
	expect(titles).toEqual(["Edit Meta"]);
	await obsidian.waitFor(() =>
		obsidian.dev.evalJson<boolean>(
			`Boolean(document.querySelector(".metaedit-native-property-prompt")?.textContent.includes("Edit status"))`,
		),
	);
	expect(await obsidian.dev.runtimeErrors()).toEqual([]);
});
