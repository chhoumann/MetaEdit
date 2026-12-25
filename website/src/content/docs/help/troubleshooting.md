---
title: Troubleshooting and notices
description: Fixes for the most common problems, and every message MetaEdit can show, with why you saw it and what to do.
sidebar:
  label: Troubleshooting & notices
---

If MetaEdit showed you a message, press `Ctrl/⌘+F` and search for a few words of it, or find it in the page menu. The highlighted parts are examples: where a message here says `status`, yours has the name of your own property.

If there was no message, start with the problems just below.

Whatever happened, your note is safe. When MetaEdit can't finish an edit, it leaves the note as it was.

## Something isn't working

### "MetaEdit: Run" does nothing

You probably have a PDF, an image, a canvas, or an empty tab in front. MetaEdit needs a note. Click into one and run the command again, or right-click a note in the file explorer and choose **Edit Meta**.

### "Edit Meta" isn't in the right-click menu

Open MetaEdit's settings and turn on [Right-click menu](/reference/settings/#open-metaedit-with-a-right-click). The item also only shows up for notes, so you won't see it on an image or a PDF.

### A property isn't in the menu

First check whether you've hidden it, under **Hide properties** in the [settings](/reference/settings/#tidy-up-a-crowded-menu). If you haven't, it may be inside a code block or be a group of other properties. [What shows up in the menu](/concepts/what-metaedit-can-edit/) goes through the reasons.

### Task counts or Kanban updates never happen

Go down this list. The first two are the usual ones.

1. **The note doesn't have the property.** MetaEdit only updates properties that are there. Add it with any value.
2. **The name doesn't match.** `Total` and `total` are different.
3. **The feature is off.** Look under **Automation** in the settings.
4. **Obsidian hasn't saved the change yet.** MetaEdit updates after Obsidian saves and indexes the note, usually a couple of seconds after you stop typing.
5. **The note has no properties at the top.** It needs at least one, even if you keep the count in an inline field.

### The Kanban helper updates the wrong note

It follows the first link on the card. If two notes have the same name, link to the right one with its folder, like `[[Projects/Website]]`. If you renamed the board, remove it from the settings and add it again.

### A number or date was saved as text

