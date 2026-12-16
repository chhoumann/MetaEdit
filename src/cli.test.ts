import type { CliFlags, CliHandler } from "obsidian";
import { describe, expect, it, vi } from "vitest";
import { createExternalFile, createTFile } from "../tests/obsidian-stub";
import { registerCliCommands } from "./cli";
import { MetaEditApi } from "./MetaEditApi";
import { MetaType } from "./Types/metaType";

const path = "Notes/Test.md";

function setup() {
	const file = createTFile(path);
	const handlers = new Map<string, CliHandler>();
	const getFileByPath = vi.fn((target: string) => (target === path ? file : null));
	const props = [
		{ key: "published", type: MetaType.YAML, content: false },
		{ key: "count", type: MetaType.YAML, content: 0 },
		{ key: "empty", type: MetaType.YAML, content: null },
		{ key: "status", type: MetaType.Dataview, content: "draft" },
		{ key: "tags", type: MetaType.YAML, content: ["keep"] },
	];
	const controller = { getPropertiesInFile: vi.fn(async () => props), updatePropertyInFile: vi.fn() };
	const plugin = {
		app: { vault: { getFileByPath } },
		controller,
		registerCliHandler(id: string, _description: string, _flags: CliFlags, handler: CliHandler) {
			handlers.set(id, handler);
		},
	};
	registerCliCommands({ ...plugin, api: new MetaEditApi(plugin as never).make() } as never);
	return {
		read: handlers.get("metaedit:read")!,
		set: handlers.get("metaedit:set")!,
		controller,
		getFileByPath,
		file,
		props,
	};
}

describe("native MetaEdit CLI", () => {
	it("allows loading without a CLI host", () => {
		expect(() => registerCliCommands({} as never)).not.toThrow();
	});

	it("returns typed JSON and distinguishes absent properties from false, zero and null", async () => {
		const { read } = setup();
		expect(JSON.parse(await read({ path }))).toContainEqual({ name: "status", type: "Dataview", value: "draft" });
		expect(await read({ path, name: "published" })).toBe("false");
		expect(await read({ path, name: "count" })).toBe("0");
		expect(await read({ path, name: "empty" })).toBe("null");
		await expect(read({ path, name: "absent" })).rejects.toThrow("Property not found: absent");
	});

	it("routes updates to the existing inline field and new names to YAML", async () => {
		const { set, controller, file, props } = setup();
		await set({ path, name: "status", value: "ready" });
		expect(controller.updatePropertyInFile).toHaveBeenCalledWith(props[3], "ready", file, expect.any(Function));
		await set({ path, name: "owner", value: "A B" });
		expect(controller.updatePropertyInFile).toHaveBeenCalledWith(
			{ key: "owner", type: MetaType.YAML },
			"A B",
			file,
			expect.any(Function),
		);
	});

	it("rejects unsafe keys, missing arguments, multiline inline text and typed replacements before writing", async () => {
		const { set, controller } = setup();
		await expect(set({ path, name: "status" })).rejects.toThrow("Missing property value");
		await expect(set({ path, name: "status", value: "a\nb" })).rejects.toThrow("single line");
		for (const name of ["", " ", "__proto__", "constructor"]) {
			await expect(set({ path, name, value: "x" })).rejects.toThrow("Invalid property name");
		}
		for (const name of ["tags", "published", "count"]) {
			await expect(set({ path, name, value: "x" })).rejects.toThrow("Not a text property");
		}
		expect(controller.updatePropertyInFile).not.toHaveBeenCalled();
	});

	it("refuses missing, external and non-Markdown notes before reading or writing", async () => {
		const { read, set, getFileByPath, controller } = setup();
		await expect(read({})).rejects.toThrow("Missing note path");
		await expect(read({ path: "missing.md" })).rejects.toThrow("note not found");
		for (const file of [createExternalFile("outside.md"), createTFile("photo.jpg")]) {
			getFileByPath.mockReturnValue(file);
			await expect(set({ path: file.path, name: "status", value: "draft" })).rejects.toThrow("note not found");
		}
		expect(controller.getPropertiesInFile).not.toHaveBeenCalled();
		expect(controller.updatePropertyInFile).not.toHaveBeenCalled();
	});
});
