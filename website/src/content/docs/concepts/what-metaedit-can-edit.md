---
title: What shows up in the menu
description: Which details of a note MetaEdit lists, in what order, and why something might be missing.
sidebar:
  label: What shows in the menu
---

MetaEdit reads the note and gives you one row for each thing you can edit. Most of the time that's exactly what you'd expect. This page is for the times it isn't.

![The MetaEdit menu over the Dune note, with the two bold rows for adding something, the tag #book-club, and the properties author to due](../../../assets/media/property-picker-light.png)
![The MetaEdit menu over the Dune note, with the two bold rows for adding something, the tag #book-club, and the properties author to due](../../../assets/media/property-picker-dark.png)

Rows always come in the same order: the two bold rows that add something new, tags from your text, the properties at the top of the note, and then inline fields.

## Something is missing

- **It's inside a code block.** MetaEdit treats code as an example and leaves it alone. Fields inside Admonition boxes (`ad-note` and friends) do count.
- **You hid it.** Check [Hide properties](/reference/settings/#tidy-up-a-crowded-menu) in the settings.
- **It's a group, not a value.** Properties can contain other properties. You'll see the values inside, but not the group itself. See [nested properties](#nested-properties).
- **The file isn't a note.** PDFs, images, and canvases don't have properties to edit.
- **The properties block is broken.** If the text between the `---` lines isn't valid, MetaEdit may have nothing to show from it. Switch the note to source mode to fix it. Tags and inline fields still work.

## The same tag, twice

A tag that appears more than once gets a row for each spot, with its line number: `#book-club (line 16, 1/2)`. Editing one row changes that one spot.

## The same field name, twice

If your text has several fields with the same name, each gets a row. Changing the value changes all of them. Deleting removes only the one you picked.

## Nested properties

Some notes, often ones made by other tools, keep properties inside properties:

```yaml
publish:
  date: 2026-07-01
  platforms:
    - blog
sources:
  - name: Kindle
    page: 104
```

MetaEdit lists each value inside by its path: `publish.date`, `sources[0].name`, and `sources[0].page`. You can change these, but not delete or move them.
A list inside a group, like `platforms`, has no row. You can still change it in source mode, or from a script with the [YAML path methods](/api/yaml-paths/).

## How inline fields are recognized

MetaEdit follows the same rules as Dataview.

- A field either takes the whole line, `status:: reading`, or sits in brackets, `[due:: 2026-07-15]`. If a line has any bracketed fields, only those count.
- Quote marks and a list bullet at the start of the line are ignored, so `> - due:: tomorrow` is the field `due`.
- An ordinary link like `[[A note]]` isn't a field. A link with two colons in it, like `[[key:: value]]`, is.
