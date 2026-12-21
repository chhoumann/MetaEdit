---
title: "Quick start: your first edits"
description: Change a property with MetaEdit in under two minutes. Open the property picker, edit a date with Obsidian's native widget, and add a new typed property.
sidebar:
  label: "Quick start"
---

You need MetaEdit [installed](/getting-started/installation/) and a note. The examples use this book note (`Library/Dune.md`), but any note works:

```md
---
author: Frank Herbert
status: Reading
rating: 8
started: 2026-06-14
genres:
  - Sci-fi
  - Classics
tags:
  - book
---
Finally reading this with the #book-club crowd.

owner:: Sam
Return the borrowed copy before the next meeting (due:: 2026-07-15).
```

## 1. Open the property picker

With the note open, open the command palette (`⌘/Ctrl+P`) and run **MetaEdit: Run**.

![The property picker over the Dune note: the bold "New YAML property" and "New Dataview field" rows, the #book-club tag row, YAML rows from author to tags, and the inline owner and due rows, each property row with delete and transform icons, above the footer hint "#tag rename in this note · vault-wide: Tag pane"](../../../assets/media/property-picker-light.png)
![The property picker over the Dune note: the bold "New YAML property" and "New Dataview field" rows, the #book-club tag row, YAML rows from author to tags, and the inline owner and due rows, each property row with delete and transform icons, above the footer hint "#tag rename in this note · vault-wide: Tag pane"](../../../assets/media/property-picker-dark.png)

The picker lists two action rows, **New YAML property** and **New Dataview field**, then everything MetaEdit can edit in the note: body `#tags`, YAML properties, and inline `key:: value` fields. Type to filter, use the arrow keys, and press Enter to pick.

:::tip
You'll run this command often. Bind it to a hotkey under **Settings** -> **Hotkeys**.
:::

## 2. Change a value

Pick `started`. It's a date, so MetaEdit opens an "Edit started" modal with Obsidian's date picker:

![The "Edit started" modal with the Date type pill and Obsidian's date field showing 06/14/2026, with Save and Cancel buttons](../../../assets/media/native-date-widget-light.png)
![The "Edit started" modal with the Date type pill and Obsidian's date field showing 06/14/2026, with Save and Cancel buttons](../../../assets/media/native-date-widget-dark.png)

Choose a date and select **Save**. The note now reads:

```yaml
started: 2026-06-21
```

The value is written as a date, the same as if you had used the Properties view. **Cancel** writes nothing, and saving without touching the widget writes nothing either. A number gets a number field, a list gets chips, and a boolean gets a checkbox.

## 3. Add a property

Run **MetaEdit: Run** again and pick **New YAML property**. Type `pages`, press Tab, type `412`, and press `⌘/Ctrl+↵`. Here's the same modal adding `rating` to another book:

![Creating a property in the "New property" modal: typing rati suggests rating, picking it switches the type pill from Text to Number, and the value 8 goes into the number field](../../../assets/media/fluid-property-create-light.gif)
![Creating a property in the "New property" modal: typing rati suggests rating, picking it switches the type pill from Text to Number, and the value 8 goes into the number field](../../../assets/media/fluid-property-create-dark.gif)

The key field autocompletes from property names already in your vault. If your vault already treats `pages` as a number, the value widget switches to Number on its own. If `pages` is new, the row starts as Text and shows a "Looks like a number. Change to Number" hint under the value; click it to store `412` as a number. `⌘/Ctrl+Y` opens the type menu if you want to pick a type yourself.

That's the core loop. Everything else in MetaEdit builds on the picker.

## Other ways in

- Right-click a `.md` file in the file explorer, or an internal link in a note, and choose **Edit Meta**. The note doesn't have to be open.
- On Obsidian 1.16 and newer, right-click a property in the Properties view and choose **Edit Meta** to open its editor directly.
- Right-click a folder or a multi-selection to [bulk edit](/guides/bulk-edit/) a property across many notes.

![The file explorer right-click menu on Dune with "Edit Meta" and its pencil icon between "Show in system explorer" and "Rename...", next to the open note with its properties, a #book-club tag, and the inline owner and due fields](../../../assets/media/edit-meta-file-menu-light.png)
![The file explorer right-click menu on Dune with "Edit Meta" and its pencil icon between "Show in system explorer" and "Rename...", next to the open note with its properties, a #book-club tag, and the inline owner and due fields](../../../assets/media/edit-meta-file-menu-dark.png)

:::caution
**MetaEdit: Run** does nothing when the active file isn't a Markdown note, for example when a PDF or canvas is focused. Click into a note and run it again.
:::

## Where to next

- [Auto Properties](/guides/auto-properties/) so you stop retyping the same values.
- [Edit properties with native widgets](/guides/edit-properties/), including changing a property's type.
- [Work with lists](/guides/lists-and-multi-values/) and [edit tags](/guides/edit-tags/).
- [Commands and menus](/reference/commands-and-menus/) for every entry point, including the Obsidian CLI.
