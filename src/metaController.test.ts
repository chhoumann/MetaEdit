import { beforeEach, describe, expect, it, vi } from "vitest";
import { stringifyYaml, type TFile } from "obsidian";
import { App, createExternalFile, createTFile } from "../tests/obsidian-stub";

// The controller transitively imports Svelte-backed modals, which the node test
// environment cannot transform. The append writer never touches them, so replace the
// modal modules with light stubs to keep this suite jsdom-free.
vi.mock("./Modals/GenericPrompt/GenericPrompt", () => ({ default: { Prompt: vi.fn() } }));
vi.mock("./Modals/GenericSuggester/GenericSuggester", () => ({ default: { Suggest: vi.fn() } }));
vi.mock("./Modals/AutoPropertyValueModal/AutoPropertyValueModal", () => ({ default: { Show: vi.fn() } }));
vi.mock("./Modals/NativePropertyPrompt/NativePropertyPrompt", () => ({ default: { Prompt: vi.fn() } }));
vi.mock("./Modals/FluidPropertyCreatePrompt/FluidPropertyCreatePrompt", () => ({ default: { Open: vi.fn() } }));

import MetaController from "./metaController";
import AutoPropertyValueModal from "./Modals/AutoPropertyValueModal/AutoPropertyValueModal";
import NativePropertyPrompt from "./Modals/NativePropertyPrompt/NativePropertyPrompt";
import GenericPrompt from "./Modals/GenericPrompt/GenericPrompt";
import { SettingsWriter } from "./settingsWrites";
import type { AutoProperty } from "./Types/autoProperty";
import { EditMode } from "./Types/editMode";
import { MetaType } from "./Types/metaType";
import type { Property } from "./parser";
import { readFrontmatter } from "./frontmatter";
import { applyEdits } from "./fileEdits";
import type { ProgressProperty } from "./Types/progressProperty";
import { ProgressPropertyOptions } from "./Types/progressPropertyOptions";

const setup = (initial: string) => {
	const store = { content: initial };
	const app = {
		plugins: { plugins: {} },
		vault: {
			read: vi.fn(async () => store.content),
			process: vi.fn(async (_file: unknown, edit: (content: string) => string) => {
				store.content = edit(store.content);
				return store.content;
			}),
			modify: vi.fn(async (_file: unknown, data: string) => {
				store.content = data;
			}),
		},
	};
	const controller = new MetaController(app as never, {} as never);
	return { controller, file: createTFile("note.md"), store, app };
};

const callUpdateMultiple = (controller: MetaController, props: Property[], file: TFile) =>
	(controller as unknown as { updateMultipleInFile(p: Property[], f: TFile): Promise<void> }).updateMultipleInFile(
		props,
		file,
	);

describe("concurrent vault edits", () => {
	it("refuses external Markdown at the queued write boundary", async () => {
		const { controller, app } = setup("body");
		await expect(
			controller.appendDataviewField("status", "draft", createExternalFile("outside.md")),
		).rejects.toThrow(/vault Markdown/);
		expect(app.vault.process).not.toHaveBeenCalled();
	});

	it.each(["append", "inline", "tag", "batch inline", "batch tag"])(
		"preserves external text during %s writes",
		async (mode) => {
			const initial = "#todo\nstatus:: open\n";
			const { app, controller, file, store } = setup(initial);
			// The vault has a newer revision by the time the write lock is acquired.
			app.vault.read.mockResolvedValueOnce(initial);
			store.content += "external text\n";
			const tag = { key: "#todo", type: MetaType.Tag, content: "#done", position: { start: 0, end: 5 } };
			const inline = { key: "status", type: MetaType.Dataview, content: "closed" };

			if (mode === "append") await controller.appendDataviewField("status", "closed", file);
			else if (mode === "inline") await controller.updatePropertyInFile(inline, inline.content, file);
			else if (mode === "tag") await controller.updatePropertyInFile(tag, tag.content, file);
			else await callUpdateMultiple(controller, [mode === "batch inline" ? inline : tag], file);

			expect(store.content, "external text must survive a concurrent edit").toContain("external text\n");
			expect(store.content).toContain(mode.endsWith("tag") ? "#done" : "status:: closed");
		},
	);
});

