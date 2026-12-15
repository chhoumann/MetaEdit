import { describe, expect, test } from "vitest";
import { CLOSE_ALL_MODALS_JS, createMetaEditE2EHarness, evalJsonAsync, PLUGIN_ID } from "./harness";

const getContext = createMetaEditE2EHarness("audit-suggester");

// Shared driver helpers, injected into each eval. Drives the REAL suggester and
// GenericPrompt DOM exactly as a user clicking/typing would.
const HELPERS = `
	const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
	const waitFor = async (selector, predicate = () => true) => {
		const start = Date.now();
		while (Date.now() - start < 6000) {
			const found = Array.from(document.querySelectorAll(selector)).find(predicate);
			if (found) return found;
			await sleep(80);
		}
		throw new Error("Timed out waiting for " + selector);
	};
	const itemText = (item) => ((item.querySelector(".suggestion-item-text") || item).textContent || "").trim();
	const clickItem = (item) => {
		item.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
		item.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
		item.dispatchEvent(new MouseEvent("click", { bubbles: true }));
	};
	const typePrompt = async (value) => {
		const input = await waitFor(".metaEditPromptInput");
		input.value = value;
		input.dispatchEvent(new Event("input", { bubbles: true }));
		input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true }));
		return input;
	};
	${CLOSE_ALL_MODALS_JS}
`;

