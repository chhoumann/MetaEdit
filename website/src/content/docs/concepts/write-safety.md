---
title: How MetaEdit writes to your notes
description: The rules behind every MetaEdit write, including single atomic writes, in-place text edits, a per-note queue, stale-edit checks, reserved keys, and type preservation.
sidebar:
  label: "Write safety"
---

MetaEdit writes straight into your notes, so it follows strict rules about how. None of this is configurable. It applies to every edit, whether it comes from the picker, bulk edit, the automators, the CLI, or the [API](/api/overview/).

## Each edit is one write

An edit changes the note in a single call to Obsidian's `vault.process`. MetaEdit reads the note inside that call, computes the change from what it just read, and returns the new content. Either the whole edit lands or none of it does.

This covers multi-part edits too. A transform that moves a value from an inline field into frontmatter, or a Progress Properties update that changes three counts, is still one write. If any part fails, the note is left exactly as it was.

Because the change is computed from the content read inside the write, text you typed a moment earlier, or a change another plugin just made, is kept.

## YAML is written the way Obsidian writes it

Frontmatter changes follow the same steps as Obsidian's own `processFrontMatter`: parse the YAML, apply the change, and serialize it with Obsidian's YAML writer. The frontmatter ends up formatted the way the Properties view would format it. If an edit removes the last key, the frontmatter block is removed.

## Inline fields and tags are edited in place

Inline fields and body tags live in your text, so MetaEdit replaces only the span being changed. Everything else stays byte for byte:

- the field's key and its `[...]` or `(...)` wrapper
- the sentence around a bracketed field
- indentation, list markers, and quote markers
- line endings, including CRLF and mixed endings

Editing an inline field rewrites the value of every field with that name. Deleting an inline field removes only the occurrence you picked. Editing a body tag rewrites that one occurrence.

## One write at a time per note

MetaEdit queues its writes per note. An edit you confirm in the picker, a bulk edit, and an automator run that all target the same note apply one after another, in order. A failed write doesn't block the ones behind it.

## Stale edits are refused

Some edits check, inside the write, that the note still holds what you saw when you opened the picker. If something else changed it, MetaEdit refuses and tells you, instead of guessing:

| Edit | Refusal |
| --- | --- |
| Native widget edit | `MetaEdit could not update '{key}': current value changed before update.` |
| Nested row edit | `Cannot write YAML path '{path}': current value changed before update.` |
| Body tag edit | `MetaEdit could not update '{tag}': could not locate the tag '{tag}' to edit - the note may have changed since it was opened. Reopen and try again.` |
| Delete or transform of an inline field | `The inline field changed. Reopen Edit Meta and try again.` |
| Delete or transform of a YAML property | `The YAML property changed. Reopen Edit Meta and try again.` |

In each case the fix is to reopen the picker and redo the edit. Batched automator writes skip a stale tag instead of forcing it, and log the skip.

Other edits write your value over whatever is there when the write runs: inline field value edits, Auto Property writes, top-level YAML writes from the API, and the YAML path API methods. These still keep surrounding text intact, as described above. The full list of messages is in the [notices reference](/reference/notices/).

## Reserved property names are refused

`__proto__`, `constructor`, and `prototype` can't be written as frontmatter keys, from any entry point, including every segment of a nested path. These names collide with JavaScript object internals, so writing them could appear to succeed while changing nothing. Refusing them means a reported success always matches what's in the note.

The write rejects with `"{key}" is a reserved property name and cannot be written to frontmatter.` Some entry points refuse earlier with their own wording; all of them are listed in the [notices reference](/reference/notices/#reserved-property-names). Matching is exact, so `" __proto__ "` with spaces is an ordinary key. Reading these keys is never blocked.

## Types are kept

MetaEdit doesn't convert your data as a side effect:

- Editing one element of a YAML list leaves every other element's type, order, and spelling alone. Numbers stay numbers, `null` stays `null`, and values with commas or `[[wikilinks]]` are never split.
- Native widget edits write typed values: a Number as a number, a Checkbox as a boolean, a List as a list.
- Only text you type becomes a string.

One deliberate exception: the frontmatter `tags` property is always written as a clean YAML list with `#` prefixes removed, and removing the last tag removes the key.

:::caution[Bulk edits and undo]
Bulk edits follow every rule on this page, but they touch many files and can't be undone with Ctrl+Z. The bulk flow asks you to pick a conflict policy, and overwriting needs a separate confirmation. See [bulk edit](/guides/bulk-edit/).
:::

Related: [what MetaEdit can edit](/concepts/what-metaedit-can-edit/) and [edit properties](/guides/edit-properties/).