describe("MetaController.appendDataviewField", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("appends a new instance after the last one, leaving existing fields untouched (#91)", async () => {
		const { controller, file, store } = setup(
			["---", "title: Movies", "---", "", "watch:: [[A]]", "watch:: [[B]]", "watch:: [[C]]", ""].join("\n"),
		);

		await controller.appendDataviewField("watch", "[[D]]", file);

		expect(store.content).toBe(
			[
				"---",
				"title: Movies",
				"---",
				"",
				"watch:: [[A]]",
				"watch:: [[B]]",
				"watch:: [[C]]",
				"watch:: [[D]]",
				"",
			].join("\n"),
		);
	});

	it("inserts at line index 0 instead of silently no-opping (the index-0 bug)", async () => {
		const { controller, file, store } = setup("");

		await controller.appendDataviewField("watch", "[[A]]", file);

		expect(store.content).toBe("watch:: [[A]]\n");
	});

	it("never inserts inside frontmatter", async () => {
		const { controller, file, store } = setup(["---", 'summary: "[watch:: yaml]"', "---", "Body"].join("\n"));

		await controller.appendDataviewField("watch", "new", file);

		expect(store.content).toBe(["---", 'summary: "[watch:: yaml]"', "---", "Body", "watch:: new"].join("\n"));
	});

	it("respects location: end", async () => {
		const { controller, file, store } = setup(["watch:: a", "body"].join("\n"));

		await controller.appendDataviewField("watch", "z", file, { location: "end" });

		expect(store.content).toBe(["watch:: a", "body", "watch:: z"].join("\n"));
	});

	it("stringifies array values", async () => {
		const { controller, file, store } = setup("body");

		await controller.appendDataviewField("genres", ["action", "drama"], file);

		expect(store.content).toBe(["body", "genres:: action, drama"].join("\n"));
	});

	it("preserves CRLF line endings", async () => {
		const { controller, file, store } = setup("Intro\r\nwatch:: old\r\nTail\r\n");

		await controller.appendDataviewField("watch", "new", file);

		expect(store.content).toBe("Intro\r\nwatch:: old\r\nwatch:: new\r\nTail\r\n");
	});

	it("serializes concurrent appends so neither write is lost", async () => {
		const { controller, file, store } = setup("body");

		await Promise.all([
			controller.appendDataviewField("watch", "1", file),
			controller.appendDataviewField("watch", "2", file),
		]);

		expect(store.content).toBe(["body", "watch:: 1", "watch:: 2"].join("\n"));
	});
});

describe("MetaController inline Dataview writes", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("updatePropertyInFile rewrites real inline fields but leaves frontmatter and fenced examples untouched", async () => {
		const { controller, file, store } = setup(
			[
				"---",
				'summary: "[status:: yaml example]"',
				"---",
				"",
				"status:: Backlog",
				"",
				"```dataview",
				"status:: fenced example",
				"```",
				"",
				"tail",
			].join("\n"),
		);

		await controller.updatePropertyInFile(
			{ key: "status", content: "Backlog", type: MetaType.Dataview },
			"Done",
			file,
		);

		expect(store.content).toBe(
			[
				"---",
				'summary: "[status:: yaml example]"',
				"---",
				"",
				"status:: Done",
				"",
				"```dataview",
				"status:: fenced example",
				"```",
				"",
				"tail",
			].join("\n"),
		);
	});

	it("updatePropertyInFile rewrites inline fields inside Admonition fences (#188)", async () => {
		const { controller, file, store } = setup(
			[
				"````ad-note",
				"title: Metadata",
				"status:: Backlog",
				"```js",
				"status:: fenced example",
				"```",
				"````",
			].join("\n"),
		);

		await controller.updatePropertyInFile(
			{ key: "status", content: "Backlog", type: MetaType.Dataview },
			"Done",
			file,
		);

		expect(store.content).toBe(
			["````ad-note", "title: Metadata", "status:: Done", "```js", "status:: fenced example", "```", "````"].join(
				"\n",
			),
		);
	});

	it("updateMultipleInFile rewrites multiple real inline fields but leaves fenced examples untouched", async () => {
		const { controller, file, store } = setup(
			[
				"status:: Backlog",
				"priority:: Low",
				"",
				"```",
				"status:: fenced status",
				"priority:: fenced priority",
				"```",
			].join("\n"),
		);

		await callUpdateMultiple(
			controller,
			[
				{ key: "status", content: "Done", type: MetaType.Dataview },
				{ key: "priority", content: "High", type: MetaType.Dataview },
			],
			file,
		);

		expect(store.content).toBe(
			[
				"status:: Done",
				"priority:: High",
				"",
				"```",
				"status:: fenced status",
				"priority:: fenced priority",
				"```",
			].join("\n"),
		);
	});

	it("preserves mixed line endings while updating inline fields outside fences", async () => {
		const { controller, file, store } = setup(
			"status:: Backlog\r\nbody\n```dataview\r\nstatus:: fenced example\r\n```\n",
		);

		await controller.updatePropertyInFile(
			{ key: "status", content: "Backlog", type: MetaType.Dataview },
			"Done",
			file,
		);

		expect(store.content).toBe("status:: Done\r\nbody\n```dataview\r\nstatus:: fenced example\r\n```\n");
	});
});

