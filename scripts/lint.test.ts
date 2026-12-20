import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { checkSvelte } from "svelte-policy";
import { expect, it } from "vitest";

const plugin = JSON.parse(readFileSync("manifest.json", "utf8")).name.toLowerCase();
const timers = ["setTimeout", "setInterval", "clearTimeout", "clearInterval"];
const tab = (body: string) => `export class Tab extends PluginSettingTab { display() { ${body} } }`;

const pluginClass = (method: string) =>
	`import { Plugin } from "obsidian"; export class P extends Plugin { ${method}(){ this.app.workspace.detachLeavesOfType(type) } }`;

const syntax = [
	...timers.map((name) => ["prefer-window-timers", `activeWindow.${name}(fn)`, `window.${name}(fn)`]),
	["no-static-styles-assignment", 'el.style.color = "red"', "el.style.color = color"],
	["no-static-styles-assignment", 'el.style.setProperty("color", "red")', 'el.style.setProperty("color", color)'],
	["no-static-styles-assignment", 'el.setAttribute("style", "color:red")', 'el.setAttribute("style", styles)'],
	...["setCssProps", "setCssStyles"].map((method) => [
		"no-static-styles-assignment",
		`el.${method}({"color":"red"})`,
		`el.${method}({"--color":"red"})`,
	]),
	["detach-leaves", pluginClass("onunload"), pluginClass("close")],
	["no-manual-html-headings", tab('this.containerEl.createEl("h2")'), tab('this.containerEl.createEl("p")')],
	...["Settings", "Options", plugin].flatMap((name) => [
		[
			"no-problematic-settings-headings",
			tab(`new Setting(this.containerEl).setName("${name}").setHeading()`),
			tab('new Setting(this.containerEl).setName("Properties").setHeading()'),
		],
		[
			"no-problematic-settings-headings",
			tab(`new Setting(this.containerEl).setHeading().setName("${name}")`),
			tab('new Setting(this.containerEl).setHeading().setName("Properties")'),
		],
	]),
	["no-plugin-name-in-command-name", `p.addCommand({name:"Run ${plugin}"})`, 'p.addCommand({name:"Run"})'],
];

const runes = [
	["no-svelte-internal", 'import "svelte/internal/client"', 'import "svelte"'],
	["no-svelte-store", 'import "svelte/store"', "const count = $state(0); use(count)"],
	["runes-only", "$: update()", "$effect(() => update())"],
	[
		"runes-only",
		'import {createEventDispatcher} from "svelte"; createEventDispatcher()',
		"const {onchange} = $props(); onchange()",
	],
	["no-inspect", "$inspect(value)", "use(value)"],
];

// MetaEdit also requires window for animation frames, which obsidian-policy allows on activeWindow.
const animationFrame = ["activeWindow.requestAnimationFrame(fn)", "window.requestAnimationFrame(fn)"] as const;

const cases = [
	...syntax,
	...runes,
	["no-restricted-properties", ...animationFrame],
	...[...timers, "requestAnimationFrame", "cancelAnimationFrame"].map((name) => [
		"prefer-window-timers",
		`${name}(fn)`,
		`window.${name}(fn)`,
	]),
	...["global", "globalThis"].map((name) => ["no-global-this", `use(${name})`, "use(activeWindow)"]),
	["prefer-active-doc", "use(document)", "use(activeDocument)"],
	[
		"no-problematic-settings-headings",
		tab('new Setting(this.containerEl).setName("General").setHeading()'),
		tab('new Setting(this.containerEl).setName("Export settings").setHeading()'),
	],
	["no-console", "console.log(value)", "console.debug(value); console.warn(value); console.error(value)"],
	[
		"consistent-type-imports",
		'import {T} from "pkg"; export type X = T',
		'import type {T} from "pkg"; export type X = T',
	],
	["no-unused-vars", "const unused = 1", "const _unused = 1"],
	["prefer-const", "let x = 1; use(x)", "const x = 1; use(x)"],
];

function lint() {
	const cwd = mkdtempSync(join(process.cwd(), ".lint-"));
	try {
		for (const file of ["oxlint.config.mts", "manifest.json"]) copyFileSync(file, join(cwd, file));
		mkdirSync(join(cwd, "src"));
		cases.forEach(([, bad, good], i) => {
			writeFileSync(join(cwd, "src", `bad${i}.ts`), bad);
			writeFileSync(join(cwd, "src", `good${i}.ts`), good);
		});
		writeFileSync(join(cwd, "src", "example.test.ts"), "console.log(document); activeWindow.setTimeout(fn)");
		const { status, stdout, stderr } = spawnSync("oxlint", ["--deny-warnings", "--format", "json", "src"], {
			cwd,
			encoding: "utf8",
		});
		expect(status, stderr).toBe(1);
		const result: { number_of_files: number; diagnostics: { filename: string; code: string }[] } =
			JSON.parse(stdout);
		expect(result.number_of_files).toBe(cases.length * 2 + 1);
		return result.diagnostics;
	} finally {
		rmSync(cwd, { recursive: true, force: true });
	}
}

const diagnostics = lint();
it("accepts the TypeScript controls and scopes plugin rules away from tests", () => {
	expect(diagnostics.filter((d) => !basename(d.filename).startsWith("bad"))).toEqual([]);
});
cases.forEach(([rule, bad], i) => {
	it(`oxlint rejects ${bad} via ${rule}`, () => {
		const errors = diagnostics.filter((d) => basename(d.filename) === `bad${i}.ts`);
		expect(errors.map((d) => d.code)).toContainEqual(expect.stringContaining(rule));
	});
});

const svelteCases = [...syntax, ["prefer-window-timers", ...animationFrame], ...runes];
it.each(svelteCases)("Svelte enforces %s on %s", (rule, bad, good) => {
	const check = (code: string) => checkSvelte(`<script module lang="ts">${code}</script>`, "src/Example.svelte");
	expect(check(good)).toEqual([]);
	const errors = check(bad);
	expect(errors).toMatchObject([{ severity: "error" }]);
	expect(errors[0].rule + errors[0].message).toContain(rule);
});

it("rejects debug tags in component markup", () => {
	expect(checkSvelte("{@debug x}")).toMatchObject([{ rule: "no-at-debug-tags", severity: "error" }]);
	expect(checkSvelte("{x}")).toEqual([]);
});
