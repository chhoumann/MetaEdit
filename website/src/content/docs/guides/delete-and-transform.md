---
title: Delete and transform properties
description: Remove a property from a note, or move it between YAML frontmatter and an inline Dataview field, from MetaEdit's property picker.
sidebar:
  label: "Delete and transform"
---

Property rows in the picker have two buttons on the right: a trash icon that deletes the property, and a transform icon that moves it between YAML frontmatter and an inline `key:: value` field.

## The row buttons

Open the picker with "MetaEdit: Run" or "Edit Meta", then hover or tap a property row:

![The property picker over the Dune note: the bold "New YAML property" and "New Dataview field" rows, the #book-club tag row, YAML rows from author to tags, and the inline owner and due rows, each property row with delete and transform icons, above the footer hint "#tag rename in this note · vault-wide: Tag pane"](../../../assets/media/property-picker-light.png)
![The property picker over the Dune note: the bold "New YAML property" and "New Dataview field" rows, the #book-club tag row, YAML rows from author to tags, and the inline owner and due rows, each property row with delete and transform icons, above the footer hint "#tag rename in this note · vault-wide: Tag pane"](../../../assets/media/property-picker-dark.png)

| Icon | Tooltip | What it does |
| --- | --- | --- |
| Trash | "Delete property" | Removes the property from the note |
| Arrows | "Transform to YAML ⇄ Dataview" | Moves a YAML property into an inline field, or an inline field into YAML |

The buttons are click or tap only; there's no keyboard shortcut. Clicking the row itself still opens the [editor](/guides/edit-properties/). The picker closes after either action, even if it fails.

Only some rows have the buttons:

| Row | Buttons |
| --- | --- |
| Top-level YAML property | Yes |
| Inline field | Yes |
| Body `#tag` | No. A tag has no `key:` to remove or move; see [edit tags](/guides/edit-tags/) |
| Nested YAML row, like `author.name` | No |

## Delete a property

Click the trash icon.

- **A YAML property** is removed with its whole value, so a block list or nested map goes with its key and leaves no stray `- item` lines. If it was the last key, the frontmatter block is removed too.
- **An inline field** is removed at the exact spot you picked. Other fields with the same name, and examples inside code blocks, are left alone. A full-line field like `status:: done` removes its line. A bracketed field like `(due:: 2026-07-15)` in a sentence removes just the brackets and their contents, and the rest of the sentence stays.

Before deleting, MetaEdit checks that the note still holds what you picked. If the note changed since you opened the picker, it refuses:

```text
The inline field changed. Reopen Edit Meta and try again.
```

For a YAML property the message is `MetaEdit could not delete '{key}': The YAML property changed. Reopen Edit Meta and try again.` Reopen the picker and delete again.

## Transform between YAML and inline

Click the transform icon. The direction depends on where the property is now.

**YAML to inline.** The key leaves the frontmatter, and `key:: value` is added at the end of the note body. A list is joined into one string: `genres: [sci-fi, fantasy]` becomes `genres:: sci-fi, fantasy`.

**Inline to YAML.** The field you picked leaves the body, and the key is added to frontmatter:

- [Edit mode](/reference/settings/#edit-mode) applies: under "List", or "List for chosen properties" with the key listed, the value is stored as a one-item list.
- A field named `tags` or `tag` is split on commas and spaces, and `#` is removed. `tags:: #sci-fi, #book-club` becomes `tags: [sci-fi, book-club]`.

The move is a single write: the note gets the new copy and loses the old one together, or nothing changes. MetaEdit refuses the transform, and leaves the note alone, when:

| Situation | Message |
| --- | --- |
| Frontmatter already has a key with that name | `A YAML property with this name already exists.` |
| The body already has an inline field with that name | `An inline field with this name already exists.` |
| The value can't be one inline line, such as multi-line text | `This property cannot be represented as an inline field.` |
| The frontmatter is closed with `...` instead of `---` | `Use --- on its own line for both YAML delimiters first.` |
| The note changed since you opened the picker | `The inline field changed. Reopen Edit Meta and try again.` or `The YAML property changed. Reopen Edit Meta and try again.` |
| The key is `__proto__`, `constructor`, or `prototype` | `"{key}" is a reserved property name and cannot be written to frontmatter.` |

Each appears as `MetaEdit could not transform '{key}': {message}`.

:::caution[Lists don't round-trip]
A YAML list becomes one comma-joined string when you move it inline. Moving that string back to YAML stores it as a single text value, not a list. Only `tags` and `tag` are split again. To get a real list back, edit the property with the List widget. See [lists and multi-values](/guides/lists-and-multi-values/).
:::

## When to use them

- **Move a note from inline fields to Properties.** Transform each field into frontmatter, where it gets a type and shows in the Properties view. Bulk edit can't do this, because it only writes YAML; see [bulk cleanups](/cookbook/bulk-cleanups/#inline-fields-need-transform-not-bulk-edit).
- **Move a property into the text.** When a value reads better next to the sentence it describes, transform it out of frontmatter and move the new line where it belongs.
