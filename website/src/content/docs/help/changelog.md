---
title: Changelog
description: MetaEdit version history, with each release's date, minimum Obsidian version, and user-facing changes.
sidebar:
  order: 3
---

Every MetaEdit release, newest first. Commit-level notes are on the [GitHub releases page](https://github.com/chhoumann/MetaEdit/releases).

| Version | Date | Minimum Obsidian |
| ------- | ---- | ---------------- |
| [1.12.2](#1122-2026-12-19) | 2026-12-19 | 1.13.4 |
| [1.12.1](#1121-2026-12-17) | 2026-12-17 | 1.13.4 |
| [1.12.0](#1120-2026-12-16) | 2026-12-16 | 1.13.4 |
| [1.11.1](#1111-2026-12-15) | 2026-12-15 | 1.13.4 |
| [1.11.0](#1110-2026-10-24) | 2026-10-24 | 1.13.4 |
| [1.10.3](#1103-2026-07-13) | 2026-07-13 | 1.12.7 |
| [1.10.2](#1102-2026-07-11) | 2026-07-11 | 1.12.7 |
| [1.10.1](#1101-2026-07-04) | 2026-07-04 | 1.12.7 |
| [1.10.0](#1100-2026-07-04) | 2026-07-04 | 1.12.7 |
| [1.9.0](#190-2026-07-01) | 2026-07-01 | 1.12.7 |
| [1.8.4](#184-2026-01-22) | 2026-01-22 | 1.4.1 |
| [1.8.3](#183-2026-01-22) | 2026-01-22 | 1.4.1 |
| [1.8.2](#182-2023-07-30) | 2023-07-30 | 1.4.1 |
| [1.8.1](#181-2023-07-30) | 2023-07-30 | 1.4.1 |
| [1.8.0](#180-2023-03-02) | 2023-03-02 | 0.12.0 |

## 1.12.2 (2026-12-19)

Maintenance release with no change in behavior. The property right-click menu is only registered on Obsidian 1.16 and newer, where Obsidian provides it, and the picker's row-action styling no longer uses the CSS `:has()` selector.

## 1.12.1 (2026-12-17)

- Every edit is one write. Progress Properties, the Kanban board helper, and "Transform to YAML ⇄ Dataview" used to make two or three writes, so a failure partway could leave a note half-updated. Now a failed edit leaves the note untouched.
- Progress Properties write YAML counts as numbers (`done: 1`, not `done: "1"`) and skip the write when no count changed.
- A note that makes an automator fail is logged, and the rest of the queue still runs. Before, one failing note stopped every note queued behind it.
- Reserved keys (`__proto__`, `constructor`, `prototype`) are refused by the write itself, so no code path can skip the check.

## 1.12.0 (2026-12-16)

- **Edit Meta on a property.** On Obsidian 1.16 and newer, right-click one property in the Properties view and choose "Edit Meta" to open its editor.
- **Obsidian CLI commands.** `metaedit:read` lists a note's properties or reads one as JSON, and `metaedit:set` sets a text property. See [commands and menus](/reference/commands-and-menus/#obsidian-cli).
- The bulk edit conflict chooser and overwrite confirmation use Obsidian's native modal components.
- Attachments and files outside the vault are skipped by the menus, the API, metadata callbacks, and the automators. API calls treat them like missing files.
- Inline field and tag edits are applied to the note's current content inside Obsidian's write, so a change made a moment earlier, by you or another plugin, is no longer lost.
- Disabling MetaEdit cancels queued Progress Properties and Kanban updates.

## 1.11.1 (2026-12-15)

- Deleting an inline field removes the occurrence you picked, and keeps the rest of the line, other occurrences, and code-block examples intact.
- "Transform to YAML ⇄ Dataview" keeps the source until the destination is written, and refuses when the destination already has the key or can't represent the value.
- A property whose value happens to equal "New YAML property" or "New Dataview field" opens for editing instead of starting a create flow.

## 1.11.0 (2026-10-24)

Requires **Obsidian 1.13.4 or newer** (up from 1.12.7).

- **New settings tab** built on Obsidian's settings components, in three groups: Editing, Menu, and Automation. Lists open as their own pages, and Obsidian's settings search finds MetaEdit's settings. Several labels were renamed; see [what's new](/getting-started/whats-new/#a-new-settings-tab-1110).
- **Link suggestions in Edit aliases.** Typing `[[` suggests notes, and the alias is saved as a link.
- The edit and create prompts keep keyboard focus in the field on Obsidian 1.13 and newer.
- Turning on Progress properties and the Kanban board helper together no longer shows an error notice. Warnings are labeled `(WARNING)`.

## 1.10.3 (2026-07-13)

Inline fields inside Admonition `ad-*` blocks are read again. Ordinary code blocks, including code nested inside an Admonition, stay excluded.

## 1.10.2 (2026-07-11)

Test tooling only. No change to the plugin.

## 1.10.1 (2026-07-04)

The edit and create rows keep 4px of space inside Obsidian's focus ring, so the type pill and wrapped list chips no longer touch it.

## 1.10.0 (2026-07-04)

- **Change a property's type from the edit modal.** Click the type pill or press `⌘/Ctrl+Y`. The value carries across where the new type can hold it, and saving also sets the vault-wide property type. See [change a property's type](/guides/edit-properties/#change-a-propertys-type).
- Switching away from a List or Tags widget no longer drops its chips.
- The singular `tag` key opens Obsidian's tags widget when you edit it.

## 1.9.0 (2026-07-01)

The biggest release in years. Read the [full 1.9.0 notes on GitHub](https://github.com/chhoumann/MetaEdit/releases/tag/1.9.0).

### Features

- **Native property editing.** Picking a property opens the widget Obsidian's Properties view would use. See [edit properties with native widgets](/guides/edit-properties/).
- **Type-aware creation.** "New YAML property" opens a one-row modal: the key autocompletes from the vault, the widget follows the key's known type, and a hint offers "Change to Date" or "Change to Number" when a value looks mistyped. See [create new properties](/guides/create-properties/).
- **Bulk edit.** Right-click a folder or a selection, name a property and value, and choose how to handle notes that already have it. See [bulk edit](/guides/bulk-edit/).
- **Auto Properties upgrades.** Multi-select written as YAML lists, descriptions in the value prompt, values you can save from the prompt, and pasting a list into settings. See [Auto Properties](/guides/auto-properties/).
- **Tag editing rebuilt.** Rename one body `#tag` occurrence in place, and edit frontmatter `tags` as a real list. See [edit tags](/guides/edit-tags/).

### Improvements

- Text prompts suggest values already used in your vault, most-used first. Tag prompts suggest existing tags. Date properties get a date picker.
- Property rows in the picker have "Delete property" and "Transform to YAML ⇄ Dataview" buttons.
- "Hide file tags" and per-name property hiding.
- Nested YAML appears as one row per value instead of one uneditable block.

### Breaking changes

- **Requires Obsidian 1.12.7 or newer** (up from 1.4.1).
- **Delete and transform were removed from body-tag rows.** They couldn't target the right text safely. Rename and last-segment editing remain, and frontmatter `tags` editing is unaffected.
- **Renaming a tag replaces the whole tag.** Before 1.9.0, renaming `#book` to `fantasy` produced `#book/fantasy`. Now it produces `#fantasy`. Type `book/fantasy` to nest.

### API additions

`getYamlPath`, `updateYamlPath`, and `addOrUpdateYamlPath` for [nested paths](/api/yaml-paths/); the `options` argument on `appendDataviewField`; `getPropertiesInFile`; `getAutoProperties` and `setAutoProperties` (see the [Auto Properties API](/api/auto-properties/)); and [`onMetadataChange`](/api/events/).

### Reliability

Inline field writes skip code blocks, multi-value edits keep `[[wikilinks]]` intact, YAML lists are edited as lists, malformed frontmatter no longer breaks parsing, only `[x]` and `[X]` count as complete tasks, reserved keys are refused, settings and bulk writes are serialized, and the Kanban helper only syncs a card's leading link and never writes to an ambiguous note.

## 1.8.4 (2026-01-22)

Test tooling only. The plugin is byte-identical to 1.8.3.

## 1.8.3 (2026-01-22)

Kanban board helper fixes: links to notes inside folders no longer resolve to the wrong same-named note, and cards without headings no longer cause errors.

## 1.8.2 (2023-07-30)

Community fixes: updating a linked value no longer duplicates square brackets (thanks @jaerri), links inside task headings work with Kanban boards (thanks @Bevaz), and the Kanban helper only finds files that match the link name (thanks @hepabolu).

## 1.8.1 (2023-07-30)

Restored frontmatter editing on Obsidian 1.4.1.

## 1.8.0 (2023-03-02)

MetaEdit accepts every Dataview inline field format, including `[key::value]`, and can update bold or italic fields (thanks @theofbonin).

## Older releases

- **1.7.x (2021 to 2022):** Obsidian API updates, a fix for a conflict with Excalidraw's auto-save, and error notices on failed updates.
- **1.6.x (2021):** the first run of releases that built MetaEdit's core features.

## How older Obsidian versions are served

The repository's `versions.json` maps each MetaEdit version to the oldest Obsidian version it supports. Obsidian's plugin updater reads that map and installs the newest release your app can run:

| Your Obsidian version | MetaEdit you get |
| --- | --- |
| 1.13.4 or newer | 1.12.2 (current) |
| 1.12.7 to 1.13.3 | 1.10.3 |
| 1.4.1 to 1.12.6 | 1.8.4 |

Nothing breaks when a release raises the minimum. You stay on the last compatible release until you update Obsidian.
