<p align="center">
  <a href="https://metaedit.obsidian.guide">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/readme/hero-dark.svg">
      <img alt="MetaEdit, a plugin for Obsidian: change any note's properties from one menu" src="docs/readme/hero-light.svg" width="100%">
    </picture>
  </a>
</p>

<p align="center">
  <a href="https://metaedit.obsidian.guide"><b>Docs</b></a> &nbsp;&nbsp;
  <a href="https://metaedit.obsidian.guide/getting-started/quick-start/"><b>Getting started</b></a> &nbsp;&nbsp;
  <a href="https://metaedit.obsidian.guide/cookbook/reading-tracker/"><b>Recipes</b></a> &nbsp;&nbsp;
  <a href="https://metaedit.obsidian.guide/api/overview/"><b>API</b></a> &nbsp;&nbsp;
  <a href="https://github.com/chhoumann/MetaEdit/releases"><b>Releases</b></a>
</p>

Your notes carry details: a status, a due date, a rating, a tag. Some sit in the properties at the top, and some are in the middle of a sentence.
MetaEdit puts all of them in one menu, so changing one takes a couple of key presses.

## Quick start

1. In Obsidian, open **Settings** -> **Community plugins** -> **Browse**, search for **MetaEdit**, then install and enable it.
2. Open a note, press `Ctrl/⌘+P`, and choose **MetaEdit: Run**.
3. Pick a property to change it, or **New YAML property** to add one.

You need Obsidian 1.13.4 or newer, on desktop or mobile. [Try it in your browser first](https://metaedit.obsidian.guide) if you like.

## What it does

### Gives every property the right editor

Dates open a date picker, lists open as chips, and numbers stay numbers. New properties take the type your vault already uses for that name.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/src/assets/media/fluid-property-create-dark.gif">
  <img alt="Adding a rating: typing rati suggests rating, the type switches from Text to Number, and 8 is typed as the value" src="website/src/assets/media/fluid-property-create-light.gif" width="680">
</picture>

### Remembers your values

Write down the statuses you use once, and [pick from the list](https://metaedit.obsidian.guide/guides/auto-properties/) from then on.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/src/assets/media/autoprop-single-choices-dark.png">
  <img alt="The status window with the choices To Read, Reading, Finished, and Abandoned" src="website/src/assets/media/autoprop-single-choices-light.png" width="620">
</picture>

### Updates whole folders

Right-click a folder, name a property, and give it a value. You decide what happens to [notes that already have one](https://metaedit.obsidian.guide/guides/bulk-edit/).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/src/assets/media/bulk-edit-flow-dark.gif">
  <img alt="Right-clicking the Library folder, choosing Bulk edit, entering format and Ebook, skipping notes that already have it, and the result: 2 added, 2 skipped across 4 notes" src="website/src/assets/media/bulk-edit-flow-light.gif" width="100%">
</picture>

### Keeps some properties current by itself

Move a card on a Kanban board, and [the note it links to](https://metaedit.obsidian.guide/guides/kanban-helper/) changes its status. Check off a task, and [the note's task counts](https://metaedit.obsidian.guide/guides/progress-properties/) follow.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="website/src/assets/media/kanban-synced-dark.png">
  <img alt="A Kanban board next to a note. Project Hail Mary is in the Reading lane, and the status in its note is Reading" src="website/src/assets/media/kanban-synced-light.png" width="100%">
</picture>

It also [renames tags](https://metaedit.obsidian.guide/guides/edit-tags/), edits inline `key:: value` fields without needing Dataview, and [moves details](https://metaedit.obsidian.guide/guides/delete-and-transform/) between the top of a note and its text.

## Scripts and templates

Templater, Dataview, and other plugins can use MetaEdit's API:

```js
const { autoprop, update, addOrUpdateProperty } = app.plugins.plugins["metaedit"].api;

const status = await autoprop("status"); // shows your list and returns the pick
await update("status", "Finished", "Books/Dune.md");
await addOrUpdateProperty("rating", 8, "Books/Dune.md");
```

From a terminal, use the [Obsidian CLI](https://obsidian.md/help/cli):

```sh
obsidian metaedit:read path="Books/Dune.md"
obsidian metaedit:set path="Books/Dune.md" name=status value="Finished"
```

The [API reference](https://metaedit.obsidian.guide/api/overview/) covers all 14 methods, including nested YAML and change events.

## Install by hand

Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/chhoumann/MetaEdit/releases/latest) into `.obsidian/plugins/metaedit/` in your vault, then enable MetaEdit under **Community plugins**.

## Contributing

Bug reports and pull requests are welcome. [CONTRIBUTING.md](CONTRIBUTING.md) explains how to build and test the plugin, and [`website/`](website/) has the docs.

## License

[GPL-3.0](LICENSE). Made by [Christian B. B. Houmann](https://bagerbach.com).
