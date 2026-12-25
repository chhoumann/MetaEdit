import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TFile } from "obsidian";
import { createExternalFile, createTFile, Notice } from "../../tests/obsidian-stub";
import { log } from "../logger/logManager";
import { GuiLogger } from "../logger/guiLogger";
import { OnFileModifyAutomatorManager } from "./onFileModifyAutomatorManager";
import { OnModifyAutomatorType } from "./onFileModifyAutomators/onModifyAutomatorType";
import type { IOnFileModifyAutomator } from "./onFileModifyAutomators/IOnFileModifyAutomator";

const resetLoggers = () => {
	log.reset();
	Notice.reset();
};

const automator = (type: OnModifyAutomatorType) =>
	({ type, onFileModify: async () => {} }) as unknown as IOnFileModifyAutomator;

describe("OnFileModifyAutomatorManager.attach", () => {
	beforeEach(() => {
		resetLoggers();
		log.register(new GuiLogger({} as never));
	});
	afterEach(resetLoggers);

	it("treats attaching an already attached automator as a no-op, without a notice", () => {
		const manager = new OnFileModifyAutomatorManager({ app: {} } as never);

		manager.attach(automator(OnModifyAutomatorType.ProgressProperties));
		manager.attach(automator(OnModifyAutomatorType.KanbanHelper));
		manager.attach(automator(OnModifyAutomatorType.ProgressProperties));

		expect(Notice.messages).toEqual([]);
	});
});

describe("log.logWarning", () => {
	beforeEach(() => {
		resetLoggers();
		log.register(new GuiLogger({} as never));
	});
	afterEach(resetLoggers);

	it("reports warnings at warning level", () => {
		log.logWarning("file Board not found.");

		expect(Notice.messages).toEqual(["MetaEdit: (WARNING) file Board not found."]);
	});

	it("reports errors without throwing", () => {
		expect(() => log.logError("could not update Board.")).not.toThrow();

		expect(Notice.messages).toEqual(["MetaEdit: (ERROR) could not update Board."]);
	});

	it("drops registered loggers on reset, so a reloaded plugin reports once", () => {
		log.reset();
		log.register(new GuiLogger({} as never));

		log.logWarning("once");

		expect(Notice.messages).toEqual(["MetaEdit: (WARNING) once"]);
	});
});

describe("on-modify queue", () => {
	type Listener = (...args: unknown[]) => void;

	function setup() {
		const listeners: Record<string, Listener> = {};
		const on = (name: string, listener: Listener) => {
			listeners[name] = listener;
		};
		const app = { vault: { on }, metadataCache: { on } };
		const manager = new OnFileModifyAutomatorManager({ app, registerEvent: () => {} } as never);
		const visit = vi.fn(async (_file: TFile) => {});
		manager.attach({ type: OnModifyAutomatorType.ProgressProperties, onFileModify: visit });
		manager.startAutomators();

		const modify = (file: TFile) => listeners.modify(file);
		const index = (file: TFile, content: string, frontmatter: object | null = {}) =>
			listeners.changed(file, content, { frontmatter });
		const save = (file: TFile, content: string) => {
			modify(file);
			index(file, content);
		};
		return { manager, visit, modify, index, save };
	}

	// Long enough for queued microtasks, and far below the old five second delay.
	const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

	it("runs as soon as a modified file is indexed, not before", async () => {
		const { visit, modify, index } = setup();
		const a = createTFile("a.md");

		modify(a);
		await settle();
		expect(visit).not.toHaveBeenCalled();

		index(a, "first");
		await settle();
		expect(visit.mock.calls).toEqual([[a]]);
	});

	it("ignores new and initially indexed files, external files, drawings and notes without frontmatter", async () => {
		const { visit, modify, index, save } = setup();
		const drawing = createTFile("drawing.md");
		const plain = createTFile("plain.md");

		index(createTFile("new.md"), "first");
		save(createExternalFile("outside.md"), "first");
		modify(drawing);
		index(drawing, "first", { "excalidraw-plugin": "parsed" });
		modify(plain);
		index(plain, "first", null);
		await settle();

		expect(visit).not.toHaveBeenCalled();
	});

	it("runs once per file for a batch of saves, in insertion order, and skips unchanged content", async () => {
		const { visit, save } = setup();
		const a = createTFile("a.md");
		const b = createTFile("b.md");
		save(a, "first");
		save(b, "first");
		save(a, "changed");
		await settle();
		expect(visit.mock.calls).toEqual([[a], [b]]);

		save(a, "changed");
		await settle();
		expect(visit).toHaveBeenCalledTimes(2);
	});

	it("handles a second save that is indexed after the first", async () => {
		const { visit, modify, index } = setup();
		const a = createTFile("a.md");
		modify(a);
		modify(a);
		index(a, "first");
		await settle();
		index(a, "second");
		await settle();
		expect(visit.mock.calls).toEqual([[a], [a]]);
	});

	it("allows a changed file to rejoin at the tail while it is being processed", async () => {
		const { visit, save } = setup();
		const a = createTFile("a.md");
		const b = createTFile("b.md");
		visit.mockImplementationOnce(async (file) => save(file, "changed"));
		save(a, "first");
		save(b, "first");
		await settle();
		expect(visit.mock.calls).toEqual([[a], [b], [a]]);
	});

	it("never runs automators concurrently", async () => {
		const { visit, save } = setup();
		const a = createTFile("a.md");
		const b = createTFile("b.md");
		let finishFirst = () => {};
		visit.mockReturnValueOnce(new Promise<void>((resolve) => (finishFirst = resolve)));
		save(a, "first");
		await settle();
		save(b, "first");
		await settle();
		expect(visit.mock.calls).toEqual([[a]]);

		finishFirst();
		await settle();
		expect(visit.mock.calls).toEqual([[a], [b]]);
	});

	it("keeps draining the queue after an automator fails on one file", async () => {
		resetLoggers();
		log.register(new GuiLogger({} as never));
		const { visit, save } = setup();
		const a = createTFile("a.md");
		const b = createTFile("b.md");
		visit.mockRejectedValueOnce(new Error("bad YAML"));

		save(a, "first");
		save(b, "first");
		await settle();

		expect(visit.mock.calls).toEqual([[a], [b]]);
		expect(Notice.messages).toEqual(["MetaEdit: (ERROR) ProgressProperties could not update 'a.md': bad YAML"]);
		resetLoggers();
	});

	it("drops queued work on unload and ignores files indexed afterwards", async () => {
		const { manager, visit, save } = setup();
		save(createTFile("a.md"), "first");
		manager.stopAutomators();
		save(createTFile("b.md"), "first");
		await settle();
		expect(visit).not.toHaveBeenCalled();
	});
});
