---
title: "Kanban board helper: sync lanes to note properties"
description: Write a Kanban card's lane name into the linked note's property whenever you move the card, with MetaEdit's Kanban board helper.
sidebar:
  label: "Kanban board helper"
---

Move a card to another lane on a Kanban board and the linked note's property changes to match. Drag `[[Dune review]]` from "Drafting" to "Published", and about 5 seconds later the note's `status` reads `Published`.

For a full setup, see the [Kanban status sync recipe](/cookbook/kanban-status-sync/).

:::caution[Before you start]
- **Install the community Kanban plugin.** MetaEdit finds boards by the `kanban-plugin` frontmatter key that plugin writes.
- **Add the property to every linked note.** The helper only updates a property that's already there. It never creates one. See [create properties](/guides/create-properties/).
:::

## Set it up

1. Open Settings and go to MetaEdit.
2. Turn on "Kanban board helper". It starts working right away.
3. Click "Boards".
4. Click **+** ("Add board") and pick a board. The list shows every note with a `kanban-plugin` frontmatter key that you haven't added yet.
5. In the board's row, type the property to update in the "Property in linked notes" field, for example `status`. The "Lanes:" line under the board name shows its current lanes.

![The "Boards" settings page with the Editorial calendar board, "Lanes: Ideas, Drafting, Published" under its name, and status in its property field](../../../assets/media/kanban-helper-panel-light.png)
![The "Boards" settings page with the Editorial calendar board, "Lanes: Ideas, Drafting, Published" under its name, and status in its property field](../../../assets/media/kanban-helper-panel-dark.png)

If there are no boards left to add, you see "MetaEdit found no other Kanban boards in this vault."

Changes save as you make them.

## Which note and which value

A Kanban card is a top-level task line that starts with a link:

```md
---
kanban-plugin: board
---

## Ideas

- [ ] [[Post about tags]]

## Drafting

- [ ] [[Dune review]] @[[2026-07-15]]

## Published
```

- **Only the first link counts.** In `- [ ] [[Dune review]] @[[2026-07-15]]`, only `[[Dune review]]` is the card's note. Later links on the line, such as Kanban date links, and indented sub-items are ignored.
- **The lane is the nearest heading above the card.** Moving the card under `## Published` writes `Published`.
- **Cards above the first heading are skipped.** They have no lane.
- **Unclear links are skipped.** If a link like `[[Dune review]]` could mean several notes with that name and Obsidian can't resolve it, the helper skips that card instead of guessing.
- **Only real changes are written.** Saving the board without moving a card writes nothing.

The property can be YAML frontmatter or an inline field; the helper updates whichever the note has. See [write safety](/concepts/write-safety/).

## When it runs

The helper shares a background queue with [Progress Properties](/guides/progress-properties/#how-and-when-updates-run). It runs about 5 seconds after the board changes. The board must be a Markdown note with frontmatter, which Kanban boards always have.

## If the property is missing

When a card's note doesn't have the property, MetaEdit shows a warning:

```text
MetaEdit: (WARNING) 'status' not found in "Dune review" (Kanban board 'Editorial calendar').
```

Nothing is broken. Add the property to the note and move the card again. See the [notices reference](/reference/notices/#progress-properties-and-kanban-board-helper).

## Things to know

- **Renaming a board file breaks its row.** Boards are matched by file name, and the stored name doesn't follow a rename. The row shows "Board not found." Remove it and add the board again.
- **One bad card doesn't stop the board.** A link that can't be resolved, or a note with malformed YAML, is logged to the developer console, and the other cards still sync.
- **Property names match exactly**, including case.

See the [settings reference](/reference/settings/#boards) for every option.
