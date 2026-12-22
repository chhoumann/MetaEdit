---
title: Bulk edit
description: Add or change one property on every note in a folder or selection, and decide what happens to notes that already have it.
---

You imported a folder of books, and most of them don't say which format you own. Right-click the folder, enter `format` and `Ebook`, and every gap is filled.

![A table of seven books, five without a format. Right-clicking the Library folder, choosing Bulk edit, and entering format and Ebook fills in the five empty cells](../../../assets/media/bulk-edit-flow-light.gif)
![A table of seven books, five without a format. Right-clicking the Library folder, choosing Bulk edit, and entering format and Ebook fills in the five empty cells](../../../assets/media/bulk-edit-flow-dark.gif)

1. In the file explorer, right-click a folder and choose **Bulk edit metadata in this folder (and subfolders)**. For a handful of notes, select them first, right-click, and choose **Bulk edit metadata in selected notes**.
2. Type the property's name and press Enter.
3. Type the value and press Enter.
4. If some notes already have the property, choose what to do with them.

Press Escape before the last step to back out. Nothing has been written yet.

## Notes that already have it

![The window titled 4 notes already have "status", with the choices Skip notes that already have it, Merge into a list, and Overwrite existing values](../../../assets/media/bulk-conflict-policy-light.png)
![The window titled 4 notes already have "status", with the choices Skip notes that already have it, Merge into a list, and Overwrite existing values](../../../assets/media/bulk-conflict-policy-dark.png)

**Skip** leaves them alone and only fills in the gaps. It's the safe choice, and you can run it again whenever you add notes.

**Merge** adds your value to what's there and makes it a list. A note with `topics: focus` ends up with both `focus` and your new topic. Duplicates are left out.

**Overwrite** replaces the value everywhere. MetaEdit asks once more before it does this:

![The window titled Overwrite "status" across 4 notes?, with a red Overwrite button](../../../assets/media/bulk-overwrite-confirm-light.png)
![The window titled Overwrite "status" across 4 notes?, with a red Overwrite button](../../../assets/media/bulk-overwrite-confirm-dark.png)

:::caution[You can't undo a bulk edit]
`Ctrl/⌘+Z` won't bring the old values back. Back up your vault before you overwrite anything, or try it on a small folder first.
:::

## Check the result

A message sums up what happened and stays for ten seconds:

> MetaEdit bulk "status": 3 added, 2 skipped across 5 notes.

"Unchanged" means a note already had exactly that value. If any note failed, the rest were still updated, and [troubleshooting](/help/troubleshooting/#some-notes-failed-in-a-bulk-edit) shows you how to find out which.

## Good to know

- Bulk edit works on the properties at the top of notes. It doesn't touch inline fields or remove anything.
- It writes what you type. Your [Auto Property](/guides/auto-properties/) lists don't come up.
- You can't use it to set an empty value.
- If **Edit mode** treats the property [as a list](/guides/lists-and-multi-values/), your value is saved as a list with one item.
- Neither menu item there? Turn on [Right-click menu](/reference/settings/#open-metaedit-with-a-right-click).

For worked examples, see the [vault cleanup recipes](/cookbook/bulk-cleanups/).
