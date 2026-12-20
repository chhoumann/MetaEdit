import { recommended } from "obsidian-policy";
import { defineConfig } from "oxlint";

export default defineConfig({
	ignorePatterns: [
		"website/**",
		".obsidian-e2e-*/**",
		".release-toolkit/**",
		"main.js",
		"**/*.js.map",
		"**/*.svelte",
		"audit/**",
		"scripts/mobile/**",
	],
	jsPlugins: ["svelte-policy/oxlint", "obsidian-policy/oxlint"],
	rules: {
		"typescript/consistent-type-imports": ["warn", { fixStyle: "inline-type-imports" }],
		"no-unused-vars": ["warn", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
		"prefer-const": "warn",
	},
	overrides: [
		{
			// Obsidian and Svelte plugin rules apply to shipped plugin code, not tests.
			files: ["src/**/*.{ts,mts,cts,js}"],
			excludeFiles: ["src/**/*.{test,spec}.{ts,mts,cts,js}", "src/tests/**"],
			rules: {
				...recommended,
				"no-console": ["error", { allow: ["debug", "warn", "error"] }],
				"no-restricted-properties": [
					"error",
					{
						object: "activeWindow",
						property: "requestAnimationFrame",
						message: "Use window.requestAnimationFrame() instead.",
					},
				],
				"svelte-policy/no-svelte-internal": "error",
				"svelte-policy/runes-only": "error",
				"svelte-policy/no-svelte-store": "error",
				"svelte-policy/no-inspect": "error",
			},
		},
	],
});
