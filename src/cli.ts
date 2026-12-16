import type MetaEdit from "./main";
import { MetaType } from "./Types/metaType";
import { isMarkdownNote } from "./utility";
import { isReservedFrontmatterKey } from "./yamlPath";

export function registerCliCommands(plugin: MetaEdit): void {
	if (typeof plugin.registerCliHandler !== "function") return;

	const path = { value: "<path>", description: "Vault path including .md", required: true };
	const name = { value: "<name>", description: "Exact property name" };

	function resolveNote(path: string) {
		if (!path?.trim()) throw new Error("Missing note path.");
		const file = plugin.app.vault.getFileByPath(path);
		if (!isMarkdownNote(file)) throw new Error(`Vault Markdown note not found: ${path}`);
		return file;
	}

	plugin.registerCliHandler(
		"metaedit:read",
		"List note properties or read one value as JSON",
		{ path, name },
		async ({ path, name }) => {
			const file = resolveNote(path);
			if (name !== undefined) {
				const value = await plugin.api.getPropertyValue(name, file);
				if (value === undefined) throw new Error(`Property not found: ${name}`);
				return JSON.stringify(value);
			}
			const properties = await plugin.api.getPropertiesInFile(file);
			return JSON.stringify(
				properties.map(({ key, type, content }) => ({ name: key, type: MetaType[type], value: content })),
			);
		},
	);

	plugin.registerCliHandler(
		"metaedit:set",
		"Set a text property or add it to frontmatter",
		{
			path,
			name: { ...name, required: true },
			value: { value: "<text>", description: "New text value", required: true },
		},
		async ({ path, name, value }) => {
			const file = resolveNote(path);
			if (!name?.trim() || isReservedFrontmatterKey(name)) throw new Error("Invalid property name.");
			if (value === undefined) throw new Error("Missing property value.");
			const properties = await plugin.api.getPropertiesInFile(file);
			const target =
				properties.find((p) => p.key === name && !p.isVirtual) ?? properties.find((p) => p.key === name);
			if (target?.type === MetaType.Dataview && /[\r\n]/.test(value))
				throw new Error("Inline values must be a single line.");
			const requireText = (current: unknown) => {
				if (target?.type === MetaType.Tag || (current != null && typeof current !== "string")) {
					throw new Error(`Not a text property: ${name}`);
				}
			};
			requireText(target?.content);
			await plugin.controller.updatePropertyInFile(
				target ?? { key: name, type: MetaType.YAML },
				value,
				file,
				requireText,
			);
			return JSON.stringify({ path: file.path, name });
		},
	);
}