// Persisting a chosen Auto Property value back into the settings is a read-modify-write
// on the shared `AutoProperties.properties`. These cover the serialization fix (deepsec
// slug other-race-condition): the controller routes that write through the plugin's one
// settings write queue, re-reads the live list inside the critical section, and rolls
// back in memory if the disk write fails.
describe("MetaController.persistAutoPropertyChoices", () => {
	const setupAutoProps = (options: { failFlush?: boolean; initialChoices?: string[] } = {}) => {
		const settings = {
			AutoProperties: {
				enabled: true,
				properties: [{ name: "status", choices: [...(options.initialChoices ?? ["todo"])] } as AutoProperty],
			},
			EditMode: { mode: "AllSingle", properties: [] as string[] },
		};
		// The modeled disk snapshots `settings` synchronously at write time, exactly like
		// Obsidian's saveData, so a lost update would be visible here and not just in memory.
		let disk = structuredClone(settings);
		let flushes = 0;
		const writer = new SettingsWriter(async () => {
			flushes++;
			if (options.failFlush) throw new Error("disk full");
			disk = structuredClone(settings);
		});
		const plugin = {
			settings,
			saveSettings: () => writer.save(),
			updateSettings: (mutate: () => (() => void) | false | void) => writer.update(mutate),
		};
		const app = { plugins: { plugins: {} }, vault: {} };
		const controller = new MetaController(app as never, plugin as never);
		const persist = (autoProp: AutoProperty, values: string[]) =>
			(
				controller as unknown as { persistAutoPropertyChoices(a: AutoProperty, v: string[]): Promise<void> }
			).persistAutoPropertyChoices(autoProp, values);
		return {
			controller,
			plugin,
			settings,
			persist,
			liveChoices: () => settings.AutoProperties.properties[0].choices,
			diskChoices: () => disk.AutoProperties.properties[0].choices,
			flushes: () => flushes,
		};
	};

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("persists a newly chosen value through the modal's save callback", async () => {
		const ctx = setupAutoProps();
		(AutoPropertyValueModal.Show as ReturnType<typeof vi.fn>).mockImplementation(
			async (_app: unknown, autoProp: AutoProperty, opts: { onSaveChoices: (v: string[]) => Promise<void> }) => {
				await opts.onSaveChoices(["doing"]);
				return "doing";
			},
		);

		await ctx.controller.handleAutoProperties("status");

		expect(ctx.liveChoices()).toEqual(["todo", "doing"]);
		expect(ctx.diskChoices()).toEqual(["todo", "doing"]);
	});

	it("does not lose a choice when two adds to the same property interleave", async () => {
		const ctx = setupAutoProps();
		const autoProp = ctx.settings.AutoProperties.properties[0];

		await Promise.all([ctx.persist(autoProp, ["doing"]), ctx.persist(autoProp, ["done"])]);

		expect(ctx.liveChoices()).toEqual(["todo", "doing", "done"]);
		expect(ctx.diskChoices()).toEqual(["todo", "doing", "done"]);
	});

	it("re-resolves the live entry by name when a concurrent write replaced the list", async () => {
		const ctx = setupAutoProps();
		const staleAutoProp = ctx.settings.AutoProperties.properties[0]; // captured before the replace

		// A concurrent setAutoProperties-style replace and a choice-add are enqueued
		// together; the persist must append to the REPLACED entry, not the stale one.
		await Promise.all([
			ctx.plugin.updateSettings(() => {
				ctx.settings.AutoProperties.properties = [{ name: "status", choices: ["backlog"] } as AutoProperty];
				return () => undefined;
			}),
			ctx.persist(staleAutoProp, ["doing"]),
		]);

		expect(ctx.liveChoices()).toEqual(["backlog", "doing"]);
		expect(ctx.diskChoices()).toEqual(["backlog", "doing"]);
	});

	it("skips the disk write when every chosen value already exists", async () => {
		const ctx = setupAutoProps({ initialChoices: ["todo", "doing"] });
		const autoProp = ctx.settings.AutoProperties.properties[0];

		await ctx.persist(autoProp, ["todo", "doing"]);

		expect(ctx.flushes()).toBe(0);
		expect(ctx.liveChoices()).toEqual(["todo", "doing"]);
	});

	it("rolls back in memory and surfaces a notice when the save fails", async () => {
		const ctx = setupAutoProps({ failFlush: true });
		const autoProp = ctx.settings.AutoProperties.properties[0];

		// persist swallows the failure (the note value is still valid) after rolling back.
		await expect(ctx.persist(autoProp, ["doing"])).resolves.toBeUndefined();

		expect(ctx.liveChoices()).toEqual(["todo"]);
		expect(ctx.diskChoices()).toEqual(["todo"]);
	});
});

