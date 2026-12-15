import {type TAbstractFile, type TFile, type TFolder, Plugin} from 'obsidian';
import {MetaEditSettingsTab} from "./Settings/metaEditSettingsTab";
import MetaEditSuggester from "./Modals/metaEditSuggester";
import MetaController from "./metaController";
import {BulkMetadataEditor} from "./bulk/bulkMetadataEditor";
import type {MetaEditSettings} from "./Settings/metaEditSettings";
import {mergeSettings, migrateIgnoredProperties} from "./Settings/settingsMigration";
import {LinkMenu} from "./Modals/LinkMenu";
import type {Property} from "./parser";
import type {IMetaEditApi} from "./IMetaEditApi";
import {MetaEditApi} from "./MetaEditApi";
import {getActiveMarkdownFile} from "./utility";
import {ConsoleErrorLogger} from "./logger/consoleErrorLogger";
import {GuiLogger} from "./logger/guiLogger";
import {log} from "./logger/logManager";
import {OnFileModifyAutomatorManager} from "./automators/onFileModifyAutomatorManager";
import type {IAutomatorManager} from "./automators/IAutomatorManager";
import {SettingsWriter, type SettingsMutationResult} from "./settingsWrites";
import {KanbanHelper} from "./automators/onFileModifyAutomators/kanbanHelper";
import {ProgressPropertyHelper} from "./automators/onFileModifyAutomators/progressPropertyHelper";
import {OnModifyAutomatorType} from "./automators/onFileModifyAutomators/onModifyAutomatorType";

declare const __DEV__: boolean;

export default class MetaEdit extends Plugin {
    public settings: MetaEditSettings;
    public linkMenu: LinkMenu;
    public api: IMetaEditApi;
    public controller: MetaController;
    public bulkEditor: BulkMetadataEditor;
    private automatorManager: IAutomatorManager;
    // Every settings write - the settings tab, the API, and the controller's Auto
    // Property choice persistence - runs through this one serialization point, so two
    // concurrent writers can't lost-update a shared in-memory snapshot and two disk
    // flushes can't complete out of order.
    private readonly settingsWriter = new SettingsWriter(async () => {
        await this.saveData(this.settings);
        this.settingsTab?.syncWithSettings();
    });
    private settingsTab: MetaEditSettingsTab | undefined;

    async onload() {
        this.controller = new MetaController(this.app, this);
        this.bulkEditor = new BulkMetadataEditor(this.app, this);

        await this.loadSettings();

        if (__DEV__) {
            this.addCommand({
                id: 'reloadMetaEdit',
                name: 'Reload (dev)',
                callback: () => { // @ts-expect-error - for this.app.plugins
                    const id: string = this.manifest.id, plugins = this.app.plugins;
                    plugins.disablePlugin(id).then(() => plugins.enablePlugin(id));
                },
            });
        }

        this.addCommand({
            id: 'metaEditRun',
            name: 'Run',
            callback: async () => {
                const file: TFile = getActiveMarkdownFile(this.app);
                if (!file) return;

                await this.runMetaEditForFile(file);
            }
        });

        this.settingsTab = new MetaEditSettingsTab(this.app, this);
        this.addSettingTab(this.settingsTab);
        this.linkMenu = new LinkMenu(this);

        if (this.settings.UIElements.enabled) {
            this.linkMenu.registerEvent();
        }

        this.api = new MetaEditApi(this).make();

        log.register(new ConsoleErrorLogger())
			.register(new GuiLogger(this));

        this.automatorManager = new OnFileModifyAutomatorManager(this).startAutomators();
        this.toggleAutomators();
    }

    public toggleAutomators() {
        if (this.settings.KanbanHelper.enabled)
            this.automatorManager.attach(new KanbanHelper(this));
        else
            this.automatorManager.detach(OnModifyAutomatorType.KanbanHelper);

        if (this.settings.ProgressProperties.enabled)
            this.automatorManager.attach(new ProgressPropertyHelper(this));
        else
            this.automatorManager.detach(OnModifyAutomatorType.ProgressProperties);
    }

    public async runMetaEditForFile(file: TFile) {
        const data: Property[] = await this.controller.getPropertiesInFile(file);
        if (!data) return;

        const suggester: MetaEditSuggester = new MetaEditSuggester(this.app, this, data, file, this.controller);
        suggester.open();
    }

    onunload() {
        this.linkMenu.unregisterEvent();
    }

    async loadSettings() {
        const loaded = await this.loadData();
        this.settings = mergeSettings(loaded);

        // Persist only when a migration needs to normalize stored data, so a
        // normal load stays read-only.
        if (migrateIgnoredProperties(loaded, this.settings)) {
            await this.saveSettings();
        }
    }

    async saveSettings() {
        await this.settingsWriter.save();
    }

    /**
     * Atomically read-modify-write the settings, serialized with every other settings
     * write. `mutate` runs at the head of the write queue - so it re-reads the freshest
     * `this.settings` and no other writer can interleave between its read and the save -
     * and applies its change in place. It returns a rollback to undo the in-memory
     * change if the disk write fails, or `false` to skip the write when nothing changed.
     *
     * Use this for any read-modify-write of shared settings (e.g. appending an Auto
     * Property choice) instead of mutating `settings` and calling `saveSettings()`
     * separately, which would race a concurrent writer.
     */
    public updateSettings(mutate: () => SettingsMutationResult): Promise<void> {
        return this.settingsWriter.update(mutate);
    }

    public getFilesWithProperty(property: string): TFile[] {
        const markdownFiles = this.app.vault.getMarkdownFiles();
        const files: TFile[] = [];

        markdownFiles.forEach(file => {
            const fileCache = this.app.metadataCache.getFileCache(file);

            if (fileCache) {
                const fileFrontmatter = fileCache.frontmatter;

                // Match on key PRESENCE, not truthiness, so a note that defines
                // the property with a falsy value (false, 0, "", null) is still
                // returned. A truthy check silently dropped `published: false`.
                if (fileFrontmatter && Object.prototype.hasOwnProperty.call(fileFrontmatter, property)) {
                    files.push(file);
                }
            }
        });

        return files;
    }

    public async runMetaEditForFolder(targetFolder: TFolder) {
        const files = this.bulkEditor.collectFromFolder(targetFolder);
        await this.bulkEditor.run(files, `${targetFolder.name} (and subfolders)`);
    }

    public async runBulkEditForSelection(selection: TAbstractFile[]) {
        const files = this.bulkEditor.collectFromSelection(selection);
        const scope = files.length === 1 ? files[0].name : `${selection.length} selected items`;
        await this.bulkEditor.run(files, scope);
    }
}
