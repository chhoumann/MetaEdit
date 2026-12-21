---
title: FAQ
description: Short answers to common MetaEdit questions about mobile, tag renames, Dataview, bulk edit, Obsidian versions, the CLI, and where settings live.
sidebar:
  order: 2
---

Short answers, with links to more. For a specific problem, see [troubleshooting](/help/troubleshooting/).

## Does MetaEdit work on mobile?

Yes. Every feature works on phones and tablets: the picker, native widgets, Auto Properties, bulk edit, and both automators. The CLI commands are desktop only, since the Obsidian CLI is. MetaEdit needs Obsidian 1.13.4 or newer on every platform.

## Why is there no ribbon icon?

MetaEdit is built around one command and the right-click menu. Run "MetaEdit: Run" from the command palette, give it a hotkey under Settings, "Hotkeys", or right-click a note and choose "Edit Meta". See [commands and menus](/reference/commands-and-menus/).

## Can MetaEdit rename a tag across my vault?

No. MetaEdit renames one `#tag` occurrence in one note. For a vault-wide rename, use Obsidian's Tag pane, as the picker footer says. See [edit tags](/guides/edit-tags/).

## Do I need Dataview?

No. Inline `key:: value` fields are plain text, and MetaEdit reads and writes them itself. Dataview is what queries those fields. See [how metadata works in Obsidian](/concepts/metadata-in-obsidian/).

## Can bulk edit change inline fields or delete properties?

No. Bulk edit adds or updates one YAML property across many notes. For inline fields, deletes, and transforms, use the picker on each note. See [bulk edit](/guides/bulk-edit/).

## Can I undo a bulk edit?

Not with Ctrl+Z. Bulk edits write real files, which is why "Overwrite existing values" asks you to confirm. Back up first, or use Obsidian's File recovery core plugin to restore single notes. "Skip notes that already have it" and "Merge into a list" never replace a value.

## Which Obsidian version do I need?

1.13.4 or newer. On older versions, Obsidian installs the newest MetaEdit your app supports: 1.10.3 on Obsidian 1.12.7 to 1.13.3, and 1.8.4 on anything older. See the [changelog](/help/changelog/#how-older-obsidian-versions-are-served).

## What's the difference between "New YAML property" and "New Dataview field"?

"New YAML property" adds a typed property to the frontmatter, which shows in the Properties view. "New Dataview field" adds a plain-text `key:: value` line to the body. Use frontmatter for structured data, and inline fields for values you want to read next to the text. See [create new properties](/guides/create-properties/).

## Can I script MetaEdit?

Yes. Plugins, Templater, and `dataviewjs` can use the [JavaScript API](/api/overview/). Shell scripts can use the `metaedit:read` and `metaedit:set` [CLI commands](/reference/commands-and-menus/#obsidian-cli).

## Why can't I create a property called `__proto__`?

`__proto__`, `constructor`, and `prototype` collide with JavaScript object internals. Writing them could silently do nothing while looking successful, so MetaEdit refuses them everywhere. See [write safety](/concepts/write-safety/#reserved-property-names-are-refused).

## Are names case-sensitive?

Yes, everywhere MetaEdit matches names: Auto Properties, "Hidden properties", "List properties", Progress Properties, and Kanban boards. `Status` and `status` are different.

## Where are MetaEdit's settings stored?

In `.obsidian/plugins/metaedit/data.json` in your vault. They sync if you sync that folder. See the [settings reference](/reference/settings/).

## Where did delete and transform go for body tags?

They were removed in 1.9.0. A body tag has no `key:` line, so those actions couldn't target the right text. Renaming a tag and changing its last segment still work. See [edit tags](/guides/edit-tags/).
