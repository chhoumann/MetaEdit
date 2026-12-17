import { getFrontMatterInfo, parseYaml, stringifyYaml } from "obsidian";
import { isReservedFrontmatterKey } from "./yamlPath";

export type FrontmatterUpdate = (frontmatter: Record<string, unknown>) => void;

/**
 * Every change MetaEdit makes to one note, applied as a single write. `body`
 * runs first, on the content read inside the write lock, so offsets parsed from
 * that note (tag spans, inline field positions) still line up. `frontmatter`
 * then mutates the live YAML. Either step may throw to abandon the whole write.
 */
export interface FileEdits {
	body?: (content: string) => string;
	frontmatter?: FrontmatterUpdate;
}

export function applyEdits(content: string, edits: FileEdits): string {
	const edited = edits.body ? edits.body(content) : content;
	return edits.frontmatter ? updateFrontmatter(edited, edits.frontmatter) : edited;
}

export function reservedKeyError(key: string): Error {
	return new Error(`"${key}" is a reserved property name and cannot be written to frontmatter.`);
}

/**
 * The same steps as Obsidian's `FileManager.processFrontMatter`, which is
 * `vault.process` around this transform, so a combined write produces exactly
 * the YAML Obsidian would.
 */
function updateFrontmatter(content: string, update: FrontmatterUpdate): string {
	const info = getFrontMatterInfo(content);
	const parsed: unknown = info.exists ? parseYaml(info.frontmatter) : {};
	const frontmatter = (parsed && typeof parsed === "object" ? parsed : {}) as Record<string, unknown>;

	update(refuseReservedKeys(frontmatter));

	if (Object.keys(frontmatter).length === 0) return info.exists ? content.slice(info.contentStart) : content;
	const yaml = stringifyYaml(frontmatter);
	return info.exists ? content.slice(0, info.from) + yaml + content.slice(info.to) : `---\n${yaml}---\n${content}`;
}

/**
 * A reserved key assigned through `frontmatter[key] = value` is dropped or
 * rewrites the prototype while the write reports success, so refuse it here,
 * where every top-level frontmatter write lands. Nested writes are guarded by
 * `setYamlPath`.
 */
function refuseReservedKeys(frontmatter: Record<string, unknown>): Record<string, unknown> {
	const assertWritable = (key: string | symbol) => {
		if (typeof key === "string" && isReservedFrontmatterKey(key)) throw reservedKeyError(key);
	};
	return new Proxy(frontmatter, {
		set(target, key, value) {
			assertWritable(key);
			return Reflect.set(target, key, value);
		},
		defineProperty(target, key, descriptor) {
			assertWritable(key);
			return Reflect.defineProperty(target, key, descriptor);
		},
	});
}
