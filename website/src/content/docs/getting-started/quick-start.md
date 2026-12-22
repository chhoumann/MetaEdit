---
title: Getting started
description: Your first edits with MetaEdit. Open the menu on a note, change a date, and add a property, in about two minutes.
---

You'll change a date, add a rating, and know most of what there is to know about MetaEdit.
All you need is MetaEdit [installed](/getting-started/installation/) and a note open.

We'll use a note about a book, but any note works.

![A note called Dune with the properties author, status, rating, started, genres, and tags, followed by some text](../../../assets/media/dune-note-light.png)
![A note called Dune with the properties author, status, rating, started, genres, and tags, followed by some text](../../../assets/media/dune-note-dark.png)

## Open the menu

Press `Ctrl/⌘+P` to open the command palette and choose **MetaEdit: Run**.

![The MetaEdit menu over the Dune note, listing two rows for adding something new, then the tag and every property in the note](../../../assets/media/property-picker-light.png)
![The MetaEdit menu over the Dune note, listing two rows for adding something new, then the tag and every property in the note](../../../assets/media/property-picker-dark.png)

This menu is the whole plugin. The two bold rows add something new. Everything below them is already in your note, and picking a row lets you change it.
Start typing to narrow the list, then press Enter.

:::tip[Give it a hotkey]
You'll open this menu a lot. Under **Settings** -> **Hotkeys**, search for "MetaEdit" and pick a shortcut.
:::

## Change something

Pick `started`. It's a date, so you get a date picker.

![A small window titled Edit started, with a date field showing 06/14/2026 and the buttons Save and Cancel](../../../assets/media/native-date-widget-light.png)
![A small window titled Edit started, with a date field showing 06/14/2026 and the buttons Save and Cancel](../../../assets/media/native-date-widget-dark.png)

Choose a day and select **Save**. That's an edit.
A rating would have given you a number field, and a list of genres would have shown each genre as its own chip.

## Add something

Open the menu again and pick **New YAML property**. ("YAML" is the format Obsidian stores properties in. You never have to type any.)

1. Type a name, such as `rating`. MetaEdit suggests names you already use.
2. Press Tab to move to the value, and type `8`.
3. Press `Ctrl/⌘+Enter`, or select **Add**.

![Adding a rating: typing rati suggests rating, the field switches to a number, and 8 is typed as the value](../../../assets/media/fluid-property-create-light.gif)
![Adding a rating: typing rati suggests rating, the field switches to a number, and 8 is typed as the value](../../../assets/media/fluid-property-create-dark.gif)

If your vault already treats `rating` as a number, MetaEdit does too. If the name is new, it starts as text and offers to switch when the value looks like a number or a date.

## Skip opening the note

You can right-click any note in the file explorer, or a link inside another note, and choose **Edit Meta** to get the same menu.
Right-click a folder instead, and you can [update every note in it](/guides/bulk-edit/).

## Where to go next

- **Tired of typing the same values?** Give a property a [list to pick from](/guides/auto-properties/).
- **Have a folder to tidy?** [Update it in one go](/guides/bulk-edit/).
- **Want a finished setup to copy?** Build a [reading tracker](/cookbook/reading-tracker/).
- **Not sure what the double colons are?** Read about [the three places details live](/concepts/metadata-in-obsidian/).
