import type { App, TAbstractFile, TFile } from "obsidian";
import { debounce } from "obsidian";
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

	private readonly updateFileQueue = new Set<TFile>();
	private stopped = false;
	private updatedFileCache: UpdatedFileCache = new UpdatedFileCache();
	private automators: IOnFileModifyAutomator[] = [];
	private readonly notifyDelay: number = 5000;

	constructor(plugin: MetaEdit) {
		this.plugin = plugin;
		this.app = plugin.app;
	}

	startAutomators(): IAutomatorManager {
		this.plugin.registerEvent(this.plugin.app.vault.on("modify", (file) => this.onFileModify(file)));

		return this;
	}

	stopAutomators(): void {
		this.stopped = true;
		this.notifyAutomators.cancel();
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

	private async onFileModify(file: TAbstractFile): Promise<void> {
		if (!isMarkdownNote(file)) return;

		// Return on Excalidraw files to prevent conflict with its auto-save feature.
		const frontmatter = this.app.metadataCache.getFileCache(file)?.frontmatter;
		if (!frontmatter || Object.keys(frontmatter).some((key) => key.toLowerCase().includes("excalidraw"))) return;

		const content = await this.app.vault.cachedRead(file);
		if (this.stopped || !this.updatedFileCache.set(file.path, content)) return;

		// A repeated save must not move this file or restart the timer.
		if (this.updateFileQueue.has(file)) return;
		this.updateFileQueue.add(file);
		this.notifyAutomators();
	}

	private notifyAutomators = debounce(
		async () => {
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
		},
		this.notifyDelay,
		true,
	);
}
