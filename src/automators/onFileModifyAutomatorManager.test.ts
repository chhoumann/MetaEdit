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
	beforeEach(() => {
		vi.useFakeTimers();
	});
	afterEach(() => {
		vi.restoreAllMocks();
		vi.useRealTimers();
	});

	function setup() {
		const cachedRead = vi.fn(async () => "first");
		const app = { vault: { cachedRead }, metadataCache: { getFileCache: () => ({ frontmatter: {} }) } };
		const manager = new OnFileModifyAutomatorManager({ app } as never);
		const visit = vi.fn(async (_file: TFile) => {});
		manager.attach({ type: OnModifyAutomatorType.ProgressProperties, onFileModify: visit });
		const save = (file: TFile) => manager["onFileModify"](file);
		return { manager, cachedRead, visit, save };
	}

	it("ignores external Markdown before reading or scheduling automation", async () => {
		const { cachedRead, visit, save } = setup();
		await save(createExternalFile("outside.md"));
		await vi.runAllTimersAsync();
		expect(cachedRead).not.toHaveBeenCalled();
		expect(visit).not.toHaveBeenCalled();
	});

	it("drains in insertion order, without moving or rescheduling a file on repeated saves", async () => {
		const { cachedRead, visit, save } = setup();
		const a = createTFile("a.md");
		const b = createTFile("b.md");
		// The test kit's debounce uses zero-delay timers. The live test measures the actual delay.
		const schedule = vi.spyOn(globalThis, "setTimeout");
		await save(a);
		await save(b);
		cachedRead.mockResolvedValue("changed");
		await save(a);
		expect(schedule).toHaveBeenCalledTimes(2);
		expect(visit).not.toHaveBeenCalled();
		await vi.runAllTimersAsync();
		expect(visit.mock.calls).toEqual([[a], [b]]);

		await save(a);
		expect(vi.getTimerCount()).toBe(0);
	});

	it("allows a changed file to rejoin at the tail while it is being processed", async () => {
		const { cachedRead, visit, save } = setup();
		const a = createTFile("a.md");
		const b = createTFile("b.md");
		visit.mockImplementationOnce(async (file) => {
			cachedRead.mockResolvedValue("changed");
			await save(file);
		});
		await save(a);
		await save(b);
		await vi.runAllTimersAsync();
		expect(visit.mock.calls).toEqual([[a], [b], [a]]);
	});

	it("keeps draining the queue after an automator fails on one file", async () => {
		resetLoggers();
		log.register(new GuiLogger({} as never));
		const { visit, save } = setup();
		const a = createTFile("a.md");
		const b = createTFile("b.md");
		visit.mockRejectedValueOnce(new Error("bad YAML"));

		await save(a);
		await save(b);
		await vi.runAllTimersAsync();

		expect(visit.mock.calls).toEqual([[a], [b]]);
		expect(Notice.messages).toEqual(["MetaEdit: (ERROR) ProgressProperties could not update 'a.md': bad YAML"]);
		resetLoggers();
	});

	it("cancels the timer and prevents a pending read from scheduling work after unload", async () => {
		const { manager, visit, save } = setup();
		await save(createTFile("a.md"));
		expect(vi.getTimerCount()).toBe(1);
		const reading = save(createTFile("b.md"));
		manager.stopAutomators();
		await reading;
		expect(vi.getTimerCount()).toBe(0);
		await vi.runAllTimersAsync();
		expect(visit).not.toHaveBeenCalled();
	});
});
