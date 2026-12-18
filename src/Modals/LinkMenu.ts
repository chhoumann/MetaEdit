import { isMarkdownNote } from "../utility";
import type MetaEdit from "../main";
import { isNativeEditableYamlProperty } from "../typedProperties/nativePropertyTypes";
import { isYamlParentContainerValue } from "../yamlPath";
import { Notice, requireApiVersion, type EventRef, type Menu, type TAbstractFile, type TFile, TFolder } from "obsidian";

export class LinkMenu {
	private readonly eventRefs: EventRef[] = [];

	constructor(private plugin: MetaEdit) {}

	public registerEvent(): void {
		if (this.eventRefs.length) return;
		const { workspace } = this.plugin.app;
		this.eventRefs.push(
			workspace.on("file-menu", (menu, file, source) => this.onMenuOpenCallback(menu, file, source)),
			workspace.on("files-menu", (menu, files, source) => this.onFilesMenuOpenCallback(menu, files, source)),
		);
		if (requireApiVersion("1.16.0")) {
			this.eventRefs.push(
				workspace.on("property-menu", (menu, properties, source) =>
					this.onPropertyMenu(menu, properties, source),
				),
			);
		}
		for (const ref of this.eventRefs) this.plugin.registerEvent(ref);
	}

	public unregisterEvent(): void {
		for (const ref of this.eventRefs) this.plugin.app.workspace.offref(ref);
		this.eventRefs.length = 0;
	}

	private onPropertyMenu(menu: Menu, properties: string[], source: string) {
		const { workspace, metadataCache } = this.plugin.app;
		if (source !== "property-editor" || properties.length !== 1) return;
		const file = workspace.getActiveFile();
		if (!isMarkdownNote(file)) return;

		const [key] = properties;
		const ignored = this.plugin.settings.IgnoredProperties;
		if (ignored.enabled && ignored.properties.includes(key)) return;
		const frontmatter = metadataCache.getFileCache(file)?.frontmatter;
		if (
			!frontmatter ||
			!Object.prototype.hasOwnProperty.call(frontmatter, key) ||
			isYamlParentContainerValue(frontmatter[key])
		)
			return;

		menu.addItem((item) => {
			item.setIcon("pencil").setTitle("Edit Meta");
			item.onClick(async () => {
				try {
					const data = await this.plugin.controller.getPropertiesInFile(file);
					const property = data.find((p) => p.key === key && isNativeEditableYamlProperty(p));
					if (property && workspace.getActiveFile() === file) {
						await this.plugin.controller.editMetaElement(property, data, file);
					}
				} catch (error) {
					new Notice(`MetaEdit could not edit '${key}': ${error instanceof Error ? error.message : error}`);
				}
			});
		});
	}

	private onMenuOpenCallback(menu: Menu, file: TAbstractFile, source: string) {
		const bCorrectSource: boolean =
			source === "link-context-menu" ||
			source === "calendar-context-menu" ||
			source == "file-explorer-context-menu";
		if (bCorrectSource) {
			if (isMarkdownNote(file)) {
				this.addFileOptions(menu, file);
			}
			if (file instanceof TFolder && this.folderHasMarkdown(file)) {
				this.addFolderOptions(menu, file);
			}
		}
	}

	private onFilesMenuOpenCallback(menu: Menu, files: TAbstractFile[], source: string) {
		if (source !== "file-explorer-context-menu") return;
		if (!Array.isArray(files) || files.length === 0) return;

		const hasMarkdown = files.some((f) => isMarkdownNote(f) || (f instanceof TFolder && this.folderHasMarkdown(f)));
		if (!hasMarkdown) return;

		menu.addItem((item) => {
			item.setIcon("pencil");
			item.setTitle("Bulk edit metadata in selected notes");
			item.onClick(async () => {
				await this.plugin.runBulkEditForSelection(files);
			});
		});
	}

	// The bulk flow recurses into subfolders, so the menu must appear whenever a
	// folder contains markdown at any depth - not only as a direct child.
	private folderHasMarkdown(folder: TFolder): boolean {
		return (
			folder.children?.some(
				(child) => isMarkdownNote(child) || (child instanceof TFolder && this.folderHasMarkdown(child)),
			) ?? false
		);
	}

	private addFileOptions(menu: Menu, file: TFile) {
		menu.addItem((item) => {
			item.setIcon("pencil");
			item.setTitle("Edit Meta");
			item.onClick(async () => {
				await this.plugin.runMetaEditForFile(file);
			});
		});
	}

	private addFolderOptions(menu: Menu, folder: TFolder) {
		menu.addItem((item) => {
			item.setIcon("pencil");
			item.setTitle("Bulk edit metadata in this folder (and subfolders)");
			item.onClick(async () => {
				await this.plugin.runMetaEditForFolder(folder);
			});
		});
	}
}
