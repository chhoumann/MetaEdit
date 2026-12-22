---
title: Clean up a vault in bulk
description: Three recipes for tidying many notes at once, by filling in a missing property, adding a topic, or replacing a value.
sidebar:
  label: Vault cleanup
---

Old imports, half-finished systems, three spellings of the same status. Here are three common messes and how to fix each one with [bulk edit](/guides/bulk-edit/).

They differ in one thing: what happens to notes that already have the property.

| You want to | Choose |
| --- | --- |
| Fill in what's missing | Skip |
| Add to what's there | Merge |
| Replace what's there | Overwrite |

## Fill in a missing property

*Every note in `Library` should say `type: book`. A few already say `type: article`, and those are right.*

1. Right-click the `Library` folder and choose **Bulk edit metadata in this folder (and subfolders)**.
2. Enter `type`, then `book`.
3. Choose **Skip notes that already have it**.

![A table of seven books, five without a format. Right-clicking the Library folder, choosing Bulk edit, and entering format and Ebook fills in the five empty cells](../../../assets/media/bulk-edit-flow-light.gif)
![A table of seven books, five without a format. Right-clicking the Library folder, choosing Bulk edit, and entering format and Ebook fills in the five empty cells](../../../assets/media/bulk-edit-flow-dark.gif)

The articles keep their type. Do this again after your next import and only the new notes change.

## Add a topic to notes that have topics

*A dozen notes in different folders are about productivity. Some have no `topics`, some have one, and some have a list.*

1. Select the notes in the file explorer with `Ctrl/⌘`-click. You can include whole folders.
2. Right-click and choose **Bulk edit metadata in selected notes**.
3. Enter `topics`, then `productivity`.
4. Choose **Merge into a list**.

Every note ends up with a list that includes `productivity`. A note that said `topics: focus` now has both, and a note that already had it is left alone.

## Replace a value

*Some notes say `status: WIP`. They should say `status: In Progress`.*

Overwriting replaces the value whatever it was, so the trick is to select only the notes that need it.

1. In Obsidian's search, type `[status:WIP]`. That's your list.
2. Select those notes in the file explorer, right-click, and choose **Bulk edit metadata in selected notes**.
3. Enter `status`, then `In Progress`.
4. Choose **Overwrite existing values**.
5. Check the number of notes and select **Overwrite**.

![The window titled Overwrite "status" across 4 notes?, with a red Overwrite button](../../../assets/media/bulk-overwrite-confirm-light.png)
![The window titled Overwrite "status" across 4 notes?, with a red Overwrite button](../../../assets/media/bulk-overwrite-confirm-dark.png)

:::caution[Back up first]
You can't undo this one. If a note had a list, the whole list is replaced by your one value.
:::

## Fields in the text need moving first

Bulk edit only looks at the properties at the top of a note. If some notes say `status:: WIP` in the text, bulk edit doesn't see it and adds a second `status` at the top.

[Move those fields to the top](/guides/delete-and-transform/#move) first, one note at a time.
