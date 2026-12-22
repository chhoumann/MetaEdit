---
title: Kanban board helper
description: When you move a card on a Kanban board, let MetaEdit update the note it links to.
---

Drag a card from "Reading" to "Finished", and the book's own note changes its status to match. You don't open it, and you don't type anything.

![A Kanban board with the lanes Reading and Finished. The card Dune is being dragged into Finished](../../../assets/media/kanban-drag-light.png)
![A Kanban board with the lanes Reading and Finished. The card Dune is being dragged into Finished](../../../assets/media/kanban-drag-dark.png)

A few seconds later, the note says so too:

![The note Dune, where status now says Finished](../../../assets/media/kanban-note-light.png)
![The note Dune, where status now says Finished](../../../assets/media/kanban-note-dark.png)

This works with boards from the community [Kanban](https://obsidian.md/plugins?id=obsidian-kanban) plugin.

## Set it up

1. Make sure each card is a link to a note, and that each of those notes already has the property you want to update, such as `status`. MetaEdit won't add it. To give it to all of them at once, use [bulk edit](/guides/bulk-edit/).
2. Open **Settings**, go to **MetaEdit**, and turn on **Kanban board helper**.
3. Select **Boards**, then **+**, and pick your board.
4. In the box next to the board, type the name of the property.

![The Boards page in the settings, with the board Editorial calendar, its lanes, and the property status](../../../assets/media/kanban-helper-panel-light.png)
![The Boards page in the settings, with the board Editorial calendar, its lanes, and the property status](../../../assets/media/kanban-helper-panel-dark.png)

Now move a card and give it about five seconds. The property gets the name of the lane, so name your lanes the way you want them to read in your notes.

The property can be at the top of the note or an inline field in the text. MetaEdit updates whichever one it finds.

## Which note gets updated

The first link on the card decides. In `[[Dune review]] @[[2026-07-15]]`, that's "Dune review", and the date is ignored.

If two notes share a name and the link could mean either one, MetaEdit skips the card.

## If a note doesn't change

- **You see a message that the property wasn't found.** Add the property to that note and move the card again.
- **You renamed the board.** MetaEdit looks for boards by file name. In the settings the board now says "Board not found." Remove it and add it again.
- **The name has different capitals.** `Status` and `status` are different properties.

For a complete setup, follow the [project board recipe](/cookbook/kanban-status-sync/).
