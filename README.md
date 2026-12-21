# MetaEdit for Obsidian

MetaEdit edits your notes' metadata from one menu: YAML properties, inline Dataview `key:: value` fields, and tags. It uses Obsidian's own property widgets, fills in values you type often, edits whole folders at once, and has an API and CLI commands for scripts.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/src/assets/media/fluid-property-create-dark.gif">
  <img alt="Creating a property with MetaEdit's New property modal: typing rati suggests rating, and picking it switches the type from Text to Number." src="website/src/assets/media/fluid-property-create-light.gif">
</picture>

**Documentation: [metaedit.obsidian.guide](https://metaedit.obsidian.guide)**

## Features

- **Edit any property from one picker.** Run "MetaEdit: Run" or right-click a note and choose "Edit Meta". YAML properties open in Obsidian's widgets, and you can change a property's type from the same modal.
- **Create typed properties.** The key autocompletes from your vault, and the value widget follows the key's type.
- **Inline Dataview fields.** Read, edit, add, and delete `key:: value`, `[key:: value]`, and `(key:: value)` fields, including inside Admonition blocks.
- **Move properties** between YAML and inline fields in one write.
- **Tags.** Rename one body `#tag` in place, or edit frontmatter `tags` as a list.
- **Auto Properties.** Pick values for a property from a list you define, as one value or several.
- **Bulk edit.** Set a property on every note in a folder or selection, and choose whether existing values are skipped, merged into a list, or overwritten.
- **Progress Properties.** Keep total, completed, and incomplete task counts up to date.
- **Kanban board helper.** When a card changes lane, write the lane name into the linked note.
- **Hide properties** you don't want in the picker.
- **API and CLI** for Templater, Dataview, other plugins, and the Obsidian CLI.

## Installation

MetaEdit is in Obsidian's community plugin browser. Open **Settings** -> **Community plugins** -> **Browse**, search for **MetaEdit**, then install and enable it.

To install manually, download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/chhoumann/MetaEdit/releases/latest) into `.obsidian/plugins/metaedit/` in your vault, then enable MetaEdit.

MetaEdit 1.12 needs Obsidian 1.13.4 or newer and works on desktop and mobile. Older Obsidian versions get the newest MetaEdit release they support.

## Quick start

1. Open a note and run **MetaEdit: Run** from the command palette.
2. Pick a property to edit it, or pick **New YAML property** to add one.

See the [quick start](https://metaedit.obsidian.guide/getting-started/quick-start/) for a two-minute walkthrough.

## API

```js
const api = app.plugins.plugins["metaedit"].api;

await api.update("status", "done", "Projects/Website.md");
await api.addOrUpdateProperty("rating", 8, file);
await api.addOrUpdateYamlPath("book.progress.page", 217, file);
const status = await api.autoprop("status"); // opens the Auto Property prompt
```

| Method | What it does |
| --- | --- |
| `getPropertyValue(name, file)` | Read one property |
| `getPropertiesInFile(file)` | List every property MetaEdit can read in a note |
| `getFilesWithProperty(name)` | Find notes whose frontmatter has a key |
| `update(name, value, file)` | Change an existing property |
| `createYamlProperty(name, value, file)` | Add a frontmatter property without overwriting |
| `addOrUpdateProperty(name, value, file)` | Update a property, or add it to frontmatter |
| `appendDataviewField(name, value, file, options?)` | Add another inline field |
| `getYamlPath(path, file)` | Read a nested frontmatter value |
| `updateYamlPath(path, value, file)` | Change an existing nested value |
| `addOrUpdateYamlPath(path, value, file, options?)` | Set a nested value, creating parents |
| `autoprop(name)` | Ask the user for an Auto Property value |
| `getAutoProperties()` / `setAutoProperties(list)` | Read or replace Auto Properties |
| `onMetadataChange(callback)` | Subscribe to metadata changes |

`file` is a `TFile` or a vault path. The [API reference](https://metaedit.obsidian.guide/api/overview/) covers every parameter, return value, and error.

## CLI

```sh
obsidian metaedit:read path="Books/Dune.md"
obsidian metaedit:read path="Books/Dune.md" name=status
obsidian metaedit:set path="Books/Dune.md" name=status value="In progress"
```

See [commands and menus](https://metaedit.obsidian.guide/reference/commands-and-menus/#obsidian-cli).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

[GPL-3.0](LICENSE). Made by [Christian B. B. Houmann](https://bagerbach.com).
