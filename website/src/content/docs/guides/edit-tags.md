---
title: Edit tags
description: Rename one body tag in place, change the last segment of a nested tag, write Obsidian Tracker values, and edit frontmatter tags with Obsidian's tags widget.
---

MetaEdit edits tags in both places they live. Body `#tags` are renamed one occurrence at a time, right in the text. A frontmatter `tags` property is edited as a list in Obsidian's tags widget.

## Two places for tags

| Where | Example | How MetaEdit edits it |
| --- | --- | --- |
| Body tag | `#reading` in the note text | Each occurrence is its own picker row, and an edit changes only that occurrence |
| Frontmatter tags | `tags: [sci-fi, book-club]` | A YAML property row that opens Obsidian's tags widget |

The two are edited separately. Renaming a body tag never changes the `tags` property, and the reverse is also true.

## Pick a body tag

Run "MetaEdit: Run", or right-click a note and choose "Edit Meta". Every body `#tag` occurrence is its own row. Tags in code blocks aren't listed, because Obsidian doesn't index them.

When the same tag appears more than once, rows show the line and the occurrence, like `#dup (line 3, 1/2)`. Two identical tags on the same line still get separate rows.

The picker footer reads "#tag rename in this note · vault-wide: Tag pane". A body tag edit changes one occurrence in one note. To rename a tag across the vault, use Obsidian's Tag pane.

Tag rows have no delete or transform buttons. Those actions work on a `key:` line, which a body tag doesn't have.

To hide tag rows from the picker, turn on "Hide properties" in the "Menu" settings group, then "Hide file tags". The `tags` property stays visible. See the [settings reference](/reference/settings/#hide-file-tags).

## Choose an action

Picking a tag row opens a chooser with up to three actions:

![The tag action chooser for the nested tag #project/website-relaunch, listing Rename tag and Edit last segment](../../../assets/media/tag-action-chooser-light.png)
![The tag action chooser for the nested tag #project/website-relaunch, listing Rename tag and Edit last segment](../../../assets/media/tag-action-chooser-dark.png)

| Action | Shown when |
| --- | --- |
| "Rename tag" | Always |
| "Edit last segment" | The tag is nested, like `#area/projects` |
| "Tracker value (#tag:value)" | The Tracker plugin is installed |

When only "Rename tag" applies, the chooser is skipped.

## Rename a tag

The prompt reads "Rename #tag to" and is filled in with the tag name without `#`. What you type becomes the whole new tag. A leading `#` you type is dropped, and MetaEdit writes exactly one. Nested names work: typing `books/sci-fi` over `#reading` gives `#books/sci-fi`.

The prompt suggests tags already used in your vault, most-used first:

![The "Rename #project/website-relaunch to" prompt with "book" typed and the vault tags book and book-club suggested below](../../../assets/media/tag-rename-autocomplete-light.png)
![The "Rename #project/website-relaunch to" prompt with "book" typed and the vault tags book and book-club suggested below](../../../assets/media/tag-rename-autocomplete-dark.png)

Escape, an empty value, or the unchanged name does nothing.

:::caution[Changed in 1.9.0]
Renaming replaces the whole tag. Before 1.9.0, renaming `#book` to `fantasy` produced `#book/fantasy`. Now it gives `#fantasy`. Type `book/fantasy` to nest.
:::

## Change the last segment

For a nested tag like `#area/projects/x`, "Edit last segment" replaces only the part after the last `/`. The prompt reads "Change the last segment of #area/projects/x to" and is filled in with `x`. Typing `y` gives `#area/projects/y`. Suggestions are the last segments of tags in your vault.

:::tip[Auto Property for the last segment]
An [Auto Property](/guides/auto-properties/) named after the parent path, including the `#`, supplies the new segment. For `#area/projects/x`, name it `#area/projects`. Set it to "Single": a "Multi" Auto Property with more than one value checked produces a comma-joined value, which isn't a valid tag, so MetaEdit refuses it. Auto Properties must be turned on.
:::

## Write a Tracker value

With the [Tracker](https://github.com/pyrochlore/obsidian-tracker) plugin installed, the chooser offers "Tracker value (#tag:value)". Pick it on `#weight`, type `80` into "Enter a Tracker value for #weight", and the tag becomes `#weight:80`.

Editing again replaces the value: `#weight:80` becomes `#weight:85`, not `#weight:85:80`. Only the value is replaced, so a comma or closing parenthesis right after it stays. An empty value cancels.

- Tracker values are for body tags only. Frontmatter tags never get `:value`.
- MetaEdit checks for Tracker when it loads. After installing or removing Tracker, reload MetaEdit or restart Obsidian.
- This prompt has no tag suggestions, since the value is data, not a tag name.

For a full workflow, see [track daily metrics with Tracker tags](/cookbook/tracker-metrics/).

## Validation

MetaEdit won't write a broken tag. A tag is one `#` followed by letters, digits, `_`, `-`, and `/`, with at least one character that isn't a digit or `/`:

- Spaces, commas, periods, and other punctuation are rejected, because Obsidian ends a tag there. The notice reads `'{input}' is not a valid tag name. Tags cannot contain spaces or commas.`
- All-digit tags like `#2024` are rejected, because Obsidian doesn't treat them as tags.

An edit replaces only the characters of the occurrence you picked. Before writing, MetaEdit checks that those characters still hold the tag. If the note changed, the write is refused:

```text
MetaEdit could not update '#tag': could not locate the tag '#tag' to edit - the note may have changed since it was opened. Reopen and try again.
```

Nothing is written. Run "MetaEdit: Run" again and retry.

## Edit frontmatter tags

A `tags` key appears as a normal YAML row. Picking it opens Obsidian's tags widget, with pills and tag autocomplete, inside a MetaEdit modal. A singular `tag` key opens the same widget. See [edit properties with native widgets](/guides/edit-properties/).

Writes to `tags` or `tag` that don't go through the widget, from the [API](/api/properties/), [Auto Properties](/guides/auto-properties/), or [transforms](/guides/delete-and-transform/), are cleaned up:

- A leading `#` is removed.
- Comma- or space-separated text is split, so `sci-fi, book-club` becomes two tags.
- The result is saved as a YAML list.
- Removing the last tag removes the key.

Creating `tags` or `tag` with "New YAML property" locks it to the tags widget. An Auto Property named `tags` takes priority over the widget, as it does for any key.

## What MetaEdit doesn't do with tags

- **Vault-wide rename or merge.** Use Obsidian's Tag pane.
- **Delete or transform a body tag.** A body tag has no `key:` line for these actions.
- **Keep body tags and `tags` in sync.** They're edited separately.
- **Its own frontmatter tags UI.** MetaEdit uses Obsidian's tags widget.
