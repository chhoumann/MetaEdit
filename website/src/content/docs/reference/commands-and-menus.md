---
title: Commands and menus
description: Every way to use MetaEdit, from the command palette and right-click menus to the property picker and the Obsidian CLI.
sidebar:
  label: "Commands and menus"
---

## Command palette

| Command | ID | What it does |
| --- | --- | --- |
| "MetaEdit: Run" | `metaedit:metaEditRun` | Opens the property picker for the active Markdown note |

Use the ID to bind a hotkey programmatically, build an Obsidian URI, or run the command from another plugin:

```js
app.commands.executeCommandById("metaedit:metaEditRun");
```

:::note[No active note]
When the active file isn't a vault Markdown note, for example a PDF, a canvas, or nothing at all, the command does nothing. The developer console logs `MetaEdit: (LOG) MetaEdit: no active markdown file.` at the Verbose level.
:::

## Right-click menus

MetaEdit adds these items to Obsidian's right-click menus, each with a pencil icon:

![The file explorer right-click menu on Dune with "Edit Meta" and its pencil icon between "Show in system explorer" and "Rename...", next to the open note with its properties, a #book-club tag, and the inline owner and due fields](../../../assets/media/edit-meta-file-menu-light.png)
![The file explorer right-click menu on Dune with "Edit Meta" and its pencil icon between "Show in system explorer" and "Rename...", next to the open note with its properties, a #book-club tag, and the inline owner and due fields](../../../assets/media/edit-meta-file-menu-dark.png)

| Item | Where | Shown when |
| --- | --- | --- |
| "Edit Meta" | A file in the file explorer, an internal link in a note, or a day in the Calendar plugin | The target is a vault Markdown note |
| "Edit Meta" | A property in the Properties view, on Obsidian 1.16 and newer | One property is selected and it's editable and not hidden |
| "Bulk edit metadata in this folder (and subfolders)" | A folder in the file explorer | The folder has a Markdown note at any depth |
| "Bulk edit metadata in selected notes" | A multi-selection in the file explorer | The selection has a Markdown note, directly or in a folder |

### "Edit Meta" on a note

Opens the [property picker](#the-property-picker) for that note. The note doesn't have to be open.

### "Edit Meta" on a property

Opens the editor for that one property, skipping the picker. It isn't offered for multiple selected properties, for Bases columns, for properties hidden with ["Hide properties"](/reference/settings/#hide-properties), or for keys whose value is an object or a list of objects.

### "Bulk edit metadata in this folder (and subfolders)"

Collects every `.md` file in the folder and its subfolders and starts [bulk edit](/guides/bulk-edit/).

### "Bulk edit metadata in selected notes"

Select files or folders in the file explorer with Ctrl/Cmd-click or Shift-click, then right-click. Folders are searched to any depth, other files are ignored, and a note found twice is edited once.

:::caution[One switch for all of them]
Turning off ["Right-click menu"](/reference/settings/#right-click-menu) removes every MetaEdit item from the right-click menus right away.
:::

## The property picker

"MetaEdit: Run" and "Edit Meta" on a note open the property picker, a searchable list of everything you can edit in the note.

![The property picker over the Dune note: the bold "New YAML property" and "New Dataview field" rows, the #book-club tag row, YAML rows from author to tags, and the inline owner and due rows, each property row with delete and transform icons, above the footer hint "#tag rename in this note · vault-wide: Tag pane"](../../../assets/media/property-picker-light.png)
![The property picker over the Dune note: the bold "New YAML property" and "New Dataview field" rows, the #book-club tag row, YAML rows from author to tags, and the inline owner and due rows, each property row with delete and transform icons, above the footer hint "#tag rename in this note · vault-wide: Tag pane"](../../../assets/media/property-picker-dark.png)

### Rows

1. "New YAML property", in bold. Opens the [create modal](/guides/create-properties/).
2. "New Dataview field", in bold. Asks for a name and value and adds `key:: value` to the body.
3. The note's body `#tags`, then YAML properties, then inline fields.

A tag that appears more than once gets a row per occurrence, labeled like `#tag (line N, i/n)`. See [edit tags](/guides/edit-tags/).

### Rows that are hidden

- Properties listed under ["Hidden properties"](/reference/settings/#hidden-properties) while "Hide properties" is on, and all body tags when "Hide file tags" is on. Hiding never deletes data.
- YAML values that are an object, or a list with objects or lists in it. Their nested values have their own rows.

### Row buttons

| Icon | Tooltip | What it does |
| --- | --- | --- |
| Trash | "Delete property" | Deletes the property and closes the picker |
| Arrows | "Transform to YAML ⇄ Dataview" | Moves the property between frontmatter and an inline field |

Top-level YAML properties and inline fields have them. Tags and nested YAML rows don't. See [delete and transform](/guides/delete-and-transform/).

### Footer and keys

The footer reads "#tag rename in this note · vault-wide: Tag pane". Type to filter, use Up and Down to move, Enter to pick, and Escape to close.

## Obsidian CLI

With MetaEdit enabled and the [Obsidian CLI](https://obsidian.md/help/cli) set up, you can read and set properties from a terminal. Pass a vault path that includes `.md`. With more than one vault open, put `vault="My Vault"` before the command.

```sh
obsidian metaedit:read path="Books/Dune.md"
obsidian metaedit:read path="Books/Dune.md" name=status
obsidian metaedit:set path="Books/Dune.md" name=status value="In progress"
```

### `metaedit:read`

| Option | Required | Meaning |
| --- | --- | --- |
| `path` | Yes | Vault path of the note, including `.md` |
| `name` | No | One property to read |

Without `name`, it prints a JSON array of `{ "name", "type", "value" }` objects, where `type` is `"YAML"`, `"Dataview"`, or `"Tag"`. With `name`, it prints that property's value as JSON, including `false`, `0`, and `null`. A name the note doesn't have is an error.

### `metaedit:set`

| Option | Required | Meaning |
| --- | --- | --- |
| `path` | Yes | Vault path of the note, including `.md` |
| `name` | Yes | The property to set |
| `value` | Yes | The new text value |

- If the note has a YAML key with that name, it's updated. Otherwise an inline field with that name is updated, every occurrence of it. If neither exists, the key is added to frontmatter.
- It only writes text. It refuses to replace a number, boolean, list, object, or body tag, and it refuses multi-line values for inline fields.
- On success it prints `{ "path", "name" }` as JSON.

Both commands fail with an `Error:` message for a missing note, an attachment, a file outside the vault, or a reserved name like `__proto__`. Check for it before parsing the output as JSON.

## What MetaEdit doesn't add

- **A ribbon icon.** Use the command palette, a hotkey, or a right-click menu.
- **A bulk edit command.** Bulk edit is only in the file explorer's right-click menu.
- **Vault-wide tag rename.** Use Obsidian's Tag pane.

## Related pages

- [Quick start](/getting-started/quick-start/)
- [Settings reference](/reference/settings/)
- [Notices and error messages](/reference/notices/)
