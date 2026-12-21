---
title: Bulk metadata migrations and cleanups
description: Three recipes for MetaEdit's bulk edit, covering stamping a type across a folder, merging a topic into lists, and replacing a value safely.
sidebar:
  label: "Bulk cleanups"
---

Bulk edit writes one YAML property to many notes, with a policy for notes that already have it. Each policy fits a different job, so here's one recipe per policy.

New to bulk edit? The [bulk edit guide](/guides/bulk-edit/) covers the flow. In short: right-click a folder and choose "Bulk edit metadata in this folder (and subfolders)", or select notes and choose "Bulk edit metadata in selected notes".

![Right-clicking the Library folder, choosing "Bulk edit metadata in this folder (and subfolders)", entering format and Ebook, picking "Skip notes that already have it", and the notice "MetaEdit bulk "format": 2 added, 2 skipped across 4 notes."](../../../assets/media/bulk-edit-flow-light.gif)
![Right-clicking the Library folder, choosing "Bulk edit metadata in this folder (and subfolders)", entering format and Ebook, picking "Skip notes that already have it", and the notice "MetaEdit bulk "format": 2 added, 2 skipped across 4 notes."](../../../assets/media/bulk-edit-flow-dark.gif)

## Pick a policy

When some notes already have the property, MetaEdit asks what to do:

![The bulk edit conflict modal titled 4 notes already have "status", offering Skip notes that already have it, Merge into a list, and Overwrite existing values, each with a one-line description](../../../assets/media/bulk-conflict-policy-light.png)
![The bulk edit conflict modal titled 4 notes already have "status", offering Skip notes that already have it, Merge into a list, and Overwrite existing values, each with a one-line description](../../../assets/media/bulk-conflict-policy-dark.png)

| Policy | What it does | Use it to |
| --- | --- | --- |
| "Skip notes that already have it" | Adds the property only where it's missing | Stamp a value (recipe 1) |
| "Merge into a list" | Adds your value to the existing values as a list, without duplicates | Grow a shared list (recipe 2) |
| "Overwrite existing values" | Replaces the value | Standardize a value (recipe 3) |

If no note has the property yet, there's no question; it's added everywhere. Escape cancels the whole run.

Whatever the policy, bulk edit only writes YAML frontmatter, follows your Edit mode setting, ignores Auto Properties and hidden properties, and can't be undone with Ctrl+Z.

## Recipe 1: stamp a type on a folder

Goal: every note in `Library/` gets `type: book`, and notes that already have a `type` keep it.

1. Right-click `Library` and choose "Bulk edit metadata in this folder (and subfolders)".
2. Enter `type`, then `book`.
3. If asked, pick "Skip notes that already have it".

Notes with a `type` are skipped whatever their value, so `type: article` stays. You can run this again after importing new notes, and only the new ones change:

```text
MetaEdit bulk "type": 12 added, 3 skipped across 15 notes.
```

## Recipe 2: add a topic to existing lists

Goal: some notes across folders all get `productivity` in `topics`, whether they have no `topics`, a single `topics: focus`, or a list.

1. Select the notes in the file explorer with Ctrl/Cmd-click or Shift-click. Selected folders are included to any depth.
2. Right-click and choose "Bulk edit metadata in selected notes".
3. Enter `topics`, then `productivity`.
4. Pick "Merge into a list".

How merge works:

- Every note ends up with a list. A missing `topics` becomes `[productivity]`, and a single value becomes a list before `productivity` is added.
- A list that already has `productivity` is left alone and counted as unchanged. `5` and `"5"` count as the same value.
- A value that's a map, with nested keys, is left alone and counted as skipped.

Running it again reports unchanged notes and writes nothing.

## Recipe 3: replace a value

Goal: notes with `status: WIP` should say `status: In Progress`.

Overwrite replaces the value on every note you selected, and adds it where it's missing. It doesn't check the old value, so select only the notes that should change.

1. Find them. In Obsidian's search, `[status:WIP]` lists every note whose `status` is `WIP`.
2. Select exactly those notes in the file explorer, right-click, and choose "Bulk edit metadata in selected notes".
3. Enter `status`, then `In Progress`.
4. Pick "Overwrite existing values".
5. Confirm. The modal counts every selected note:

![The confirmation modal titled Overwrite "status" across 4 notes?, warning that existing values will be replaced and bulk edits cannot be undone with Ctrl+Z, with a red Overwrite button](../../../assets/media/bulk-overwrite-confirm-light.png)
![The confirmation modal titled Overwrite "status" across 4 notes?, warning that existing values will be replaced and bulk edits cannot be undone with Ctrl+Z, with a red Overwrite button](../../../assets/media/bulk-overwrite-confirm-dark.png)

Only the red **Overwrite** button goes ahead.

:::caution[Back up first]
An overwrite can't be undone with Ctrl+Z, and it replaces a list with a single value. Back up your vault or commit it to git before a large overwrite.
:::

Notes that already have the new value count as unchanged and aren't rewritten.

## Inline fields need Transform, not bulk edit

Bulk edit only writes YAML. If some notes have `status:: WIP` as an inline field, bulk edit doesn't see it and adds a separate YAML `status`, leaving the note with two.

To move inline fields into YAML, use "Transform to YAML ⇄ Dataview" in the [property picker](/reference/commands-and-menus/#the-property-picker), one note at a time. See [delete and transform](/guides/delete-and-transform/).

## Read the summary

Each run ends with one notice, shown for 10 seconds, listing what happened:

```text
MetaEdit bulk "status": 3 overwritten, 1 unchanged across 4 notes.
```

The outcomes are added, merged, overwritten, skipped, unchanged, and failed. One failing note doesn't stop the rest. When a note fails, the notice ends with "(see console for failed notes)", and the developer console (Ctrl+Shift+I, or ⌘+Option+I on macOS) lists each path and error:

```text
MetaEdit bulk: failed to update 2 note(s) for "status":
```

Fix those notes, usually malformed frontmatter, and run it again. Notes that already succeeded come back as unchanged.
