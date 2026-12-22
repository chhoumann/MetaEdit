---
title: Commands and menus
description: Every way to open MetaEdit, what the buttons and keys in its menu do, and the commands for the Obsidian CLI.
---

There are three ways in, and they all lead to the same menu.

| Do this | To |
| --- | --- |
| Run **MetaEdit: Run** from the command palette | Edit the note you're in |
| Right-click a note or a link and choose **Edit Meta** | Edit that note without opening it |
| Right-click a folder and choose **Bulk edit metadata in this folder (and subfolders)** | [Change every note in it](/guides/bulk-edit/) |

![Right-clicking the note Dune in the file explorer, with Edit Meta highlighted in the menu](../../../assets/media/edit-meta-file-menu-light.png)
![Right-clicking the note Dune in the file explorer, with Edit Meta highlighted in the menu](../../../assets/media/edit-meta-file-menu-dark.png)

To bulk edit a few notes instead of a folder, select them with `Ctrl/⌘`-click, right-click, and choose **Bulk edit metadata in selected notes**.

**Edit Meta** also shows up on days in the Calendar plugin. On Obsidian 1.16 and newer, it's there when you right-click a single property at the top of a note, and takes you straight to that property.

If you'd rather not have these, turn off [Right-click menu](/reference/settings/#open-metaedit-with-a-right-click).

## In the menu

![The MetaEdit menu over the Dune note, with a trash can and arrows at the end of each property row](../../../assets/media/property-picker-light.png)
![The MetaEdit menu over the Dune note, with a trash can and arrows at the end of each property row](../../../assets/media/property-picker-dark.png)

| Use | To |
| --- | --- |
| Typing | Narrow the list |
| Up, Down, and Enter | Move and pick |
| Trash can | [Delete the property](/guides/delete-and-transform/#delete) |
| Arrows | [Move it](/guides/delete-and-transform/#move) between the top of the note and the text |
| Escape | Close |

Wondering why something isn't listed? See [what shows up in the menu](/concepts/what-metaedit-can-edit/).

## Obsidian CLI

You can also read and change properties from a terminal, using the [Obsidian CLI](https://obsidian.md/help/cli) on a computer where MetaEdit is enabled.

```sh
obsidian metaedit:read path="Books/Dune.md"
obsidian metaedit:read path="Books/Dune.md" name=status
obsidian metaedit:set path="Books/Dune.md" name=status value="In progress"
```

The path starts at the top of your vault and ends in `.md`. If more than one vault is open, put `vault="My Vault"` before the command.

### `metaedit:read`

Without a name, it prints every property in the note as a JSON array. Each item has a `name`, a `value`, and a `type`, which is `"YAML"`, `"Dataview"`, or `"Tag"`.

With `name=status`, it prints only that value, also as JSON. A name the note doesn't have is an error.

### `metaedit:set`

Sets a property to some text. If the note has the property at the top, that one changes. If not, inline fields with the name change, all of them. If there are none, the property is added at the top.

It only writes text. To protect your data, it won't replace a number, a checkbox, a list, a group, or a tag, and it won't put several lines into an inline field. When it works, it prints the `path` and `name` as JSON.

Both commands print a line starting with `Error:` when something is wrong, so check for that before you parse the output.

## Run it from another plugin

The command's ID is `metaedit:metaEditRun`:

```js
app.commands.executeCommandById("metaedit:metaEditRun");
```
