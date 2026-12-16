import { type App, ButtonComponent, ConfirmationModal, Modal, SettingGroup } from "obsidian";
import type { ConflictPolicy } from "./bulkMetadata";

interface BulkChoiceConfig {
	title: string;
	description: string;
	options: { key: ConflictPolicy; label: string; description: string }[];
}

export function chooseConflictPolicy(app: App, config: BulkChoiceConfig): Promise<ConflictPolicy | null> {
	return new Promise((resolve) => {
		let choice: ConflictPolicy | null = null;
		const modal = new Modal(app).setCloseCallback(() => resolve(choice));
		const group = new SettingGroup(modal.contentEl).setHeading(config.title).addClass("metaedit-bulk-modal");
		group.listEl.createEl("p", { text: config.description, cls: "metaedit-bulk-modal-description" });
		const list = group.listEl.createDiv({ cls: "metaedit-bulk-options" });
		for (const option of config.options) {
			const button = new ButtonComponent(list).onClick(() => {
				choice = option.key;
				modal.close();
			});
			button.buttonEl.addClass("metaedit-bulk-option");
			button.buttonEl.createDiv({ cls: "metaedit-bulk-option-label", text: option.label });
			button.buttonEl.createDiv({ cls: "metaedit-bulk-option-description", text: option.description });
		}
		modal.open();
	});
}

export function confirmOverwrite(app: App, title: string): Promise<boolean> {
	return new Promise((resolve) => {
		let confirmed = false;
		new ConfirmationModal(app)
			.setTitle(title)
			.setContent(
				"Existing values will be replaced wherever the property is present. Bulk edits cannot be undone with Ctrl+Z.",
			)
			.addButton((button) =>
				button
					.setButtonText("Overwrite")
					.setDestructive()
					.setCta()
					.onClick(() => {
						confirmed = true;
					}),
			)
			.setCloseCallback(() => resolve(confirmed))
			.open();
	});
}