async function setupFrontmatter(
	initial: Record<string, unknown> = {},
	{ mode = EditMode.AllSingle, withoutTypeManager = false, body = "body\n" } = {},
) {
	const app = new App();
	// Obsidian's processFrontMatter is vault.process around the same transform.
	app.fileManager.processFrontMatter = (file, update) =>
		app.vault.process(file, (content) => applyEdits(content, { frontmatter: update })).then(() => undefined);
	const header = Object.keys(initial).length > 0 ? `---\n${stringifyYaml(initial)}---\n` : "";
	const file = (await app.vault.create("note.md", header + body)) as unknown as TFile;
	const vaultProcess = vi.spyOn(app.vault, "process");
	const setType = vi.fn();
	if (!withoutTypeManager) Object.assign(app, { metadataTypeManager: { setType } });
	const plugin = {
		settings: {
			EditMode: { mode, properties: [] },
			AutoProperties: { enabled: false, properties: [] },
			ProgressProperties: { enabled: false, properties: [] as ProgressProperty[] },
		},
	};
	return {
		plugin,
		controller: new MetaController(app as never, plugin as never),
		file,
		app,
		get fm() {
			return app.vault.read(file).then((content) => readFrontmatter(content) ?? {});
		},
		read: () => app.vault.read(file),
		vaultProcess,
		setType,
	};
}

