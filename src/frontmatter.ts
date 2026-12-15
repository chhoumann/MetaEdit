import { getFrontMatterInfo, parseYaml, type FrontMatterInfo } from "obsidian";
import { isPlainYamlObject } from "./yamlPath";

/** A legacy delimiter may precede a later thematic break Obsidian takes as the closing fence. */
export function findFrontmatter(content: string, native = getFrontMatterInfo(content)): FrontMatterInfo | null {
	const open = /^\uFEFF?---[ \t]*\r?\n/.exec(content);
	if (open) {
		const close = /^(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/gm;
		const from = open[0].length;
		close.lastIndex = from;
		const match = close.exec(content);
		if (match && (!native.exists || match.index < native.to)) {
			return {
				exists: true,
				frontmatter: content.slice(from, match.index),
				from,
				to: match.index,
				contentStart: close.lastIndex,
			};
		}
	}
	return native.exists ? native : null;
}

/** Read live YAML only. The property picker can still consult the cache on a miss. */
export function readFrontmatter(content: string): Record<string, unknown> | null {
	const info = findFrontmatter(content);
	if (!info) return null;
	try {
		const parsed: unknown = parseYaml(info.frontmatter);
		return isPlainYamlObject(parsed) ? parsed : null;
	} catch {
		// Malformed YAML must not block inline fields or body tags.
		return null;
	}
}
