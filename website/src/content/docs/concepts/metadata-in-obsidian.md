---
title: How metadata works in Obsidian
description: The three places Obsidian notes keep metadata, YAML frontmatter properties, inline Dataview fields, and tags, and how MetaEdit edits each one.
sidebar:
  label: "Metadata in Obsidian"
---

An Obsidian note can carry metadata in three places, and each behaves differently. If you already know the difference between a frontmatter property, an inline `key:: value` field, and a `#tag`, skip ahead to [what MetaEdit can edit](/concepts/what-metaedit-can-edit/).

## One note, three places

This note uses all three:

```md
---
status: reading
rating: 8
started: 2026-06-14
tags:
  - sci-fi
  - book-club
---

owner:: Sam

Borrowed copy, return it by the weekend (due:: 2026-07-15).

Reading with the #book-club crowd this month.
```

- Everything between the two `---` lines is **YAML frontmatter**: the properties `status`, `rating`, `started`, and `tags`.
- `owner:: Sam` and `(due:: 2026-07-15)` are **inline Dataview fields**, plain text in the body that follows a `key:: value` convention.
- `#book-club` in the body is a **body tag**. The entries under `tags` are **frontmatter tags**. Both are the note's tags, but they live in different places.

## YAML frontmatter properties

Frontmatter is a YAML block at the very top of the note, between `---` lines. Obsidian shows it as the Properties view above the note, with one field per key.

Every property has a type: Text, List, Number, Checkbox, Date, or Date & time. Obsidian remembers the type per property name for the whole vault. Set `rating` to Number in one note and every `rating` in every note gets the number widget. In the example, `status` is Text, `rating` is Number, `started` is Date, and `tags` is a List.

Obsidian reserves a few names: `tags` holds the note's tags, `aliases` holds other names for linking, and `cssclasses` holds styling hooks.

Frontmatter suits facts about the whole note, like a status, a rating, dates, or links to related notes.

## Inline Dataview fields

An inline field is a key, two colons, and a value. It comes in three shapes:

```md
status:: reading

Borrowed copy, return it soon [due:: 2026-07-15].

The lender (owner:: Sam) wants it back.
```

- A **full-line field** takes the whole line: `status:: reading`.
- A **bracketed field**, `[key:: value]` or `(key:: value)`, can sit inside a sentence, and one line can hold several.

Inline fields are plain text, so nothing is needed to write them. The Dataview plugin made the syntax popular, and you need it only to query the fields.

The same field name can appear many times, anywhere in the body, next to the text it describes. That makes inline fields a good fit for facts that belong in context, like a due date in the sentence about the loan.

## Tags

Tags also live in two places:

- **Body tags** are `#tag` tokens in the note text, like `#book-club` or the nested `#book-club/june`.
- **Frontmatter tags** are entries in the `tags` property, stored without the `#`.

Search, queries, and the Tag pane treat both the same. On disk they differ: a body tag is a token inside your text, and a frontmatter tag is one entry in a YAML list. That's why renaming a body tag rewrites one spot in the text, while changing frontmatter tags edits a list. See [edit tags](/guides/edit-tags/).

## Side by side

| | Where it lives | Typed? | Repeats? | Shown as | Good for |
| --- | --- | --- | --- | --- | --- |
| YAML property | The `---` block at the top | Yes, remembered per name across the vault | One value per key (a List holds many) | The Properties view | Facts about the whole note |
| Inline field | Anywhere in the body: `key:: value`, `[key:: value]`, `(key:: value)` | No, plain text | Yes | Plain text, or rendered by Dataview | Facts next to the text they describe |
| Tag | `#tag` in the body, or the `tags` property | No, a tag is a name, optionally nested with `/` | Yes | Tag pills and the Tag pane | Grouping notes across the vault |

## Where MetaEdit fits

MetaEdit edits all three from one place. Run "MetaEdit: Run" from the command palette, or right-click a note and choose "Edit Meta", and you get the property picker: a searchable list of every editable piece of metadata in the note.

![The file explorer right-click menu on Dune with "Edit Meta" and its pencil icon between "Show in system explorer" and "Rename...", next to the open note with its properties, a #book-club tag, and the inline owner and due fields](../../../assets/media/edit-meta-file-menu-light.png)
![The file explorer right-click menu on Dune with "Edit Meta" and its pencil icon between "Show in system explorer" and "Rename...", next to the open note with its properties, a #book-club tag, and the inline owner and due fields](../../../assets/media/edit-meta-file-menu-dark.png)

YAML properties open in Obsidian's own widgets. Inline fields and body tags are edited in place, and the rest of the line stays as it was.

Read next:

- [What MetaEdit can edit](/concepts/what-metaedit-can-edit/): how a note turns into picker rows.
- [How MetaEdit writes to your notes](/concepts/write-safety/): what MetaEdit guarantees on every write.
- [Quick start](/getting-started/quick-start/): make your first edit.
