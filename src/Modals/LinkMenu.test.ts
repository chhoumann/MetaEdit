import { EventEmitter } from "node:events";
import { describe, expect, it, vi } from "vitest";
import { createExternalFile, createTFile, Menu } from "../../tests/obsidian-stub";
import { MetaType } from "../Types/metaType";
import { LinkMenu } from "./LinkMenu";

function setup() {
	const file = createTFile("note.md");
	const getActiveFile = vi.fn(() => file);
	const events = new EventEmitter();
	const workspace = {
		getActiveFile,
		on(name: string, handler: () => void) {
			events.on(name, handler);
			return () => events.off(name, handler);
		},
		offref: (off: () => void) => off(),
	};
	const frontmatter = { status: false, hidden: "skip", nested: { value: "skip" } };
	const property = { key: "status", type: MetaType.YAML, content: "fresh" };
	const data = [{ ...property, type: MetaType.Dataview }, property];
	const controller = {
		getPropertiesInFile: vi.fn(async () => data),
		editMetaElement: vi.fn(),
	};
	const plugin = {
		app: { workspace, metadataCache: { getFileCache: () => ({ frontmatter }) } },
		controller,
		registerEvent: vi.fn(),
		settings: { IgnoredProperties: { enabled: true, properties: ["hidden"] } },
	};
	const linkMenu = new LinkMenu(plugin as never);
	linkMenu.registerEvent();
	const open = (keys = ["status"], source = "property-editor") => {
		const menu = new Menu();
		events.emit("property-menu", menu, keys, source);
		return menu.items;
	};
	return { linkMenu, open, controller, getActiveFile, file, property, data };
}

describe("property-menu", () => {
	it("offers one edit action and re-reads the exact frontmatter property on click", async () => {
		const { open, controller, file, property, data } = setup();
		const items = open();
		expect(items.map((item) => item.title)).toEqual(["Edit Meta"]);
		expect(controller.getPropertiesInFile).not.toHaveBeenCalled();
		await items[0].clickHandler();
		expect(controller.getPropertiesInFile).toHaveBeenCalledWith(file);
		expect(controller.editMetaElement).toHaveBeenCalledWith(property, data, file);
	});

	it("leaves Bases, selections, hidden properties, containers and missing keys alone", () => {
		const { open } = setup();
		expect(open(["status"], "bases-table-header")).toEqual([]);
		expect(open(["status"], "bases-edit-property")).toEqual([]);
		expect(open(["status", "other"])).toEqual([]);
		for (const key of ["hidden", "nested", "missing"]) expect(open([key])).toEqual([]);
	});

	it("never targets another note after a switch or offers edits for attachments or external files", async () => {
		const { open, getActiveFile, controller } = setup();
		const [item] = open();
		getActiveFile.mockReturnValue(createTFile("other.md"));
		await item.clickHandler();
		expect(controller.editMetaElement).not.toHaveBeenCalled();
		getActiveFile.mockReturnValue(createExternalFile("external.md"));
		expect(open()).toEqual([]);
		getActiveFile.mockReturnValue(createTFile("photo.png"));
		expect(open()).toEqual([]);
	});

	it("removes the action when disabled and registers it once on re-enable", () => {
		const { linkMenu, open } = setup();
		linkMenu.unregisterEvent();
		expect(open()).toEqual([]);
		linkMenu.registerEvent();
		linkMenu.registerEvent();
		expect(open()).toHaveLength(1);
	});
});
