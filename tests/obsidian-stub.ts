import type { TFile as ObsidianFile } from "obsidian";
import { TExternalFile, TFile } from "obsidian-test-kit/stub";

export * from "obsidian-test-kit/stub";

export function createTFile(path: string): ObsidianFile {
	return new TFile(path) as unknown as ObsidianFile;
}

export function createExternalFile(path: string): ObsidianFile {
	return new TExternalFile(path) as unknown as ObsidianFile;
}