describe("MetaController native YAML property editing", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		(NativePropertyPrompt.Prompt as ReturnType<typeof vi.fn>).mockReset();
	});

	it.each([
		["empty string", ""],
		["zero", 0],
		["false", false],
		["null", null],
	])("writes a submitted %s value instead of using truthiness", async (_label, submitted) => {
		const ctx = await setupFrontmatter({ status: "old" });
		(NativePropertyPrompt.Prompt as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			kind: "submit",
			changed: true,
			typeChanged: false,
			type: "text",
			value: submitted,
			valueSource: "native",
		});

		await ctx.controller.editMetaElement({ key: "status", content: "old", type: MetaType.YAML }, [], ctx.file);

		expect((await ctx.fm).status).toBe(submitted);
	});

	it("does not write when the native modal reports no value change", async () => {
		const ctx = await setupFrontmatter({ status: "old" });
		(NativePropertyPrompt.Prompt as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			kind: "submit",
			changed: false,
			typeChanged: false,
			type: "text",
			value: "old",
			valueSource: "native",
		});

		await ctx.controller.editMetaElement({ key: "status", content: "old", type: MetaType.YAML }, [], ctx.file);

		expect(ctx.vaultProcess).not.toHaveBeenCalled();
		expect((await ctx.fm).status).toBe("old");
	});

	it("refuses a stale top-level YAML write inside the processFrontMatter callback", async () => {
		const ctx = await setupFrontmatter({ status: "changed elsewhere" });
		(NativePropertyPrompt.Prompt as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			kind: "submit",
			changed: true,
			typeChanged: false,
			type: "text",
			value: "new",
			valueSource: "native",
		});

		await ctx.controller.editMetaElement({ key: "status", content: "old", type: MetaType.YAML }, [], ctx.file);

		expect((await ctx.fm).status).toBe("changed elsewhere");
		expect(GenericPrompt.Prompt).not.toHaveBeenCalled();
	});

	it("keeps inline Dataview fields on the legacy editor path", async () => {
		const ctx = await setupFrontmatter({ status: "old" });

		await ctx.controller.editMetaElement({ key: "status", content: "old", type: MetaType.Dataview }, [], ctx.file);

		expect(NativePropertyPrompt.Prompt).not.toHaveBeenCalled();
	});

	it("writes the reshaped value AND assigns the vault-wide type on a type-changing submit", async () => {
		const ctx = await setupFrontmatter({ status: "old" });
		(NativePropertyPrompt.Prompt as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			kind: "submit",
			changed: true,
			typeChanged: true,
			type: "multitext",
			value: ["old"],
			valueSource: "native",
		});

		await ctx.controller.editMetaElement({ key: "status", content: "old", type: MetaType.YAML }, [], ctx.file);

		expect((await ctx.fm).status).toEqual(["old"]);
		expect(ctx.setType).toHaveBeenCalledWith("status", "multitext");
	});

	it("still assigns the type when only the type changed and the value shape did not", async () => {
		// e.g. text "2026-01-01" switched to Date: same scalar, new widget.
		const ctx = await setupFrontmatter({ due: "2026-01-01" });
		(NativePropertyPrompt.Prompt as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			kind: "submit",
			changed: false,
			typeChanged: true,
			type: "date",
			value: "2026-01-01",
			valueSource: "native",
		});

		await ctx.controller.editMetaElement({ key: "due", content: "2026-01-01", type: MetaType.YAML }, [], ctx.file);

		expect(ctx.vaultProcess).not.toHaveBeenCalled();
		expect(ctx.setType).toHaveBeenCalledWith("due", "date");
	});

	it("does NOT assign the type when the value write is refused as stale", async () => {
		const ctx = await setupFrontmatter({ status: "changed elsewhere" });
		(NativePropertyPrompt.Prompt as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			kind: "submit",
			changed: true,
			typeChanged: true,
			type: "multitext",
			value: ["old"],
			valueSource: "native",
		});

		await ctx.controller.editMetaElement({ key: "status", content: "old", type: MetaType.YAML }, [], ctx.file);

		expect((await ctx.fm).status).toBe("changed elsewhere");
		expect(ctx.setType).not.toHaveBeenCalled();
	});

	it("survives an Obsidian build without metadataTypeManager (value still written)", async () => {
		const ctx = await setupFrontmatter({ status: "old" }, { withoutTypeManager: true });
		(NativePropertyPrompt.Prompt as ReturnType<typeof vi.fn>).mockResolvedValueOnce({
			kind: "submit",
			changed: true,
			typeChanged: true,
			type: "multitext",
			value: ["old"],
			valueSource: "native",
		});

		await expect(
			ctx.controller.editMetaElement({ key: "status", content: "old", type: MetaType.YAML }, [], ctx.file),
		).resolves.toBeUndefined();

		expect((await ctx.fm).status).toEqual(["old"]);
	});
});

