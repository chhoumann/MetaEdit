import type { TFile as ObsidianFile } from "obsidian";
import { TFile } from "obsidian-test-kit/stub";

export * from "obsidian-test-kit/stub";

export function createTFile(path: string): ObsidianFile {
	return new TFile(path) as unknown as ObsidianFile;
}

// Obsidian 1.14.4 added this subclass. The test kit currently stops at TFile.
export class TExternalFile extends TFile {
	getRealPath() {
		return this.path;
	}
}

export function createExternalFile(path: string): ObsidianFile {
	return new TExternalFile(path) as unknown as ObsidianFile;
}
