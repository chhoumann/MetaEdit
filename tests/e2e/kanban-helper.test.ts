import type { ObsidianClient } from "obsidian-e2e";
import { describe, expect, test } from "vitest";
import { createMetaEditE2EHarness, evalJsonAsync, PLUGIN_ID, writeLiveFile } from "./harness";

const getContext = createMetaEditE2EHarness("kanban-helper");
const WAIT = { timeoutMs: 25_000, intervalMs: 250 };

// Enable the Kanban helper for one board and attach the automator to the live
// modify pipeline, mirroring what the settings tab does at runtime.
async function enableBoard(obsidian: ObsidianClient, boardName: string, property: string): Promise<void> {
	await evalJsonAsync<void>(
		obsidian,
		`
		(async () => {
			const plugin = app.plugins.plugins.${PLUGIN_ID};
			plugin.settings.KanbanHelper = {
				enabled: true,
				boards: [{ boardName: ${JSON.stringify(boardName)}, property: ${JSON.stringify(property)} }],
			};
			plugin.toggleAutomators();
		})()
	`,
	);
}

// Rewrite the board file (the modification a Kanban drag produces), which fires
// the vault "modify" event the helper reacts to.
async function modifyLiveFile(
	obsidian: Parameters<typeof evalJsonAsync>[0],
	path: string,
	content: string,
): Promise<void> {
	await evalJsonAsync<void>(
		obsidian,
		`
		(async () => {
			const file = app.vault.getAbstractFileByPath(${JSON.stringify(path)});
			if (!file) throw new Error("Board file not found: " + ${JSON.stringify(path)});
			await app.vault.modify(file, ${JSON.stringify(content)});
		})()
	`,
	);
}

function statusOf(content: string): string {
	const match = content.match(/^status:\s*(.*)$/m);
	return match ? match[1].trim() : "(no status)";
}

const note = (status: string) => `---\nstatus: ${status}\n---\n\nbody\n`;

const FRONTMATTER = ["---", "kanban-plugin: board", "---", ""];

describe("KanbanHelper live board behavior", () => {
	test("moves the card's leading link to the new lane without clobbering trailing links", async () => {
		const { obsidian, sandbox } = getContext();
		await enableBoard(obsidian, "Roadmap", "status");

		await writeLiveFile(obsidian, sandbox.path("Project A.md"), note("Backlog"));
		await writeLiveFile(obsidian, sandbox.path("2026-06-01.md"), note("DATE-ORIGINAL"));
		await writeLiveFile(obsidian, sandbox.path("Reference Note.md"), note("REF-ORIGINAL"));
		await writeLiveFile(
			obsidian,
			sandbox.path("Roadmap.md"),
			[
				...FRONTMATTER,
				"## Backlog",
				"",
				"- [ ] [[Project A]] @[[2026-06-01]] and see [[Reference Note]]",
				"",
				"## In Progress",
				"",
				"",
			].join("\n"),
		);

		// Simulate the drag: Project A goes Backlog -> In Progress.
		await modifyLiveFile(
			obsidian,
			sandbox.path("Roadmap.md"),
			[
				...FRONTMATTER,
				"## Backlog",
				"",
				"## In Progress",
				"",
				"- [ ] [[Project A]] @[[2026-06-01]] and see [[Reference Note]]",
				"",
				"",
			].join("\n"),
		);

		const cardContent = await sandbox.waitForContent(
			"Project A.md",
			(value) => value.includes("status: In Progress"),
			WAIT,
		);
		expect(statusOf(cardContent)).toBe("In Progress");

		// The date and reference links on the card line must be untouched.
		expect(statusOf(await sandbox.read("2026-06-01.md"))).toBe("DATE-ORIGINAL");
		expect(statusOf(await sandbox.read("Reference Note.md"))).toBe("REF-ORIGINAL");

		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("follows a card to another lane and back again", async () => {
		const { obsidian, sandbox } = getContext();
		await enableBoard(obsidian, "Shuttle", "status");
		const board = (lane: string) =>
			[
				...FRONTMATTER,
				...["Backlog", "Done"].flatMap((name) => [
					`## ${name}`,
					"",
					...(name === lane ? ["- [ ] [[Project S]]", ""] : []),
				]),
			].join("\n");
		await writeLiveFile(obsidian, sandbox.path("Project S.md"), note("Backlog"));
		await writeLiveFile(obsidian, sandbox.path("Shuttle.md"), board("Backlog"));

		// Restoring earlier content must trigger the helper too.
		for (const lane of ["Done", "Backlog", "Done"]) {
			await modifyLiveFile(obsidian, sandbox.path("Shuttle.md"), board(lane));
			await sandbox.waitForContent("Project S.md", (value) => statusOf(value) === lane, WAIT);
		}
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("keeps updating later cards when an earlier card link is unresolvable", async () => {
		const { obsidian, sandbox } = getContext();
		await enableBoard(obsidian, "Sprint", "status");

		await writeLiveFile(obsidian, sandbox.path("Project B.md"), note("Done"));
		await writeLiveFile(
			obsidian,
			sandbox.path("Sprint.md"),
			[...FRONTMATTER, "## Backlog", "", "## In Progress", "", ""].join("\n"),
		);

		// An unresolvable card ([[Missing Note]]) precedes a real one ([[Project B]]).
		await modifyLiveFile(
			obsidian,
			sandbox.path("Sprint.md"),
			[
				...FRONTMATTER,
				"## Backlog",
				"",
				"- [ ] [[Missing Note]]",
				"- [ ] [[Project B]]",
				"",
				"## In Progress",
				"",
				"",
			].join("\n"),
		);

		const content = await sandbox.waitForContent(
			"Project B.md",
			(value) => value.includes("status: Backlog"),
			WAIT,
		);
		expect(statusOf(content)).toBe("Backlog");

		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});
});