// Reserved object-machinery keys (__proto__/constructor/prototype) must be
// refused at EVERY controller frontmatter sink, mirroring the bulk path
// (deepsec slug other-prototype-pollution). A reserved key is dropped silently
// (or pollutes the prototype) by a dynamic `frontmatter[key] = value`, so the
// guard must fail closed - throw, never report a phantom success.
describe("MetaController reserved-key guard", () => {
	const RESERVED = ["__proto__", "constructor", "prototype"] as const;

	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("addYamlProp refuses reserved keys without changing the note, and writes ordinary keys", async () => {
		const ctx = await setupFrontmatter();
		const before = await ctx.app.vault.read(ctx.file);

		for (const key of RESERVED) {
			await expect(ctx.controller.addYamlProp(key, "x", ctx.file)).rejects.toThrow(/reserved property name/);
		}
		expect(await ctx.app.vault.read(ctx.file)).toBe(before);
		expect(await ctx.fm).toEqual({});

		await ctx.controller.addYamlProp("status", "draft", ctx.file);
		expect(await ctx.fm).toEqual({ status: "draft" });
	});

	it("updatePropertyInFile refuses a reserved YAML key without changing the note, and updates ordinary keys", async () => {
		const ctx = await setupFrontmatter({ status: "draft" });
		const before = await ctx.app.vault.read(ctx.file);

		for (const key of RESERVED) {
			await expect(
				ctx.controller.updatePropertyInFile({ key, type: MetaType.YAML }, "x", ctx.file),
			).rejects.toThrow(/reserved property name/);
		}
		expect(await ctx.app.vault.read(ctx.file)).toBe(before);
		expect(await ctx.fm).toEqual({ status: "draft" });

		await ctx.controller.updatePropertyInFile({ key: "status", type: MetaType.YAML }, "done", ctx.file);
		expect(await ctx.fm).toEqual({ status: "done" });
	});

	it("updateMultipleInFile refuses a batch with any reserved YAML key, atomically", async () => {
		const ctx = await setupFrontmatter({ status: "draft" });
		const before = await ctx.app.vault.read(ctx.file);
		const batch: Property[] = [
			{ key: "status", type: MetaType.YAML, content: "done" },
			{ key: "__proto__", type: MetaType.YAML, content: "x" },
		];

		await expect(callUpdateMultiple(ctx.controller, batch, ctx.file)).rejects.toThrow(/reserved property name/);
		expect(await ctx.app.vault.read(ctx.file)).toBe(before);
		expect(await ctx.fm).toEqual({ status: "draft" });
	});

	it("updateMultipleInFile leaves body (tag) edits unwritten when a reserved YAML key is in the batch", async () => {
		const ctx = await setupFrontmatter({ status: "draft" }, { body: "#todo\n" });
		const before = await ctx.read();
		const start = before.indexOf("#todo");
		// The tag splice and the frontmatter change share one write, so the
		// refused key abandons the body edit too.
		const batch: Property[] = [
			{ key: "#todo", type: MetaType.Tag, content: "#done", position: { start, end: start + 5 } as never },
			{ key: "constructor", type: MetaType.YAML, content: "x" },
		];

		await expect(callUpdateMultiple(ctx.controller, batch, ctx.file)).rejects.toThrow(/reserved property name/);
		expect(await ctx.app.vault.read(ctx.file)).toBe(before);
		expect(await ctx.fm).toEqual({ status: "draft" });
	});

	it("updateMultipleInFile refuses a reserved NESTED path segment along with the tag splice (atomic)", async () => {
		const ctx = await setupFrontmatter({ safe: { ok: 1 } }, { body: "#todo\n" });
		const before = await ctx.read();
		const start = before.indexOf("#todo");
		// A nested property carries its key in `path`; `prop.key` is the dotted
		// label, which is NOT a reserved literal. setYamlPath refuses the segment
		// inside the same write as the tag splice.
		const batch: Property[] = [
			{ key: "#todo", type: MetaType.Tag, content: "#done", position: { start, end: start + 5 } as never },
			{ key: "safe.__proto__", type: MetaType.YAML, content: "x", path: ["safe", "__proto__"] },
		];

		await expect(callUpdateMultiple(ctx.controller, batch, ctx.file)).rejects.toThrow(/reserved property name/);
		expect(await ctx.app.vault.read(ctx.file)).toBe(before);
		expect(await ctx.fm).toEqual({ safe: { ok: 1 } });
	});

	it("updateMultipleInFile writes ordinary YAML keys", async () => {
		const ctx = await setupFrontmatter({ status: "draft" });

		await callUpdateMultiple(ctx.controller, [{ key: "status", type: MetaType.YAML, content: "done" }], ctx.file);

		expect(await ctx.fm).toEqual({ status: "done" });
	});

	it("updateYamlPath/addOrUpdateYamlPath refuse a reserved path segment (the throw inside the write leaves the note unchanged)", async () => {
		const ctx = await setupFrontmatter({ safe: { ok: 1 } });
		const before = await ctx.app.vault.read(ctx.file);

		await expect(ctx.controller.updateYamlPath(["safe", "__proto__"], "x", ctx.file)).rejects.toThrow(
			/reserved property name/,
		);
		await expect(ctx.controller.addOrUpdateYamlPath(["__proto__", "x"], "y", ctx.file)).rejects.toThrow(
			/reserved property name/,
		);

		expect(await ctx.read()).toBe(before);

		await ctx.controller.updateYamlPath(["safe", "ok"], 2, ctx.file);
		expect(await ctx.fm).toEqual({ safe: { ok: 2 } });
	});
});

