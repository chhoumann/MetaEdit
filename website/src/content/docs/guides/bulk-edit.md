---
title: Bulk edit metadata across notes
description: Add or update one YAML property on every note in a folder or selection, and choose what happens to notes that already have it.
sidebar:
  label: "Bulk edit"
---

Bulk edit writes one YAML frontmatter property to many notes in one pass. You choose the notes with a right-click, enter the property and value, and pick what happens to notes that already have it.

![Right-clicking the Library folder, choosing "Bulk edit metadata in this folder (and subfolders)", entering format and Ebook, picking "Skip notes that already have it", and the notice "MetaEdit bulk "format": 2 added, 2 skipped across 4 notes."](../../../assets/media/bulk-edit-flow-light.gif)
![Right-clicking the Library folder, choosing "Bulk edit metadata in this folder (and subfolders)", entering format and Ebook, picking "Skip notes that already have it", and the notice "MetaEdit bulk "format": 2 added, 2 skipped across 4 notes."](../../../assets/media/bulk-edit-flow-dark.gif)

## Start a bulk edit

Bulk edit is in the file explorer's right-click menu. There's no command for it.

| Right-click on | Menu item | Notes included |
| --- | --- | --- |
| A folder | "Bulk edit metadata in this folder (and subfolders)" | Every `.md` file in the folder, at any depth |
| A multi-selection | "Bulk edit metadata in selected notes" | Every selected `.md` file, plus every `.md` file inside selected folders |

- The items only appear when there's at least one Markdown note in scope. Other files are ignored.
- A note selected directly and also inside a selected folder is edited once.
- Both items depend on the "Right-click menu" setting, which is on by default. See [settings](/reference/settings/#right-click-menu).

## Enter the property and value

1. A prompt asks for the property, with the scope in its title, such as "Property to add/update across 12 notes in Books (and subfolders)". For a selection the scope is the note's file name when there's one note, otherwise "{N} selected items".
2. A second prompt, `Value for "status"`, asks for the value. It's written exactly as typed.

Escape at either prompt stops the bulk edit. Nothing is written until the flow finishes.

:::note[No blanks, no deletes]
An empty value stops the flow, so you can't write a blank property to many notes. Bulk edit also never deletes a property. To remove one, use "Delete property" in the picker; see [delete and transform](/guides/delete-and-transform/).
:::

Entering `__proto__`, `constructor`, or `prototype` stops right away with `MetaEdit: "__proto__" is a reserved property name and can't be used.`

## Choose a conflict policy

MetaEdit checks every note's frontmatter. If none of them have the property, it's added to all of them. If some do, a modal opens, such as `4 notes already have "status"`, with the line "Choose how to handle notes that already define this property."

![The bulk edit conflict modal titled 4 notes already have "status", offering Skip notes that already have it, Merge into a list, and Overwrite existing values, each with a one-line description](../../../assets/media/bulk-conflict-policy-light.png)
![The bulk edit conflict modal titled 4 notes already have "status", offering Skip notes that already have it, Merge into a list, and Overwrite existing values, each with a one-line description](../../../assets/media/bulk-conflict-policy-dark.png)

| Policy | Description in the modal | Effect on a note that has the property |
| --- | --- | --- |
| "Skip notes that already have it" | "Only add the property where it is missing. Nothing is overwritten." | Left alone |
| "Merge into a list" | `Add "Reading" to the existing value(s) as a list, without duplicating.` | Your value is added to a list, unless it's already there |
| "Overwrite existing values" | "Replace the current value. This cannot be undone." | The value is replaced |

How merge works:

- Duplicates are dropped. `5` and `"5"` count as the same value.
- Notes without the property get a one-item list, so every note ends up with a list.
- A property whose value is a map, with nested keys, is left alone and counted as skipped.

Escape or clicking outside the modal stops the whole bulk edit.

### Confirm an overwrite

"Overwrite existing values" opens one more modal. Its title counts every note in scope, not just the conflicting ones.

![The confirmation modal titled Overwrite "status" across 4 notes?, warning that existing values will be replaced and bulk edits cannot be undone with Ctrl+Z, with a red Overwrite button](../../../assets/media/bulk-overwrite-confirm-light.png)
![The confirmation modal titled Overwrite "status" across 4 notes?, warning that existing values will be replaced and bulk edits cannot be undone with Ctrl+Z, with a red Overwrite button](../../../assets/media/bulk-overwrite-confirm-dark.png)

It reads: "Existing values will be replaced wherever the property is present. Bulk edits cannot be undone with Ctrl+Z." Only the red **Overwrite** button goes ahead.

:::caution
Bulk edits write to many files and can't be undone with Ctrl+Z. Try an overwrite on a small folder first, or back up your vault.
:::

## Read the summary

When the run ends, one notice shows for 10 seconds:

```text
MetaEdit bulk "status": 3 added, 2 skipped across 12 notes.
```

It lists the outcomes that happened, in this order:

| Outcome | Meaning |
| --- | --- |
| added | The property was missing and was written |
| merged | Your value was added to a list |
| overwritten | The value was replaced |
| skipped | Left alone by the policy, or merge on a map value |
| unchanged | The note already had that value, so nothing was written |
| failed | Writing this note failed |

If nothing changed, it reads "no changes". If a note failed, the notice ends with "(see console for failed notes)" and the paths and errors are logged once to the developer console (Ctrl+Shift+I, or ⌘+Option+I on macOS). One failing note doesn't stop the rest.

## What bulk edit does and doesn't do

- **YAML frontmatter only.** It never touches inline `key:: value` fields.
- **Auto Properties and "Hide properties" don't apply.** The key and value you type are written as-is.
- **Edit mode applies.** Under "List", or "List for chosen properties" with the key listed, an added or overwritten value is written as a one-item list. Merge always writes lists.
- **Safe to re-run.** Running the same bulk edit again reports correct notes as unchanged and doesn't rewrite them.
- **Queued with other writes.** Each note goes through MetaEdit's per-note write queue. See [write safety](/concepts/write-safety/).
- **No undo.**

## Related

- [Bulk cleanups](/cookbook/bulk-cleanups/), recipes for tidying metadata across a vault
- [Commands and menus](/reference/commands-and-menus/)
- [Notices](/reference/notices/#bulk-edit)
