import type { App, CachedMetadata, TAbstractFile, TFile } from "obsidian";
import { UpdatedFileCache } from "../updatedFileCache";
import type { IOnFileModifyAutomator } from "./onFileModifyAutomators/IOnFileModifyAutomator";
import { log } from "../logger/logManager";
import type MetaEdit from "../main";
import { isMarkdownNote } from "../utility";
import type { IAutomatorManager } from "./IAutomatorManager";
import type { OnModifyAutomatorType } from "./onFileModifyAutomators/onModifyAutomatorType";

export class OnFileModifyAutomatorManager implements IAutomatorManager {
	private plugin: MetaEdit;
	private app: App;

	private readonly modifiedFiles = new WeakSet<TAbstractFile>();
	private readonly updateFileQueue = new Set<TFile>();
	private notifying = false;
	private stopped = false;
	private updatedFileCache: UpdatedFileCache = new UpdatedFileCache();
	private automators: IOnFileModifyAutomator[] = [];

	constructor(plugin: MetaEdit) {
		this.plugin = plugin;
		this.app = plugin.app;
	}

	startAutomators(): IAutomatorManager {
		// Automators read the metadata cache, which is still stale when "modify" fires.
		// Run them once Obsidian has indexed the change. "changed" also fires for new
		// files and the initial index, so only react to files modified this session.
		this.plugin.registerEvent(this.app.vault.on("modify", (file) => void this.modifiedFiles.add(file)));
		this.plugin.registerEvent(
			this.app.metadataCache.on("changed", (file, content, cache) => this.onFileIndexed(file, content, cache)),
		);

		return this;
	}

	stopAutomators(): void {
		this.stopped = true;
		this.updateFileQueue.clear();
		this.automators.length = 0;
	}

	attach(automator: IOnFileModifyAutomator): IAutomatorManager {
		// toggleAutomators() reconciles every automator with the settings, so the
		// one that is already on gets attached again whenever another is toggled.
		if (this.automators.some((tAuto) => tAuto.type === automator.type)) return this;

		this.automators.push(automator);
		return this;
	}

	detach(automatorType: OnModifyAutomatorType): IAutomatorManager {
		const automatorIndex = this.automators.findIndex((automator) => automator.type === automatorType);
		if (automatorIndex === -1) {
			log.logMessage(`automator of type '${automatorType}' does not exist.`);
			return this;
		}

		this.automators.splice(automatorIndex, 1);
		return this;
	}

	private onFileIndexed(file: TFile, content: string, { frontmatter }: CachedMetadata): void {
		if (this.stopped || !this.modifiedFiles.has(file) || !isMarkdownNote(file)) return;

		// Return on Excalidraw files to prevent conflict with its auto-save feature.
		if (!frontmatter || Object.keys(frontmatter).some((key) => key.toLowerCase().includes("excalidraw"))) return;

		if (!this.updatedFileCache.set(file.path, content)) return;

		this.updateFileQueue.add(file);
		void this.notifyAutomators();
	}

	private async notifyAutomators(): Promise<void> {
		// The running drain also picks up files queued while it works.
		if (this.notifying) return;
		this.notifying = true;

		// Let every change in the current batch join the queue first.
		await Promise.resolve();

		for (const file of this.updateFileQueue) {
			// Allow changes during an automator run to requeue the same file.
			this.updateFileQueue.delete(file);
			if (!isMarkdownNote(file)) continue;

			for (const automator of this.automators) {
				// One failing note or automator must not strand the rest of the queue.
				try {
					await automator.onFileModify(file);
				} catch (error) {
					const reason = error instanceof Error ? error.message : String(error);
					log.logError(`${automator.type} could not update '${file.path}': ${reason}`);
				}
			}
		}
		this.notifying = false;
	}
}
