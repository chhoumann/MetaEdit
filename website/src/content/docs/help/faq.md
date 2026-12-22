---
title: FAQ
description: Short answers to common questions about MetaEdit, from phones and undo to tags and Dataview.
---

## Does it work on my phone?

Yes. Everything on this site works on iOS and Android too, apart from the terminal commands.

## Do I need Dataview?

No. MetaEdit reads and writes inline fields like `due:: 2026-07-15` by itself. Install Dataview if you want tables and lists built from them.

## Can I undo an edit?

An edit to the note you have open can be undone with `Ctrl/⌘+Z`. A [bulk edit](/guides/bulk-edit/) can't, so make a backup before you overwrite values in a lot of notes. Obsidian's own **File recovery** can bring back a single note.

## Can it rename a tag in every note?

No, only the one you pick. For the whole vault, use a plugin made for that, such as [Tag Wrangler](https://obsidian.md/plugins?id=tag-wrangler).

## Why isn't there a button in the sidebar?

MetaEdit works on one note at a time, so it lives where your notes are: in the command palette and the right-click menu. A [hotkey](/getting-started/quick-start/#open-the-menu-faster) is the fastest way to open it.

## What's the difference between "New YAML property" and "New Dataview field"?

The first goes to the top of the note, where Obsidian shows properties. The second goes into the text. See [the three places details live](/concepts/metadata-in-obsidian/).

## Do capital letters matter?

Yes. `Status` and `status` are two different properties, both in your notes and in MetaEdit's settings.

## Can bulk edit remove a property?

Not yet. It can only add and change values. To remove a property, use the trash can in the menu, one note at a time.

## Which version of Obsidian do I need?

1.13.4 or newer. Older versions still get an [older MetaEdit](/help/changelog/#if-your-obsidian-is-older).

## Can I use it in scripts and templates?

Yes. There's a [JavaScript API](/api/overview/) for Templater, Dataview, and other plugins, and [terminal commands](/reference/commands-and-menus/#obsidian-cli) for shell scripts.