describe("MetaController.createNativeYamlProperty (fluid creation write path)", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("refuses reserved keys without changing the note", async () => {
		const ctx = await setupFrontmatter();
		const before = await ctx.app.vault.read(ctx.file);
		for (const key of ["__proto__", "constructor", "prototype"]) {
			await expect(ctx.controller.createNativeYamlProperty(key, "x", ctx.file)).rejects.toThrow(
				/reserved property name/,
			);
		}
		expect(await ctx.app.vault.read(ctx.file)).toBe(before);
	});

	it("writes the typed native value directly with NO EditMode multi-wrap, even under AllMulti (chosen type wins)", async () => {
		const ctx = await setupFrontmatter({}, { mode: EditMode.AllMulti });

		await ctx.controller.createNativeYamlProperty("estimate", 5, ctx.file);
		await ctx.controller.createNativeYamlProperty("status", "in-progress", ctx.file);
		await ctx.controller.createNativeYamlProperty("done", false, ctx.file);
		await ctx.controller.createNativeYamlProperty("blank", null, ctx.file);

		// Falsy typed values commit (never truthiness-filtered), and none are wrapped into a list.
		expect(await ctx.fm).toEqual({ estimate: 5, status: "in-progress", done: false, blank: null });
	});

	it("writes a list value as-is and does NOT canonicalize tags, so create round-trips like native edit", async () => {
		const ctx = await setupFrontmatter();

		await ctx.controller.createNativeYamlProperty("related", ["alpha", "beta"], ctx.file);
		await ctx.controller.createNativeYamlProperty("tags", ["#area/next", "area/test"], ctx.file);

		expect(await ctx.fm).toEqual({ related: ["alpha", "beta"], tags: ["#area/next", "area/test"] });
	});

	it("create-guard: refuses to clobber a key that already exists (no overwrite)", async () => {
		const ctx = await setupFrontmatter({ status: "existing" });

		await ctx.controller.createNativeYamlProperty("status", "new", ctx.file);

		expect(ctx.vaultProcess).toHaveBeenCalledTimes(1);
		expect(await ctx.fm).toEqual({ status: "existing" });
	});
});

