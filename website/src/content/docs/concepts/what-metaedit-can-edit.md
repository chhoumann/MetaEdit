---
title: What MetaEdit can (and can't) edit
description: How MetaEdit turns a note into property picker rows, including row order, nested YAML rows, repeated tags, and the rules for recognizing inline fields.
sidebar:
  label: "What MetaEdit can edit"
---

When you run "MetaEdit: Run" or choose "Edit Meta", MetaEdit reads the note and builds the property picker, with one row per editable piece of metadata. This page explains how note content maps to rows, and what never appears. It assumes you know the [three places metadata lives](/concepts/metadata-in-obsidian/).

![The property picker over the Dune note: the bold "New YAML property" and "New Dataview field" rows, the #book-club tag row, YAML rows from author to tags, and the inline owner and due rows, each property row with delete and transform icons, above the footer hint "#tag rename in this note · vault-wide: Tag pane"](../../../assets/media/property-picker-light.png)
![The property picker over the Dune note: the bold "New YAML property" and "New Dataview field" rows, the #book-club tag row, YAML rows from author to tags, and the inline owner and due rows, each property row with delete and transform icons, above the footer hint "#tag rename in this note · vault-wide: Tag pane"](../../../assets/media/property-picker-dark.png)

## Row order

The picker lists, in this order:

1. "New YAML property" and "New Dataview field", always present. See [create properties](/guides/create-properties/).
2. Body tags, one row per occurrence.
3. YAML frontmatter: top-level keys first, then nested rows.
4. Inline Dataview fields, in the order they appear in the note.

## Body tags get one row per occurrence

Each occurrence of a body tag is its own row, because each row edits that exact spot in the text. When a tag appears more than once, the rows show the line number and which occurrence it is, like `#book-club (line 16, 1/2)` and `#book-club (line 21, 2/2)`. `#book-club` and `#book-club/june` are different tags and are counted separately.

Tag rows come from Obsidian's metadata cache, so tags inside code blocks never appear. Tag rows have no delete or transform buttons, and a rename only changes this note. For a vault-wide rename, use Obsidian's Tag pane. See [edit tags](/guides/edit-tags/).

## Nested YAML

Each top-level frontmatter key is one row. Nested values work differently:

- Every nested **scalar** (a string, number, boolean, date, or null under a nested key) gets its own row, named by its path: `publish.date`, `sources[0].name`. List positions use `[N]`.
- **Parent containers** get no row. A key whose value is an object, or a list that contains objects or lists, can't be edited as one value, so you edit its leaves instead.
- A top-level **list of scalars**, like `genres` below, is one row that opens Obsidian's list widget. Its elements don't get rows. See [lists and multi-values](/guides/lists-and-multi-values/).
- A plain list *inside* another key, like `publish.platforms` below, gets no rows at all. Only the [API](/api/yaml-paths/) can write those elements.

Nested rows can be edited but not deleted or transformed, so they have no row buttons.

## Inline field rules

MetaEdit reads inline fields the way Dataview does:

- A **full-line field** is `key:: value` taking up the line.
- **Bracketed fields**, `[key:: value]` and `(key:: value)`, can sit inside a sentence, and several can share a line.
- If a line has any bracketed fields, only those count. A line never yields both a full-line field and bracketed fields.
- Leading `>` quote markers and one list marker are dropped from a full-line key, so `> - due:: tomorrow` is the key `due`.
- Fields inside frontmatter or inside a fenced code block (```` ``` ```` or `~~~`) are examples, not metadata, and never become rows.
- Fields inside an Admonition block (a fence whose info string starts with `ad-`, such as ```` ```ad-note ````) **do** count, because Admonition renders that content as Markdown. A plain code block nested inside the Admonition is still skipped.
- `[[A Wikilink]]` is not a field. A link whose text contains `::`, like `[[my-key:: value]]`, is read as the bracketed field `my-key` and shows up as a row.
- A backslash is not an escape character: `[path:: C:\notes\]` has the value `C:\notes\`.
- When a field name appears several times, every occurrence is listed. Editing the value changes every occurrence with that name. Deleting removes only the occurrence you picked.

## Worked example

```md
---
title: Dune
rating: 8
genres:
  - sci-fi
  - classics
publish:
  date: 2026-07-01
  platforms:
    - blog
sources:
  - name: Kindle
    page: 104
---

Discussed with the #book-club crowd.

status:: reading
Return the borrowed copy soon (due:: 2026-07-15).

Next #book-club meeting: bring chapter notes.
```

After the two create rows, the picker shows:

| Row | Comes from | Notes |
| --- | --- | --- |
| `#book-club (line 16, 1/2)` | The body tag on line 16 | Edits this occurrence only |
| `#book-club (line 21, 2/2)` | The body tag on line 21 | Edits this occurrence only |
| `title` | Top-level YAML key | Text widget |
| `rating` | Top-level YAML key | Number widget |
| `genres` | Top-level list of scalars | List widget |
| `publish.date` | Nested scalar | Nested row |
| `sources[0].name` | Scalar in a list of objects | Nested row |
| `sources[0].page` | Scalar in a list of objects | Nested row |
| `status` | Full-line inline field | Value rewritten in place |
| `due` | Bracketed inline field | Brackets and sentence stay intact |

Not listed: `publish` and `sources` (parent containers), the elements of `genres` (the list is one row), and `publish.platforms` (a nested plain list, API only).

## What never appears

- **Files that aren't vault Markdown notes.** Attachments, canvases, PDFs, and files outside the vault are skipped. "MetaEdit: Run" does nothing when one of them is active.
- **Anything inside an ordinary code block**, whether it looks like a field or a tag.
- **Parent YAML containers**, as described above.
- **Rows you hid in settings.** "Hide properties" can hide properties by exact name and hide all body tags. Hiding never deletes data, and hidden keys still count as taken when you create a property. See the [settings reference](/reference/settings/#hide-properties).

:::note[Legacy and malformed frontmatter]
Frontmatter closed with `...` instead of `---` is still read. If the YAML is malformed, MetaEdit falls back to Obsidian's metadata cache, and if that has nothing, it shows no YAML rows. Tags and inline fields still work either way.
:::

Next: [how MetaEdit writes to your notes](/concepts/write-safety/).
