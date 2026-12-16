---
title: Commands and menus
description: Use MetaEdit from the command palette, the Obsidian CLI, or a right-click menu.
sidebar:
  order: 1
---

Use the property picker to edit a vault Markdown note, or select files and folders for a [bulk edit](/guides/bulk-edit/). You can also read and set properties from the Obsidian CLI.

## Command palette

| Command | ID | What it does |
| --- | --- | --- |
| "MetaEdit: Run" | `metaedit:metaEditRun` | Opens the property picker for the active markdown note |

The command is registered as "Run", so the command palette displays it with the plugin-name prefix: "MetaEdit: Run". Use the full id `metaedit:metaEditRun` when you bind a hotkey programmatically, build an Obsidian URI, or trigger it from another plugin:

```js
app.commands.executeCommandById("metaedit:metaEditRun");
```

:::note[No active markdown note]
If the active file is not a markdown note (a PDF or canvas is focused, or no file is open), the command silently does nothing. The only trace is a developer-console message: "MetaEdit: no active markdown file." No notice is shown.
:::

## Obsidian CLI

With MetaEdit enabled, use a vault-relative path including `.md`. If you have multiple vaults open, put `vault="My Vault"` before the command.

```sh
obsidian metaedit:read path="Books/Dune.md"
obsidian metaedit:read path="Books/Dune.md" name=status
obsidian metaedit:set path="Books/Dune.md" name=status value="In progress"
```

- `metaedit:read` returns a JSON array with each property's name, type, and value. Pass `name` to read one JSON value, including `false`, `0`, or `null`. A missing name in the note returns an error.
- `metaedit:set` updates a text field or creates a missing key in frontmatter. A matching YAML key takes priority over an inline field. For repeated inline fields, the command updates every occurrence. It refuses to overwrite numbers, booleans, lists, objects, and body tags with text. Success returns the note path and property name as JSON.
- Both commands report an error for missing notes, external files, and attachments. Check the command output for an `Error:` message before parsing JSON.

## Context menu items

MetaEdit adds up to three items to Obsidian's right-click menus, all with a pencil icon.

![The file explorer context menu on Dune.md showing the "Edit Meta" item with a pencil icon, next to an open note with native properties, inline Dataview fields, and a task list](../../../assets/media/edit-meta-file-menu.png)

| Menu item | Where it appears | Visible when |
| --- | --- | --- |
| "Edit Meta" | Right-click on a file in the file explorer, on an internal link in a note, or on a day in the Calendar plugin | The target is a single `.md` file |
| "Edit Meta" | Right-click a single property in the active note on Obsidian 1.16+ | The property is editable and visible in MetaEdit |
| "Bulk edit metadata in this folder (and subfolders)" | Right-click on a folder in the file explorer | The folder contains at least one markdown file at any depth |
| "Bulk edit metadata in selected notes" | Right-click on a multi-selection in the file explorer | The selection contains at least one `.md` file, or a folder containing markdown at any depth |

### "Edit Meta"

From a file, link, or calendar day, this opens the [property picker](#the-property-picker) for the clicked note. The note can be closed.

On Obsidian 1.16 and later, right-click one property in the active note and choose "Edit Meta" to open its editor directly. The action stays hidden for multiple properties, Bases columns, and [hidden rows](#rows-that-are-hidden).

### "Bulk edit metadata in this folder (and subfolders)"

Collects every `.md` file in the folder, recursing into subfolders, and starts the [bulk edit](/guides/bulk-edit/) flow. The first prompt shows the scope as `<folder name> (and subfolders)`. Folders with no markdown anywhere beneath them do not show the item.

### "Bulk edit metadata in selected notes"

Select multiple files or folders in the file explorer (Ctrl/Cmd-click or Shift-click), then right-click the selection. Selected folders are expanded recursively, non-markdown files are ignored, and duplicates are edited once. The scope label in the first prompt is the note's name when exactly one note resolves, otherwise `<N> selected items`.

:::caution[All three items share one toggle]
Turning off the ["Right-click menu" setting](/reference/settings/#right-click-menu) immediately removes all MetaEdit actions from context menus, including both bulk items.
:::

## The property picker

Both "MetaEdit: Run" and the file menu’s "Edit Meta" action open the property picker, a fuzzy-search modal over everything editable in the note.

![The property picker over a note, with bold "New YAML property" and "New Dataview field" rows, property rows with trash and transform icons on the right, and the tag-rename footer hint](../../../assets/media/suggester-row-actions.png)

### Row order

1. "New YAML property" - always first, shown bold. Opens the type-aware [creation flow](/guides/create-properties/).
2. "New Dataview field" - always second, shown bold. Prompts for a name and value, then appends a `key:: value` line to the note body.
3. The note's properties, in parse order: body `#tags`, then YAML frontmatter properties, then inline Dataview fields.

When the same body tag appears more than once, each occurrence gets its own row, disambiguated as `#tag (line N, i/n)` so you can pick the exact one to edit. See [edit tags](/guides/edit-tags/).

### Rows that are hidden

- Properties filtered by the ["Hide properties" setting](/reference/settings/#hide-properties): exact-name matches from the "Hidden properties" list, and all body-tag rows when "Hide file tags" is on. Nothing is filtered while "Hide properties" is off, and filtering never deletes data.
- YAML values that are parent containers (an object, or a list containing objects or lists) are always hidden - they cannot be edited as a single value.

### Row actions

Property rows that support structure editing show two flush-right icon buttons:

| Icon | Tooltip | What it does |
| --- | --- | --- |
| Trash | "Delete property" | Deletes the property from the note and closes the picker |
| Replace | "Transform to YAML ⇄ Dataview" | Converts between a frontmatter property and an inline `key:: value` field |

The buttons are click or tap only - there is no keyboard shortcut for them. Body-tag rows and nested YAML rows show no action buttons. See [delete and transform](/guides/delete-and-transform/).

### Footer and keyboard

The picker footer shows one permanent instruction: `#tag - rename in this note · vault-wide: Tag pane`. MetaEdit renames a tag occurrence in the current note only; vault-wide renames belong to Obsidian's Tag pane.

Standard fuzzy-modal keys apply: type to filter, Up/Down to move, Enter to choose, Esc to close.

## What MetaEdit deliberately does not add

- **No ribbon icon.** Open the picker from the command palette, a hotkey, or a file menu.
- **No bulk edit command.** Bulk edit is context-menu only - right-click a folder or a selection.
- **No vault-wide tag rename.** Tag edits touch one occurrence in one note; use Obsidian's Tag pane for the whole vault.

## Related pages

- [Quick start](/getting-started/quick-start/) - a first tour of the picker
- [Settings reference](/reference/settings/) - every toggle that shapes these menus
- [Notices and error messages](/reference/notices/) - what each popup means