describe("MetaController single-write edits", () => {
	it("applies YAML, tag and inline edits of one batch in a single vault.process call", async () => {
		const ctx = await setupFrontmatter({ status: "draft" }, { body: "#todo\nphase:: one\n" });
		const start = (await ctx.read()).indexOf("#todo");

		await callUpdateMultiple(
			ctx.controller,
			[
				{ key: "status", type: MetaType.YAML, content: "done" },
				{ key: "#todo", type: MetaType.Tag, content: "#done", position: { start, end: start + 5 } as never },
				{ key: "phase", type: MetaType.Dataview, content: "two" },
			],
			ctx.file,
		);

		expect(ctx.vaultProcess).toHaveBeenCalledTimes(1);
		expect(await ctx.read()).toBe("---\nstatus: done\n---\n#done\nphase:: two\n");
	});

	it("moves an inline field to YAML in one write, using the note as it is when the write runs", async () => {
		const ctx = await setupFrontmatter({}, { body: "status:: real\nbody\n" });
		const [property] = await ctx.controller.getPropertiesInFile(ctx.file);
		// Another edit lands after the property was read but before MetaEdit writes.
		await ctx.app.vault.process(ctx.file, (content) => `${content}external\n`);
		ctx.vaultProcess.mockClear();

		await ctx.controller.transformProperty(property, ctx.file);

		expect(ctx.vaultProcess).toHaveBeenCalledTimes(1);
		expect(await ctx.read()).toBe("---\nstatus: real\n---\nbody\nexternal\n");
	});

	it("moves a YAML property inline in one write", async () => {
		const ctx = await setupFrontmatter({ status: "real", keep: 1 });
		const property = (await ctx.controller.getPropertiesInFile(ctx.file)).find((p) => p.key === "status")!;

		await ctx.controller.transformProperty(property, ctx.file);

		expect(ctx.vaultProcess).toHaveBeenCalledTimes(1);
		expect(await ctx.read()).toBe("---\nkeep: 1\n---\nbody\nstatus:: real\n");
	});

	it("leaves the note untouched when the move is refused", async () => {
		const ctx = await setupFrontmatter({ status: "keep" }, { body: "status:: real\n" });
		const before = await ctx.read();
		const inline = (await ctx.controller.getPropertiesInFile(ctx.file)).find((p) => p.type === MetaType.Dataview)!;

		await expect(ctx.controller.transformProperty(inline, ctx.file)).rejects.toThrow(/already exists/);

		expect(await ctx.read()).toBe(before);
	});

	it("keeps a separate write queue per controller, so a stuck write cannot block a reloaded plugin", async () => {
		const ctx = await setupFrontmatter({ status: "draft" });
		ctx.vaultProcess.mockImplementationOnce(() => new Promise(() => {}));
		void ctx.controller.addYamlProp("stuck", "x", ctx.file);
		await Promise.resolve();

		const reloaded = new MetaController(ctx.app as never, ctx.plugin as never);
		const write = reloaded.addYamlProp("owner", "me", ctx.file).then(() => "written");
		const timeout = new Promise((resolve) => setTimeout(() => resolve("blocked"), 50));

		expect(await Promise.race([write, timeout])).toBe("written");
		expect(await ctx.fm).toEqual({ status: "draft", owner: "me" });
	});
});

describe("MetaController.handleProgressProps", () => {
	const tasks = (...markers: string[]) => ({ listItems: markers.map((task) => ({ task })) });

	async function setupProgress(initial: Record<string, unknown>, body = "body\n") {
		const ctx = await setupFrontmatter(initial, { body });
		ctx.plugin.settings.ProgressProperties = {
			enabled: true,
			properties: [
				{ name: "done", type: ProgressPropertyOptions.TaskComplete },
				{ name: "todo", type: ProgressPropertyOptions.TaskIncomplete },
				{ name: "total", type: ProgressPropertyOptions.TaskTotal },
			],
		};
		const run = async (...markers: string[]) => {
			ctx.app.metadataCache.getFileCache = () => tasks(...markers) as never;
			await ctx.controller.handleProgressProps(await ctx.controller.getPropertiesInFile(ctx.file), ctx.file);
		};
		return Object.assign(ctx, { run });
	}

	it("writes YAML progress counts as numbers", async () => {
		const ctx = await setupProgress({ done: 0, todo: "0", total: 0 });

		await ctx.run("x", " ", "X");

		expect(await ctx.fm).toEqual({ done: 2, todo: 1, total: 3 });
		expect(await ctx.read()).toBe("---\ndone: 2\ntodo: 1\ntotal: 3\n---\nbody\n");
	});

	it("does not write when every count already matches", async () => {
		const ctx = await setupProgress({ done: 2, todo: 1, total: 3 });

		await ctx.run("x", " ", "X");

		expect(ctx.vaultProcess).not.toHaveBeenCalled();
	});

	it("writes only the counts that changed, in one write, including inline fields", async () => {
		const ctx = await setupProgress({ done: 1, total: 2 }, "todo:: 1\n");

		await ctx.run("x", "x");

		expect(ctx.vaultProcess).toHaveBeenCalledTimes(1);
		expect(await ctx.read()).toBe("---\ndone: 2\ntotal: 2\n---\ntodo:: 0\n");
	});
});
