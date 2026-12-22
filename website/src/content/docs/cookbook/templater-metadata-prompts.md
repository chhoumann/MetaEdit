---
title: Templates that ask for properties
description: Use MetaEdit's autoprop() in Templater templates to ask for property values as a note is created, handle cancelled prompts, and write typed frontmatter.
sidebar:
  label: "Templates that ask"
---

Create a note from a template, and have it ask you for the status and genres before it opens, using the lists you've set up in MetaEdit.

This is for people who write their own [Templater](https://github.com/SilentVoid13/Templater) templates. If you only want to use one, skip to the [complete example](#a-complete-new-book-template).

## What you need

- [Templater](https://github.com/SilentVoid13/Templater).
- MetaEdit on Obsidian 1.13.4 or newer, with "Auto Properties" on and the Auto Properties you want to ask for. This recipe uses `status` (Single) and `genres` (Multi) from the [reading tracker](/cookbook/reading-tracker/#2-write-your-lists).

## How `autoprop()` works

`autoprop(name)` opens the Auto Property prompt for `name` and resolves with:

- a `string` for a "Single" Auto Property
- a `string[]` for a "Multi" Auto Property
- `null` if Auto Properties are off, no Auto Property has that exact name, or the user cancelled

It only asks; your template does the writing.

![The Single Auto Property prompt for status, with its description "Where this book is in your reading.", the typed value "On Hold", and the rows Use "On Hold" and Save "On Hold" as a choice](../../../assets/media/autoprop-single-select-light.png)
![The Single Auto Property prompt for status, with its description "Where this book is in your reading.", the typed value "On Hold", and the rows Use "On Hold" and Save "On Hold" as a choice](../../../assets/media/autoprop-single-select-dark.png)

```js
<%*
const { autoprop } = app.plugins.plugins["metaedit"].api;
const status = await autoprop("status"); // "Reading", or null
%>
```

Variables from a `<%* %>` block are available in later `<% %>` tags in the same template.

## Handle `null`

`null` is a normal result, not an error. If you print it, the note gets the text `null`. Either fall back to a default or skip the write:

```js
// Fall back to a default
const status = (await autoprop("status")) ?? "To Read";

// Or skip the write
const genres = await autoprop("genres");
if (genres !== null) {
	// write it
}
```

## Two ways to write the answer

### Print an inline field

Put `key:: value` in the template and print the result. Join Multi results yourself:

```md
Status:: <% (await autoprop("status")) ?? "" %>
Genres:: <% (await autoprop("genres"))?.join(", ") ?? "" %>
```

This is simple and works well when your queries read inline fields, as in the [task dashboard](/cookbook/task-dashboard/).

### Write typed frontmatter

`addOrUpdateProperty(name, value, file)` adds the key to frontmatter if the note doesn't have it, and updates it otherwise. The value keeps its type: a `string[]` becomes a YAML list and numbers stay numbers. See [property methods](/api/properties/#addorupdateproperty).

Templater writes the rendered template into the note after your code runs, which can overwrite frontmatter you wrote during the render. Put the writes in `tp.hooks.on_all_templates_executed`, which runs after Templater's write:

```js
tp.hooks.on_all_templates_executed(async () => {
	const file = tp.file.find_tfile(tp.file.path(true));
	await api.addOrUpdateProperty("status", status, file);
});
```

### Which to use

| You want | Use |
| --- | --- |
| Values in the body, queried as inline fields | Print `key:: value` lines |
| Typed frontmatter: lists, numbers, dates | `addOrUpdateProperty()` |
| Another copy of a field, leaving existing ones alone | `appendDataviewField()` |

## A complete New book template

Typed frontmatter for the [reading tracker](/cookbook/reading-tracker/), plus one inline field in the body:

```md
<%*
const api = app.plugins.plugins["metaedit"].api;

// Ask for everything first. autoprop only asks; it never writes.
const status = (await api.autoprop("status")) ?? "To Read";
const genres = (await api.autoprop("genres")) ?? [];
const author = (await tp.system.prompt("Author")) ?? "";

// Write frontmatter after Templater has written the note.
tp.hooks.on_all_templates_executed(async () => {
	const file = tp.file.find_tfile(tp.file.path(true));
	await api.addOrUpdateProperty("author", author, file);
	await api.addOrUpdateProperty("status", status, file);
	await api.addOrUpdateProperty("genres", genres, file);
	if (status === "Reading") {
		await api.addOrUpdateProperty("started", tp.date.now("YYYY-MM-DD"), file);
	}
});
-%>
# <% tp.file.title %>

Recommended by:: <% (await tp.system.prompt("Recommended by")) ?? "" %>

## Notes

- [ ] First impressions
```

- The prompts open in order: the `status` list, the `genres` checkboxes, then two Templater text prompts.
- The `??` defaults mean a cancelled prompt still gives a valid note.
- `genres` is an array, so it's saved as a YAML list.
- `started` is only written when the book starts as `Reading`.
- The "Recommended by" line is normal template output, so it needs no hook.

The new note:

```md
---
author: Frank Herbert
status: Reading
genres:
  - Sci-fi
  - Classics
started: 2026-07-01
---
# Dune

Recommended by:: Alex

## Notes

- [ ] First impressions
```

Add `rating` when you finish the book, with "New YAML property". It takes the Number type if your vault already uses `rating` as a number.

## Related pages

- [Auto Properties guide](/guides/auto-properties/)
- [Auto Properties API](/api/auto-properties/)
- [Property methods](/api/properties/)
- [API examples](/api/examples/)
