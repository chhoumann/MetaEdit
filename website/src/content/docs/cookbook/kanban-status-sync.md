---
title: A project board that updates your notes
description: Drag a card on a Kanban board, and the project note it links to changes its status. Then list your projects by status.
sidebar:
  label: Project board
---

By the end of this recipe you'll have a board with your projects on it. Drag one from "Backlog" to "In Progress" and its note says so too, along with any table built from your notes.

![A Kanban board next to a note. A card was moved to the Reading lane, and the status in its note is Reading](../../../assets/media/kanban-synced-light.png)
![A Kanban board next to a note. A card was moved to the Reading lane, and the status in its note is Reading](../../../assets/media/kanban-synced-dark.png)

This one tracks books, but projects work the same way.

You need the [Kanban](https://obsidian.md/plugins?id=obsidian-kanban) plugin. For the table at the end, you also need [Dataview](https://obsidian.md/plugins?id=dataview).

## 1. Make the board

Create a board called `Projects` with the lanes `Backlog`, `In Progress`, and `Done`. Add a card for each project, and make the card a link to the project's note: `[[Website relaunch]]`.

The lane names end up in your notes, so name them what you want to read there.

## 2. Give each project a status

MetaEdit only updates a property that's already in the note. If your projects share a folder, you can add it to all of them at once:

1. Right-click the folder and choose **Bulk edit metadata in this folder (and subfolders)**.
2. Enter `status`, then `Backlog`.
3. If you're asked, choose **Skip notes that already have it**.

## 3. Connect the board

1. Open **Settings**, go to **MetaEdit**, and turn on **Kanban board helper**.
2. Select **Boards**, then **+**, and pick `Projects`.
3. Type `status` in the box next to it.

![The Boards page in the settings, with a board, its lanes, and the property status](../../../assets/media/kanban-helper-panel-light.png)
![The Boards page in the settings, with a board, its lanes, and the property status](../../../assets/media/kanban-helper-panel-dark.png)

Your lanes should be listed under the board's name.

## 4. Try it

Drag "Website relaunch" to "In Progress" and wait about five seconds. Open the note, and its status is `In Progress`.

If nothing happened, see [if a note doesn't change](/guides/kanban-helper/#if-a-note-doesnt-change).

## 5. List your projects

Put this in any note to see your projects grouped by status:

````md
```dataview
TABLE rows.file.link AS Project
FROM "Projects"
WHERE status
GROUP BY status
```
````

`FROM "Projects"` is the folder your project notes are in. Move a card, and the table regroups by itself.
