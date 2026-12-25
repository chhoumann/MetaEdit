import { expect, it } from "vitest";
import { createTFile } from "../../../tests/obsidian-stub";
import { NativeWikilinkSuggester } from "./nativeWikilinkSuggester";

it("returns every matching link, however many there are", () => {
	const file = createTFile("note.md");
	const links = Array.from({ length: 250 }, (_, i) => ({ alias: `alias-${i}`, file, path: "note" }));
	const app = { metadataCache: { getLinkSuggestions: () => [...links, { alias: "other", file, path: "note" }] } };
	const suggester = new NativeWikilinkSuggester(app as never, {} as never, "");

	expect(suggester["getSuggestions"]("see [[ALIAS-")).toEqual(links);
	expect(suggester.limit).toBe(0);
});
