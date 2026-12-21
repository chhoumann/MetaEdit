---
title: What's new in 1.12
description: "The changes in MetaEdit 1.10 through 1.12.2 for anyone upgrading from 1.9: type switching, a new settings tab, CLI commands, the property right-click menu, and safer writes."
sidebar:
  label: "What's new in 1.12"
---

MetaEdit 1.12.2 is the current release. This page covers what changed since 1.9.0. Release-by-release notes are in the [changelog](/help/changelog/).

:::caution[Requires Obsidian 1.13.4 or newer]
Since 1.11.0, MetaEdit needs Obsidian 1.13.4 or newer. On Obsidian 1.12.7 to 1.13.3 the updater keeps you on MetaEdit 1.10.3 until you update Obsidian.
:::

## Change a property's type while you edit it (1.10.0)

The "Edit {key}" modal has a type pill on the left, like the create modal. Click it, or press `⌘/Ctrl+Y`, to switch between Text, List, Number, Checkbox, Date, and Date & time.

![The "Edit status" modal with the type menu open under the Text pill](../../../assets/media/native-edit-type-menu-light.png)
![The "Edit status" modal with the type menu open under the Text pill](../../../assets/media/native-edit-type-menu-dark.png)

The value carries across when the new type can hold it, so a text `2026-08-03` opens in the date picker already filled in. Nothing is written until you select **Save**. Saving writes the value in the new shape and sets the type in Obsidian's vault-wide property types, so every note with that key uses the new widget. See [change a property's type](/guides/edit-properties/#change-a-propertys-type).

## Admonition fields are read again (1.10.3)

Inline fields inside Admonition `ad-*` blocks show up in the picker again. Ordinary code blocks, including code samples nested inside an Admonition, are still skipped.

## A new settings tab (1.11.0)

The settings tab now uses Obsidian's own settings components, so it looks like the rest of Obsidian and shows up in settings search.

![MetaEdit's settings tab with three groups: Editing, Menu, and Automation](../../../assets/media/settings-tab-light.png)
![MetaEdit's settings tab with three groups: Editing, Menu, and Automation](../../../assets/media/settings-tab-dark.png)

- Settings sit in three groups: **Editing**, **Menu**, and **Automation**.
- Each list has its own page with a count, and a list's row only shows while its feature is on.
- Some labels changed:

| Before | Now |
| --- | --- |
| UI Elements | Right-click menu |
| Edit Meta menu | Hide properties |
| Edit Mode: All Single, All Multi, Some Multi | Edit mode: One value, List, List for chosen properties |

Your settings carry over unchanged. On the list pages you can no longer rename an entry; remove it and add it again. See the [settings reference](/reference/settings/).

## Smaller 1.11.0 changes

- In **Edit aliases**, typing `[[` suggests notes to link. Saving writes the alias as a link, such as `"[[Reading list]]"`.
- The edit and create prompts open with focus in the field you type into, on Obsidian 1.13 and newer.
- Turning on Progress properties and the Kanban board helper together no longer shows an error notice. Warnings now say `(WARNING)` instead of `(ERROR)`.

## Edit Meta from the property menu, and CLI commands (1.12.0)

On Obsidian 1.16 and newer, right-click a single property in the Properties view and choose **Edit Meta** to open MetaEdit's editor for it.

With the Obsidian CLI you can read and set properties from a terminal:

```sh
obsidian metaedit:read path="Books/Dune.md"
obsidian metaedit:read path="Books/Dune.md" name=status
obsidian metaedit:set path="Books/Dune.md" name=status value="In progress"
```

See [commands and menus](/reference/commands-and-menus/#obsidian-cli) for what each command accepts.

MetaEdit also skips files it shouldn't touch: attachments and files outside the vault are ignored by the menus, the API, and the automators.

## Safer writes (1.11.1 to 1.12.1)

These fixes change what happens to your notes, so they're worth knowing about:

- **Deleting an inline field removes the one you picked.** Before, MetaEdit removed the first line that matched the key, which could be a different occurrence or an example inside a code block.
- **Transforms happen in one write.** "Transform to YAML ⇄ Dataview" moves the value in a single write, so a note never ends up with both copies or neither. It refuses instead of guessing when the destination already has the key or the value can't be represented there. See [delete and transform](/guides/delete-and-transform/).
- **Your own typing isn't lost.** Inline field and tag edits are applied to the note's current content inside Obsidian's write, so text you typed a moment before survives.
- **Progress Properties write numbers.** A YAML count is now `done: 2`, not `done: "2"`, and an unchanged count isn't rewritten.
- **One failing note doesn't stop the automators.** A note that errors is logged, and the rest of the queue still runs.
- **Disabling MetaEdit cancels pending automation.**

## Upgrading from 1.8

Version 1.9.0 brought native property widgets, the type-aware create modal, bulk edit, Auto Property upgrades, and rebuilt tag editing. It also changed how tag renames work. The [1.9.0 changelog entry](/help/changelog/#190-2026-07-01) lists everything, including the breaking changes.
