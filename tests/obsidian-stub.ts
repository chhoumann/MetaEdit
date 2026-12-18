import type { TFile as ObsidianFile } from "obsidian";
import { TExternalFile, TFile } from "obsidian-test-kit/stub";
import { parse, stringify } from "yaml";

export * from "obsidian-test-kit/stub";

export function createTFile(path: string): ObsidianFile {
	return new TFile(path) as unknown as ObsidianFile;
}

export function createExternalFile(path: string): ObsidianFile {
	return new TExternalFile(path) as unknown as ObsidianFile;
}

// Obsidian's parseYaml/stringifyYaml are the `yaml` package called with these
// options (read from the 1.13 app bundle), so frontmatter written in unit tests
// round-trips the way it does in the app.
export function parseYaml(yaml: string): unknown {
	return parse(yaml, null, {});
}

export function stringifyYaml(value: unknown): string {
	return stringify(value, null, { nullStr: "", lineWidth: 0, aliasDuplicateObjects: false });
}

// Unit tests model the newest Obsidian API, matching the `obsidian` typings.
export function requireApiVersion(_version: string): boolean {
	return true;
}
