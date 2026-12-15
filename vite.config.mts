import { isBuiltin } from "node:module";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
	publicDir: false,
	plugins: [svelte({ configFile: false, emitCss: false })],
	define: {
		__DEV__: mode === "development",
		"process.env.NODE_ENV": JSON.stringify(mode),
	},
	build: {
		target: "es2020",
		minify: mode === "production",
		outDir: ".",
		emptyOutDir: false,
		sourcemap: true,
		lib: {
			entry: "src/main.ts",
			formats: ["cjs"],
			fileName: () => "main.js",
		},
		rolldownOptions: {
			external: (id) => isBuiltin(id) || /^(obsidian|electron)$|^@(codemirror|lezer)\//.test(id),
			output: { exports: "named" },
		},
	},
}));
