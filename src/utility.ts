import { type App, type TAbstractFile, TExternalFile, TFile } from "obsidian";
import { log } from "./logger/logManager";

export function getActiveMarkdownFile(app: App): TFile | null {
	const activeFile = app.workspace.getActiveFile();

	if (!isMarkdownNote(activeFile)) {
		// No active markdown file: log and return null so the caller (the Run
		// command) cleanly no-ops. This was `this.logError(...)`, but a plain
		// exported function has no `this`, so it threw a TypeError instead.
		log.logMessage("MetaEdit: no active markdown file.");
		return null;
	}

	return activeFile;
}

export function isMarkdownNote(file: TAbstractFile | null): file is TFile {
	// TExternalFile extends TFile and is absent before Obsidian 1.14.4.
	return (
		file instanceof TFile &&
		file.extension === "md" &&
		!(typeof TExternalFile === "function" && file instanceof TExternalFile)
	);
}
