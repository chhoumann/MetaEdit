---
title: How MetaEdit writes to notes
description: What a script or plugin can rely on when MetaEdit changes a note, covering atomic writes, queuing, stale edits, reserved keys, types, and console messages.
sidebar:
  label: How writes work
---

This page is for people calling MetaEdit from scripts and plugins. The rules apply to every edit, whether it comes from the menu, bulk edit, the automations, the CLI, or the [API](/api/overview/), and none of them can be configured.

## Each edit is one write

An edit changes the note in a single call to Obsidian's `vault.process`. MetaEdit reads the note inside that call, computes the change from what it just read, and returns the new content. Either the whole edit lands or none of it does.

That includes edits with several parts, like moving a field into frontmatter or updating three task counts. Because the change is computed inside the write, text typed a moment earlier, or a change another plugin just made, is kept.

## Writes to a note are queued

MetaEdit applies its writes to a note one after another, in order. A failed write doesn't block the ones behind it.

## Frontmatter is written the way Obsidian writes it

MetaEdit parses the YAML, applies the change, and serializes it with Obsidian's own YAML writer, the same steps as `processFrontMatter`. Removing the last key removes the frontmatter block.

## Text is edited in place

For inline fields and body tags, only the characters being changed are replaced. The key, the brackets, the sentence around them, list and quote markers, and line endings (including CRLF) stay byte for byte.

Changing an inline field changes every field with that name in the note. Deleting one removes only the occurrence that was picked.

## Stale edits are refused

Some edits check, inside the write, that the note still holds what the user saw:

- a property edited with one of Obsidian's fields
- a nested value
- a body tag
- a delete or a transform

If it doesn't, the edit is refused with a message. [Troubleshooting](/help/troubleshooting/) has the wording of each.

Other edits write over whatever is there when they run: inline field values, Auto Property picks, and the API's top-level and YAML path methods. In batched automation, a stale tag is skipped and logged.

## Reserved property names are refused

`__proto__`, `constructor`, and `prototype` can't be written as frontmatter keys, or as any part of a nested path. They collide with JavaScript object internals, so a write could look successful and change nothing.

API calls reject with:

```text
"{key}" is a reserved property name and cannot be written to frontmatter.
```

Matching is exact, so `Constructor` is an ordinary key. Reading these keys is never blocked.

## Types are kept

- Changing one element of a YAML list leaves the others alone. Numbers stay numbers, `null` stays `null`, and values with commas or `[[wikilinks]]` are never split.
- Obsidian's fields write typed values: numbers, booleans, lists.
- Only text a person types becomes a string.

There's one exception. `tags` and `tag` are always written as a clean YAML list without `#`, and removing the last tag removes the key.

## Console messages

These go to the developer console and never pop up. Messages marked `(LOG)` only show at the Verbose level.

- `MetaEdit: (LOG) MetaEdit: no active markdown file.`<br>"MetaEdit: Run" ran without a note in front.
- `MetaEdit bulk: failed to update {n} note(s) for "{key}":`<br>Follows a bulk edit that reported failures. Each path and error is listed after it.
- `MetaEdit: (LOG) {link} is not updatable for the KanbanHelper.`<br>A card's link didn't lead to a note, so it was skipped.
- `MetaEdit: (LOG) KanbanHelper could not update '{link}': {reason}`<br>One card failed. The rest of the board was still processed.
- `MetaEdit: (LOG) MetaEdit skipped tag '{key}': '{value}' is not a valid tag.`<br>A batch update skipped an invalid tag.
- `MetaEdit: (LOG) MetaEdit skipped tag '{key}': its position no longer matches the note.`<br>A batch update skipped a tag that had moved.
- `MetaEdit metadata change callback failed.`<br>An [`onMetadataChange`](/api/events/) callback threw.
