---
title: Kanban-driven project status
description: Sync a Kanban board to a status property on every project note with MetaEdit's Kanban board helper, then query it with Dataview.
sidebar:
  label: "Kanban status sync"
---

Drag a card to a new lane and, a few seconds later, MetaEdit writes the lane name into the linked note's `status`. A Dataview query then groups your projects by status, and it stays in sync without you opening a note.

## What you need

- MetaEdit on Obsidian 1.13.4 or newer.
- The community [Kanban plugin](https://github.com/mgmeyers/obsidian-kanban). MetaEdit finds boards by the `kanban-plugin` frontmatter key it writes.
- The community [Dataview plugin](https://github.com/blacksmithgu/obsidian-dataview) for the query at the end. Optional.

## Step 1: create the board

Create a Kanban board named `Projects` with three lanes: `Backlog`, `In Progress`, and `Done`. Each card links to a project note. The board file is plain Markdown:

```md
---
kanban-plugin: board
---

## Backlog

- [ ] [[Website relaunch]]
- [ ] [[Podcast pilot]]

## In Progress

- [ ] [[Newsletter revamp]]

## Done

- [ ] [[Docs migration]]
```

The lane headings become property values, so name them what you want to see in your notes.

## Step 2: give each project note a status

The helper only updates a property that's already there. Each linked note needs `status`, in frontmatter:

```yaml
---
status: Backlog
---
```

or as an inline field:

```md
status:: Backlog
```

:::tip[Add it to every note at once]
Right-click your `Projects` folder, choose "Bulk edit metadata in this folder (and subfolders)", and add `status` with the value `Backlog` using "Skip notes that already have it". See [bulk cleanups](/cookbook/bulk-cleanups/). Bulk edit writes frontmatter, not inline fields.
:::

Names match exactly, including case. A board set to `status` won't update `Status`.

## Step 3: add the board to MetaEdit

1. Open Settings, then MetaEdit.
2. Turn on "Kanban board helper".
3. Click "Boards".
4. Click **+** ("Add board") and pick `Projects`.
5. Type `status` in the "Property in linked notes" field.

The board's row shows `Lanes: Backlog, In Progress, Done` under its name.

![The "Boards" settings page with the Editorial calendar board, "Lanes: Ideas, Drafting, Published" under its name, and status in its property field](../../../assets/media/kanban-helper-panel-light.png)
![The "Boards" settings page with the Editorial calendar board, "Lanes: Ideas, Drafting, Published" under its name, and status in its property field](../../../assets/media/kanban-helper-panel-dark.png)

The screenshot shows a different board. Yours lists `Projects` with the lanes from step 1.

## Step 4: drag a card

Drag `Website relaunch` from `Backlog` to `In Progress`. About 5 seconds later the note reads:

```yaml
---
status: In Progress
---
```

Only notes whose value differs from their lane are written, so saving the board without moving cards changes nothing. See the [Kanban board helper guide](/guides/kanban-helper/) for how cards and lanes are matched.

## Step 5: query it

````md
```dataview
TABLE rows.file.link AS Project
FROM "Projects"
WHERE status
GROUP BY status
```
````

Drag a card, wait a few seconds, and the table regroups. Since the values are the lane names, `WHERE status = "In Progress"` works for dashboards too.

## If something's off

| What you see | Cause and fix |
| --- | --- |
| `MetaEdit: (WARNING) 'status' not found in "Website relaunch" (Kanban board 'Projects').` | The note has no `status`. Add it (step 2). |
| Nothing happens after a drag | Wait about 5 seconds. |
| One card never syncs | Only the first link on a top-level card line counts. Cards above the first heading are skipped, and so are links that could mean several notes. |
| The board stopped syncing after a rename | Boards are matched by file name. Remove the row ("Board not found.") and add the board again. |
| "Add board" shows a notice | "MetaEdit found no other Kanban boards in this vault." means every board is already added. Check the board has a `kanban-plugin` key. |
| The property exists but doesn't update | Check the spelling and case in "Property in linked notes". |
