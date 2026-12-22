---
title: Properties, inline fields, and tags
description: The three places an Obsidian note keeps its details, how they differ, and which one to use.
sidebar:
  label: Properties, fields, and tags
---

A note is more than its text. It might also say who wrote the book, when something is due, or which project it belongs to.
Obsidian notes can keep details like these in three places, and MetaEdit edits all of them.

![A note with its three kinds of details outlined: the properties at the top, a tag in a sentence, and the inline fields owner and due in the text](../../../assets/media/three-places-light.png)
![A note with its three kinds of details outlined: the properties at the top, a tag in a sentence, and the inline fields owner and due in the text](../../../assets/media/three-places-dark.png)

## Properties

Properties sit at the top of the note, one per row, each with a name and a value.
They're best for facts about the whole note: a status, a rating, an author.

Each property has a type, such as text, number, date, list, or checkbox, and the type decides which field you get when you edit it.
Obsidian remembers the type by name for your whole vault. Make `rating` a number once and it's a number everywhere.

Behind the scenes, properties are written at the very top of the file in a format called YAML, and that block of text is called frontmatter. You'll see both words around Obsidian. They mean the same thing as "the properties at the top".

## Inline fields

An inline field is a detail written into the text itself, as a name, two colons, and a value:

```md
owner:: Sam

Return the borrowed copy before the next meeting (due:: 2026-07-15).
```

Give it a line of its own, or put it in brackets in the middle of a sentence. Both `[due:: 2026-07-15]` and `(due:: 2026-07-15)` work.

Use one when a detail belongs next to the sentence it's about. The same name can also appear several times in a note, which a property can't do.

The style comes from the [Dataview](https://obsidian.md/plugins?id=dataview) plugin, so MetaEdit calls them Dataview fields. You only need Dataview if you want to search and list them. MetaEdit can edit them without it.

## Tags

Tags group notes. Type `#book-club` anywhere in your text, or add `book-club` to the `tags` property at the top. Obsidian treats both the same when you search.

They're edited differently, though. A tag in your text is a word you [rename](/guides/edit-tags/), and `tags` at the top is a list you add to.

## Which one should I use?

| If the detail | Use |
| --- | --- |
| Describes the whole note | A property |
| Belongs to one sentence, or repeats | An inline field |
| Groups notes together | A tag |

If you're unsure, use a property. You can [move it into the text](/guides/delete-and-transform/) later, or back again.
