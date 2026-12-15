import { describe, expect, it, vi } from "vitest";
import type * as Obsidian from "obsidian";
import { getFrontMatterInfo, parseYaml, type FuzzyMatch, type TFile } from "obsidian";
import { createTFile, Notice } from "../../tests/obsidian-stub";
import MetaController from "../metaController";
import { DEFAULT_SETTINGS } from "../Settings/defaultSettings";
import type { Property } from "../parser";
import MetaEditSuggester from "./metaEditSuggester";

vi.mock("obsidian", async (importOriginal) => ({
	...(await importOriginal<typeof Obsidian>()),
	FuzzySuggestModal: class {
		setInstructions() {}
		close() {}
	},
}));
vi.mock("./GenericPrompt/GenericPrompt", () => ({ default: {} }));
vi.mock("./GenericSuggester/GenericSuggester", () => ({ default: {} }));
vi.mock("./AutoPropertyValueModal/AutoPropertyValueModal", () => ({ default: {} }));
vi.mock("./FluidPropertyCreatePrompt/FluidPropertyCreatePrompt", () => ({ default: {} }));
vi.mock("./NativePropertyPrompt/NativePropertyPrompt", () => ({ default: {} }));

async function setup(content: string) {
	const file = createTFile("note.md");
	const note = { content };
	const vault = {
		read: async () => note.content,
		cachedRead: async () => note.content,
		modify: vi.fn(async (_file: TFile, data: string) => {
			note.content = data;
		}),
		process: vi.fn(async (_file: TFile, edit: (data: string) => string) => {
			note.content = edit(note.content);
			return note.content;
		}),
	};
	const processFrontMatter = vi.fn(async (_file: TFile, edit: (data: Record<string, unknown>) => void) => {
		const info = getFrontMatterInfo(note.content);
		const data = parseYaml(info.frontmatter);
		edit(data);
		const lines = Object.entries(data).map(([key, value]) => `${key}: ${value}`);
		note.content = (lines.length ? `---\n${lines.join("\n")}\n---\n` : "") + note.content.slice(info.contentStart);
	});
	const app = {
		plugins: { plugins: {} },
		metadataCache: { getFileCache: () => null },
		vault,
		fileManager: { processFrontMatter },
	};
	const plugin = { settings: DEFAULT_SETTINGS };
	const controller = new MetaController(app as never, plugin as never);
	const rows = await controller.getPropertiesInFile(file);
	const picker = new MetaEditSuggester(app as never, plugin as never, rows, file, controller);
	const transform = (item: Property) =>
		picker["transformProperty"]({ item } as FuzzyMatch<Property>)({ stopPropagation() {} } as MouseEvent);
	return { controller, note, file, rows, picker, transform, vault, processFrontMatter };
}