describe("MetaEdit Edit Meta suggester flows", () => {
	test("RUN-03: create a new YAML property through the suggester", async () => {
		const { obsidian, sandbox } = getContext();
		const notePath = sandbox.path("suggester-new-yaml.md");
		const content = await evalJsonAsync<string>(
			obsidian,
			`
			(async () => {
				${HELPERS}
				await closeAllModals();
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const path = ${JSON.stringify(notePath)};
				let f = app.vault.getAbstractFileByPath(path);
				const body = "---\\nexisting: 1\\n---\\nbody\\n";
				if (f) { await app.vault.modify(f, body); } else { f = await app.vault.create(path, body); }
				await sleep(300);

				await plugin.runMetaEditForFile(f);
				const option = await waitFor(".suggestion-item", (i) => itemText(i) === "New YAML property");
				clickItem(option);
				// The fluid create modal opens. A brand-new key defaults to the text
				// widget, so drive it wedge-safe (no synthetic keyboard/popover): set the
				// key via an input event, type the value into the contenteditable, and
				// click Add.
				const modal = await waitFor(".metaedit-fluid-create");
				const keyEl = modal.querySelector(".metaedit-fluid-create-key");
				keyEl.value = "freshKey";
				keyEl.dispatchEvent(new Event("input", { bubbles: true }));
				const valueEl = modal.querySelector(".metaedit-fluid-create-value [contenteditable='true']");
				valueEl.focus();
				document.execCommand("insertText", false, "freshValue");
				valueEl.dispatchEvent(new InputEvent("input", { bubbles: true, inputType: "insertText", data: "freshValue" }));
				valueEl.dispatchEvent(new Event("blur", { bubbles: true }));
				await sleep(150);
				Array.from(modal.querySelectorAll("button")).find((b) => b.textContent.trim() === "Add").click();
				await waitFor("body", () => (app.metadataCache.getFileCache(f)?.frontmatter ?? {}).freshKey === "freshValue");
				await closeAllModals();
				await sleep(100);
				return await app.vault.read(f);
			})()
		`,
		);
		expect(content).toContain("freshKey: freshValue");
		expect(content).toContain("existing: 1");
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("RUN-03: duplicate-key Notice is well-formed (period outside the quoted name)", async () => {
		const { obsidian, sandbox } = getContext();
		const notePath = sandbox.path("suggester-dup-notice.md");
		const noticeText = await evalJsonAsync<string>(
			obsidian,
			`
			(async () => {
				${HELPERS}
				await closeAllModals();
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const path = ${JSON.stringify(notePath)};
				let f = app.vault.getAbstractFileByPath(path);
				const body = "---\\nstatus: draft\\n---\\nbody\\n";
				if (f) { await app.vault.modify(f, body); } else { f = await app.vault.create(path, body); }
				await sleep(300);
				// Adding an existing key triggers the duplicate Notice.
				await plugin.controller.addYamlProp("status", "x", f);
				// Notices from earlier suites can still be on screen.
				const notice = await waitFor(".notice", (n) => n.textContent.includes("already has property"));
				return (notice.textContent || "").trim();
			})()
		`,
		);
		// The property name is quoted as 'status' with the period OUTSIDE the quote.
		expect(noticeText).toContain("already has property 'status'. Will not add.");
		expect(noticeText).not.toContain("'status. Will not add.'");
	});

	test("RUN-06: the X button deletes the property and closes the modal", async () => {
		const { obsidian, sandbox } = getContext();
		const notePath = sandbox.path("suggester-delete.md");
		const result = await evalJsonAsync<{ content: string; modalOpen: boolean }>(
			obsidian,
			`
			(async () => {
				${HELPERS}
				await closeAllModals();
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const path = ${JSON.stringify(notePath)};
				let f = app.vault.getAbstractFileByPath(path);
				const body = "---\\ndeleteMe: yes\\nkeepMe: yes\\n---\\nbody\\n";
				if (f) { await app.vault.modify(f, body); } else { f = await app.vault.create(path, body); }
				await sleep(300);

				await plugin.runMetaEditForFile(f);
				// Data rows carry native icon buttons, so match the key as a prefix.
				const row = await waitFor(".suggestion-item", (i) => itemText(i).startsWith("deleteMe"));
				const delBtn = row.querySelector('button.metaedit-suggester-action-button[aria-label="Delete property"]');
				if (!delBtn) throw new Error("delete button not found");
				if (!delBtn.classList.contains("clickable-icon")) throw new Error("delete button missing clickable-icon");
				if (!delBtn.querySelector("svg")) throw new Error("delete button did not render an icon");
				if ((delBtn.textContent || "").trim() !== "") throw new Error("delete button still has text content");
				delBtn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
				await waitFor("body", () => !("deleteMe" in (app.metadataCache.getFileCache(f)?.frontmatter ?? {})));
				await sleep(200);
				const modalOpen = !!document.querySelector(".suggestion-container .suggestion-item");
				await closeAllModals();
				return { content: await app.vault.read(f), modalOpen };
			})()
		`,
		);
		expect(result.content).not.toContain("deleteMe");
		expect(result.content).toContain("keepMe: yes");
		// Modal closed after the delete.
		expect(result.modalOpen).toBe(false);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test.each([
		["delete outside fences", "Delete", "~~~\nstatus:: fake\n~~~\nstatus:: real\n", "~~~\nstatus:: fake\n~~~\n"],
		["move from prose", "Transform", "prose [status:: real] after", "---\nstatus: real\n---\nprose after"],
		[
			"keep conflicting values",
			"Transform",
			"---\nstatus: keep\n---\nstatus:: real",
			"---\nstatus: keep\n---\nstatus:: real",
		],
	])("inline picker action should %s", async (name, action, original, expected) => {
		const { obsidian, sandbox } = getContext();
		const notePath = sandbox.path(name + ".md");
		const content = await evalJsonAsync<string>(
			obsidian,
			`
			(async () => {
				${HELPERS}
				await closeAllModals();
				const file = await app.vault.create(${JSON.stringify(notePath)}, ${JSON.stringify(original)});
				await app.plugins.plugins.${PLUGIN_ID}.runMetaEditForFile(file);
				await waitFor(".suggestion-item", row => itemText(row) === "status");
				const row = Array.from(document.querySelectorAll(".suggestion-item")).filter(el => itemText(el) === "status").at(-1);
				row.querySelector('button[aria-label^="${action}"]').click();
				await waitFor("body", () => !row.isConnected);
				return await app.vault.read(file);
			})()
		`,
		);
		expect(content).toBe(expected);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});

	test("RUN-07: the transform button converts a YAML property to an inline Dataview field", async () => {
		const { obsidian, sandbox } = getContext();
		const notePath = sandbox.path("suggester-transform.md");
		const content = await evalJsonAsync<string>(
			obsidian,
			`
			(async () => {
				${HELPERS}
				await closeAllModals();
				const plugin = app.plugins.plugins.${PLUGIN_ID};
				const path = ${JSON.stringify(notePath)};
				let f = app.vault.getAbstractFileByPath(path);
				const body = "---\\nmover: here\\n---\\nbody\\n";
				if (f) { await app.vault.modify(f, body); } else { f = await app.vault.create(path, body); }
				await sleep(300);

				await plugin.runMetaEditForFile(f);
				const row = await waitFor(".suggestion-item", (i) => itemText(i).startsWith("mover"));
				const xform = row.querySelector('button.metaedit-suggester-action-button[aria-label="Transform to YAML ⇄ Dataview"]');
				if (!xform) throw new Error("transform button not found");
				if (!xform.classList.contains("clickable-icon")) throw new Error("transform button missing clickable-icon");
				if (!xform.querySelector("svg")) throw new Error("transform button did not render an icon");
				if ((xform.textContent || "").trim() !== "") throw new Error("transform button still has text content");
				xform.dispatchEvent(new MouseEvent("click", { bubbles: true }));
				// Wait until the YAML source has been removed.
				await waitFor("body", () => !("mover" in (app.metadataCache.getFileCache(f)?.frontmatter ?? {})));
				await sleep(250);
				await closeAllModals();
				await sleep(100);
				return await app.vault.read(f);
			})()
		`,
		);
		// Converted to an inline field; the YAML key is gone.
		expect(content).toContain("mover:: here");
		expect(content).not.toMatch(/^mover: here$/m);
		expect(await obsidian.dev.runtimeErrors()).toEqual([]);
	});
});