This happens when you move an inline field to the top of a note, because text is all an inline field can hold. Open the property and [change its type](/guides/edit-properties/#change-the-type).

### Some notes failed in a bulk edit

The rest were updated. The usual cause is a note whose properties block is broken. To see which notes failed:

1. Open the developer console with `Ctrl+Shift+I`, or `⌘+Option+I` on a Mac.
2. Look for a line that starts with "MetaEdit bulk: failed to update". The notes are listed under it.
3. Fix those notes and run the same bulk edit again. Notes that are already right won't be changed twice.

### "Hide properties" turned itself on

Early versions hid the properties on your list even when the setting was off. When you updated, MetaEdit turned the setting on once so your menu would look the same. Turn it off if you like. It stays off.

## Editing a property

### The value changed while you were editing

> MetaEdit could not update '`status`': current value changed before update.

**Why you saw it.** Something else changed the property after you opened the window: sync, another plugin, or you, in the note itself. MetaEdit won't write over a value you haven't seen.

**What to do.** Open the menu again. You'll see the new value, and you can change it from there.

### Nothing was entered

> MetaEdit did not receive a value from Obsidian's native editor for '`status`'. Nothing was written.

**Why you saw it.** You selected Save, but the field hadn't passed your value along yet.

**What to do.** The window is still open. Click into the field, enter the value again, and save.

### The field couldn't be shown

> MetaEdit could not render Obsidian's native editor for '`status`': `the reason`

**Why you saw it.** Obsidian's own field for this property failed to load. Another plugin that changes how properties look can cause this.

**What to do.** Close the window and try again. If it keeps happening, turn off other property plugins one at a time to find the cause.

### The field returned something unexpected

> MetaEdit could not update '`status`': Obsidian's native `date` editor returned an unsupported value shape; expected `a date`.

**Why you saw it.** The value doesn't fit the type, such as a list where a date should be.

**What to do.** Enter the value again. If one type always does this, please [report it](#report-a-problem).

### The value was saved, but not the type

> MetaEdit updated '`status`', but could not change its property type in this Obsidian version.

**Why you saw it.** You switched the property to another type. Your value is saved, but Obsidian didn't accept the new type for the rest of your vault.

**What to do.** Set the type in the note itself: select the icon next to the property and choose **Property type**.

### The note already has this property

> Frontmatter in file '`Dune`' already has property '`status`'. Will not add.

**Why you saw it.** You were adding a property, and one with the same name got there first, maybe through sync.

**What to do.** Pick it from the menu and change it instead.

### This is a group of properties

> Nested YAML parent '`status`' cannot be edited as a text value.

**Why you saw it.** The property holds other properties, so there's no single value to change.

**What to do.** Pick one of the values inside it, such as `publish.date`.

### Any other reason

> MetaEdit could not update '`status`': `the reason`

> MetaEdit could not edit '`status`': `the reason`

**Why you saw it.** The edit failed, and the end of the message says how.

**What to do.** Fix what it names and try again. If it mentions YAML, look for a typo in the properties at the top of the note, using source mode.

## Adding a property

### The property couldn't be added

> MetaEdit could not add '`status`': `the reason`

**Why you saw it.** MetaEdit couldn't write to the note, most often because the properties block at the top is broken.

**What to do.** Open the note in source mode, fix the text between the `---` lines, and try again.

### The value doesn't fit

> MetaEdit could not create '`status`': `the reason`

**Why you saw it.** The value and the type don't go together.

**What to do.** Correct the value or choose another type, then select Add.

### The window wasn't ready

> MetaEdit could not render an editor for '`status`'. Nothing was written.

**Why you saw it.** You pressed Add before the value field had loaded.

**What to do.** Open the menu and try again.

### The name is reserved

> "`constructor`" is a reserved property name and can't be used.

> "`constructor`" is a reserved property name and cannot be written to frontmatter.

**Why you saw it.** `__proto__`, `constructor`, and `prototype` mean something special in JavaScript, which Obsidian is built with. A property with one of those names could disappear without a trace.

**What to do.** Use another name. A capital letter is enough: `Constructor` is fine.

## Deleting and moving

### The note changed since you opened the menu

> The inline field changed. Reopen Edit Meta and try again.

> The YAML property changed. Reopen Edit Meta and try again.

**Why you saw it.** What you picked isn't where it was. MetaEdit stops here so it doesn't remove the wrong thing.

**What to do.** Open the menu again and repeat what you did.

### The property couldn't be moved

> MetaEdit could not transform '`status`': `the reason`

**Why you saw it.** Something is in the way on the other side. The end of the message tells you what.

**What to do.** Find the reason here:

- **A YAML property with this name already exists.** The top of the note has one too. Delete or rename one of them.
- **An inline field with this name already exists.** Same thing, in the text.
- **This property cannot be represented as an inline field.** The value has line breaks, so it can't fit on one line. Keep it at the top.
- **Use `---` on its own line for both YAML delimiters first.** The properties block ends with `...`. In source mode, change that line to `---`.
- **Only top-level values can be transformed.** It's inside a group of properties, and those can't be moved.

### The property couldn't be deleted

> MetaEdit could not delete '`status`': `the reason`

**Why you saw it.** The note changed or couldn't be written to. Nothing was removed.

**What to do.** Open the menu again and retry.

### It's inside a group

> Nested YAML property '`status`' cannot be deleted by MetaEdit yet.

**Why you saw it.** MetaEdit can change a value inside a group, but not remove it.

**What to do.** Delete it by hand in source mode.

## Tags

### That isn't a tag

> '`book club`' is not a valid tag name. Tags cannot contain spaces or commas.

**Why you saw it.** Obsidian would cut the tag short. Periods and other punctuation do this too, and so does a tag made only of numbers.

**What to do.** Stick to letters, numbers, `_`, `-`, and `/`, with at least one letter.

### The tag has moved

> MetaEdit could not update '`#book-club`': could not locate the tag '`#book-club`' to edit - the note may have changed since it was opened. Reopen and try again.

**Why you saw it.** The text around the tag changed while the menu was open.

**What to do.** Open the menu again and pick the tag.

## Bulk edit

### There are no notes here

> MetaEdit: no markdown notes to edit here.

**Why you saw it.** The folder or selection only has other files in it, like images.

**What to do.** Right-click a folder that has notes.

### The result of a bulk edit

> MetaEdit bulk "`status`": `3 added, 2 skipped` across `5` notes.

**Why you saw it.** This one is good news. It tells you how many notes were added to, merged, overwritten, skipped, or left unchanged.

**What to do.** Nothing, unless it ends with "(see console for failed notes)". Then see [some notes failed](#some-notes-failed-in-a-bulk-edit).

## Settings and automation

### A setting wasn't saved

> MetaEdit could not save the setting: `the reason`

> MetaEdit could not save the Auto Properties setting: `the reason`

**Why you saw it.** Obsidian couldn't write MetaEdit's settings file, so your change was undone.

**What to do.** Try again. If it keeps happening, check that your disk isn't full and that sync isn't stuck.

### A new choice wasn't saved

> MetaEdit could not save the Auto Property choice: `the reason`

**Why you saw it.** Your note has the value you typed, but the value didn't make it onto your list.

**What to do.** Add it yourself under [Preset values](/reference/settings/#pick-from-a-list-instead-of-typing).

### There are no boards to add

> MetaEdit found no other Kanban boards in this vault.

**Why you saw it.** Every board is on the list already, or you don't have any made with the Kanban plugin.

**What to do.** Create a board with the Kanban plugin, then try again.

### A card's note doesn't have the property

> MetaEdit: (WARNING) '`status`' not found in "`Dune`" (Kanban board '`Reading board`').

**Why you saw it.** You moved a card, but the note it links to has nothing for MetaEdit to update.

**What to do.** Add the property to that note and move the card again.

### An automatic update failed

> MetaEdit: (ERROR) `KanbanHelper` could not update '`Library/Dune.md`': `the reason`

**Why you saw it.** Counting tasks (`ProgressProperties`) or following a board (`KanbanHelper`) didn't work for this one note. Your other notes are fine.

**What to do.** Check the properties at the top of that note for a typo. MetaEdit tries again the next time the note changes.

## Report a problem

If you're still stuck, [open an issue on GitHub](https://github.com/chhoumann/MetaEdit/issues). These make it much easier to help:

- What you did, step by step, and what you expected.
- The exact text of the message.
- Your Obsidian version (**Settings** -> **General**) and MetaEdit version (**Settings** -> **Community plugins**), and whether you're on a computer or a phone.
- A small note that shows the problem, if you can share one.