describe("Edit Meta actions", () => {
	it.each([
		["~~~\nstatus:: fake\n~~~\nstatus:: real\n", 0, "~~~\nstatus:: fake\n~~~\n"],
		["prose [status:: real] after", 0, "prose after"],
		["[status:: x] (status:: x) [next:: y]", 1, "[status:: x] [next:: y]"],
		["status:: x\r\n> - status:: x\r\nTail\n", 1, "status:: x\r\nTail\n"],
		["~~~ad-note\nc++:: value\n~~~", 0, "~~~ad-note\n~~~"],
		["intro\r\nstatus:: real", 0, "intro"],
	] as const)("deletes only the selected readable occurrence in %j", async (before, index, after) => {
		const { controller, rows, note, file } = await setup(before);
		await controller.deleteProperty(rows[index], file);
		expect(note.content).toBe(after);
	});

	it("refuses to delete a shifted selection even if a duplicate remains", async () => {
		const { controller, rows, note, file } = await setup("status:: x\nstatus:: x");
		note.content = "status:: x";
		await controller.deleteProperty(rows[1], file);
		expect(note.content).toBe("status:: x");
	});

	it.each([0, 1])("leaves both fields byte-identical on conflict from row %i", async (index) => {
		const before = "---\nstatus: keep\n---\nstatus:: real\n";
		const { rows, note, transform, processFrontMatter } = await setup(before);
		await transform(rows[index]);
		expect(note.content).toBe(before);
		expect(processFrontMatter).not.toHaveBeenCalled();
	});

	it.each(["status:: old", "---\nstatus: old\n---\nBody"])("rejects a stale transform of %j", async (before) => {
		const { rows, note, transform } = await setup(before);
		note.content = before.replace("old", "new");
		await transform(rows[0]);
		expect(note.content).toBe(before.replace("old", "new"));
	});

	it("keeps the only inline field when processFrontMatter fails", async () => {
		const { rows, note, transform, processFrontMatter } = await setup("status:: real");
		processFrontMatter.mockRejectedValueOnce(new Error("disk full"));
		await transform(rows[0]);
		expect(note.content).toBe("status:: real");
		expect(Notice.messages[Notice.messages.length - 1]).toContain("disk full");
	});

	it("keeps YAML when writing the inline destination fails", async () => {
		const before = "---\nstatus: real\n---\nBody";
		const { rows, note, transform, vault } = await setup(before);
		vault.modify.mockRejectedValueOnce(new Error("disk full"));
		vault.process.mockRejectedValueOnce(new Error("disk full"));
		await transform(rows[0]);
		expect(note.content).toBe(before);
		expect(Notice.messages[Notice.messages.length - 1]).toContain("disk full");
	});

	it("keeps inline if the YAML destination was not persisted", async () => {
		const { rows, note, transform, processFrontMatter } = await setup("status:: real");
		processFrontMatter.mockResolvedValueOnce(undefined);
		await transform(rows[0]);
		expect(note.content).toBe("status:: real");
	});

	it("keeps YAML if the inline destination was not persisted", async () => {
		const before = "---\nstatus: real\n---\nBody";
		const { rows, note, transform, vault } = await setup(before);
		vault.process.mockImplementationOnce(async (_, edit) => edit(before));
		await transform(rows[0]);
		expect(note.content).toBe(before);
	});

	it("transforms the selected inline duplicate after a header changes its offset", async () => {
		const { rows, note, transform } = await setup("status:: x\ntext [status:: y] end");
		await transform(rows[1]);
		expect(note.content).toBe("---\nstatus: y\n---\nstatus:: x\ntext end");
	});

	it("appends inline before removing YAML and preserves fenced examples", async () => {
		const { rows, note, transform } = await setup("---\nstatus: real\n---\n~~~\nstatus:: fake\n~~~\n");
		await transform(rows[0]);
		expect(note.content).toBe("~~~\nstatus:: fake\n~~~\nstatus:: real\n");
	});

	it("retains both copies if YAML cleanup fails", async () => {
		const { rows, note, transform, processFrontMatter } = await setup("---\nstatus: real\n---\nBody");
		processFrontMatter.mockRejectedValueOnce(new Error("disk full"));
		await transform(rows[0]);
		expect(note.content).toBe("---\nstatus: real\n---\nBody\nstatus:: real");
	});

	it("retains both copies if inline cleanup fails", async () => {
		const { rows, note, transform, vault } = await setup("status:: real");
		vault.process.mockRejectedValueOnce(new Error("disk full"));
		await transform(rows[0]);
		expect(note.content).toBe("---\nstatus: real\n---\nstatus:: real");
	});

	it("does not remove a changed inline source after a YAML write", async () => {
		const { rows, note, transform, processFrontMatter } = await setup("status:: real");
		processFrontMatter.mockImplementationOnce(async () => {
			note.content = "---\nstatus: real\n---\nstatus:: edited";
		});
		await transform(rows[0]);
		expect(note.content).toBe("---\nstatus: real\n---\nstatus:: edited");
		expect(Notice.messages[Notice.messages.length - 1]).toContain("note changed");
	});

	it("does not create a second header on legacy dot-closed frontmatter", async () => {
		const before = "---\ntitle: keep\n...\nstatus:: real";
		const { rows, note, transform } = await setup(before);
		await transform(rows[0]);
		expect(note.content).toBe(before);
	});

	it("refuses YAML values that would parse as a different inline field", async () => {
		const before = "---\nstatus: see [other:: x]\n---\nBody";
		const { rows, note, transform } = await setup(before);
		await transform(rows[0]);
		expect(note.content).toBe(before);
	});

	it.each(["New YAML property", "New Dataview field"])("edits real properties whose value is %s", async (value) => {
		const { controller, rows, file, picker } = await setup(`---\none: ${value}\n---\ntwo:: ${value}`);
		const edit = vi.spyOn(controller, "editMetaElement").mockResolvedValue(undefined);
		vi.spyOn(controller, "createNewYamlPropertyFluid").mockResolvedValue(undefined);
		vi.spyOn(controller, "createNewProperty").mockResolvedValue(null);
		for (const row of rows) await picker.onChooseItem(row, {} as MouseEvent);
		expect(edit.mock.calls).toEqual([
			[rows[0], rows, file],
			[rows[1], rows, file],
		]);
	});
});
